# Misión Mundos Invisibles

Web estática (HTML, CSS y JavaScript, sin dependencias ni paso de compilación) con la presentación
«Misión Mundos Invisibles»: el Sistema Solar, los eclipses, los tránsitos y PLATO, el telescopio
espacial de la ESA que busca otras Tierras. Incluye el concurso de dibujo de ESA Kids y las descargas en PDF.

## Publicar en GitHub Pages

1. Sube el contenido de esta carpeta a la raíz de un repositorio.
2. En **Settings → Pages**, elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
3. La web quedará en `https://<usuario>.github.io/<repositorio>/`.

## Estructura

| Ruta | Contenido |
|---|---|
| `index.html` | La página |
| `assets/` | Estilos, scripts (`slides.js` tiene el guion de cada diapositiva), fuentes e imágenes |
| `descargas/` | PDF enlazados desde la web (presentación, resultados del concurso, bases de ESA Kids) |
| `fuente/` | PowerPoint original. Está en el repositorio pero **no se enlaza** desde la web |

## Cambiar algo

- Las diapositivas son imágenes WebP numeradas en `assets/img/slides/` (y sus miniaturas en `assets/img/thumbs/`).
- El título, el guion y el capítulo de cada una están en `assets/js/slides.js`.
- Si sustituyes un PDF, conserva el nombre del archivo y el enlace seguirá funcionando.

## Créditos

Tipografías Baloo 2 y Nunito (SIL Open Font License, texto en `assets/fonts/`). Parte del material visual
se creó con NotebookLM; otras imágenes proceden de la NASA, la ESA y otras fuentes y pertenecen a sus autores.
