# FLS - Flotación · Chile Fleet Hub

> 🇨🇱 [Versión en español](README.md)

🔗 **Live demo:** [https://fls-flotacion.netlify.app/](https://fls-flotacion.netlify.app/) · restricted use: share only with intended recipients; all data is simulated.

A single-file HTML demo prototype for logistics control, component selection and installed-base monitoring of mineral flotation equipment in Chile. It includes digital twins for 7 equipment types and a global sensor dashboard.

> **Important:** all data is **simulated**, and thresholds, formulas, costs and maintenance intervals are **prototype estimates**. They are not calibrated with real plant data. See [NOTICE.md](NOTICE.md).

## What it includes

| Tab | What it does |
|---|---|
| **Base Instalada Chile** (installed base) | 100 units across 12 mine sites, a map of Chile with site filter, service contract and SLA, and a technical sheet per unit. |
| **Bodegas y Repuestos** (warehouses and spares) | Spare-parts catalog, stock on site and in Santiago, lead times and order flow. |
| **Simulador Predict+** | Wear curve and remaining life of a spare part as a function of abrasiveness and load. |
| **Gemelo Digital** (digital twin) | Real asset and twin side by side for 7 equipment types, with injectable faults, 3D view, a «3D Model Detail» spare-part picker, costs and Excel export. |
| **Dashboard Sensores** (sensor dashboard) | Global view of the 100 units with 5 sensors each: traffic lights, live trends, site map, per-unit detail and CSV-exportable history. |
| **Pronóstico** (forecast) | Remaining life and order date with uncertainty (Monte Carlo model and Gamma process). |
| **Agenda mantenciones** (maintenance schedule) | Suggested replacement date for each unit's main spare part, derived from the forecast. |

Modeled equipment: WEMCO II, mixedROW, nextSTEP forced-air, column, REFLUX, coarseAIR and WEMCO attrition scrubber. Sensor and threshold details are in [docs/sensores.md](docs/sensores.md).

## Screenshots

A walkthrough in the same order as the app's top bar (dark mode; simulated data). For a guided 5-minute demo, see the [usage guide](docs/guia-de-uso.en.md).

### 1. Base Instalada Chile (installed base)
![Installed base](docs/img/01-base-instalada.png)
All 100 units across 12 mine sites: a map of Chile with site filter, KPIs by status (normal, preventive alert, under maintenance) and a table with search, filters and a shortcut to wear simulation.

### 2. Bodegas y Repuestos (warehouses and spares)
![Consolidated inventory](docs/img/02-bodegas-inventario.png)
**Consolidated inventory:** spare-parts catalog with stock at the site store and the Santiago distribution center, and lead times.

![Supply flow](docs/img/03-bodegas-flujo-abastecimiento.png)
**Supply flow:** a Kanban board «FLS plant → Santiago DC → site store», with orders in transit, late orders and parts out of stock; orders can be dispatched and received (receiving adds the units to stock).

### 3. Predict+ simulator
![Predict+ simulator](docs/img/04-simulador-predict.png)
Wear curve and remaining life of a spare part by abrasiveness and load, with the stock scenario (site store, Santiago DC or factory), the automatic decision and the IoT log.

### 4. Digital Twin
![Digital twin](docs/img/05-gemelo-digital.png)
Real asset and digital twin side by side, with adjustable operating conditions, time scale and a fault injected only into the real asset (here, agitator bearing).

![Twin diagnostics](docs/img/06-gemelo-diagnostico.png)
Difference between what is measured and what the twin expects: health drops, status turns «Crítico» and the curves show the deviation against the alarm threshold.

![3D model detail](docs/img/07-gemelo-detalle-modelo-3d.png)
**Detalle Modelo 3D (3D model detail):** parts tree, exploded view, section cut, X-ray, sensors and a maintenance spare-parts list, with PNG, GLB and JSON export.

### 5. Sensor dashboard
![Sensor dashboard](docs/img/08-dashboard-sensores.png)
Global view of 100 units × 5 sensors: traffic-light status with alert counts, live trends, a site map with status, and filters by site, model and state.

![Unit detail](docs/img/09-dashboard-detalle-equipo.png)
Clicking a unit shows real vs expected value, thresholds and limit per sensor, the active fault, and links to the digital twin and the installed base.

### 6. Forecast
![Forecast](docs/img/11-pronostico.png)
Remaining life with uncertainty (Monte Carlo): P10/P50/P90 percentiles, failure probability at 30, 60 and 90 days, and the suggested order date.

### 7. Maintenance schedule
![Maintenance schedule](docs/img/12-agenda-mantenciones.png)
Calendar with the suggested replacement date of each unit's main spare part, prioritized by urgency, with Excel and calendar (.ics) export.

### Light mode
![Dashboard in light mode](docs/img/10-dashboard-modo-claro.png)
![Installed base in light mode](docs/img/13-base-instalada-modo-claro.png)
The traffic light stays readable in light mode: states carry a symbol (✓ ▲ ✖) in addition to color.

## How to run it

1. Open `index.html` in Chrome or Edge.
2. Or deploy to Netlify: connect this repository, no build command, publish directory `.` (already set in `netlify.toml`).

Today the file loads Tailwind, three.js, xlsx, Font Awesome and Google Fonts from the internet. See the roadmap.

## Phase 2: Power BI report

The same application as a **Power BI Desktop** report: 9 pages, two custom visuals (interactive fleet and 3D digital twin), one unit tracked across pages and a service contract per mine site. It uses the same simulated data and formulas. It lives in the [`powerbi/`](powerbi/README.md) folder, with its manuals (in Spanish):

| Manual | Read | Download |
| --- | --- | --- |
| User manual | [Markdown](powerbi/docs/manual-de-usuario.md) | [PDF](powerbi/docs/manual-de-usuario.pdf) |
| Developer manual | [Markdown](powerbi/docs/manual-de-desarrollador.md) | [PDF](powerbi/docs/manual-de-desarrollador.pdf) |

To open it: `powerbi/FLS-Flotacion.pbip` in Power BI Desktop. This folder is not published on the Netlify demo.

## Repository layout

```
index.html                       The whole application
netlify.toml                     Deployment config (and noindex)
NOTICE.md                        Notice: simulated-data prototype, third-party trademarks
docs/guia-de-uso.en.md           Usage guide: guided 5-minute demo (ES: guia-de-uso.md)
docs/img/                        App screenshots
docs/arquitectura.md             Current and target (phase 3) architecture
docs/sensores.md                 Sensors, variables and thresholds per equipment
docs/fase2-base-de-datos.sql     Proposed database schema (Supabase/Postgres)
docs/CHANGELOG.md                Version history
powerbi/                         Phase 2: Power BI report, with its manuals (Markdown and PDF)
```

## Roadmap

- [x] **Phase 1.** App with browser-simulated data: installed base, warehouses, 3D digital twins, forecast, schedule and sensor dashboard.
- [x] **Phase 2. Power BI report** with the same simulated data and formulas, one unit tracked across pages, and user and developer manuals: see [powerbi/](powerbi/README.md).
- [ ] **Local assets.** Bundle the libraries (three.js, xlsx, Font Awesome, fonts) in the repository and compile Tailwind, so it works offline.
- [ ] **Data layer.** Split the dashboard's simulation into a swappable «data provider».
- [ ] **Phase 3, only if moving to production is approved.** A Supabase database using the tables in [docs/fase2-base-de-datos.sql](docs/fase2-base-de-datos.sql), a sensor simulator (Colab or a scheduled job) writing to it, and the HTML reading from the API.
- [ ] **Calibration with real plant data:** sensor tags, sampling rate, data quality and validation with process engineering.

## Author

Danny Contreras · Santiago, Chile.
