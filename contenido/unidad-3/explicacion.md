Una foto, una canción y un mensaje parecen cosas muy distintas. Para una computadora son lo mismo: ceros y unos. En esta unidad vas a aprender a leer ese idioma y a entender cómo el mundo real entra en un celular.

## Por qué solo 0 y 1

Las computadoras funcionan con circuitos que tienen dos estados: **apagado (0)** y **encendido (1)**. Por eso usan el **sistema binario**, que tiene base 2. Nosotros contamos con diez cifras, del 0 al 9: es el sistema decimal.

:::demo Encender | Apagar
![Una lámpara apagada, que vale 0, y encendida, que vale 1](imagenes/foco.svg)
:::

Cada 0 o 1 es un **bit**, la unidad mínima de información. Un solo bit dice poco. Muchos juntos pueden representar un número, una letra, un color o un sonido.

En binario, **cada posición vale el doble que la de su derecha**: 1, 2, 4, 8, 16, y así.

:::demo Formar el 26 | Volver
![Cinco tarjetas con 16, 8, 4, 2 y 1 puntos; para formar 26 se usan las de 16, 8 y 2](imagenes/tarjetas.svg)
:::

## De decimal a binario

1. Dividí el número por 2 y anotá el resto, que siempre es 0 o 1.
2. Volvé a dividir el resultado por 2. Seguí hasta llegar a 0.
3. Leé los restos **de abajo hacia arriba**.

Ejemplo con el 45:

- 45 ÷ 2 = 22, resto **1**
- 22 ÷ 2 = 11, resto **0**
- 11 ÷ 2 = 5, resto **1**
- 5 ÷ 2 = 2, resto **1**
- 2 ÷ 2 = 1, resto **0**
- 1 ÷ 2 = 0, resto **1** ← empezá a leer acá

Entonces, **45 = 101101**.

:::nota El error más común
Leer los restos de arriba hacia abajo. El último resto que anotaste es el primero que se escribe.
:::

:::tocar Practicá con el 14
14 ÷ 2 = 7, resto 0. 7 ÷ 2 = 3, resto 1. 3 ÷ 2 = 1, resto 1. 1 ÷ 2 = 0, resto 1. De abajo hacia arriba: **1110**.
:::

## De binario a decimal

Escribí el valor de cada posición arriba del número y **sumá solo las que tienen un 1**.

:::demo Sumar | Volver
![Tabla de posiciones 16, 8, 4, 2 y 1 con el número 11010, que da 26](imagenes/posiciones.svg)
:::

Otro ejemplo: 1010 → 8 + 0 + 2 + 0 = **10**.

:::tocar ¿Cómo sé si me salió bien?
Hacé el camino inverso. Si pasaste un número a binario, volvé a pasarlo a decimal: te tiene que dar el número del principio.
:::

## Del bit al petabyte

Ocho bits forman un **byte (B)**. A partir de ahí, cada unidad es 1.024 veces más grande que la anterior.

| Unidad | Equivale a |
|---|---|
| 1 byte (B) | 8 bits |
| 1 kilobyte (KB) | 1.024 B |
| 1 megabyte (MB) | 1.024 KB |
| 1 gigabyte (GB) | 1.024 MB |
| 1 terabyte (TB) | 1.024 GB |
| 1 petabyte (PB) | 1.024 TB |

Para pasar a una unidad **más chica**, multiplicá por 1.024. Para pasar a una **más grande**, dividí.

:::tocar ¿Cuántos videos de 500 MB entran en un pendrive de 32 GB?
Primero, la misma unidad: 32 × 1.024 = 32.768 MB. Después, dividí: 32.768 ÷ 500 = 65,5. Entran **65 videos** enteros.
:::

## Señales analógicas y digitales

- **Analógica**: es continua y puede tomar infinitos valores. Por ejemplo, la velocidad de un auto que frena: pasa por todos los valores, sin saltos.
- **Digital**: representa la información con valores separados, en general 0 y 1. Por ejemplo, un correo electrónico o un documento en un pendrive.

![Una señal analógica, que es una onda continua, y una señal digital, que salta entre 0 y 1](imagenes/senales.svg)

:::nota Para justificar bien
No alcanza con decir «es digital porque es moderno». Preguntate: ¿el valor cambia de forma continua, o está guardado como números?
:::

:::tocar Un casete y un archivo de música, ¿guardan el sonido igual?
No. El **casete** guarda una señal continua en la cinta: es analógico. El **archivo** guarda el sonido como números: es digital.
:::

## Digitalizar paso a paso

**Digitalizar** es convertir información del mundo real en ceros y unos. Tiene cuatro etapas. Mirá qué pasa cuando escaneás un dibujo hecho en papel:

| Etapa | Qué es | Al escanear un dibujo |
|---|---|---|
| 1. Captura | Un dispositivo toma la información | El escáner recorre la hoja con luz |
| 2. Muestreo | Se toman pequeñas muestras a intervalos | Divide la hoja en puntos muy chiquitos |
| 3. Cuantificación | Se asigna un valor numérico a cada muestra | A cada punto le pone un número según su color |
| 4. Codificación | Esos valores se pasan a binario | Guarda los números en ceros y unos |

Con una onda se ve todavía mejor:

:::demo Tomar muestras | Ver la onda
![Una onda continua de la que se toman nueve muestras, cada una con su número y su código binario](imagenes/muestreo.svg)
:::

## Píxeles, resolución y peso

Una imagen digital está formada por **píxeles**: cuadraditos de color tan chicos que, de lejos, no se notan.

:::demo Ampliar | Alejar
![Un corazón que, al ampliarlo, se ve formado por cuadraditos](imagenes/pixeles-zoom.svg)
:::

La **resolución** es la cantidad de píxeles o de muestras. Más resolución significa más calidad, y también **más peso** del archivo.

![El mismo círculo con 36 píxeles y con 400 píxeles](imagenes/resolucion.svg)

## Para repasar

- Un bit es un 0 o un 1. Ocho bits forman un byte.
- De decimal a binario: dividís por 2 y leés los restos de abajo hacia arriba.
- De binario a decimal: sumás las posiciones que tienen un 1.
- La señal analógica es continua y la digital usa valores separados.
- Digitalizar tiene cuatro etapas: captura, muestreo, cuantificación y codificación.

*Fuente: cuadernillo anual de la materia (2027), fichas 9 a 12.*
