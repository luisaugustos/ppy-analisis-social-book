# Entorno de trabajo

Para seguir la asignatura necesitas poder ejecutar notebooks de Python. Hay dos opciones, compatibles entre sí: **Google Colab**, que no requiere instalar nada, y una **instalación local** con `uv`, necesaria para las aplicaciones de Streamlit.

**Tabla 1. Comparación de los dos entornos de trabajo.**

| | Google Colab | Instalación local con `uv` |
| --- | --- | --- |
| Instalación | Ninguna: solo una cuenta de Google | Unos diez minutos, una vez |
| Sirve para | Todos los notebooks del libro | Todo, incluidas las apps de Streamlit |
| Los ficheros se guardan | En Google Drive | En tu ordenador |
| Recomendado para | Las sesiones síncronas y los ejercicios | El proyecto final |

## Opción 1: Google Colab

1. Entra en <https://colab.research.google.com> con tu cuenta de Google.
2. Abre el notebook que quieras desde el repositorio de la asignatura (pestaña *GitHub*) o súbelo desde tu ordenador.
3. Ejecuta las celdas con `Shift + Enter`.

```{admonition} Atajo desde el libro
:class: tip

En cada capítulo con código, el botón del cohete (arriba a la derecha) ofrece dos opciones:

- **Colab**: abre ese mismo notebook en Google Colab.
- **Live Code**: convierte las celdas de la página en celdas ejecutables sin salir del libro. La primera vez puede tardar unos minutos en arrancar.
```

Los notebooks de la segunda parte empiezan con una celda de **preparación**, que en el libro aparece plegada. Esa celda descarga la carpeta de la asignatura, donde están los ficheros de datos. Ejecútala siempre en primer lugar.

```{admonition} Colab no guarda tus cambios en el repositorio
:class: warning

Colab trabaja sobre una copia temporal. Para conservar tu trabajo, usa *Archivo → Guardar una copia en Drive*.
```

## Opción 2: instalación local con `uv`

[`uv`](https://docs.astral.sh/uv/) instala Python y los paquetes necesarios en una carpeta del proyecto, sin tocar el resto del sistema.

1. Instala `uv` siguiendo las instrucciones de su página.
2. Descarga el repositorio de la asignatura y prepara el entorno:

   ```bash
   git clone https://github.com/luisaugustos/ppy-analisis-social.git
   cd ppy-analisis-social
   uv sync
   ```

3. Abre Jupyter:

   ```bash
   uv run jupyter lab
   ```

4. Para ejecutar una aplicación de Streamlit:

   ```bash
   uv run streamlit run apps/app_plantilla.py
   ```

Si no puedes instalar programas en tu ordenador, GitHub Codespaces ofrece el mismo entorno desde el navegador.

## La carpeta de la asignatura

Todo el código del libro trabaja sobre la misma estructura de carpetas, que conviene imitar en el proyecto final:

```
ppy-analisis-social/
├── datos/            <- ficheros de datos, que el código lee pero no modifica
│   └── descargas/    <- copias de lo que descarga tu código
├── resultados/       <- tablas y gráficos que genera tu código
├── sesiones/         <- notebooks de cada sesión
└── apps/             <- plantilla de aplicación Streamlit
```

En esta asignatura **no hay una librería que cargue los datos por ti**: aprenderás a leer un CSV y a consultar una API con tu propio código, y a guardar tus funciones en un módulo tuyo.

```{admonition} Datos reales y datos simulados
:class: important

El fichero `datos/ORIGEN.md` indica de dónde sale cada fichero de la carpeta `datos`. Algunos son **simulados**: tienen la misma forma que los reales, pero valores inventados, para poder practicar sin conexión y sin redistribuir microdatos con licencia. Los resultados obtenidos con ellos sirven para aprender la técnica, no para describir la realidad.
```

## Recursos para aprender más

Como complemento del libro son útiles el manual de pandas de su autor {cite:p}`mckinney2022python` y el de ciencia de datos con Python de VanderPlas {cite:p}`vanderplas2023handbook`, ambos con versión en línea de acceso abierto. La documentación oficial de [Python](https://docs.python.org/es/3/tutorial/), [pandas](https://pandas.pydata.org/docs/) y [seaborn](https://seaborn.pydata.org/) incluye tutoriales y ejemplos.

### Libros y tutoriales de Python

Si necesitas reforzar las bases de Python, estos recursos son gratuitos y están en línea.

**Documentación oficial y tutoriales**

- [El tutorial oficial de Python 3](https://docs.python.org/es/3/tutorial/), en español.
- [El libro de Python](https://ellibrodepython.com/), en español.
- [Las lecciones de Python de Software Carpentry](https://swcarpentry.github.io/python-novice-inflammation/), en inglés.

**Libros en línea**

- [*Automate the Boring Stuff with Python*](https://automatetheboringstuff.com/), de Al Sweigart, en inglés. Enseña a automatizar tareas cotidianas (ficheros, hojas de cálculo, PDF, descargas de páginas web) sin experiencia previa. Se puede leer gratis bajo licencia CC BY-NC-SA 3.0.
- [*Think Python*](https://greenteapress.com/wp/think-python-3rd-edition/), en inglés.
- [*Dive into Python 3*](https://diveintopython3.net/), en inglés.
- [*Scientific Python Lecture Notes*](https://lectures.scientific-python.org/), en inglés.
- [Google's Python Class](https://developers.google.com/edu/python/), en inglés.

**Para seguir explorando**

- [Awesome Python](https://github.com/vinta/awesome-python): una colección extensa de librerías, *frameworks*, tutoriales y herramientas de Python.
- [Roadmap de Python](https://roadmap.sh/python): una guía visual de lo que conviene aprender, desde los fundamentos hasta la ciencia de datos y la automatización.

```{admonition} Créditos
:class: seealso

Esta selección reutiliza y adapta la página [«Recursos bibliográficos de Python»](https://tif.usal.es/es/tema_0/resources.html) del libro *Introducción a Python — Técnicas Informáticas en Física*, de María Navarro Cáceres y Álvaro Lozano Murciego (Universidad de Salamanca). Ese contenido se publica bajo licencia [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es), que se mantiene para esta adaptación. Se ha añadido *Automate the Boring Stuff with Python*.
```
