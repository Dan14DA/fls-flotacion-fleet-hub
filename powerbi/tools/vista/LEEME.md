# Vista previa de las hojas
Rendimiento: tras `1_consultas.js`, `rendimiento.ps1` mide las consultas (necesita datos/consultas_r.json = [{k,q}]) y `rendimiento_dibujo.js` el dibujo y el crecimiento con mas filas.
Con Power BI Desktop abierto: `node 1_consultas.js`, `powershell -File 2_ejecutar.ps1`, servidor `python ../harness/srv.py`, abrir `http://localhost:8766/tools/vista/hoja.html?p=1&t=claro`. Luego `node 3_capturas.js [paginas] [bm=06]` saca capturas y `datos/revision.json`. En la consola: `revisa()` (cortes, textos chicos, contraste) y `grandes()`.
Usa las medidas de los archivos, no las de Desktop.
