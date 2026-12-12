# Análisis de una biblioteca musical

Muestra web con 40 canciones y cinco artistas ficticios. Filtra por año, calcula frecuencias y popularidad y exporta la selección a CSV. `analysis.R` conserva el procesamiento generalizado en R para ejecutar por separado con ese CSV. Los gráficos del navegador se calculan con JavaScript; no ejecutan R.

La carpeta necesita su recurso hermano `../_shared/`. Integra con `scripts/build_demos.py --only analisis-musical` desde la raíz del portafolio.
