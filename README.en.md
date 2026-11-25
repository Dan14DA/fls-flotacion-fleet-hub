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

## How to run it

1. Open `index.html` in Chrome or Edge.
2. Or deploy to Netlify: connect this repository, no build command, publish directory `.` (already set in `netlify.toml`).

Today the file loads Tailwind, three.js, xlsx, Font Awesome and Google Fonts from the internet. See the roadmap.

## Repository layout

```
index.html                       The whole application
netlify.toml                     Deployment config (and noindex)
NOTICE.md                        Notice: simulated-data prototype, third-party trademarks
docs/arquitectura.md             Current and target (phase 2) architecture
docs/sensores.md                 Sensors, variables and thresholds per equipment
docs/fase2-base-de-datos.sql     Proposed database schema (Supabase/Postgres)
docs/CHANGELOG.md                Version history
```

## Roadmap

- [x] **Phase 1.** App with browser-simulated data: installed base, warehouses, 3D digital twins, forecast, schedule and sensor dashboard.
- [ ] **Local assets.** Bundle the libraries (three.js, xlsx, Font Awesome, fonts) in the repository and compile Tailwind, so it works offline.
- [ ] **Data layer.** Split the dashboard's simulation into a swappable «data provider».
- [ ] **Phase 2, only if moving to production is approved.** A Supabase database using the tables in [docs/fase2-base-de-datos.sql](docs/fase2-base-de-datos.sql), a sensor simulator (Colab or a scheduled job) writing to it, and the HTML reading from the API.
- [ ] **Calibration with real plant data:** sensor tags, sampling rate, data quality and validation with process engineering.

## Author

Danny Contreras · Santiago, Chile.
