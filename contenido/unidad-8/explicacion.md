Un kiosco vende decenas de cosas, a distintos precios, todo el día. ¿Cómo sabe cuánto recaudó? Con una planilla de cálculo. En esta unidad vas a aprender a usarla y, después, a investigar con ella la vida digital de tu curso.

## Libro, hojas y celdas

Un archivo de planilla es un **libro** que tiene **hojas**. En cada hoja hay **columnas**, que se nombran con letras, y **filas**, con números. Donde se cruzan hay una **celda**.

:::demo Marcar un rango | Marcar una celda
![Una planilla con la celda B3 marcada y después el rango de B2 a B4](imagenes/celdas.svg)
:::

- **B3** es la celda de la columna B y la fila 3.
- **B2:B4** es un **rango**: todas las celdas de B2 a B4.

## Fórmulas

Toda **fórmula** empieza con **=**. Si te olvidás del igual, la planilla cree que escribiste un texto.

| Operador | Qué hace | Ejemplo |
|---|---|---|
| `+` | Suma | `=A2+B2` |
| `-` | Resta | `=A2-B2` |
| `*` | Multiplica | `=A2*B2` |
| `/` | Divide | `=A2/B2` |

Lo importante es usar **referencias a celdas** y no los números escritos a mano. Así, si cambia un dato, el resultado se recalcula solo.

:::demo Subir el precio | Volver
![Una lapicera de 400 pesos por 10 unidades da 4.000; con el precio en 500, el total pasa solo a 5.000](imagenes/recalculo.svg)
:::

## Funciones

Las **funciones** son fórmulas ya preparadas. Entre paréntesis va el rango.

| Función | Qué hace |
|---|---|
| `=SUMA(B2:B9)` | Suma todos los valores |
| `=PROMEDIO(B2:B9)` | Calcula el promedio |
| `=MAX(B2:B9)` | Busca el valor más alto |
| `=MIN(B2:B9)` | Busca el valor más bajo |
| `=CONTAR(B2:B9)` | Cuenta las celdas con números |

:::tocar Algo no funciona. ¿Qué reviso?
Fijate, en este orden: si empieza con **=**, si el nombre de la función está bien escrito, si abriste y cerraste los paréntesis y si el rango es el que querías.
:::

## Copiar fórmulas: el signo $

Cuando copiás una fórmula hacia abajo, las referencias cambian solas.

- **Relativa**: `A2` pasa a ser `A3` en la fila siguiente.
- **Absoluta**: `$D$1` no cambia, la copies donde la copies.

Por ejemplo, `=A2*$D$1` multiplica cada valor de la columna A por el mismo número, el que está en D1.

:::tocar ¿Cuándo me conviene fijar una celda?
Cuando todas las filas tienen que usar **el mismo dato**. Por ejemplo, el valor de un boleto que después multiplicás por los viajes de cada persona.
:::

## La función SI

**SI** elige entre dos resultados según una condición:

`=SI(condición; valor si se cumple; valor si no se cumple)`

:::demo Probar con un 5 | Probar con un 8
![Si el promedio es 7 o más escribe Aprobado; si no, Revisar](imagenes/si.svg)
:::

El dibujo muestra esta fórmula: `=SI(E4>=7; "Aprobado"; "Revisar")`. El texto va siempre **entre comillas**.

| Comparador | Significa |
|---|---|
| `>` | Mayor |
| `<` | Menor |
| `>=` | Mayor o igual |
| `<=` | Menor o igual |
| `=` | Igual |
| `<>` | Distinto |

:::nota ¿Punto y coma o coma?
Depende de la configuración. Si la fórmula te da error y todo lo demás está bien, probá separar con coma (,) en lugar de punto y coma (;).
:::

El **formato condicional** cambia el color de una celda según su valor. Sirve para ver de un vistazo lo que necesita atención.

## Gráficos

Un gráfico muestra los datos de un vistazo. Primero pensá **qué querés mostrar** y después elegí el tipo.

![Gráfico de columnas para comparar, circular para partes del total y de líneas para ver cambios en el tiempo](imagenes/graficos.svg)

- **Columnas o barras**: para comparar cantidades.
- **Circular**: para mostrar las partes de un total.
- **Líneas**: para ver cómo cambia algo en el tiempo.

Para crearlo:

1. Seleccioná los datos, con los encabezados.
2. Entrá en **Insertar** y elegí **Gráfico**.
3. Elegí el tipo.
4. Completá el **título**, los nombres de los **ejes** y las **etiquetas**.

## El proyecto «Radiografía digital del curso»

En grupo, van a investigar un tema de la vida digital del curso, en cuatro etapas:

1. **Encuesta** anónima en Google Forms, de 8 a 10 preguntas.
2. **Planilla** con cálculos y dos gráficos.
3. **Presentación** de 5 a 7 diapositivas.
4. **Exposición** de 5 minutos.

### Preguntas que sirven

Una buena pregunta se entiende sin explicación y no pide nombre, correo ni datos personales. Además, sus opciones no se superponen.

:::tocar «¿Usás mucho el celular?» ¿Está bien?
Es confusa, porque «mucho» no significa lo mismo para todos. Mejor: «¿Cuántas horas por día usás el celular?», con opciones que no se pisen: menos de 2, de 2 a 4, más de 4.
:::

### De los números a una conclusión

Un ejemplo con datos inventados: 18 de 30 personas no hacen copias de seguridad.

- **Porcentaje**: 18 ÷ 30 = 0,6, es decir, el 60 %.
- **Conclusión**: más de la mitad perdería sus archivos si se le rompe el celular.
- **Recomendación**: activar una copia automática.

:::nota La conclusión sale de los datos
No escribas lo que ya pensabas antes de la encuesta. Mirá los resultados y contá qué muestran, aunque te sorprendan.
:::

## Para repasar

- Toda fórmula empieza con = y usa referencias a celdas.
- Las funciones ahorran cuentas.
- El signo $ fija una celda.
- SI decide entre dos resultados.
- El gráfico se elige según lo que querés mostrar.
- Una encuesta sirve si es clara, anónima y permite sacar conclusiones.

*Fuente: cuadernillo anual de la materia (2027), fichas 28 a 32.*
