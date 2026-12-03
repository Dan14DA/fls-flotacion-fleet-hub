# Manual de desarrollador · FLS Flotación (Power BI)

Versión 2026-12-03 · Danny Contreras · [Descargar en PDF](manual-de-desarrollador.pdf)

## Visión general y arquitectura

El informe es un proyecto **PBIP** (formato de carpetas de Power BI) que se genera por código: casi nada se edita a mano en Desktop. Un generador (`tools/build.js`) escribe las medidas, las hojas y los marcadores; dos visuales propios hacen lo que Power BI no trae.

Nace del prototipo HTML de la Fase 1 (`FLS - Flotación_v4.html`, incluido en esta carpeta): las fórmulas del simulador, el gemelo y el pronóstico se tomaron de ahí y se verificaron contra el original.

![Arquitectura: del prototipo y el generador a Power BI](img/arquitectura.png)

El prototipo aporta las fórmulas; el generador escribe el modelo y las hojas, y el código de los visuales se compila e instala aparte. Power BI solo lee lo que queda en disco.

| Pieza | Qué es | Dónde vive |
| --- | --- | --- |
| Modelo semántico | 19 tablas con datos fijos, relaciones y unas 100 medidas | `FLS-Flotacion.SemanticModel/` (TMDL) |
| Medidas HTML | Medidas que devuelven HTML y se dibujan con el visual HTML Content | Carpeta `HTML` de `_Medidas` |
| FLS Flota Interactiva | Visual propio con 24 modos: tablas, mapa, calendario, sensores, pronóstico, simulador, seguimiento | `visuals/FlotaInteractiva/` |
| FLS Gemelo Digital | Visual propio con three.js para el gemelo y el detalle 3D | `visuals/GemeloDigital/` |

**Por qué visuales propios:** las tablas filtrables con muchos estados, el calendario, el pronóstico Monte Carlo, la animación y el 3D no se pueden hacer con medidas HTML (no ejecutan código) ni con visuales nativos. El gemelo está aparte para no cargar three.js en las demás hojas.

**Versiones actuales:** Flota Interactiva 1.23.0.0, Gemelo Digital 1.1.3.0, API de visuales 5.11.1, pbiviz 7.2.1, Node 24.

## Estructura de carpetas

Todo está en la carpeta `powerbi/` del repositorio. Lo que se edita es `tools/` y `visuals/*/src`; el informe y el modelo los escribe el generador.

```
powerbi/
  FLS-Flotacion.pbip                 abre el proyecto en Power BI Desktop
  FLS - Flotación_v4.html            prototipo del que se generó el informe (fuente de fórmulas y textos)
  FLS-Flotacion.Report/              hojas, visuales, marcadores (PBIR)
    CustomVisuals/<guid>/            visuales propios ya compilados e instalados
  FLS-Flotacion.SemanticModel/       modelo (TMDL) y diagramLayout.json
  visuals/FlotaInteractiva/          código del visual de flota
  visuals/GemeloDigital/             código del visual del gemelo
  tools/                             generador, parches y herramientas
    harness/                         páginas de prueba y servidor local
    vista/                           vista previa con datos reales y rendimiento
    data/                            datos fijos (sensores, agenda)
  pruebas/                           CSV de ejemplo para el gemelo
  docs/                              manuales (Markdown y PDF)
```

`powerbi/FLS - Flotación_v4.html` es la versión del prototipo de la que se generó el informe; los scripts de `tools/` la leen con ese nombre. El `index.html` de la raíz puede ser más nuevo: si se usa en su lugar, revisa que los reemplazos de `gen_gemelo.js` y `build.js` sigan encontrando sus textos.

**Archivos clave de `tools/`:**

| Archivo | Para qué |
| --- | --- |
| `build.js` | Generador principal: medidas, hojas, visuales, marcadores y tabla `Tema` |
| `botones_paginas.js` | Botones y visuales que se agregan a las hojas protegidas |
| `patch27_seguimiento.js` | Etiquetas de seguimiento y relaciones (lo llama `build.js`) |
| `patch29_gemelo.js` | Instala el paquete más reciente del Gemelo y lo registra |
| `gen_gemelo.js` | Genera el código del Gemelo a partir del HTML original |
| `gem_build.sh` | Genera, compila y copia el Gemelo a las páginas de prueba |
| `diagrama.js` | Ordena la vista de modelo |
| `reabrir_pbi.ps1` | Cierra Desktop sin guardar y vuelve a abrir el informe |
| `compara.js` | Compara las hojas protegidas con un respaldo |
| `patchNN_*.js` | Historial de cambios; cada uno se aplica una sola vez |

## Modelo semántico

El modelo pesa 2,7 MB en memoria y tiene 19 tablas, todas con datos escritos en el propio modelo: tablas M con `#table(...)` o tablas calculadas en DAX. No hay conexión a bases de datos.

| Tema | Tablas | Origen |
| --- | --- | --- |
| Flota y faenas | `Flota` (100 equipos), `DimModelo`, `DimEquipo`, `DimFaena`, `ContratoFaena`, `DimSLA` | M |
| Repuestos | `DimRepuesto` (29), `Bodega`, `Transito` | M |
| Agenda | `Agenda` (100 mantenciones; fecha, días y prioridad se calculan con `TODAY()`) | M + columnas calculadas |
| Sensores | `SenEquipo`, `SenLectura` (500 filas: 100 equipos × 5 sensores) | DAX |
| Pronóstico | `PronEquipo` | DAX |
| Simulador | `SimEscenario`, `SimAvance`, `SimCarga`, `SimAbrasion` (opciones para filtrar) | DAX |
| Apoyo | `Tema` (☀ / ☾), `_Medidas` | DAX |

**Relaciones (11):** `Flota` se une a `DimModelo`, `DimRepuesto` y `DimFaena`; `DimRepuesto` a `DimEquipo`; `Bodega` y `Transito` a `DimRepuesto`; `ContratoFaena` a `DimFaena` y `DimSLA`; `SenLectura` a `SenEquipo`, y este a `DimFaena`; `Agenda` a `Flota` por `Tag`. Tres son de filtro en ambas direcciones: `Flota`→`DimRepuesto`, `Bodega`→`DimRepuesto` y `ContratoFaena`→`DimFaena`. Así el equipo seguido llega a su repuesto, su stock y sus órdenes.

**Medidas (en `_Medidas`, por carpeta):**

| Carpeta | Cantidad | Contenido |
| --- | --- | --- |
| Tema | 49 | Colores por tema, textos para los visuales propios, equipo en seguimiento, colores de botones |
| HTML | 17 | Tarjetas, fichas y paneles dibujados con HTML |
| Simulador | 10 | Cálculos de vida útil y paneles del simulador |
| Flota, Bodega, Tránsito, SLA, Agenda | 23 | Totales e indicadores |

**Convenciones de nombres:**

- Las medidas que crea el generador empiezan con `HTML`, `Tema` o `Btn` seguido de un espacio. Cada vez que se ejecuta, `build.js` borra esas medidas y las vuelve a escribir, así que **un cambio a mano en ellas se pierde**.
- `Btn <estilo> Fill/Line/Text/Hover` dan los colores de los botones nativos según el tema.
- `Tema Texto <hoja>` devuelve «claro» u «oscuro» para cada visual propio; `Tema <hoja> Equipo` devuelve el equipo en seguimiento o «-».

La vista de modelo tiene un diagrama general y cinco por tema; `tools/diagrama.js` los regenera si se agregan tablas.

## Visuales propios

Los dos visuales son proyectos de TypeScript compilados con `pbiviz`. Un mismo visual se usa muchas veces en el informe: cada copia elige su **modo** en la propiedad de formato `vista.modo`.

### FLS Flota Interactiva

GUID `flotaInteractiva96CF46AD9F2A491C8DF074BEE36EFC3A`. Código en `src/visual.ts` (la mayor parte), `pronostico.ts`, `settings.ts` (lista de modos), `mapdata.ts` (mapa de Chile), `descarga.ts` y `xlsx.ts`.

| Modo | Hoja | Qué dibuja |
| --- | --- | --- |
| `mapa`, `tabla` | Base Instalada | Mapa de faenas y tabla de flota (filtran el informe) |
| `inventario`, `eqsku` | Bodegas | Inventario de repuestos; equipos que usan un repuesto |
| `simctl`, `simall` | Simulador | Selectores de equipo y repuesto; deslizadores y animación |
| `sensores` | Sensores | Panel completo de sensores, con simulación en vivo |
| `pronostico` | Pronóstico | Toda la hoja: Monte Carlo, gráficos y demanda |
| `calendario`, `dia`, `meses`, `programa`, `filtros`, `agexp` | Agenda | Calendario, panel del día, carga mensual, programa, filtros, exportar |
| `syncrx`, `syncrt`, `synctx`, `synccl` | Todas | Seguimiento de equipo (ver más abajo) |
| `buscar`, `simabr`, `simcar`, `simavc`, `simpar`, `simanim` | — | Modos antiguos que ya no se usan |

Los datos llegan como una tabla de **35 roles** (tag, modelo, faena, fecha, seg, tema…). Cada modo usa solo los suyos. El visual pide **como máximo 1.000 filas**.

### FLS Gemelo Digital

GUID `gemeloDigital4C1D7A90E2B84F6FA35D0C9B71E8F246`. Usa solo dos medidas: `Tema Gem Equipo` («tag|faena|TR|clave» o «-») y `Tema Texto Gem`. Tiene dos modos: el gemelo (por defecto) y `detalle` (hoja Detalle Modelo 3D).

- **No se editan a mano** `src/three_lib.js`, `datos3d.ts`, `gemelo.ts`, `detalle.ts` ni `style/detalle.less`: los genera `tools/gen_gemelo.js` desde el HTML original. Para cambiarlos, se edita el generador.
- Se editan a mano: `visual.ts`, `pagina_detalle.ts`, `util.ts`, `xlsx.ts`, `descarga.ts`, `style/visual.less` y `capabilities.json`.
- Pasa a la hoja de detalle el tipo de equipo que se estaba viendo, usando el almacenamiento local del visual.

### Compilar, versionar e instalar

1. **Instala dependencias** una vez: `npm install` dentro de `visuals/FlotaInteractiva`. El Gemelo usa las mismas: enlaza `visuals/GemeloDigital/node_modules` a la carpeta de FlotaInteractiva o ejecuta `npm install` también ahí.
2. **Sube la versión** en `pbiviz.json` (aparece dos veces). Si no cambia, Desktop puede seguir usando la anterior.
3. **Compila:** `npx pbiviz package` dentro de la carpeta del visual. Para el Gemelo, `sh tools/gem_build.sh`, que además lo regenera.
4. **Instala:** descomprime `dist/<GUID>.<versión>.pbiviz` en `FLS-Flotacion.Report/CustomVisuals/<GUID>/`, borrando antes lo que había. Para el Gemelo basta `node tools/patch29_gemelo.js`.
5. Ejecuta `node tools/build.js` y reabre Power BI.

Ambos visuales piden el permiso de descargas (`ExportContent`); el Gemelo, además, almacenamiento local.

## Ciclo de trabajo

Cada cambio se hace en los archivos, se prueba fuera de Power BI y solo después se instala y se mira en Desktop.

1. **Revisa si Desktop guardó algo.** Si alguien guardó en Desktop, los archivos pueden tener cambios hechos a mano. Compáralos con el último respaldo antes de regenerar.
2. **Respalda:** copia `FLS-Flotacion.Report` y `FLS-Flotacion.SemanticModel` a `_bak_MMDD_HHMM` (estas carpetas no se suben al repositorio).
3. **Haz el cambio:**
    - Medidas, hojas y marcadores: en `tools/build.js`.
    - Lo que va en Base Instalada o Bodegas: en `tools/botones_paginas.js`.
    - Comportamiento de un visual: en `visuals/*/src`.
    - Para cambios grandes, escribe un parche `tools/patchNN_nombre.js` que reemplace cada texto exigiendo que aparezca exactamente una vez, y que no haga nada si ya se aplicó.
4. **Compila y prueba** el visual en las páginas de prueba (ver Pruebas).
5. **Instala** el visual y ejecuta `node tools/build.js`. Este también ejecuta `botones_paginas.js` y `patch27_seguimiento.js`.
6. **Compara** las hojas protegidas: `node tools/compara.js _bak_MMDD_HHMM`. Solo deben aparecer los cambios que buscabas.
7. **Reabre Power BI:** `powershell -ExecutionPolicy Bypass -File tools\reabrir_pbi.ps1`. Cierra sin guardar y vuelve a abrir en unos 20 segundos.
8. **Revisa en Desktop.** Si está bien, guárdalo ahí; si no, ciérralo sin guardar.

**Importante:** mientras haya cambios en disco que Desktop todavía no cargó, **no guardes en Desktop**. Guardar escribe encima la versión antigua que tiene en memoria.

**Comandos largos:** en la terminal de Windows, los textos largos con comillas dentro de un solo comando suelen fallar. Escribe el script en un archivo y ejecútalo.

## Seguimiento de equipo y botones de salto

El equipo elegido viaja entre hojas como un **filtro sincronizado** sobre `Flota[Tag]`, en el grupo de sincronización `Equipo`. Los visuales no pueden hablarse entre sí; solo pueden filtrarse, así que todo el mecanismo está hecho de filtros.

**La etiqueta de cada hoja** es un visual Flota Interactiva con un solo campo, `Flota[Tag]`: con dos o más campos, Power BI apaga la sincronización.

- `syncrx` solo muestra el equipo y su ✕ (Simulador, Gemelo, Detalle 3D, Base Instalada).
- `syncrt` además **publica**: si algo de su hoja deja una sola fila de `Flota`, pone ese equipo en el grupo (Bodegas, Pronóstico, Agenda, Sensores).

**Elegir dentro de una hoja** (tarjeta de Agenda, lista de Bodegas, tarjeta de Sensores, lista de Pronóstico): el visual aplica un filtro breve sobre `Flota[Tag]` y lo retira a los 1,5 segundos. En ese momento la etiqueta `syncrt` ve una sola fila y lo publica. En Bodegas, las interacciones están puestas en «No filtrar» para que la etiqueta reciba solo lo que viene de la lista.

**Base Instalada** necesita más piezas, porque su tabla tiene 14 campos y no puede estar en el grupo:

- **Emisor** (`synctx`, oculto detrás de la tabla): lee la fila elegida y la publica.
- **Limpiador** (`synccl`, fuera del grupo): cuando la ✕ suelta el equipo en otra hoja, el emisor publica «·» (un valor que no es de ningún equipo). El limpiador queda sin filas y filtra la tabla con «·», la tabla suelta su fila y el emisor publica vacío. Al final el limpiador retira su filtro.
- **Al llegar** con un equipo elegido en otra hoja, el emisor no lo pisa: el limpiador filtra la tabla un momento con ese equipo y la tabla marca su fila.

**Cómo lo recibe cada hoja:** con medidas `Tema <hoja> Equipo` que usan `HASONEVALUE(Flota[Tag])`. En Sensores la medida necesita `REMOVEFILTERS(DimFaena)`; sin eso, cada fila veía solo los equipos de su faena. La Agenda se filtra por la relación `Agenda`→`Flota`.

**Contrato por faena:** el mapa de Base Instalada filtra `Flota[Tag]`, no `DimFaena`. Por eso la medida `HTML Panel SLA` toma la faena desde `Flota[Faena]` y busca su contrato con `LOOKUPVALUE` en `ContratoFaena`.

**Botones de salto:** son botones nativos con navegación a otra página, porque un visual propio no puede cambiar de hoja. Sus colores salen de las medidas `Btn go Fill/Line/Text/Hover` (azul con un equipo elegido, gris sin él) y su texto, de `Btn Simular Texto` y `Btn Simular SKU Texto`.

**Simulador:** la medida `Tema Sim Equipo` («tag|sku») llega al modo `simall`. Cuando cambia, el visual devuelve el avance a 0 y conserva la abrasividad y la carga.

## Pruebas

Todo se prueba fuera de Power BI antes de instalarlo, porque cada vuelta por Desktop cuesta varios minutos y no deja ver lo que pasa dentro de un visual.

### Páginas de prueba (`tools/harness`)

Cargan el visual compilado con datos simulados e imitan lo que hace Power BI (filtros, retrasos, hojas). Se abren desde un servidor local: `python tools/harness/srv.py` (puerto 8766) y luego `http://localhost:8766/tools/harness/<página>`. Antes copia `visual.js` y `visual.css` desde `visuals/FlotaInteractiva/.tmp/drop/`; el Gemelo lo copia `gem_build.sh`.

| Página | Qué prueba |
| --- | --- |
| `harness3` | Sensores; `SEG` simula el equipo seguido |
| `harness4` | Etiquetas, emisor, selector del simulador e inventario |
| `harness5` | Pronóstico; `compara()` lo contrasta con las fórmulas del HTML original |
| `harness6` | Gemelo; `?modo=detalle` para el detalle 3D |
| `harness7` | Seguimiento entre Base Instalada y otra hoja (✕, ida y vuelta, clics rápidos) |
| `harness8` | Descargas; `BLOQ = true` simula el bloqueo del administrador |
| `harness9` | Botones de salto: tabla, panel del día y equipos del repuesto |
| `harness10` | Agenda completa con seguimiento |
| `harness11` | Sensores con su etiqueta, con retrasos al azar |
| `harness12` | Avance y animación del Simulador; `LENTO` simula a Power BI lento |

### Vista previa con datos reales (`tools/vista`)

Dibuja cualquier hoja completa con las posiciones del informe, los visuales reales y los datos que calcula el modelo abierto en Desktop. Las consultas son solo de lectura.

1. `node 1_consultas.js` arma las consultas con las medidas **de los archivos** (así se revisa antes de instalar).
2. `powershell -File 2_ejecutar.ps1` las ejecuta contra Desktop.
3. Abre `hoja.html?p=<n>&t=claro` (`bm=06` = vista de inventario de Bodegas; `clic=<selector>` hace un clic antes).
4. `node 3_capturas.js` saca capturas de todas las hojas en los dos temas y deja `datos/revision.json`: textos cortados, textos de menos de 12 px y contraste bajo.

### Otras herramientas

- `compara.js`: diferencias de contenido (no de formato) en las hojas protegidas e interacciones rotas o repetidas.
- `rendimiento.ps1` y `rendimiento_dibujo.js`: tiempos de consulta en frío y en caliente, dibujo de cada hoja y crecimiento con 10 y 50 veces más filas.
- `analiza_grabacion.js`: resume un archivo del Analizador de rendimiento de Desktop por acción y por visual.

## Reglas y trampas conocidas

Cada una de estas reglas salió de un error real del proyecto.

### Hojas y diseño

- **Hojas protegidas:** Carátula, Base Instalada y Bodegas se terminaron a mano en Desktop. `build.js` no las reescribe; solo se les agregan visuales desde `botones_paginas.js` y `patch27_seguimiento.js`. Después de cada cambio, revisa con `compara.js`.
- **Sin botones que repitan el menú de arriba.** Los botones de cada hoja llevan a otra hoja con el equipo elegido; nunca son un atajo más al menú.
- **Textos legibles:** entre 12 y 14,4 px como mínimo.
- **Margen del tema:** el tema del informe agrega 14/16/16/16 px de margen. Un visual bajo, como una etiqueta o una barra de botones, necesita margen propio (`padd()` en `build.js`) o se recorta.

### Medidas

- **Las medidas con prefijo `HTML`, `Tema` o `Btn` se regeneran** en cada ejecución de `build.js`. Una nueva medida generada debe llevar uno de esos prefijos.
- **Toda medida que llega a un visual propio debe quedar vacía fuera de contexto:** `IF(COUNTROWS(<tabla>) > 0, ...)`. Si no, Power BI combina todas las filas posibles. Así falló `Agenda Total`: con `ALL(Agenda)` devolvía las 100 filas aunque hubiera un equipo en seguimiento.
- **Las medidas de tema** de un visual deben depender de su propia tabla de hechos.
- **Un visual no puede tener dos campos con el mismo nombre** de columna (`checkNat` en `build.js` lo detiene).

### Visuales propios

- **Sin `innerHTML`, sin `Math.random` y sin textos que empiecen con `http://`:** la revisión de seguridad de pbiviz los rechaza. Se usan `setHtml()` (con `DOMParser`), `azar()` (con `crypto`) y la dirección partida en dos textos.
- **Sube siempre la versión** antes de instalar.
- **Grupo de sincronización con un solo campo**, o Power BI lo desactiva sin avisar.
- **Descargas:** Power BI solo acepta xlsx (como base64), csv, json, txt, pdf y xml. No acepta .ics ni imágenes.
- **Hasta 1.000 filas** por visual: con más datos, se recortan sin aviso.

### Desktop y datos

- **No guardes en Desktop** si hay cambios en disco que todavía no cargó.
- Las columnas de `Agenda` usan `TODAY()`: solo cambian al actualizar el modelo.
- Tras reabrir Desktop, la primera consulta externa al modelo puede fallar; basta con repetirla.

## Publicar y pasar a producción

Publicado en el servicio, el informe responde más rápido que en Desktop. Para usarlo en producción faltan los datos reales y algunos ajustes de escala.

### Al publicar

- **Actualización diaria programada:** sin ella, las fechas y prioridades de la Agenda no avanzan. Los datos están dentro del modelo, así que no se necesita puerta de enlace.
- **Permisos de la organización:** el administrador debe permitir visuales propios sin certificar y, para exportar, «Allow downloads from custom visuals».
- **Compartir:** quien vea el informe necesita acceso y la licencia que exija la organización. No uses «Publicar en la web»: lo deja abierto en internet.

### Datos reales

- Reemplaza el origen de cada tabla M (`#table(...)`) por la fuente real (Excel, SQL u otra), **conservando los nombres de tablas y columnas**. Así las medidas y los visuales siguen funcionando.
- `SenEquipo`, `SenLectura` y `PronEquipo` hoy se calculan en DAX con datos sintéticos. En producción deben venir del historiador de sensores, ya resumidos (no cada lectura).
- Mantén la clave `Tag` igual en todas las tablas: el seguimiento depende de ella.

### Escala

- **Más de 1.000 equipos, o más de 200 en Sensores:** sube el límite de filas en `capabilities.json` (hasta 30.000) o usa `fetchMoreData`, y avisa en pantalla si algo se recorta.
- **Tablas grandes:** los modos `tabla` y `programa` dibujan todas las filas. Con 5.000 filas tardan cerca de 2 segundos; hay que dibujar solo las filas visibles.
- **Conexión directa (DirectQuery):** cada clic consultaría la base varias veces. Conviene importar con actualización programada.
- **Animación del Simulador:** cada cuadro hace que Power BI repase los 22 visuales de la hoja. Para que sea fluida, la curva y los indicadores deben ir dentro del mismo visual de la animación.

### Próximos pasos posibles

- **Otros países (Perú, Brasil):** columna de país y filtro, mapas por país, centros de distribución por país y textos sin «Chile» fijo.
- **Acciones reales** (Despachar, Recibir): Power BI no modifica datos. Requieren Power Apps dentro del informe o una aplicación web aparte.
- **Aplicación web:** el prototipo HTML puede ser la base de una aplicación operativa, con datos reales, usuarios y servidor.
