#!/bin/sh
# regenera, compila y copia el visual GemeloDigital a la pagina de prueba (harness6.html)
cd "$(dirname "$0")/.." && node tools/gen_gemelo.js && cd visuals/GemeloDigital && npx pbiviz package 2>&1 | grep -E "TS[0-9]+|completed success|ERROR in|no-" ; cp .tmp/drop/visual.js ../../tools/harness/gem.js; cp .tmp/drop/visual.css ../../tools/harness/gem.css
