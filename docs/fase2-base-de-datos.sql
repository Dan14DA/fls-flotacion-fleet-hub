-- =====================================================================
-- FLS - Flotación · Chile Fleet Hub
-- FASE 2 (propuesta): esquema de base de datos para Supabase / Postgres 15+
-- NO está aplicado. Se ejecuta solo si se aprueba pasar a producción.
-- Proposal only: run it only if moving to production is approved.
-- =====================================================================

-- ---------- Maestros ----------
create table public.faenas (
  id            smallint primary key,
  nombre        text not null unique,
  region        text not null,
  mineral       text not null,
  con_contrato  boolean not null default false,
  nivel_servicio text                      -- p. ej. Platinum, Gold...
);

create table public.modelos (
  eq_key             text primary key,     -- wemco_ii, mixed_row, forced_air, ...
  nombre             text not null,
  componente_critico text
);

-- Definición de sensores por modelo (ver docs/sensores.md)
create table public.sensor_defs (
  eq_key          text not null references public.modelos(eq_key),
  codigo          text not null,           -- pw, rec, ley, vib, ...
  nombre          text not null,
  unidad          text not null,
  decimales       smallint not null default 1,
  tol_advertencia numeric,                 -- ± frente al valor esperado del gemelo
  tol_alarma      numeric,
  limite_abs      numeric,                 -- límite absoluto, si existe
  primary key (eq_key, codigo)
);

-- ---------- Base instalada ----------
create table public.equipos (
  id                int primary key,
  tag               text not null unique,  -- FLS-CL-001
  eq_key            text not null references public.modelos(eq_key),
  modelo            text not null,
  faena_id          smallint not null references public.faenas(id),
  anio_instalacion  smallint,
  componente        text,
  tr_pct            numeric not null check (tr_pct between 0 and 100),  -- vida útil restante
  estado_base       text not null check (estado_base in ('Normal','Alerta Preventiva','En Mantención'))
);
create index equipos_faena_idx on public.equipos (faena_id);

-- ---------- Lecturas de sensores (tabla de mayor volumen) ----------
create table public.lecturas (
  equipo_id  int         not null references public.equipos(id) on delete cascade,
  codigo     text        not null,         -- código del sensor
  ts         timestamptz not null,
  valor      double precision not null,
  esperado   double precision,             -- valor esperado del gemelo (opcional)
  primary key (equipo_id, codigo, ts)
);
create index lecturas_ts_idx on public.lecturas (ts desc);

-- Última lectura por equipo y sensor
create view public.ultima_lectura with (security_invoker = true) as
  select distinct on (equipo_id, codigo) equipo_id, codigo, ts, valor, esperado
  from public.lecturas
  order by equipo_id, codigo, ts desc;

-- ---------- Alertas ----------
create table public.alertas (
  id         bigint generated always as identity primary key,
  equipo_id  int not null references public.equipos(id) on delete cascade,
  ts         timestamptz not null default now(),
  severidad  text not null check (severidad in ('warn','bad')),
  codigo     text,                         -- sensor que la origina, si aplica
  mensaje    text not null,
  cerrada    boolean not null default false
);
create index alertas_abiertas_idx on public.alertas (equipo_id) where not cerrada;

-- ---------- Repuestos y mantenciones ----------
create table public.repuestos (
  id              int primary key,
  codigo          text not null unique,
  eq_key          text not null references public.modelos(eq_key),
  nombre          text not null,
  vida_base_dias  int,
  stock_panol     int not null default 0,
  stock_santiago  int not null default 0,
  lt_panol_dias   int,
  lt_santiago_dias int,
  lt_fabrica_dias int
);

create table public.mantenciones (
  id              bigint generated always as identity primary key,
  equipo_id       int not null references public.equipos(id) on delete cascade,
  repuesto_id     int references public.repuestos(id),
  fecha_sugerida  date not null,
  estado          text not null default 'Planificada'
);

-- ---------- Seguridad: lectura pública, escritura solo con la llave de servicio ----------
-- La llave anónima la usa el navegador. Sin políticas de insert/update/delete,
-- nadie con esa llave puede escribir. La llave de servicio (service_role) omite RLS
-- y solo debe existir en el simulador, nunca en el HTML ni en el repositorio.
do $$
declare t text;
begin
  foreach t in array array['faenas','modelos','sensor_defs','equipos','lecturas','alertas','repuestos','mantenciones']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "lectura anon" on public.%I for select to anon using (true)', t);
  end loop;
end $$;

-- ---------- Retención sugerida (ajustar al plan) ----------
-- delete from public.lecturas where ts < now() - interval '30 days';
-- Programarlo con pg_cron o desde el simulador.
