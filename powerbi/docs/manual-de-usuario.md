# Manual de usuario · FLS Flotación (Power BI)

Versión 2026-12-03 · Danny Contreras · [Descargar en PDF](manual-de-usuario.pdf)

## Qué es el informe

FLS Flotación es un informe de Power BI para seguir la base instalada de equipos de flotación en Chile y decidir a tiempo cuándo cambiar y pedir cada repuesto. Reúne en un solo recorrido la flota, el stock, el desgaste, los sensores, el pronóstico y la agenda de mantenciones.

**Para quién es:** jefaturas de servicio, planificación de mantención y logística de repuestos.

**Qué datos usa:** todos los datos son **sintéticos** (100 equipos, 12 faenas, 29 repuestos y 100 mantenciones). Sirven para demostrar el funcionamiento; no representan equipos ni clientes reales.

**Qué puedes hacer:**

- Ver el estado de cada equipo y su repuesto crítico.
- Revisar stock en pañol, en el CD de Santiago y en fábrica, y las órdenes en tránsito.
- Simular el desgaste de un repuesto con distinta abrasividad y carga.
- Comparar un equipo con su gemelo digital y revisar su modelo 3D.
- Vigilar los sensores de toda la flota.
- Estimar la vida remanente con incertidumbre y la fecha para pedir el repuesto.
- Ver y filtrar el calendario de mantenciones.

## Cómo moverse

El informe se recorre con el menú de arriba y con botones de salto que te llevan directo a otra hoja con el equipo ya elegido.

| Elemento | Dónde está | Qué hace |
| --- | --- | --- |
| Carátula | Primera hoja | Presenta el informe. «Comenzar el recorrido» abre Base Instalada |
| Menú de hojas | Fila de pestañas bajo el título | Cambia de hoja. La pestaña activa se ve resaltada |
| ☀ / ☾ | Arriba a la derecha | Cambia entre tema claro y oscuro en todas las hojas |
| 🖼 Carátula | Arriba a la derecha | Vuelve a la carátula |
| Etiqueta «Siguiendo» | Arriba al centro | Muestra el equipo elegido; la ✕ lo suelta |
| Botones de salto | Dentro de cada hoja | Abren otra hoja con el equipo elegido. Están grises hasta que eliges uno y se ponen azules |

En Power BI Desktop, para hacer clic en un botón mantén presionada la tecla **Ctrl**. En el informe publicado basta un clic.

## Seguir un equipo entre hojas

Al elegir un equipo, todas las hojas se quedan con él hasta que lo sueltes. Así puedes revisar su stock, su simulación, sus sensores y su mantención sin volver a buscarlo.

**Cómo elegirlo, según la hoja:**

| Hoja | Cómo se elige |
| --- | --- |
| Base Instalada | Clic en su fila de la tabla |
| Bodegas y Repuestos | Clic en un equipo de la lista «Equipos con este repuesto» |
| Dashboard Sensores | Clic en la tarjeta del equipo (se abre su detalle) |
| Pronóstico | Elegirlo en la lista EQUIPO |
| Agenda | Botón «◎ Elegir este equipo» en su tarjeta |

**Cómo saber cuál está elegido:** arriba al centro aparece **«◎ Siguiendo: FLS-CL-…»**.

**Cómo soltarlo:** haz clic en la **✕** de esa etiqueta, en cualquier hoja. Todas vuelven a mostrar la flota completa y en Base Instalada no queda ninguna fila marcada.

**Qué hace cada hoja con el equipo elegido:**

- **Agenda:** salta al mes y al día de su mantención y muestra solo sus filas.
- **Sensores:** muestra solo ese equipo con su detalle abierto. Si lo elegiste ahí mismo, sigues viendo los 100.
- **Simulador, Gemelo y Pronóstico:** cargan ese equipo y su repuesto. El Simulador parte de 0 cada vez que cambia el equipo.
- **Base Instalada:** marca su fila y muestra su ficha.

## Hoja por hoja

### Base Instalada Chile

Muestra los 100 equipos, dónde están y en qué estado.

- **Totales de arriba:** equipos en total, en estado normal, en alerta preventiva y en mantención.
- **Mapa de faenas:** clic en una faena para filtrar la flota y ver su contrato; con Ctrl eliges varias. «Ver Todas» quita el filtro.
- **Contratos de servicio:** sin faena elegida, cuántas faenas tienen contrato y de qué nivel (Platinum, Gold o Silver). Al elegir una faena en el mapa, el panel pasa a «Contrato de servicio · faena» y muestra su nivel y los compromisos del contrato: respuesta a falla crítica, resolución, entrega de repuesto crítico, disponibilidad de repuestos, stock de seguridad en pañol, visitas preventivas, soporte, vigencia, cumplimiento del SLA en los últimos 12 meses y equipos cubiertos.
- **Tabla de flota:** busca por PN, equipo, faena o mineral y filtra por mineral o estado. Clic en una fila elige el equipo.
- **Ficha técnica:** foto o esquema del equipo («Ver esquema» / «Ver foto»), su repuesto, el stock en cada nodo y su próxima mantención («Ver en agenda»).
- **Saltos:** «↗ Simular FLS-…» sobre la tabla, y abajo Ver pronóstico, Ver gemelo digital, Ver repuestos en Bodega y Simular desgaste en Predict+.

### Bodegas y Repuestos

Muestra el stock de los 29 repuestos y cómo avanzan las órdenes. Tiene dos vistas, que se cambian con los botones de arriba.

- **Inventario consolidado:** tabla de repuestos con stock en pañol, CD Santiago y plazo de fábrica. Clic en un repuesto abre su **ficha logística**, con la lista de equipos que lo usan. Elige uno y presiona **«↗ Simular en Predict+»**.
- **Flujo de abastecimiento:** las órdenes en cinco columnas, de Planta FLS al pañol de la faena. «Solo atrasadas» filtra las vencidas y «Nueva muestra» genera otro escenario.

### Simulador Predict+

Simula cómo se desgasta un repuesto y cuándo hay que reponerlo.

- Arriba eliges **equipo**, **repuesto** y **escenario de stock**: A (pañol), B (CD Santiago) o C (sin stock, fábrica).
- La **fórmula** muestra los días efectivos: vida base ÷ (abrasividad × carga).
- La **curva de desgaste** marca el tiempo restante y los plazos de cada nodo.
- Mueve **Abrasividad** y **Carga** para ver cómo cambia la vida útil.
- **Iniciar animación** avanza los días; «+10d» salta diez días y puedes cambiar la velocidad. Al cambiar de equipo o repuesto, la simulación vuelve a 0.
- A la derecha: estado del inventario, la **decisión automática** (operación normal o pedir) y la bitácora.

### Gemelo Digital

Compara el equipo real con su gemelo: lo que debería medir si todo estuviera bien.

- Ajusta las **condiciones de operación** (alimentación, flujo de aire, dosis de colector) y la escala de tiempo.
- **Falla en el activo real:** inyecta una falla que el gemelo no conoce, para ver cómo aparece la diferencia.
- **Vista:** esquema animado o modelo 3D. **«Detalle Modelo 3D»** abre la vista de despiece.
- **Diferencia real − gemelo:** tabla y gráficos que detectan anomalías.
- **Datos reales de sensores:** carga un CSV con columnas fecha, potencia y vibración (separadas por punto y coma; fechas dd-mm-aaaa o aaaa-mm-dd). Calcula la desviación, la tendencia y los días al umbral de alarma.
- **Impacto económico:** compara intervenir a tiempo con esperar la falla. Los supuestos se pueden editar.

### Detalle Modelo 3D

Muestra el equipo pieza por pieza para preparar una lista de repuestos.

- A la izquierda, el árbol de partes. Marca las casillas para agregar piezas a la lista de mantención.
- Abajo: despiece, corte por eje, Rayos X, Malla, Aristas, Aislar, Sensores, Girar y Vista inicial.
- «Cerrar ✕» vuelve a Gemelo Digital.

### Dashboard Sensores

Vigila los 5 sensores de cada uno de los 100 equipos, con datos que avanzan solos.

- **Totales por estado** (normal, advertencia, alarma): clic en uno filtra las tarjetas.
- **Filtros:** faena, modelo, estado, búsqueda y orden. El mapa también filtra por faena.
- **Tarjetas:** una por equipo, con salud, sensores y minigráficos. Clic en una abre su **detalle**: gráficos de 120 minutos y la opción de forzar una falla.
- Con el detalle abierto se encienden **«Ver en Gemelo digital»** y **«Ver en Base instalada»**, abajo a la derecha.
- «Pausar» detiene la simulación en vivo.

### Pronóstico

Estima la vida remanente con incertidumbre: entrega un rango de fechas, no un solo número.

- Elige el **equipo** y ajusta los **supuestos** (abrasividad, carga, variabilidad, nivel de servicio y otros).
- Modelo **Monte Carlo** o **Proceso Gamma**, número de simulaciones y horizonte.
- **Indicadores:** vida remanente P10, P50 y P90 (escenarios desfavorable, central y favorable), regla simple, probabilidad de falla a 30, 60 y 90 días, y **«Pedir antes del»**.
- **Gráficos:** banda de tiempo restante, distribución de la vida y probabilidad acumulada de falla.
- **Cuándo pedir, según el nodo**, y la **demanda esperada** de repuestos de toda la flota.

### Agenda mantenciones

Programación de cambios de repuesto, calculada desde el pronóstico (escenario prudente, menos 5 días, en día hábil).

- **Filtros:** búsqueda, faena, equipo y prioridad. «Limpiar filtros» los quita.
- **Totales:** mantenciones programadas, próximos 30 días, urgentes y pedidos atrasados.
- **Calendario:** colores por prioridad: Urgente (7 días o menos), Próxima (30 días o menos) y Planificada. Clic en un día muestra sus mantenciones a la derecha.
- **Panel del día:** «◎ Elegir este equipo» y luego Ver equipo, Simular, Bodega o Pronóstico.
- **Carga por mes:** clic en un mes lleva el calendario a ese mes.
- **Programa de mantenciones:** la lista completa; clic en una fila la marca en el calendario.

## Recorridos típicos

### De una alarma a la mantención

1. En **Dashboard Sensores**, haz clic en «Alarma» para ver solo los equipos con alarma.
2. Abre la tarjeta del equipo. Revisa qué sensor está fuera de rango en su detalle.
3. Presiona **«Ver en Gemelo digital»**. Compara el real con el gemelo y revisa el impacto económico.
4. Usa **«Detalle Modelo 3D»** para ver la pieza afectada y armar la lista de repuestos.
5. Ve a **Agenda**: el calendario salta a la mantención de ese equipo.
6. Cuando termines, suelta el equipo con la **✕** de «Siguiendo».

### Decidir cuándo pedir un repuesto

1. En **Base Instalada**, elige un equipo en alerta preventiva.
2. Presiona **«Ver pronóstico»**. Mira «Pedir antes del» y el riesgo de cada nodo.
3. Presiona **«Ver repuestos en Bodega»** desde Base Instalada para revisar el stock en pañol y en el CD.
4. En el **Simulador**, prueba qué pasa si sube la abrasividad o si no hay stock en el pañol (escenario B o C).
5. Confirma la fecha en la **Agenda**.

### Revisar la carga de trabajo del mes

1. En **Agenda**, filtra por faena o prioridad.
2. En «Carga de mantenciones por mes», haz clic en el mes.
3. Recorre los días del calendario y revisa los pedidos atrasados en el programa de abajo.

## Preguntas frecuentes y limitaciones

**«Exportar a Excel» dice «Descarga no disponible».** Tu organización tiene bloqueadas las descargas desde visuales personalizados. Un administrador de Power BI debe activar «Allow downloads from custom visuals» en la configuración del inquilino. No se arregla desde el informe.

**Un botón de salto está gris.** Todavía no hay un equipo elegido. Elige uno y el botón se pone azul.

**La hoja muestra un solo equipo y quiero ver todos.** Hay un equipo en seguimiento. Suéltalo con la ✕ de «Siguiendo».

**«Despachar» y «Recibir» no hacen nada.** Es intencional: Power BI muestra datos, pero no los modifica. Están como referencia del flujo.

**Las fechas de la Agenda no cambian de un día a otro.** Los días y las prioridades se calculan al actualizar el modelo. En el servicio debe haber una actualización programada diaria.

**El calendario para importar es un CSV y no un .ics.** Power BI no permite descargar archivos .ics desde un visual. El CSV se importa en Outlook o Google Calendar.

**¿Los números son reales?** No. Todos los datos son sintéticos, generados para la demostración.

**En Power BI Desktop va más lento que publicado.** Es normal: Desktop y el equipo donde corre influyen más que el informe. La versión publicada responde más rápido.
