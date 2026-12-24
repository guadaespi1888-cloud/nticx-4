# Cómo actualizar la app

No necesitás programar. Todo el material está en la carpeta `contenido/`, con una carpeta por unidad.

## Lo más simple

1. Abrí Claude Code en este repositorio.
2. Decile qué querés cambiar y adjuntá el archivo si hace falta. Por ejemplo: «Sumá esta ficha 9 a la unidad 3».
3. Pedile: **«publicá los cambios»**.
4. Esperá unos minutos y abrí la app con conexión. Tiene que avisarte que hay material nuevo.

A tus alumnos les aparece el mismo aviso cuando tienen internet, con lo que cambió y cuánto pesa. Lo que ya tenían sigue funcionando hasta que termina la descarga.

## Dónde está cada cosa

| Quiero cambiar | Archivo |
|---|---|
| Fechas, temas por semana y entregas | `contenido/curso.json` |
| Criterios de evaluación y cómo acreditar | `contenido/agenda.md` |
| Glosario | `contenido/glosario.md` |
| Explicación de la unidad 3 | `contenido/unidad-3/explicacion.md` |
| Presentación de la unidad 3 | `contenido/unidad-3/presentacion.md` |
| Ficha 9 | `contenido/unidad-3/ficha-09.md` |
| Avisos de la pantalla de inicio | `contenido/avisos.json` |
| Acerca de la materia | `contenido/acerca.md` |
| Descripción, tipo y recursos de cada ficha | `contenido/unidad-N/unidad.json` |
| El aviso de «qué cambió» | `contenido/novedades.json` |

Si un archivo no existe, la app muestra «Próximamente». Cuando lo agregás, aparece solo.

## Para dar la clase con el proyector

En **Presentaciones**, tocá **Proyectar**. Con el teclado: flechas o espacio para pasar, flecha abajo para mostrar la próxima respuesta, `F` para pantalla completa, `C` para cambiar entre colores claros y oscuros, `Esc` para salir. Los controles remotos de presentaciones que mandan avanzar y retroceder de página también tendrían que andar.

En la computadora, las presentaciones abren siempre con fondo claro, que se ve mejor en el proyector. Si el aula está a oscuras y preferís fondo oscuro, apretá `C`.

## Cuando salga el calendario oficial

En `contenido/curso.json`:

- `lunesSemana1`: el lunes de la primera semana de cada cuatrimestre.
- `lunesSinClase`: los lunes de las semanas sin clase, para que los temas se corran.
- `fechasConfirmadas`: cambialo a `true` para sacar el cartel de «fechas orientativas».

## Qué no subir nunca

El repositorio es público: cualquiera puede ver todo lo que hay, no solo la app.

- Respuestas, claves o evaluaciones.
- Listas, notas, trabajos o fotos de alumnos.
- Tus archivos originales. La carpeta `materiales/` y los PDF, Word, Excel y PowerPoint están bloqueados para que no se suban por error.

## Pasos técnicos (los hace Claude Code)

1. Editar `contenido/`.
2. Agregar arriba de todo en `contenido/novedades.json` una versión nueva con los cambios en lenguaje simple.
3. `node herramientas/armar.mjs` (con `--faltan` muestra lo pendiente).
4. `node herramientas/probar.mjs`: todo tiene que dar bien.
5. Commit y push a `main`. GitHub Pages publica la carpeta `docs/`.

No editar `docs/` a mano: se genera sola. Para ver la app en la computadora: `node herramientas/servir.mjs`.

## Si alguien sigue viendo una versión vieja

Pasale este enlace. Trae lo último, no borra el avance y después abre el campus:
https://guadaespi1888-cloud.github.io/nticx-4/actualizar.html
