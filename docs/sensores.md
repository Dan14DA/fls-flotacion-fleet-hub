# Sensores y variables por equipo / Sensors and variables per equipment

Generado a partir de las definiciones del gemelo digital en `index.html` (`TWS`). Los umbrales son **estimaciones de prototipo**, no valores calibrados con datos de planta.  
Generated from the digital twin definitions in `index.html` (`TWS`). Thresholds are **prototype estimates**, not calibrated with plant data.

**Cómo se evalúa un sensor / How a sensor is evaluated:** se compara el valor *real* con el valor *esperado* del gemelo. Si la desviación absoluta supera la tolerancia de **advertencia** el estado es Advertencia; si supera la de **alarma**, Alarma. Donde existe un **límite absoluto**, valores sobre el límite son Alarma y sobre el 92 % del límite, Advertencia.  
The *real* value is compared with the twin's *expected* value. Absolute deviation above the **warning** tolerance gives Warning; above the **alarm** tolerance, Alarm. Where an **absolute limit** exists, values above it are Alarm and above 92 % of it, Warning.

## Celda de flotación autoaspirada WEMCO II (`wemco_ii`)

**Variables de entrada / Inputs**

| Código | Variable | Mín | Máx | Valor base | Unidad |
|---|---|---|---|---|---|
| `feed` | Alimentación | 800 | 2400 | 1600 | t/h |
| `air` | Flujo de aire | 20 | 60 | 40 | m³/min |
| `dose` | Dosis de colector | 10 | 40 | 25 | g/t |

**Sensores / Sensors**

| Código | Sensor | Unidad | Decimales | Tolerancia advertencia | Tolerancia alarma | Límite absoluto |
|---|---|---|---|---|---|---|
| `pw` | Potencia agitadores | kW | 0 | ±15 | ±40 | 300 |
| `rec` | Recuperación | % | 1 | ±2 | ±5 | — |
| `ley` | Ley de concentrado | % Cu | 1 | ±1 | ±2.5 | — |
| `nivel` | Nivel de espuma | cm | 1 | ±4 | ±9 | — |
| `vib` | Vibración agitador | mm/s | 1 | ±.8 | ±2 | 7 |

## Sistema de flotación por aire forzado nextSTEP (`forced_air`)

**Variables de entrada / Inputs**

| Código | Variable | Mín | Máx | Valor base | Unidad |
|---|---|---|---|---|---|
| `feed` | Alimentación | 1200 | 3200 | 2000 | t/h |
| `air` | Caudal de aire | 40 | 100 | 70 | m³/min |
| `dose` | Dosis de colector | 10 | 40 | 25 | g/t |

**Sensores / Sensors**

| Código | Sensor | Unidad | Decimales | Tolerancia advertencia | Tolerancia alarma | Límite absoluto |
|---|---|---|---|---|---|---|
| `pw` | Potencia agitadores | kW | 0 | ±15 | ±40 | 450 |
| `pa` | Presión de aire | kPa | 0 | ±4 | ±10 | — |
| `rec` | Recuperación | % | 1 | ±2 | ±5 | — |
| `ley` | Ley de concentrado | % Cu | 1 | ±1 | ±2.5 | — |
| `vib` | Vibración agitador | mm/s | 1 | ±.8 | ±2 | 7 |

## Sistema de flotación mixedROW (`mixed_row`)

**Variables de entrada / Inputs**

| Código | Variable | Mín | Máx | Valor base | Unidad |
|---|---|---|---|---|---|
| `feed` | Alimentación | 1000 | 2800 | 1800 | t/h |
| `air` | Flujo de aire | 30 | 80 | 55 | m³/min |
| `dose` | Dosis de colector | 10 | 40 | 25 | g/t |

**Sensores / Sensors**

| Código | Sensor | Unidad | Decimales | Tolerancia advertencia | Tolerancia alarma | Límite absoluto |
|---|---|---|---|---|---|---|
| `pw` | Potencia agitadores | kW | 0 | ±15 | ±40 | 420 |
| `rec` | Recuperación | % | 1 | ±2 | ±5 | — |
| `ley` | Ley de concentrado | % Cu | 1 | ±1 | ±2.5 | — |
| `nivel` | Nivel de espuma | cm | 1 | ±4 | ±9 | — |
| `vib` | Vibración agitador | mm/s | 1 | ±.8 | ±2 | 7 |

## Celda de flotación en columna (`column_flotation`)

**Variables de entrada / Inputs**

| Código | Variable | Mín | Máx | Valor base | Unidad |
|---|---|---|---|---|---|
| `feed` | Alimentación | 100 | 500 | 300 | t/h |
| `air` | Caudal de aire | 20 | 80 | 45 | m³/h |
| `wash` | Agua de lavado | 20 | 100 | 60 | m³/h |

**Sensores / Sensors**

| Código | Sensor | Unidad | Decimales | Tolerancia advertencia | Tolerancia alarma | Límite absoluto |
|---|---|---|---|---|---|---|
| `pw` | Potencia bomba de recirculación | kW | 0 | ±5 | ±15 | 90 |
| `hold` | Holdup de aire | % | 1 | ±2 | ±5 | — |
| `rec` | Recuperación | % | 1 | ±2 | ±5 | — |
| `ley` | Ley de concentrado | % Cu | 1 | ±1 | ±2.5 | — |
| `vib` | Vibración de bomba | mm/s | 1 | ±.8 | ±2 | 6.5 |

## Celda de flotación REFLUX (`reflux`)

**Variables de entrada / Inputs**

| Código | Variable | Mín | Máx | Valor base | Unidad |
|---|---|---|---|---|---|
| `feed` | Alimentación | 40 | 160 | 100 | t/h |
| `fluid` | Agua de fluidización | 100 | 400 | 220 | m³/h |
| `air` | Flujo de aire | 20 | 70 | 40 | m³/min |

**Sensores / Sensors**

| Código | Sensor | Unidad | Decimales | Tolerancia advertencia | Tolerancia alarma | Límite absoluto |
|---|---|---|---|---|---|---|
| `pw` | Potencia bomba de fluidización | kW | 0 | ±8 | ±20 | 130 |
| `rec` | Recuperación | % | 1 | ±2 | ±5 | — |
| `ley` | Ley de concentrado | % Cu | 1 | ±1 | ±2.5 | — |
| `obs` | Obstrucción de lamelas | % | 1 | ±3 | ±8 | — |
| `vib` | Vibración bomba | mm/s | 1 | ±.8 | ±2 | 7 |

## Celda de flotación de partículas gruesas (coarseAIR) (`coarseair`)

**Variables de entrada / Inputs**

| Código | Variable | Mín | Máx | Valor base | Unidad |
|---|---|---|---|---|---|
| `feed` | Alimentación | 80 | 400 | 220 | t/h |
| `fluid` | Agua de fluidización | 100 | 400 | 200 | m³/h |
| `air` | Flujo de aire | 10 | 60 | 30 | m³/min |

**Sensores / Sensors**

| Código | Sensor | Unidad | Decimales | Tolerancia advertencia | Tolerancia alarma | Límite absoluto |
|---|---|---|---|---|---|---|
| `pw` | Potencia bomba de fluidización | kW | 0 | ±8 | ±20 | 140 |
| `rec` | Recuperación de gruesos | % | 1 | ±2 | ±5 | — |
| `ley` | Ley de concentrado | % Cu | 1 | ±1 | ±2.5 | — |
| `lecho` | Altura del lecho | cm | 1 | ±4 | ±9 | — |
| `vib` | Vibración bomba | mm/s | 1 | ±.8 | ±2 | 7 |

## Atricionador (`attrition_scrubber`)

**Variables de entrada / Inputs**

| Código | Variable | Mín | Máx | Valor base | Unidad |
|---|---|---|---|---|---|
| `feed` | Alimentación | 50 | 250 | 150 | t/h |
| `sol` | Porcentaje de sólidos | 55 | 80 | 68 | % |
| `rpm` | Velocidad de paletas | 60 | 140 | 100 | rpm |

**Sensores / Sensors**

| Código | Sensor | Unidad | Decimales | Tolerancia advertencia | Tolerancia alarma | Límite absoluto |
|---|---|---|---|---|---|---|
| `pw` | Potencia de atricionado | kW | 0 | ±15 | ±40 | 450 |
| `limp` | Eficiencia de limpieza | % | 1 | ±2 | ±5 | — |
| `p80` | P80 del producto | µm | 0 | ±10 | ±25 | — |
| `temp` | Temp. rodamientos | °C | 0 | ±6 | ±15 | 95 |
| `vib` | Vibración del eje | mm/s | 1 | ±.8 | ±2 | 7.5 |

## Variables derivadas (todos los equipos) / Derived variables (all equipment)

| Código | Variable | Regla de estado |
|---|---|---|
| `w` | Desgaste (%) | Advertencia ≥ 70 %, Alarma ≥ 90 % |
| `rul` | Vida restante (h) | Advertencia < 800 h, Alarma < 300 h |
| `h` | Horas operadas | — |
| `health` | Salud (pts) | 100 − 0,35 × desgaste − penalización por cercanía a límites absolutos |
