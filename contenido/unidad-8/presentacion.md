# ¿Cómo calcula el kiosco cuánto vendió?

Vende de todo, a distintos precios, todo el día.

- ¿Lo sumarías a mano?
- ¿Qué pasa si cambia un precio?

Una **planilla de cálculo** hace las cuentas por vos.
---
# Libro, hojas y celdas

:::demo Marcar un rango | Marcar una celda
![Una planilla con la celda B3 marcada y después el rango de B2 a B4](imagenes/celdas.svg)
:::

Un **libro** tiene hojas. Cada hoja tiene columnas, filas y celdas.
---
# Toda fórmula empieza con =

`=B4*C4` multiplica lo que hay en B4 por lo que hay en C4.

- `+` suma
- `-` resta
- `*` multiplicación
- `/` división
---
# Cambia un dato, cambia el total

:::demo Subir el precio | Volver
![Una lapicera de 400 pesos por 10 unidades da 4.000; con el precio en 500, el total pasa solo a 5.000](imagenes/recalculo.svg)
:::

Por eso se usan **referencias a celdas** y no números escritos a mano.
---
# Cinco funciones

¿Con cuál responderías cada pregunta?

:::tocar ¿Cuánto es en total?
`=SUMA(B2:B9)`
:::

:::tocar ¿Cuál es el promedio?
`=PROMEDIO(B2:B9)`
:::

:::tocar ¿Cuál es el valor más alto?
`=MAX(B2:B9)`
:::

:::tocar ¿Y el más bajo?
`=MIN(B2:B9)`
:::

:::tocar ¿Cuántos números hay?
`=CONTAR(B2:B9)`
:::
---
# Encontrá el error

:::tocar `=SUMA C4:C9`
Faltan los paréntesis: `=SUMA(C4:C9)`
:::

:::tocar `=PROMEDIOS(C4:C9)`
El nombre está mal: `=PROMEDIO(C4:C9)`
:::

:::tocar `=C4xC5`
Para multiplicar se usa el asterisco: `=C4*C5`
:::
---
# El signo que fija una celda

Al copiar una fórmula hacia abajo, las referencias cambian solas.

:::tocar `A2` es relativa
En la fila siguiente pasa a ser `A3`.
:::

:::tocar `$D$1` es absoluta
No cambia, la copies donde la copies.
:::

Ejemplo: `=A2*$D$1` usa siempre el valor de D1.
---
# ¿Cómo decide la planilla si aprobaste?

:::demo Probar con un 5 | Probar con un 8
![Si el promedio es 7 o más escribe Aprobado; si no, Revisar](imagenes/si.svg)
:::

`=SI(E4>=7; "Aprobado"; "Revisar")`
---
# Para armar la condición

- `>` mayor
- `<` menor
- `>=` mayor o igual
- `<=` menor o igual
- `=` igual
- `<>` distinto

El texto va entre comillas.
---
# Que el color avise

El **formato condicional** cambia el color de una celda según su valor.

¿Qué te gustaría ver de un vistazo en una lista larga?
---
# ¿Qué gráfico uso?

![Gráfico de columnas para comparar, circular para partes del total y de líneas para ver cambios en el tiempo](imagenes/graficos.svg)

Primero pensá **qué querés mostrar**.
---
# Un gráfico que se entiende solo

- Tiene **título**.
- Los **ejes** tienen nombre.
- Tiene **etiquetas**.

:::tocar ¿Cómo lo creo?
Seleccioná los datos con los encabezados → Insertar → Gráfico → elegí el tipo y completá el título.
:::
---
# Radiografía digital del curso

El proyecto final, en grupo:

1. Encuesta anónima en Google Forms.
2. Planilla con cálculos y dos gráficos.
3. Presentación de 5 a 7 diapositivas.
4. Exposición de 5 minutos.
---
# ¿Está bien esta pregunta?

:::tocar «¿Cómo te llamás y qué contraseña usás?»
**No.** La encuesta es anónima y nunca se piden claves.
:::

:::tocar «¿Usás mucho el celular?»
**Es confusa.** «Mucho» no es lo mismo para todos. Mejor: «¿Cuántas horas por día usás el celular?».
:::

:::tocar «Horas por día: 0 a 2, 2 a 4, 4 a 6»
**Se superponen.** Si uso 2 horas, ¿cuál marco? Mejor: menos de 2, de 2 a 4, más de 4.
:::
---
# ¿Qué nos dicen estos números?

Datos inventados: 18 de 30 personas no hacen copias de seguridad.

:::tocar ¿Qué porcentaje es?
`=18/30` da 0,6: el **60 %**. En la planilla, usá las celdas en lugar de los números.
:::

:::tocar ¿Qué conclusión sacamos?
Más de la mitad perdería sus archivos si se rompe el celular.
:::

:::tocar ¿Qué recomendamos?
Activar una copia automática esta semana.
:::
---
# Para exponer en 5 minutos

1. Título, tema e integrantes.
2. Por qué eligieron el tema.
3. Resultados con dos gráficos.
4. Conclusión.
5. Recomendación para el curso y fuentes.

Hablen todos y no lean las diapositivas.
---
# Lo que te llevás

- Toda fórmula empieza con =.
- Las funciones ahorran cuentas.
- SI decide según una condición.
- El gráfico se elige según lo que querés mostrar.
- Los datos sirven para decidir.

Ahora seguí con las fichas 28 a 32.
