# Las librerías del curso

Python trae lo básico; lo demás llega en **librerías**: código que otras personas han escrito, probado y publicado. En esta asignatura se usan seis familias, y cada una hace una cosa. Este capítulo las presenta y reúne su documentación y algunos tutoriales, para volver a él cuando haga falta.

**Tabla 1. Librerías que se usan en la asignatura.**

| Librería | Se importa como | Para qué sirve | Piezas que hay que conocer | Dónde aparece |
| --- | --- | --- | --- | --- |
| NumPy | `import numpy as np` | Calcular con columnas enteras de números | El array, su tipo (`dtype`) y su forma (`shape`) | Tema 2 |
| pandas | `import pandas as pd` | Leer, limpiar, resumir y unir tablas | `DataFrame`, `Series` e índice | Temas 1, 3 y 4 |
| Matplotlib | `import matplotlib.pyplot as plt` | Gráficos fijos para informes | Figura (`fig`) y ejes (`ax`) | Tema 5 |
| seaborn | `import seaborn as sns` | Comparar grupos con poco código | Tabla en formato largo; `x`, `y` y `hue` | Tema 5 |
| Plotly | `import plotly.express as px` | Gráficos interactivos | `Figure`: trazas (`data`) y diseño (`layout`) | Tema 5 |
| scikit-learn | `from sklearn...` | Modelos de aprendizaje automático | Estimador: `fit`, `predict` y `score` | Parte III |
| Streamlit | `import streamlit as st` | Convertir un análisis en una aplicación web | Controles y ejecución del fichero de arriba abajo | Parte III |

## Cómo leer la documentación de una librería

Casi todas las documentaciones tienen las mismas tres partes, y conviene saber cuál abrir:

- **Guía de inicio** (*Getting started*, *User guide*): explica las ideas con ejemplos. Es por donde se empieza.
- **Galería de ejemplos**: se busca algo parecido a lo que se quiere hacer y se adapta el código.
- **Referencia** (*API reference*): la lista completa de funciones y argumentos. Se consulta, no se lee entera.

En un notebook, escribir el nombre de una función seguido de `?` (por ejemplo, `pd.read_csv?`) muestra su ayuda.

## NumPy

- Documentación: [numpy.org/doc](https://numpy.org/doc/stable/). La guía *NumPy: the absolute basics for beginners* es un buen comienzo.
- Artículo de referencia: {cite:p}`harris2020numpy`.

## pandas

- Documentación: [pandas.pydata.org/docs](https://pandas.pydata.org/docs/). Dos páginas útiles: *10 minutes to pandas* y la *User Guide*.
- Libro de su autor, de lectura libre en la web: {cite:p}`mckinney2022python`.

## Matplotlib y seaborn

- Matplotlib: [matplotlib.org](https://matplotlib.org/stable/), con una galería amplia de ejemplos.
- seaborn: [seaborn.pydata.org](https://seaborn.pydata.org/), con tutorial y galería.

## Plotly

- Página oficial de Plotly para Python: [plotly.com/python](https://plotly.com/python/).
- Referencia de funciones: [plotly.com/python-api-reference](https://plotly.com/python-api-reference/). Referencia de atributos de una figura: [plotly.com/python/reference](https://plotly.com/python/reference/).
- Código fuente: [github.com/plotly/plotly.py](https://github.com/plotly/plotly.py).
- Tutoriales: [GeeksforGeeks](https://www.geeksforgeeks.org/python-plotly-tutorial/) (en inglés), [python-charts.com](https://python-charts.com/plotly/), [Plotly Express, en español](https://docs.kanaries.net/es/topics/Plotly/plotly-express) y [un cuaderno de Kaggle con `graph_objects`](https://www.kaggle.com/code/kanncaa1/plotly-tutorial-for-beginners).
- Detalles: [estilos de símbolo](https://plotly.com/python/marker-style/) y nombres de los [colores web](https://es.wikipedia.org/wiki/Colores_web).

## scikit-learn

- Página oficial: [scikit-learn.org](https://scikit-learn.org/stable/).
- Tutoriales: [introducción al aprendizaje automático con scikit-learn, en español](https://qu4nt.github.io/sklearn-doc-es/tutorial/basic/tutorial.html), [DataCamp](https://www.datacamp.com/tutorial/machine-learning-python) y [Ander Fernández](https://anderfernandez.com/en/blog/sklearn-machine-learning-tutorial-python/).

## Streamlit

- Página oficial: [streamlit.io](https://streamlit.io) y su documentación, [docs.streamlit.io](https://docs.streamlit.io).
- Tutoriales en español: [un panel con Streamlit](https://docs.kanaries.net/es/topics/Streamlit/streamlit-dashboard) y [aplicaciones web interactivas con Streamlit y Python](https://blog.albertosaenz.com/creando-aplicaciones-web-interactivas-con-streamlit-y-python).

```{note}
La selección de tutoriales de Plotly, scikit-learn y Streamlit procede del material de Carlos G. Figuerola para esta misma asignatura en el curso 2025-26.
```
