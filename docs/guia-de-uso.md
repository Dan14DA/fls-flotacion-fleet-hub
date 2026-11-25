# Guía de uso · demo guiada de 5 minutos

> 🇬🇧 [English version](guia-de-uso.en.md) · [Volver al README](../README.md)

Todos los datos de la app son **simulados**. Cada vez que se recarga la página se generan valores nuevos, así que las cifras de esta guía (y de las capturas) cambian en cada sesión; la secuencia de pasos, no.

La barra superior se recorre de izquierda a derecha. Los botones **Carátula**, **Modo Noche / Modo Día** y **Reiniciar** están bajo la barra.

## Recorrido sugerido (≈ 5 min)

### 1 · Base Instalada Chile (≈ 1 min)
1. Muestra los KPI: total de equipos y cuántos están en estado normal, con alerta preventiva y en mantención.
2. Haz clic en una faena del mapa para filtrar la tabla. «Ver Todas» quita el filtro.
3. Usa el buscador (PN, equipo, faena, mineral) o los filtros de mineral y estado.
4. Selecciona un equipo para abrir su ficha técnica y, desde ahí, **Simular Desgaste en Predict+**.

### 2 · Bodegas y Repuestos (≈ 40 s)
1. **Inventario consolidado:** catálogo de repuestos con stock en pañol y en el CD Santiago.
2. **Flujo de abastecimiento:** tablero Kanban planta FLS → CD Santiago → pañol de la faena. Pulsa **Solo atrasadas** para ver los retrasos; **Despachar** envía la orden a la etapa siguiente; **Recibir** la da por llegada y suma las unidades al stock (CD Santiago o pañol) y la saca del tránsito; **Nueva muestra** genera otro conjunto de órdenes.

### 3 · Simulador Predict+ (≈ 40 s)
1. Elige equipo y repuesto, y cambia el **escenario de stock** (A: pañol local, B: CD Santiago, C: sin stock / fábrica).
2. Observa cómo la curva de desgaste, los días restantes y la decisión automática reaccionan al escenario.

### 4 · Gemelo Digital (≈ 1 min 30 s)
1. Elige un equipo. A la izquierda está el **activo real** y a la derecha el **gemelo**, que calcula lo esperado.
2. En **Falla en el activo real** selecciona una falla (por ejemplo, «Rodamiento de agitador») y acelera con la **Escala de tiempo** (por ejemplo, 1 s = 1 semana). El gemelo no conoce la falla: la diferencia con el real es la señal.
3. Baja a la tabla de diferencias y a las curvas: verás la salud caer y el estado pasar a «Crítico».
4. Pulsa **Detalle Modelo 3D** para abrir el despiece: árbol de partes, corte, rayos X, sensores y lista de repuestos para mantención. Cierra con **Cerrar ×**.

### 5 · Dashboard Sensores (≈ 1 min)
1. Es una vista global de los 100 equipos × 5 sensores; las tarjetas se actualizan solas (1 punto = 1 minuto simulado).
2. Los KPI y el mapa de faenas filtran por estado; el orden por defecto muestra primero los críticos.
3. Haz clic en una tarjeta con alarma: el panel lateral muestra, por sensor, el valor real frente al esperado, los umbrales y el límite.
4. Desde ese panel puedes abrir el **gemelo digital**, ir a la **base instalada** o exportar el CSV del equipo. **Exportar flota (CSV)** descarga toda la flota.
5. Cierra con **Esc** (primero el panel, luego el dashboard) o con **Cerrar ×**.

### 6 · Pronóstico y 7 · Agenda (≈ 40 s)
1. **Pronóstico:** vida remanente con incertidumbre (P10/P50/P90), probabilidad de falla a 30, 60 y 90 días y fecha sugerida de pedido. Mueve un supuesto (abrasividad, carga, nivel de servicio) y todo se recalcula.
2. **Agenda mantenciones:** calendario con la fecha sugerida para cambiar el repuesto principal de cada equipo. Se puede exportar a Excel y descargar como calendario (.ics).

## Consejos

- **Para mostrar una alerta en vivo:** Gemelo Digital → falla en el activo real → escala de tiempo rápida.
- **Para mostrar el modo claro:** botón **Modo Día / Modo Noche**. El estado se distingue por color y por símbolo (✓ normal, ▲ advertencia, ✖ alarma).
- **Si la simulación de desgaste queda en un punto raro,** **Reiniciar** (junto a «Estado», bajo la barra) la devuelve al día 0. Para empezar de cero con todos los datos, recarga la página.
- **Qué decir sobre los datos:** son simulados y los umbrales son estimaciones de prototipo, no calibrados con una planta real (ver [NOTICE.md](../NOTICE.md)).
