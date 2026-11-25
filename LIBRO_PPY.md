# Libro de la asignatura PPY

Este proyecto TeachBook contiene el libro **Programación avanzada en Python aplicada al análisis social**.

## Qué hay en el menú del libro

| Parte | Carpeta | Cómo se edita |
| --- | --- | --- |
| Presentación, entorno, fuentes de datos, evaluación | `book/es/intro.md`, `book/es/00_entorno/`, `book/es/04_evaluacion/` | Directamente en los `.md` |
| Parte I · Repaso de Python | `book/es/01_repaso/*.ipynb` | Directamente en los notebooks (guardar con los resultados ejecutados) |
| Parte II · Análisis de datos sociales | `book/es/02_analisis/*.ipynb` | **No editar aquí**: se generan desde `ppy-analisis-social/_fuente/` |
| Parte III · Próximamente | `book/es/03_proximamente/intro.md` | Sustituir por los capítulos de enero |

## Regenerar la Parte II

Desde la carpeta `ppy-analisis-social` (repositorio de la asignatura):

```bash
uv run python scripts/descargar_datos.py             # sustituye datos simulados por reales donde es posible
uv run python scripts/construir_libro.py --ejecutar  # genera y ejecuta los capítulos
```

El script avisa de los ficheros de datos que siguen siendo simulados (ver `datos/ORIGEN.md`).

Los capítulos no dependen de ninguna librería propia: leen los ficheros de `datos/` con pandas, y los estudiantes escriben sus propias funciones.

## Cambios respecto a la plantilla

- **Solo español**: `book/_config_en.yml` está renombrado a `_config_en.yml.desactivado`. Para recuperar el inglés, devuélvele el nombre original.
- **Contenido de ejemplo oculto**: sigue en `book/es/`, pero comentado al final de `book/_toc_es.yml`. `only_build_toc_files: true` evita que se compile.
- **Slidev desactivado** en `teachbook.json` (`"slides": false`).
- **Acentos en el código**: `teachbook.json` incluye `"ascii_code_cells": false` y `scripts/check_encoding.py` lo respeta, para que los ejemplos puedan llevar títulos y mensajes en español correcto.
- Logo web: `book/_static/DASOC_logo.jpeg`.

## Pendiente antes de publicar

- ~~Botones «Abrir en Colab» y «Live Code»~~ Hecho: el libro vive en `luisaugustos/ppy-analisis-social-book`; el código en vivo usa Binder sobre `luisaugustos/ppy-analisis-social` (entorno en su `binder/requirements.txt`).
- Actualizar `CITATION.cff`, `CITATION.bib`, `.zenodo.json` y `README.md`, que todavía describen la plantilla original.
- Revisar la licencia (ahora CC BY 4.0, heredada de la plantilla).
- Ejecutar la Parte II con datos reales y comprobar la exportación a PDF.
