# Historial de versiones / Changelog

## Fase 2: informe en Power BI
- Nueva carpeta `powerbi/`: informe de Power BI Desktop (PBIP) con las 7 pestañas de la app, carátula y detalle 3D, dos visuales propios y seguimiento de un equipo entre hojas.
- Manuales de usuario y de desarrollador en Markdown y PDF (`powerbi/docs/`).
- Netlify no publica la carpeta `powerbi/`.

## v3.4
- Gemelo Digital: corrige un error intermitente de consola («Cannot read properties of undefined (reading 'map')») en el primer cuadro de la animación 3D, cuando el tiempo entre cuadros salía negativo. Ahora se limita a ≥ 0 (`twLoop`). Sin otros cambios en la app.

## Documentación (sin cambios en la app)
- Galería de capturas en los README (es/en) y `docs/img/`.
- Guía de uso con demo guiada de 5 minutos: `docs/guia-de-uso.md` / `docs/guia-de-uso.en.md`.
- Enlace a la demo en vivo en los README.

## v3.3
- Base Instalada: iconos en las 4 tarjetas KPI (Total, Normal, Alerta Preventiva, En Mantención), con el mismo estilo que las de Bodegas.
- Modo claro: advertencia dorada y alarma roja viva, bien diferenciadas en toda la app.
- Insignias de estado con símbolo (✓ ▲ ✖) además del color; el tag del equipo y las insignias no se parten en varias líneas.

## v3.2
- «Dashboard Sensores» pasa a la barra superior, junto a «Gemelo Digital».
- Dashboard: advertencia y alarma distinguibles en modo claro; chips con símbolo.

## v3.1
- Nuevo dashboard de sensores: 100 equipos × 5 sensores con semáforo, tendencias en vivo, mapa de faenas, filtros, detalle por equipo con histórico y umbrales, selector de fallas y exportación a CSV.

## v3
- Gemelos 3D de los equipos con «Detalle Modelo 3D» (selector de repuestos y rayos X), integrados a la app.
