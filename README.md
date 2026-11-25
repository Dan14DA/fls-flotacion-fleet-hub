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

## Cómo ejecutarlo

1. Abrir `index.html` en Chrome o Edge.
2. O desplegarlo en Netlify: conectar este repositorio, sin comando de build y con directorio de publicación `.` (ya configurado en `netlify.toml`).

Hoy el archivo carga Tailwind, three.js, xlsx, Font Awesome y las fuentes de Google desde internet. Ver la hoja de ruta.

## Estructura del repositorio

```
index.html                       La aplicación completa
netlify.toml                     Configuración de despliegue (y noindex)
NOTICE.md                        Aviso: prototipo con datos simulados, marcas de terceros
docs/arquitectura.md             Arquitectura actual y objetivo (fase 2)
docs/sensores.md                 Sensores, variables y umbrales por equipo
docs/fase2-base-de-datos.sql     Esquema propuesto de la base de datos (Supabase/Postgres)
docs/CHANGELOG.md                Historial de versiones
```

## Hoja de ruta

- [x] **Fase 1.** Aplicación con datos simulados en el navegador: base instalada, bodegas, gemelos digitales 3D, pronóstico, agenda y dashboard de sensores.
- [ ] **Recursos locales.** Incluir en el repositorio las librerías (three.js, xlsx, Font Awesome, fuentes) y compilar Tailwind, para que funcione sin internet.
- [ ] **Capa de datos.** Separar la simulación del dashboard en un «proveedor de datos» intercambiable.
- [ ] **Fase 2, solo si se aprueba pasar a producción.** Base de datos en Supabase con las tablas de [docs/fase2-base-de-datos.sql](docs/fase2-base-de-datos.sql), simulador de sensores (Colab o tarea programada) que escribe en ella, y el HTML leyendo desde la API.
- [ ] **Calibración con datos reales** de una planta: etiquetas de sensores, frecuencia de lectura, calidad de dato y validación con ingeniería de proceso.

## Autor

Danny Contreras · Santiago, Chile.
