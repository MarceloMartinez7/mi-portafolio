# Procesamiento original generalizado para una biblioteca de muestra.
# El CSV se obtiene con el botón Exportar selección de la demo web.
library(dplyr)
library(readr)
library(ggplot2)
datos <- read_csv("biblioteca-de-muestra.csv")
artistas_top <- datos |> count(Artista, sort = TRUE) |> head(10)
canciones_populares <- datos |> distinct() |> arrange(desc(Popularidad)) |> head(10)
lanzamientos_por_ano <- datos |> count(Ano, sort = TRUE)
ggplot(artistas_top, aes(x = reorder(Artista, n), y = n)) + geom_col() + coord_flip() + labs(x = "Artista", y = "Canciones") + theme_minimal()
