Tocás una tecla y aparece una letra. Parece instantáneo, pero en el medio pasan muchas cosas. En esta unidad vas a abrir la computadora, por lo menos con la imaginación, para ver quién hace qué.

## Entrada, proceso y salida

Todas las computadoras repiten el mismo ciclo, muchísimas veces por segundo:

1. **Entrada**: llegan datos desde afuera. Tocás una tecla, hablás por el micrófono.
2. **Proceso**: la computadora transforma esos datos siguiendo instrucciones.
3. **Salida**: te muestra el resultado, en la pantalla o en los parlantes, por ejemplo.

![El recorrido de un dato: entra por el teclado, se procesa en la CPU y sale por la pantalla](imagenes/proceso.svg)

:::nota La computadora no piensa
Ejecuta instrucciones a una velocidad altísima. Si las instrucciones están mal, el resultado también va a estar mal, solo que muy rápido.
:::

Una netbook, una PC y un celular comparten la misma organización básica, conocida como **arquitectura de Von Neumann**: una CPU, una memoria principal, almacenamiento y dispositivos de entrada y salida.

## La CPU por dentro

La **CPU** (Unidad Central de Proceso) es el procesador. Se la suele llamar «el cerebro» de la computadora. Tiene tres partes principales:

- **Unidad de control (UC)**: dirige y coordina, como quien dirige una orquesta.
- **Unidad aritmético-lógica (ALU)**: hace las cuentas y las comparaciones.
- **Registros**: una memoria muy chiquita y muy rápida para lo que se está usando en ese instante.

![La CPU con sus tres partes: unidad de control, ALU y registros](imagenes/cpu.svg)

## Memorias y almacenamiento

No todo lo que «guarda» una computadora dura lo mismo.

- **RAM**: la memoria de trabajo. Tiene lo que estás usando ahora. Es rápida, pero **se borra** cuando se corta la energía.
- **ROM**: guarda las instrucciones de arranque (BIOS o UEFI). **No se borra** al apagar.
- **Almacenamiento**: el disco rígido (HDD) o el disco de estado sólido (SSD). Ahí quedan tus archivos y programas aunque apagues.

Probá qué pasa con un trabajo sin guardar cuando se corta la luz.

:::demo Cortar la luz | Volver a encender
![La RAM se vacía al cortar la luz y el disco conserva los archivos](imagenes/memorias.svg)
:::

:::tocar ¿HDD o SSD?
El **HDD** guarda la información en discos magnéticos que giran. Suele ofrecer más capacidad por menos plata. El **SSD** no tiene partes que se muevan: es más rápido y resiste mejor los golpes.
:::

:::tocar ¿En qué se parece la RAM a un escritorio?
La RAM es como la mesa donde trabajás: cuanto más grande, más cosas podés tener abiertas a la vez. El disco es como el armario: entra mucho más, pero tenés que ir a buscarlo.
:::

Para medir la capacidad usamos múltiplos del **byte**. En la materia trabajamos con esta equivalencia: **1 GB = 1.024 MB**.

## Placa madre y periféricos

La **placa madre** conecta todo: la CPU, las memorias, el almacenamiento y los puertos.

![Una placa madre con el procesador, la memoria RAM, el disco y los puertos señalados](imagenes/placa.svg)

Hay dos partes de las que se habla poco:

- **Fuente de alimentación**: convierte la corriente alterna del enchufe en la corriente continua que usan los componentes.
- **Pila CMOS**: mantiene la hora y la configuración cuando el equipo está apagado.

Los **periféricos** permiten que la computadora reciba, muestre, guarde o transmita información.

| Tipo | Qué hace | Ejemplos |
|---|---|---|
| Entrada | Envía datos a la computadora | Teclado, mouse, micrófono, cámara web, escáner |
| Salida | Muestra o entrega el resultado | Monitor, impresora, parlantes, proyector |
| Almacenamiento | Guarda datos | Disco rígido, SSD, pendrive, tarjeta SD |
| Red | Conecta con otros equipos | Placa de red, Wi-Fi, módem, router |

:::tocar ¿Una pantalla táctil es de entrada o de salida?
Es de las dos. Muestra información (salida) y recibe tus toques (entrada).
:::

## Tipos de computadoras

No existe «la mejor computadora». Existe la que conviene para cada uso.

![Siluetas de una netbook, una notebook, una PC de escritorio y una All-in-One](imagenes/equipos.svg)

### Netbook

Portátil y muy compacta. Su nombre junta *net* (red) y *book* (libro). Sirve para navegar, escribir y estudiar. Tiene un procesador de bajo consumo, así que no está pensada para editar video ni para juegos exigentes.

### Notebook

También es portátil, pero más potente. Se la llama *laptop*. Según el modelo, puede reemplazar a una PC de escritorio en muchas tareas.

### PC de escritorio

Está formada por partes separadas: gabinete, monitor, teclado y mouse. No se traslada con facilidad, pero podés cambiar o mejorar sus componentes de a uno.

### All-in-One

«Todo en uno»: los componentes están dentro del cuerpo del monitor. Ocupa poco lugar, aunque es difícil de reparar o actualizar por tu cuenta.

:::nota Marca no es tipo
«Es una Samsung» no dice qué tipo de computadora es. Para comparar equipos, usá siempre los mismos criterios: tamaño, potencia, batería, precio, uso.
:::

:::tocar ¿Sabías que en las escuelas argentinas se repartieron netbooks?
El programa Conectar Igualdad entregó netbooks a estudiantes de secundaria de todo el país. En 2015, el gobierno nacional informó que se habían entregado 5 millones.
:::

## El sistema operativo

«¿Windows es la computadora?» No: es su **sistema operativo**, el programa principal. Hace de intermediario entre vos, las apps y el hardware.

![El sistema operativo entre las apps y el hardware](imagenes/sistema.svg)

Se ocupa de:

- Administrar el procesador, la memoria y los dispositivos conectados.
- Organizar los archivos y las carpetas.
- Darte una interfaz para usar el equipo: ventanas, íconos, menús.
- Permitir que los demás programas funcionen.

Tu celular también tiene uno: Android o iOS.

### Software propietario y software libre

- **Propietario**: el código es cerrado y lo controla una empresa. No podés ver cómo está hecho ni modificarlo. Ejemplos: Windows y macOS.
- **Libre**: el código está disponible. Se puede usar, estudiar, modificar y compartir. Ejemplos: Ubuntu y Debian, que son versiones de Linux.

:::tocar Un sistema libre hecho en Argentina
**Huayra** es un sistema operativo libre basado en Linux. Se desarrolló en el país para la educación y vino instalado en netbooks de Conectar Igualdad.
:::

### Los intrusos: primer contacto

**Malware** es cualquier software creado para dañar o infiltrarse en un equipo. Algunos tipos:

- **Virus**: se copia a sí mismo dentro de otros programas y daña archivos.
- **Troyano**: se disfraza de programa útil para que lo instales.
- **Spyware**: espía lo que hacés sin que te enteres.
- **Ransomware**: secuestra tus archivos y pide un pago para devolverlos.

Un **antivirus** ayuda a detectarlo y bloquearlo, pero no alcanza si descargás cualquier cosa. Cuatro reglas de oro:

1. No abras adjuntos de desconocidos.
2. Descargá solo de sitios y tiendas oficiales.
3. Mantené el sistema actualizado.
4. Usá contraseñas seguras y no las repitas.

En la unidad 5 vamos a profundizar en este tema.

## Mantenimiento preventivo

- **Preventivo**: se hace **antes** de que algo falle.
- **Correctivo**: se hace **después**, para reparar.

El polvo tapa los ventiladores, el equipo levanta temperatura y anda peor.

:::demo Limpiar | Volver al polvo
![Un gabinete con polvo y temperatura alta, que se limpia al tocar el botón](imagenes/limpieza.svg)
:::

El mantenimiento cuida dos cosas:

- **Hardware**: limpieza, temperatura, cables y conexiones.
- **Software**: actualizaciones, antivirus, espacio libre y copias de seguridad.

:::nota Antes de abrir un gabinete
Apagá el equipo y **desenchufalo**. Descargá la electricidad estática tocando una superficie metálica conectada a tierra o usando una pulsera antiestática. **Nunca abras la fuente de alimentación**: puede conservar energía peligrosa aunque esté desenchufada. En la escuela, hacelo siempre con tu docente.
:::

**Herramientas que se usan:** destornilladores, pulsera antiestática, pincel, alcohol isopropílico, paño de microfibra, pasta térmica y goma blanca para los contactos de la RAM.

Si usás aire comprimido, aplicalo en ráfagas cortas, con el envase en posición vertical y frenando las aspas del ventilador para que no giren.

## Para repasar

- Entrada, proceso y salida: ese es el ciclo de toda computadora.
- La CPU procesa, la RAM trabaja en el momento y el disco guarda.
- El equipo se elige por el uso, no por la marca.
- El sistema operativo es el intermediario entre vos y el hardware.
- Prevenir es más barato que reparar.

*Fuentes: presentación «Alfabetización informática» y guía «Tipos de computadoras y sus partes», de la materia. Cuadernillo de intensificación de la materia (2026). Educ.ar, sobre Huayra. Presidencia de la Nación, 2015, sobre Conectar Igualdad. Guías de limpieza de HP y Corsair.*
