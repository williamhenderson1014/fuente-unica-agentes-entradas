// Datos inventados. Ningún dato real de ningún teatro ni de ninguna empresa.

export type Estado = 'programada' | 'cancelada'

export type Funcion = {
  id: string
  obra: string
  teatro: string
  dia: string
  hora: string
  estado: Estado
  edadMinima: number
  duracion: number
  accesible: boolean
}

export const FUNCIONES: Funcion[] = [
  {
    id: 'f1',
    obra: 'La casa de los vientos',
    teatro: 'Teatro Vela',
    dia: 'sábado 22',
    hora: '19:00',
    estado: 'programada',
    edadMinima: 12,
    duracion: 105,
    accesible: true,
  },
  {
    id: 'f2',
    obra: 'La casa de los vientos',
    teatro: 'Teatro Vela',
    dia: 'domingo 23',
    hora: '18:00',
    estado: 'programada',
    edadMinima: 12,
    duracion: 105,
    accesible: true,
  },
  {
    id: 'f3',
    obra: 'El cuento del ratón viajero',
    teatro: 'Sala Amadeo',
    dia: 'sábado 22',
    hora: '11:30',
    estado: 'programada',
    edadMinima: 3,
    duracion: 55,
    accesible: false,
  },
]

export type TipoPregunta = 'horario' | 'entradas' | 'infantil' | 'accesible'

export type Pregunta = {
  id: string
  texto: string
  funcionId: string
  tipo: TipoPregunta
}

export const PREGUNTAS_WHATSAPP: Pregunta[] = [
  { id: 'w1', texto: '¿A qué hora es la función del sábado en el Teatro Vela?', funcionId: 'f1', tipo: 'horario' },
  { id: 'w2', texto: '¿Quedan entradas para el sábado por la noche?', funcionId: 'f1', tipo: 'entradas' },
  { id: 'w3', texto: '¿Puedo llevar a mi hija de 8 años al ratón viajero?', funcionId: 'f3', tipo: 'infantil' },
]

export const PREGUNTAS_VOZ: Pregunta[] = [
  { id: 'v1', texto: 'Hola, llamaba por la del sábado, ¿a qué hora empieza?', funcionId: 'f1', tipo: 'horario' },
  { id: 'v2', texto: '¿Me quedan dos butacas para el sábado?', funcionId: 'f1', tipo: 'entradas' },
  { id: 'v3', texto: '¿La sala del sábado tiene acceso para silla de ruedas?', funcionId: 'f1', tipo: 'accesible' },
]

export type Respuesta = { texto: string; transferir: boolean }

export function responder(pregunta: Pregunta, funcion: Funcion | undefined): Respuesta {
  if (!funcion) {
    return {
      texto: 'No encuentro esa función en el sistema, te paso con una persona para que lo mire.',
      transferir: true,
    }
  }

  const cancelada = funcion.estado === 'cancelada'

  if (pregunta.tipo === 'horario') {
    return cancelada
      ? {
          texto: `La función de ${funcion.obra} del ${funcion.dia} se ha cancelado, así que ya no tiene horario. Te paso con una persona para el cambio o la devolución.`,
          transferir: true,
        }
      : {
          texto: `${funcion.obra} en ${funcion.teatro}, ${funcion.dia} a las ${funcion.hora}. Dura ${funcion.duracion} minutos sin descanso.`,
          transferir: false,
        }
  }

  if (pregunta.tipo === 'entradas') {
    return cancelada
      ? {
          texto: `Esa función ya no está en pie, no puedo venderte entradas. Si ya tienes una comprada te paso con una persona y te la resuelve hoy mismo.`,
          transferir: true,
        }
      : {
          texto: `Sí, quedan localidades para el ${funcion.dia} a las ${funcion.hora}. Te mando el enlace de compra por aquí.`,
          transferir: false,
        }
  }

  if (pregunta.tipo === 'infantil') {
    return cancelada
      ? {
          texto: `Podría, es a partir de ${funcion.edadMinima} años, pero esa función está cancelada. Te paso con una persona para buscarle otro pase.`,
          transferir: true,
        }
      : {
          texto: `Sí, es a partir de ${funcion.edadMinima} años y dura ${funcion.duracion} minutos. La entrada infantil es hasta los 12.`,
          transferir: false,
        }
  }

  const acceso = funcion.accesible
    ? 'Sí, la sala tiene acceso y plazas reservadas para silla de ruedas.'
    : 'Esa sala no tiene acceso adaptado, te paso con una persona para buscar alternativa.'

  return cancelada
    ? { texto: `${acceso} Aun así esa función está cancelada, te paso con una persona.`, transferir: true }
    : { texto: acceso, transferir: !funcion.accesible }
}

export const SIN_DATO: Respuesta = {
  texto: 'Ahora mismo no puedo confirmarte ese dato. Prefiero no decirte algo que no esté seguro, te paso con una persona.',
  transferir: true,
}
