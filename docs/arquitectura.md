# Arquitectura / Architecture

## Español

### Hoy (fase 1)

Un solo archivo, `index.html`, sin servidor ni base de datos.

```
Navegador
 ├─ Datos maestros fijos en el código: 7 modelos, 12 faenas, fichas, contratos y SLA
 ├─ Datos generados al cargar la página (aleatorios): 100 equipos de la base instalada,
 │   catálogo y stock de repuestos, órdenes en tránsito
 ├─ Gemelo digital: sensores calculados con fórmulas cada segundo
 └─ Dashboard de sensores: 100 equipos × 5 sensores, 1 lectura cada 1,5 s
    (1 punto = 1 minuto simulado), con fallas que avanzan solas
```

Librerías cargadas desde internet: Tailwind (CDN), three.js r128, xlsx 0.18.5, Font Awesome 6.4 y Google Fonts.

Cada vez que se carga la página se regeneran los datos aleatorios, así que las cifras cambian entre recargas.

### Fase 2: informe en Power BI

Un proyecto de Power BI Desktop (PBIP) con los datos simulados guardados en el propio modelo y dos visuales propios. Detalle en el [manual de desarrollador](../powerbi/docs/manual-de-desarrollador.md).

### Objetivo (fase 3, solo si se aprueba producción)

```
Simulador de sensores (Python en Colab o tarea programada)   ← escribe con la llave de servicio
        │
        ▼
Base de datos (Supabase / Postgres)  ← esquema en docs/fase2-base-de-datos.sql
        │   API REST de solo lectura (llave anónima + RLS)
        ▼
index.html en Netlify  ← solo lee; no contiene datos de equipos ni de sensores
```

Decisiones de diseño:

- **Seguridad.** La llave anónima queda visible en el navegador, por eso las tablas llevan RLS con política de solo lectura. La llave de escritura vive solo en el simulador (secretos de Colab o variable de entorno) y nunca en el repositorio ni en el HTML.
- **Volumen.** 100 equipos × 5 sensores × 1 lectura por hora × 30 días son unas 360 000 filas, que caben en el plan gratuito. Para una vista en vivo se simula con más frecuencia solo un subconjunto de equipos. Hay que definir una política de retención.
- **Colab no es continuo.** La sesión se corta por inactividad o tras varias horas. Sirve para cargar histórico y para demos cortas; para un flujo continuo conviene una tarea programada.
- **Pausa por inactividad.** El plan gratuito de Supabase puede pausar proyectos sin uso. Verificar los límites vigentes antes de una demo.

### Trabajo pendiente antes de la fase 3

El dashboard de sensores calcula hoy sus datos dentro del mismo bloque de código (`build`, `evalU` y `tick`). Para leer desde la base hay que separar esa parte en un «proveedor de datos» con dos implementaciones, una simulada y otra que consulte la API. Las estructuras que usa el dashboard (equipo, lecturas reales, valores esperados) ya coinciden con las tablas propuestas.

## English

### Today (phase 1)

A single file, `index.html`, with no server or database.

```
Browser
 ├─ Fixed master data in code: 7 models, 12 mine sites, sheets, contracts and SLAs
 ├─ Data generated on page load (random): 100 installed-base units,
 │   spare-parts catalog and stock, in-transit orders
 ├─ Digital twin: sensors computed with formulas every second
 └─ Sensor dashboard: 100 units × 5 sensors, one reading every 1.5 s
    (1 point = 1 simulated minute), with faults that evolve on their own
```

Libraries loaded from the internet: Tailwind (CDN), three.js r128, xlsx 0.18.5, Font Awesome 6.4 and Google Fonts.

Random data is regenerated on every page load, so figures change between reloads.

### Phase 2: Power BI report

A Power BI Desktop project (PBIP) with the simulated data stored in the model itself and two custom visuals. Details in the [developer manual](../powerbi/docs/manual-de-desarrollador.md) (in Spanish).

### Target (phase 3, only if production is approved)

```
Sensor simulator (Python on Colab or a scheduled job)   ← writes with the service key
        │
        ▼
Database (Supabase / Postgres)  ← schema in docs/fase2-base-de-datos.sql
        │   Read-only REST API (anon key + RLS)
        ▼
index.html on Netlify  ← read-only; holds no equipment or sensor data
```

Design decisions:

- **Security.** The anon key is visible in the browser, so tables use RLS with a read-only policy. The write key lives only in the simulator (Colab secrets or an environment variable) and never in the repository or the HTML.
- **Volume.** 100 units × 5 sensors × 1 reading per hour × 30 days is about 360,000 rows, which fits the free plan. For a live view, only a subset of units is simulated at higher frequency. A retention policy is needed.
- **Colab is not continuous.** The session ends after inactivity or several hours. It works for loading history and short demos; for a continuous flow, use a scheduled job.
- **Inactivity pause.** Supabase's free plan may pause unused projects. Check current limits before a demo.

### Pending work before phase 3

The sensor dashboard currently computes its data inside the same code block (`build`, `evalU` and `tick`). To read from the database, that part must be split into a «data provider» with two implementations, one simulated and one querying the API. The structures the dashboard uses (unit, real readings, expected values) already match the proposed tables.
