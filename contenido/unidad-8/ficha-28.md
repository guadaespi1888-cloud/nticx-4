## Mi primera planilla: kiosco escolar

:::nota Para saber
Un archivo de planilla es un **libro** con **hojas**. Cada hoja tiene **columnas** (letras), **filas** (números) y **celdas**, que se nombran por su columna y fila: **B3**. Un **rango** es un grupo de celdas: **B3:B10**.

Toda **fórmula** empieza con **=** y usa referencias a celdas: `=B4*C4`. Operadores: `+` suma, `-` resta, `*` multiplicación, `/` división. Si cambia un dato, el resultado se recalcula solo.
:::

### 1 · Copiá esta tabla en la computadora, desde la celda A3. Escribí acá las fórmulas que vas a usar.

| Fila | A · Producto | B · Precio ($) | C · Cant. vendida | D · Total ($) |
|---|---|---|---|---|
| 4 | Alfajor triple | 1.200 | 18 |  |
| 5 | Agua mineral | 1.000 | 25 |  |
| 6 | Turrón | 600 | 30 |  |
| 7 | Papas fritas | 1.500 | 12 |  |
| 8 | Jugo en cajita | 900 | 20 |  |
| 9 | Galletitas | 1.100 | 8 |  |
| 10 | Caramelos (x10) | 500 | 40 |  |
| 11 | Barrita de cereal | 950 | 15 |  |
| 12 | TOTAL RECAUDADO |  |  |  |
| 13 | VENTA MÁS ALTA |  |  |  |
| 14 | PROMEDIO POR PRODUCTO |  |  |  |

### 2 · Completá las fórmulas.

- Total del alfajor (D4): ____________
- Total recaudado (D12): ____________
- Venta más alta (D13): ____________
- Promedio (D14): ____________

### 3 · Si el alfajor sube a $1.500, ¿qué celdas cambian solas? ¿Por qué?

## Funciones que calculan

:::nota Para saber
Las **funciones** son fórmulas ya preparadas: `=SUMA(B2:B9)` suma · `=PROMEDIO(B2:B9)` calcula el promedio · `=MAX(B2:B9)` el mayor · `=MIN(B2:B9)` el menor · `=CONTAR(B2:B9)` cuenta las celdas con números.

Al copiar una fórmula hacia abajo, las referencias cambian solas (**relativas**). Si una celda no debe cambiar, se fija con **$**: `$B$1` (referencia **absoluta**).

*Según la configuración, los argumentos se separan con punto y coma (;) o con coma (,).*
:::

### 1 · Uní cada función con lo que hace.

| Función | Letra |
|---|---|
| SUMA |  |
| PROMEDIO |  |
| MAX |  |
| MIN |  |
| CONTAR |  |

**¿Qué hace?**

- **a)** Devuelve el valor más chico
- **b)** Cuenta las celdas con números
- **c)** Suma todos los valores
- **d)** Devuelve el valor más grande
- **e)** Divide la suma por la cantidad de valores

### 2 · Encontrá el error y escribí la fórmula correcta.

| Fórmula con error | ¿Qué está mal? | Fórmula correcta |
|---|---|---|
| `B2+B3+B4` |  |  |
| `=SUMA(B2:B9` |  |  |
| `=PROMEDIO(B2;B9)` (para todo el rango) |  |  |
| `=MAXIMO(B2:B9)` |  |  |
| `=1200*18` |  |  |

### 3 · Referencia absoluta. En B1 está el porcentaje de aumento (10 %). Los precios están en A4:A10. ¿Qué fórmula escribirías en B4 para calcular el precio nuevo y poder copiarla hacia abajo?
