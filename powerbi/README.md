# FLS Flotación · Fase 2: informe en Power BI

El prototipo HTML de la Fase 1, llevado a un informe de **Power BI** con 9 hojas: carátula, base instalada, bodegas, simulador, gemelo digital con detalle 3D, sensores, pronóstico y agenda de mantenciones. Usa los mismos datos sintéticos y las mismas fórmulas, verificadas contra el original.

> Prototipo con datos simulados. Las marcas y nombres de terceros se usan solo como referencia; ver [NOTICE.md](../NOTICE.md).

## Manuales

| Manual | Para quién | Leer | Descargar |
| --- | --- | --- | --- |
| Manual de usuario | Quien usa el informe | [Markdown](docs/manual-de-usuario.md) | [PDF](docs/manual-de-usuario.pdf) |
| Manual de desarrollador | Quien lo mantiene o lo extiende | [Markdown](docs/manual-de-desarrollador.md) | [PDF](docs/manual-de-desarrollador.pdf) |

## Abrir el informe

1. Descarga o clona el repositorio.
2. Abre `powerbi/FLS-Flotacion.pbip` con **Power BI Desktop** (formato de proyecto PBIP).
3. Si Desktop pregunta por los visuales propios, permítelos: vienen compilados dentro del informe.

No necesita conexión a bases de datos: los datos están dentro del modelo.

## Qué trae

- **Seguimiento de un equipo entre hojas:** se elige una vez y todas las hojas se quedan con él.
- **Botones de salto** que llevan a otra hoja con el equipo ya elegido.
- **Dos visuales propios** en TypeScript: *FLS Flota Interactiva* (tablas, mapa, calendario, sensores, pronóstico, simulador) y *FLS Gemelo Digital* (three.js).
- **Contrato de servicio por faena**, con niveles Platinum, Gold y Silver.
- **Tema claro y oscuro** en todas las hojas.

## Estructura

```
powerbi/
  FLS-Flotacion.pbip              proyecto de Power BI
  FLS-Flotacion.Report/           hojas y visuales (PBIR)
  FLS-Flotacion.SemanticModel/    modelo (TMDL)
  visuals/                        código de los dos visuales propios
  tools/                          generador, pruebas y herramientas
  pruebas/                        CSV de ejemplo para el gemelo
  docs/                           manuales en Markdown y PDF
```

El detalle de cada parte está en el [manual de desarrollador](docs/manual-de-desarrollador.md).

## Limitaciones conocidas

- **Descargas:** los botones de exportar necesitan que el administrador de Power BI active «Allow downloads from custom visuals».
- **Despachar y Recibir:** no modifican datos; Power BI solo muestra información.
- **Fechas de la Agenda:** avanzan solo al actualizar el modelo; publicado, conviene una actualización diaria programada.
- **Escala:** los visuales propios leen hasta 1.000 filas; con más equipos hay que ampliar ese límite.
