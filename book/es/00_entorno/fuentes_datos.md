# Fuentes de datos

El análisis social depende de saber **de dónde salen los datos**, qué miden y en qué condiciones se pueden usar. Este capítulo reúne las fuentes del curso y sirve de catálogo para elegir datos en el proyecto final.

## El caso de estudio: acceso a la vivienda

Estas fuentes se combinan a lo largo del curso, como resume la Tabla 1. La última no se usa en clase, pero es una buena opción para el proyecto final.

**Tabla 1. Fuentes del caso de estudio sobre acceso a la vivienda.**

| Dato | Fuente | Detalle | Limitaciones |
| --- | --- | --- | --- |
| Hipotecas constituidas | INE, Estadística de Hipotecas | Mensual, nacional y por provincia | Cuenta préstamos firmados: no recoge compras sin hipoteca ni alquileres |
| Euríbor a un año | Banco de España | Mensual | Un único valor para todo el territorio |
| Renta neta media por persona | INE, Atlas de distribución de renta de los hogares | Anual, hasta sección censal | Se publica con retraso |
| Precios de oferta | idealista18 {cite:p}`reyblanco2024idealista18` | Anuncios de 2018 en Madrid, Barcelona y Valencia | Precios de anuncio, no de compraventa; un solo año y tres ciudades |

## Catálogo de fuentes

**Tabla 2. Fuentes de datos sociales y forma de acceso desde Python.**

| Fuente | Tipo de datos | Acceso desde Python | Observaciones |
| --- | --- | --- | --- |
| CIS (barómetros y estudios) | Microdatos de encuestas, España | `.sav` con `pyreadstat` | Incluye ponderaciones; no se redistribuye |
| INE | EPA, ECV, padrón, renta, hipotecas | API JSON, CSV, microdatos | Permite integrar datos municipales y provinciales |
| Banco de España | Euríbor y tipos de interés | CSV | Complemento de la serie de hipotecas |
| Eurostat | Indicadores de la UE por regiones NUTS | `eurostat`, `sdmx1` | Comparativa regional europea |
| European Social Survey | Encuesta europea de actitudes y valores | CSV o `.sav` | Registro gratuito |
| World Values Survey / EVS | Valores, comparativa mundial | `.sav` o `.dta` | Registro |
| Our World in Data | Indicadores globales depurados | CSV por URL con pandas | Sin registro; adecuada para visualización |
| Banco Mundial / OCDE | Desarrollo y bienestar | `wbgapi`, SDMX | Series largas y comparables |
| datos.gob.es y portales autonómicos y municipales | Datos administrativos | CSV, API CKAN | Castilla y León, Andalucía, Salamanca y Granada |
| Infoelectoral | Resultados por municipio y mesa | Descarga de ficheros | Útil para practicar uniones de tablas |
| V-Dem, Quality of Government, ParlGov | Política comparada | CSV | Datos de panel país-año |
| UCI Adult, COMPAS | Conjuntos docentes de aprendizaje automático y equidad | `fetch_openml`, `ucimlrepo`, GitHub | Habituales para trabajar el sesgo algorítmico |

## Licencias y uso responsable

No todos los datos se pueden copiar y compartir. La Tabla 3 resume las reglas que seguimos en el curso.

**Tabla 3. Condiciones de uso de las fuentes y práctica en el curso.**

| Fuente | ¿Se puede redistribuir el fichero? | Qué hacemos en el curso |
| --- | --- | --- |
| INE, Banco de España, Our World in Data | Sí, citando la fuente | Descarga directa desde el notebook |
| CIS, European Social Survey, World Values Survey | No: requieren registro y aceptar condiciones | Cada estudiante descarga su copia |
| idealista18 | Uso educativo y científico | Se citan autores y limitaciones |
| Portales inmobiliarios y redes sociales | El *scraping* no está permitido en el curso | No se usan |

```{admonition} Tres reglas
:class: important

1. **Cita siempre la fuente**, con la fecha de consulta.
2. **No subas microdatos con licencia** a GitHub ni a aplicaciones públicas: comparte el script de descarga o resultados agregados.
3. **Protege a las personas**: si un resultado permite identificar a alguien, agrégalo más.
```

## Datos con formato ordenado

La mayor parte del trabajo con datos consiste en llevarlos a una forma en la que cada variable es una columna y cada observación una fila. Esa idea, conocida como *tidy data* {cite:p}`wickham2014tidy`, guía los capítulos sobre datos tabulares.
