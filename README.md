# Fuente única de funciones

Una función prevista para el sábado a las 19:00 se cancela. ¿Cómo se enteran a la vez el agente de
WhatsApp y el agente de voz, sin que nadie entre a editarlos uno por uno?

Esta página es la respuesta, en una pantalla y con datos inventados. No es un producto, es la
decisión de arquitectura de la que depende todo lo demás.

## Qué se ve

Un interruptor arriba con las dos formas de montarlo:

- **Copia dentro del agente.** Cada agente guarda su propia versión de la programación. Es lo
  habitual cuando el catálogo se mete en el prompt o en una base de conocimiento. Cancela la
  función del sábado y pregunta otra vez: los dos agentes siguen dando las 19:00 y siguen
  vendiendo entradas, cada uno con una copia vieja, y hacen falta dos ediciones a mano para
  arreglarlo.
- **Consulta a la fuente.** Los agentes no guardan nada. Preguntan qué es verdad justo antes de
  contestar. La cancelación entra una sola vez, por webhook, y los dos canales dejan de ofrecerla
  sin que nadie los toque.

Hay un botón para tirar la fuente. Con copia, el agente ni se entera y sigue contestando igual de
seguro. Consultando la fuente, no inventa: dice que no lo puede confirmar y pasa a una persona.

Debajo de cada respuesta va la marca del dato con el que contestó, hora y versión. Es lo que
después vive en el registro de conversaciones, y es la línea que decide una devolución el día que
alguien discuta en taquilla.

## Correr en local

```
npm install
npm run dev
```

Abre http://localhost:3000

## Cómo está hecho

Next.js con App Router, una sola página, sin backend, sin base de datos y sin llamadas a ningún
modelo. Los datos de ejemplo están en `lib/mock.ts` y las respuestas del agente se generan con una
función pura, para que lo único que se demuestre aquí sea de dónde sale el dato y no lo bien que
redacta un modelo.

- `lib/mock.ts` funciones de ejemplo, preguntas de cliente y redacción de las respuestas
- `components/Fuente.tsx` la fuente central, con cancelación y caída
- `components/Agente.tsx` un canal, con su chat, su copia y su botón de reedición a mano
- `components/Registro.tsx` el registro de eventos
- `app/page.tsx` el estado, el versionado y las dos arquitecturas

Todos los teatros, obras, horarios y aforos son inventados. Nada de lo que aparece aquí es una
oferta.
