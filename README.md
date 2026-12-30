# MiLibreria

Biblioteca personal digital compuesta por una **base de datos relacional en PostgreSQL** (177 ejemplares y 354 portadas/contraportadas escaneadas) y una **biblioteca interactiva en 3D** construida con React, Three.js y React Three Fiber.

## Contenido del proyecto

- `biblioteca_postgresql.sql` — Esquema normalizado (3FN) y datos completos de los 177 libros, autores, editoriales, colecciones, 20 secciones (`S01`–`S20`) e imágenes.
- `README_BD.md` — Documentación detallada de la base de datos y consultas SQL útiles.
- `Catalogo_Biblioteca.xlsx` — Catálogo fuente original en Excel.
- `biblioteca-3d/` — Aplicación web interactiva en 3D:
  - Un solo gran librero continuo de madera con las 20 secciones y los 177 ejemplares a escala física real (300 DPI).
  - Navegación vertical frontal por los 10 niveles + inspección 360° con zoom de cada libro (portada, contraportada, lomo y ficha).
  - Ambiente natural sincronizado en tiempo real con el reloj local (`Mañana`, `Atardecer`, `Noche`).
  - Mini-personas y 20 animaciones procedurales temáticas (una por sección, inspiradas en los libros de la colección).
  - Las 354 portadas y contraportadas optimizadas para web están incluidas en `biblioteca-3d/public/covers/`.

> Las carpetas originales de escaneos en alta resolución (`Portada-20261229T053740Z-1-001/` e `imagenes/`) están excluidas en `.gitignore` por su peso (~1 GB cada una).

## Ejecutar la biblioteca 3D localmente

```bash
cd biblioteca-3d
npm install
npm run dev
```
