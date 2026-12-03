# FLS - Flotación · Chile Fleet Hub

> 🇬🇧 [English version](README.en.md)

🔗 **Demo en vivo:** [https://fls-flotacion.netlify.app/](https://fls-flotacion.netlify.app/) · uso restringido: compartir solo con quien corresponda; todos los datos son simulados.

Prototipo de demostración, en un solo archivo HTML, para el control logístico, la selección de componentes y el monitoreo de una base instalada de equipos de flotación minera en Chile. Incluye gemelos digitales de 7 tipos de equipo y un dashboard global de sensores.

> **Importante:** todos los datos son **simulados** y los umbrales, fórmulas, costos e intervalos de mantención son **estimaciones de prototipo**. No están calibrados con datos de una planta real. Ver [NOTICE.md](NOTICE.md).

## Qué incluye

| Pestaña | Qué hace |
|---|---|
| **Base Instalada Chile** | 100 equipos en 12 faenas, mapa de Chile con filtro por faena, contrato de servicio y SLA, ficha técnica por equipo. |
| **Bodegas y Repuestos** | Catálogo de repuestos, stock en pañol y en Santiago, tiempos de entrega y flujo de pedidos. |
| **Simulador Predict+** | Curva de desgaste y vida útil restante de un repuesto según abrasividad y carga. |
| **Gemelo Digital** | Activo real y gemelo lado a lado para 7 tipos de equipo, con fallas inyectables, vista 3D, «Detalle Modelo 3D» con selector de repuestos, costos y exportación a Excel. |
| **Dashboard Sensores** | Vista global de los 100 equipos con 5 sensores cada uno: semáforo, tendencias en vivo, mapa de faenas, detalle por equipo e histórico exportable a CSV. |
| **Pronóstico** | Vida remanente y fecha de pedido con incertidumbre (modelo Monte Carlo y proceso Gamma). |
| **Agenda mantenciones** | Fecha sugerida para cambiar el repuesto principal de cada equipo, calculada desde el pronóstico. |

Equipos modelados: WEMCO II, mixedROW, aire forzado nextSTEP, columna, REFLUX, coarseAIR y atricionador WEMCO. Detalle de sensores y umbrales en [docs/sensores.md](docs/sensores.md).

## Capturas

Recorrido en el mismo orden que la barra superior de la app (modo oscuro; datos simulados). Para una demo guiada de 5 minutos, ver la [guía de uso](docs/guia-de-uso.md).

### 1. Base Instalada Chile
![Base Instalada Chile](docs/img/01-base-instalada.png)
Los 100 equipos en 12 faenas: mapa de Chile con filtro por faena, KPIs por estado (normal, alerta preventiva, en mantención) y tabla con búsqueda, filtros y acceso directo a la simulación de desgaste.

### 2. Bodegas y Repuestos
![Inventario consolidado](docs/img/02-bodegas-inventario.png)
**Inventario consolidado:** catálogo de repuestos con stock en pañol de la faena y en el CD Santiago, y tiempos de entrega.

![Flujo de abastecimiento](docs/img/03-bodegas-flujo-abastecimiento.png)
**Flujo de abastecimiento:** tablero Kanban «planta FLS → CD Santiago → pañol de la faena», con órdenes en tránsito, atrasadas y repuestos sin stock; permite despachar órdenes y recibirlas (suma las unidades al stock).

### 3. Simulador Predict+
![Simulador Predict+](docs/img/04-simulador-predict.png)
Curva de desgaste y vida útil restante de un repuesto según abrasividad y carga, con el escenario de stock (pañol, CD Santiago o fábrica), la decisión automática y la bitácora IoT.

### 4. Gemelo Digital
![Gemelo digital](docs/img/05-gemelo-digital.png)
Activo real y gemelo digital lado a lado, con condiciones de operación ajustables, escala de tiempo y una falla inyectada solo en el activo real (aquí, rodamiento de agitador).

![Diagnóstico del gemelo](docs/img/06-gemelo-diagnostico.png)
Diferencia entre lo medido y lo esperado por el gemelo: la salud baja, el estado pasa a «Crítico» y las curvas muestran la desviación frente al umbral de alarma.

![Detalle Modelo 3D](docs/img/07-gemelo-detalle-modelo-3d.png)
**Detalle Modelo 3D:** árbol de partes, despiece, corte, rayos X, sensores y lista de repuestos para mantención, con exportación a PNG, GLB y JSON.

### 5. Dashboard Sensores
![Dashboard de sensores](docs/img/08-dashboard-sensores.png)
Vista global de los 100 equipos × 5 sensores: semáforo con conteo de alertas, tendencias en vivo, mapa de faenas con estado y filtros por faena, modelo y estado.

![Detalle de un equipo](docs/img/09-dashboard-detalle-equipo.png)
Al hacer clic en un equipo: valor real frente al esperado, umbrales y límite de cada sensor, falla activa, y accesos al gemelo digital y a la base instalada.

### 6. Pronóstico
![Pronóstico](docs/img/11-pronostico.png)
Vida remanente con incertidumbre (Monte Carlo): percentiles P10/P50/P90, probabilidad de falla a 30, 60 y 90 días y fecha sugerida de pedido.

### 7. Agenda de mantenciones
![Agenda de mantenciones](docs/img/12-agenda-mantenciones.png)
Calendario con la fecha sugerida de cambio del repuesto principal de cada equipo, priorizada por urgencia, con exportación a Excel y a calendario (.ics).

### Modo claro
![Dashboard en modo claro](docs/img/10-dashboard-modo-claro.png)
![Base Instalada en modo claro](docs/img/13-base-instalada-modo-claro.png)
El semáforo se distingue también en modo claro: los estados llevan símbolo (✓ ▲ ✖), además de color.

## Cómo ejecutarlo

1. Abrir `index.html` en Chrome o Edge.
2. O desplegarlo en Netlify: conectar este repositorio, sin comando de build y con directorio de publicación `.` (ya configurado en `netlify.toml`).

Hoy el archivo carga Tailwind, three.js, xlsx, Font Awesome y las fuentes de Google desde internet. Ver la hoja de ruta.

## Fase 2: informe en Power BI

La misma aplicación llevada a un informe de **Power BI Desktop**: 9 hojas, dos visuales propios (flota interactiva y gemelo digital 3D), seguimiento de un equipo entre hojas y contrato de servicio por faena. Usa los mismos datos simulados y las mismas fórmulas. Está en la carpeta [`powerbi/`](powerbi/README.md), con sus manuales:

| Manual | Leer | Descargar |
| --- | --- | --- |
| Manual de usuario | [Markdown](powerbi/docs/manual-de-usuario.md) | [PDF](powerbi/docs/manual-de-usuario.pdf) |
| Manual de desarrollador | [Markdown](powerbi/docs/manual-de-desarrollador.md) | [PDF](powerbi/docs/manual-de-desarrollador.pdf) |

Para abrirlo: `powerbi/FLS-Flotacion.pbip` con Power BI Desktop. Esta carpeta no se publica en la demo de Netlify.

## Estructura del repositorio

```
index.html                       La aplicación completa
netlify.toml                     Configuración de despliegue (y noindex)
NOTICE.md                        Aviso: prototipo con datos simulados, marcas de terceros
docs/guia-de-uso.md              Guía de uso: demo guiada de 5 minutos (EN: guia-de-uso.en.md)
docs/img/                        Capturas de pantalla de la app
docs/arquitectura.md             Arquitectura actual y objetivo (fase 3)
docs/sensores.md                 Sensores, variables y umbrales por equipo
docs/fase2-base-de-datos.sql     Esquema propuesto de la base de datos (Supabase/Postgres)
docs/CHANGELOG.md                Historial de versiones
powerbi/                         Fase 2: informe en Power BI, con sus manuales (Markdown y PDF)
```

## Hoja de ruta

- [x] **Fase 1.** Aplicación con datos simulados en el navegador: base instalada, bodegas, gemelos digitales 3D, pronóstico, agenda y dashboard de sensores.
- [x] **Fase 2. Informe en Power BI** con los mismos datos simulados y fórmulas, seguimiento de equipo entre hojas y manuales de usuario y desarrollador: ver [powerbi/](powerbi/README.md).
- [ ] **Recursos locales.** Incluir en el repositorio las librerías (three.js, xlsx, Font Awesome, fuentes) y compilar Tailwind, para que funcione sin internet.
- [ ] **Capa de datos.** Separar la simulación del dashboard en un «proveedor de datos» intercambiable.
- [ ] **Fase 3, solo si se aprueba pasar a producción.** Base de datos en Supabase con las tablas de [docs/fase2-base-de-datos.sql](docs/fase2-base-de-datos.sql), simulador de sensores (Colab o tarea programada) que escribe en ella, y el HTML leyendo desde la API.
- [ ] **Calibración con datos reales** de una planta: etiquetas de sensores, frecuencia de lectura, calidad de dato y validación con ingeniería de proceso.

## Autor

Danny Contreras · Santiago, Chile.
