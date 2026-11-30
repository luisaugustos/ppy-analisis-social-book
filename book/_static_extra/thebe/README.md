# Thebe y Thebe Lite (copia local)

Copia sin modificar de los paquetes npm `thebe@0.9.3` y `thebe-lite@0.5.0`
(Executable Books, licencia BSD-3-Clause), sin los ficheros `.map`.

Thebe Lite debe servirse desde el mismo dominio que el libro: el navegador no
permite crear su *web worker* desde un CDN externo.

`book/_static/custom.js` carga estos ficheros al pulsar «Activar Python
interactivo». Pyodide y los paquetes de Python se descargan de jsDelivr/PyPI
la primera vez que se activa.
