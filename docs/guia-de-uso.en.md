# Usage guide · guided 5-minute demo

> 🇨🇱 [Versión en español](guia-de-uso.md) · [Back to the README](../README.en.md)

All data in the app is **simulated**. New values are generated every time the page is reloaded, so the figures in this guide (and in the screenshots) change from session to session; the sequence of steps does not.

Walk the top bar from left to right. The **Carátula** (cover), **Modo Noche / Modo Día** (dark/light mode) and **Reiniciar** (reset) buttons sit below the bar.

## Suggested walkthrough (≈ 5 min)

### 1 · Base Instalada Chile (≈ 1 min)
1. Show the KPIs: total units and how many are normal, under preventive alert and under maintenance.
2. Click a mine site on the map to filter the table. «Ver Todas» clears the filter.
3. Use the search box (PN, equipment, site, mineral) or the mineral and status filters.
4. Select a unit to open its technical sheet and, from there, **Simular Desgaste en Predict+**.

### 2 · Bodegas y Repuestos (≈ 40 s)
1. **Inventario consolidado:** spare-parts catalog with stock at the site store and the Santiago DC.
2. **Flujo de abastecimiento:** Kanban board FLS plant → Santiago DC → site store. Press **Solo atrasadas** to see late orders; **Despachar** (dispatch) sends the order to the next stage; **Recibir** (receive) marks it as arrived, adds the units to stock (Santiago DC or site store) and removes it from transit; **Nueva muestra** generates a new set of orders.

### 3 · Predict+ simulator (≈ 40 s)
1. Pick a unit and a spare part, and change the **stock scenario** (A: site store, B: Santiago DC, C: no stock / factory).
2. Watch the wear curve, remaining days and automatic decision react to the scenario.

### 4 · Digital Twin (≈ 1 min 30 s)
1. Pick a unit. The **real asset** is on the left and the **twin**, which computes what to expect, on the right.
2. Under **Falla en el activo real** (fault in the real asset) select a fault (for example «Rodamiento de agitador», agitator bearing) and speed up with **Escala de tiempo** (time scale; for example 1 s = 1 week). The twin does not know about the fault: the gap versus the real asset is the signal.
3. Scroll to the difference table and the curves: health drops and the status turns «Crítico».
4. Press **Detalle Modelo 3D** to open the exploded view: parts tree, section cut, X-ray, sensors and a maintenance spare-parts list. Close with **Cerrar ×**.

### 5 · Sensor dashboard (≈ 1 min)
1. A global view of 100 units × 5 sensors; the cards update on their own (1 point = 1 simulated minute).
2. The KPIs and the site map filter by status; the default sort shows critical units first.
3. Click a card in alarm: the side panel shows, per sensor, the real value against the expected one, the thresholds and the limit.
4. From that panel you can open the **digital twin**, go to the **installed base** or export the unit's CSV. **Exportar flota (CSV)** downloads the whole fleet.
5. Close with **Esc** (first the panel, then the dashboard) or with **Cerrar ×**.

### 6 · Forecast and 7 · Schedule (≈ 40 s)
1. **Pronóstico (forecast):** remaining life with uncertainty (P10/P50/P90), failure probability at 30, 60 and 90 days, and the suggested order date. Move an assumption (abrasiveness, load, service level) and everything is recomputed.
2. **Agenda mantenciones (maintenance schedule):** a calendar with the suggested replacement date of each unit's main spare part. It can be exported to Excel and downloaded as a calendar (.ics).

## Tips

- **To show a live alert:** Digital Twin → fault in the real asset → fast time scale.
- **To show light mode:** the **Modo Día / Modo Noche** button. Status is shown by color and by symbol (✓ normal, ▲ warning, ✖ alarm).
- **If the wear simulation ends up in an odd spot,** **Reiniciar** (next to «Estado», below the bar) puts it back at day 0. To start over with all-new data, reload the page.
- **What to say about the data:** it is simulated and the thresholds are prototype estimates, not calibrated with a real plant (see [NOTICE.md](../NOTICE.md)).
