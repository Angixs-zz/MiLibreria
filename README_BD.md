# Base de Datos — Biblioteca Personal (PostgreSQL)

Base de datos relacional normalizada (3FN) generada a partir de `Catalogo_Biblioteca.xlsx` y relacionada 1 a 1 con las 354 imágenes escaneadas (portada, contraportada y casos especiales).

## Estructura de archivos

- `biblioteca_postgresql.sql` — Esquema completo (DDL), datos normalizados (DML), índices, sincronización de secuencias y vistas para PostgreSQL 14+.
- `imagenes/` — 354 copias limpias y renombradas con formato uniforme:
  - `LIB-XXX_01_portada.jpg` / `LIB-XXX_02_contraportada.jpg`
  - En los 4 casos con anomalías de escaneo, el nombre refleja fielmente el contenido (`pagina_interior`, `hoja_en_blanco`, `indice`).
- `Portada-20261229T053740Z-1-001/` — Carpeta original conservada intacta como respaldo (y referenciada en `libro_imagenes.archivo_original`).

## Cómo importar en PostgreSQL

```bash
createdb -E UTF8 biblioteca
psql -d biblioteca -v ON_ERROR_STOP=1 -f biblioteca_postgresql.sql
```

El script es idempotente (recrea tablas y vistas dentro de una transacción `BEGIN ... COMMIT` y sincroniza las secuencias `IDENTITY` para futuras inserciones).

## Esquema de tablas

| Tabla | Registros | Descripción |
|---|---:|---|
| `libros` | 177 | Catálogo principal (`LIB-001` a `LIB-177`) |
| `libro_imagenes` | 354 | Relación con `imagenes/` + ruta original, dimensiones (`ancho_px`, `alto_px`) y peso |
| `autores` | 175 | Autores, coautores, coordinadores, ilustradores y entidades únicos |
| `libro_autores` | 284 | Relación N:M libros ↔ autores con `rol` y `orden` |
| `editoriales` | 123 | Editoriales, coeditoriales, sellos e instituciones normalizadas |
| `libro_editoriales` | 271 | Relación N:M libros ↔ editoriales con `rol` y `orden` |
| `secciones` | 20 | Estantes temáticos (`S01`–`S20`) con consejos de acomodo |
| `subcategorias` | 66 | Subcategorías vinculadas a cada sección |
| `colecciones` | 61 | Sagas, series y revistas normalizadas |
| `grupos_escaneo` | 14 | Lotes originales de escaneo (`Grupo1`–`Grupo14`) |
| `tipos_material` | 7 | Libro, Revista, Libro de texto / Actividades, etc. |
| `idiomas` | 4 | Español, Inglés, Bilingüe Español/Inglés, Desconocido |
| `hallazgos_revision` | 5 | Notas de revisión física (posibles duplicados, sagas incompletas, etc.) |

## Vistas y consultas útiles

```sql
-- Catálogo completo listo para consulta o exportación (con autores, editoriales e imágenes)
SELECT * FROM vista_catalogo_completo;

-- Resumen de ejemplares y consejos por estante
SELECT * FROM vista_resumen_secciones;

-- Directorio de autores y número de obras en tu biblioteca
SELECT * FROM vista_autores_obras;

-- Ejemplares que aún tienen algún campo pendiente de verificación física
SELECT * FROM vista_datos_pendientes;

-- Buscar todos los libros de un autor (incluyendo nombres alternativos)
SELECT l.codigo_catalogo, l.titulo, la.rol, l.anio_publicacion, img.ruta_relativa AS portada
FROM libros l
JOIN libro_autores la ON la.libro_id = l.id
JOIN autores a        ON a.id = la.autor_id
LEFT JOIN libro_imagenes img ON img.libro_id = l.id AND img.orden = 1
WHERE a.nombre_completo ILIKE '%orwell%' OR a.nombre_alternativo ILIKE '%orwell%';
```
