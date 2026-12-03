# Herramientas de generación (proyecto FLS-Flotacion)

- `build.js`: regenera las medidas HTML (`_Medidas.tmdl`), `DimEquipo.tmdl`, las páginas/visuales del reporte y los marcadores.
  Uso: cerrar Power BI Desktop SIN guardar, ejecutar `node build.js`, reabrir el .pbip.
- `esquemas.js`: extrae del HTML original los esquemas de equipos y el arte de la carátula.
- `tables.json` / `gen_tablas.js`: datos fijos (semilla) usados para las tablas del modelo.
- El visual propio está en `../visuals/FlotaInteractiva` (`npx pbiviz package`; copiar el .pbiviz a `FLS-Flotacion.Report/CustomVisuals/<guid>/`).

## Visual propio: pruebas sin Desktop (arnés local)
- `harness/`: páginas de prueba que cargan `visual.js`/`visual.css` (copiar de `visuals/FlotaInteractiva/.tmp/drop/` tras `npx pbiviz package`) con datos simulados (`harness2.html` = deslizadores/animación del simulador; `harness3.html` = dashboard de sensores).
- `harness/srv.py`: servidor local (puerto 8766) que sirve el proyecto y guarda POST /save?name=x en `tools/data/`. Abrir las páginas desde `http://127.0.0.1:8766/tools/harness/...` en una pestaña nueva del navegador integrado (file:// no ejecuta scripts).
- Instalar el visual: `npx pbiviz package`, descomprimir el .pbiviz y copiar `package.json` + `resources/*` a `FLS-Flotacion.Report/CustomVisuals/<guid>/`.

## Dashboard de sensores
- `data/sen_snapshot.json`: instantánea fija (100 equipos × 5 sensores, 120 puntos de historia) + data/sen_faults.json (catálogo de fallas por modelo) sacada del simulador del HTML original con las TR de la tabla Flota (67 normal / 22 advertencia / 11 alarma).
- `gen_sensores.js`: genera `SenEquipo` y `SenLectura` (DATATABLE) + relaciones; `patchvisual8.js` agrega el modo `sensores` al visual; `patch23.js` agrega la hoja a `build.js`.
