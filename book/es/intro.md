# Presentación

Este es el libro de la asignatura **Programación avanzada en Python aplicada al análisis social**, que se imparte en línea, por Google Meet, de forma conjunta para la Universidad de Salamanca y la Universidad de Granada.

El hilo de la asignatura es pasar **del notebook suelto al código organizado**. No recibirás una librería hecha que cargue los datos: aprenderás a leer un CSV y a consultar una API con tu propio código, a convertir tus cálculos en funciones y a guardarlas en módulos que puedas reutilizar. Está pensada para personas que no vienen de la informática: cada capítulo introduce una sola idea nueva de programación.

Como caso de estudio se usa el **acceso a la vivienda** en España, con la serie de hipotecas del INE, la población, el euríbor y la renta de los hogares.

## Cómo está organizado

El libro tiene dos partes principales, pensadas para leerse en orden:

**Tabla 1. Partes del libro y a quién va dirigida cada una.**

| Parte | Contenido | Para quién |
| --- | --- | --- |
| [Repaso de Python](01_repaso/01_primeros_pasos.ipynb) | Lo que se vio en *Fundamentos de programación*: variables, control de flujo, estructuras de datos y funciones | Opcional: para quien lo tenga olvidado |
| [Análisis de datos sociales](02_analisis/t1_presentacion.ipynb) | Los temas de la asignatura: leer datos, funciones, tablas, módulos propios, gráficos y exploración | Todo el grupo |
| [Modelos, proyectos y eficiencia](03_proximamente/intro.md) | El código de un modelo, organizar y compartir un proyecto, optimización | Se publicará en enero |

Antes de empezar, el capítulo [Entorno de trabajo](00_entorno/entorno.md) explica cómo ejecutar el código en Google Colab o en tu ordenador, y [Fuentes de datos](00_entorno/fuentes_datos.md) describe los datos que se usan y sus condiciones de uso.

## Cómo usar este libro

- La primera parte es un **repaso opcional** de lo que ya viste en *Fundamentos de programación*. Si lo tienes fresco, haz solo los ejercicios del final de cada capítulo para comprobarlo.
- Si te cuesta, dedícale unas horas antes de la primera sesión: cada capítulo termina con ejercicios cuya solución puedes desplegar.
- Cada tema de la segunda parte tiene un capítulo de teoría, que se trabaja en la sesión síncrona, y una **hoja de ejercicios**, que es la práctica guiada de esa sesión.
- El código está para **ejecutarlo y modificarlo**, no solo para leerlo. Cambia un valor, provoca un error, prueba con otra provincia.

```{admonition} Sobre los datos de los ejemplos
:class: important

Algunos ficheros de datos del curso son **simulados** (lo indica `datos/ORIGEN.md`). Los resultados obtenidos con ellos sirven para aprender la técnica, pero no describen la realidad.
```

## Relación con otras asignaturas del máster

**Tabla 2. Qué se ve en otras asignaturas y qué se hace en esta.**

| Asignatura | Allí aprendes | Aquí lo usamos para |
| --- | --- | --- |
| Fundamentos de programación | Las bases de Python | Darlas por sabidas, con un repaso opcional |
| Fundamentos de aprendizaje estadístico | Qué estadístico usar y cómo interpretarlo | Programarlo de forma clara y reutilizable |
| Obtención, almacenamiento y preprocesamiento | Bases de datos, *scraping* y métodos de limpieza | Leer CSV y API con pandas |
| Fundamentos de aprendizaje automático | Los algoritmos y su evaluación | Organizar el código de un modelo |
| Visualización de datos sociales digitales | El diseño de visualizaciones | Escribir funciones que dibujan |

## Evaluación

El sistema de evaluación, los entregables y el proyecto final se resumen en el capítulo [Evaluación](04_evaluacion/evaluacion.md). Las fechas de entrega se publican en el campus virtual de cada universidad.
