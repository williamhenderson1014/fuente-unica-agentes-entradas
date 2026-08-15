'use client'

import { useState } from 'react'
import Fuente from '@/components/Fuente'
import Agente, { type Mensaje } from '@/components/Agente'
import Registro, { type Linea } from '@/components/Registro'
import {
  FUNCIONES,
  PREGUNTAS_VOZ,
  PREGUNTAS_WHATSAPP,
  SIN_DATO,
  responder,
  type Funcion,
  type Pregunta,
} from '@/lib/mock'

type Modo = 'copia' | 'fuente'
type Copia = { funciones: Funcion[]; version: number; hora: string }

const BASE = 19 * 3600 + 41 * 60

function reloj(tick: number) {
  const t = BASE + tick * 7
  const h = Math.floor(t / 3600) % 24
  const m = Math.floor(t / 60) % 60
  const s = t % 60
  const dd = (n: number) => String(n).padStart(2, '0')
  return `${dd(h)}:${dd(m)}:${dd(s)}`
}

export default function Page() {
  const [modo, setModo] = useState<Modo>('copia')
  const [funciones, setFunciones] = useState<Funcion[]>(FUNCIONES)
  const [version, setVersion] = useState(1)
  const [caida, setCaida] = useState(false)
  const [tick, setTick] = useState(0)

  const [copiaWa, setCopiaWa] = useState<Copia | null>({ funciones: FUNCIONES, version: 1, hora: reloj(0) })
  const [copiaVoz, setCopiaVoz] = useState<Copia | null>({ funciones: FUNCIONES, version: 1, hora: reloj(0) })

  const [msgsWa, setMsgsWa] = useState<Mensaje[]>([])
  const [msgsVoz, setMsgsVoz] = useState<Mensaje[]>([])
  const [log, setLog] = useState<Linea[]>([])

  function apuntar(hora: string, texto: string, tono?: 'hi' | 'warn') {
    setLog((prev) => [{ id: prev.length + 1, hora, texto, tono }, ...prev])
  }

  function avanzar() {
    const siguiente = tick + 1
    setTick(siguiente)
    return { hora: reloj(siguiente), n: siguiente }
  }

  function cambiarModo(nuevo: Modo) {
    if (nuevo === modo) return
    const { hora } = avanzar()
    setModo(nuevo)
    if (nuevo === 'fuente') {
      setCopiaWa(null)
      setCopiaVoz(null)
      apuntar(hora, `Los agentes dejan de guardar programación, consultan la fuente al responder`, 'hi')
    } else {
      const foto = { funciones, version, hora }
      setCopiaWa(foto)
      setCopiaVoz(foto)
      apuntar(hora, `Cada agente vuelve a guardar su copia de la programación, ambas en la v${version}`, 'warn')
    }
  }

  function cambiarEstado(id: string) {
    const { hora } = avanzar()
    const nueva = version + 1
    const previa = funciones.find((x) => x.id === id)
    if (!previa) return
    setFunciones((prev) =>
      prev.map((f) => (f.id === id ? { ...f, estado: f.estado === 'cancelada' ? 'programada' : 'cancelada' } : f)),
    )
    setVersion(nueva)
    const accion = previa.estado === 'cancelada' ? 'vuelve a programarse' : 'se cancela'
    apuntar(hora, `Webhook recibido: ${previa.obra}, ${previa.dia} ${previa.hora}, ${accion}. Fuente v${nueva}`, 'hi')
  }

  function tirarFuente() {
    const { hora } = avanzar()
    setCaida(!caida)
    apuntar(
      hora,
      caida ? 'La fuente vuelve a responder' : 'La fuente deja de responder, tiempo de espera agotado',
      caida ? 'hi' : 'warn',
    )
  }

  function preguntar(canal: 'wa' | 'voz', p: Pregunta) {
    const { hora, n } = avanzar()
    const nombre = canal === 'wa' ? 'WhatsApp' : 'Voz'
    const copia = canal === 'wa' ? copiaWa : copiaVoz
    const push = canal === 'wa' ? setMsgsWa : setMsgsVoz

    const cliente: Mensaje = { id: n * 10, quien: 'cliente', texto: p.texto }

    let agente: Mensaje

    if (modo === 'fuente') {
      if (caida) {
        agente = {
          id: cliente.id + 1,
          quien: 'agente',
          texto: SIN_DATO.texto,
          stamp: `no ha podido leer la fuente a las ${hora}, no responde de memoria`,
          transferir: true,
        }
        apuntar(hora, `${nombre}: sin dato, el agente no inventa y pasa a una persona`, 'warn')
      } else {
        const f = funciones.find((x) => x.id === p.funcionId)
        const r = responder(p, f)
        agente = {
          id: cliente.id + 1,
          quien: 'agente',
          texto: r.texto,
          stamp: `dato leído a las ${hora} · fuente v${version}`,
          transferir: r.transferir,
        }
        apuntar(hora, `${nombre}: respondido leyendo la fuente v${version}`)
      }
    } else {
      const foto = copia ?? { funciones, version, hora }
      const f = foto.funciones.find((x) => x.id === p.funcionId)
      const r = responder(p, f)
      const desfasado = foto.version !== version
      const avisos: string[] = []
      if (desfasado) {
        avisos.push(
          `El agente ha contestado con su copia v${foto.version} y la fuente va por la v${version}. Ese dato ya no es cierto y el cliente no tiene forma de saberlo.`,
        )
      }
      if (caida) {
        avisos.push('La fuente lleva caída un rato y el agente ni se ha enterado, sigue contestando igual de seguro.')
      }
      agente = {
        id: cliente.id + 1,
        quien: 'agente',
        texto: r.texto,
        stamp: `copia guardada a las ${foto.hora} · v${foto.version}, no ha consultado nada`,
        transferir: r.transferir,
        alerta: avisos.length ? avisos.join(' ') : undefined,
      }
      apuntar(
        hora,
        desfasado
          ? `${nombre}: respondido con la copia v${foto.version}, la fuente va por la v${version}`
          : `${nombre}: respondido con la copia v${foto.version}`,
        desfasado ? 'warn' : undefined,
      )
    }

    push((prev) => [...prev, cliente, agente])
  }

  function resync(canal: 'wa' | 'voz') {
    const { hora } = avanzar()
    const foto = { funciones, version, hora }
    if (canal === 'wa') setCopiaWa(foto)
    else setCopiaVoz(foto)
    apuntar(
      hora,
      `Alguien ha reeditado a mano el agente de ${canal === 'wa' ? 'WhatsApp' : 'voz'}, ahora va por la v${version}`,
      'warn',
    )
  }

  function reiniciar() {
    setModo('copia')
    setFunciones(FUNCIONES)
    setVersion(1)
    setCaida(false)
    setTick(0)
    setCopiaWa({ funciones: FUNCIONES, version: 1, hora: reloj(0) })
    setCopiaVoz({ funciones: FUNCIONES, version: 1, hora: reloj(0) })
    setMsgsWa([])
    setMsgsVoz([])
    setLog([])
  }

  return (
    <main className="wrap">
      <h1>Una cancelación, dos canales, ningún agente tocado</h1>
      <p className="sub">
        La función del sábado a las 19:00 se cae. Aquí se ve la diferencia entre un agente que guarda el horario dentro
        y un agente que lo pregunta en el momento de responder.
      </p>

      <div className="modo">
        <button className={modo === 'copia' ? 'on mal' : ''} onClick={() => cambiarModo('copia')}>
          <b>Copia dentro del agente</b>
          <span>Cada agente guarda su versión de la programación, así que cada cambio son dos ediciones a mano.</span>
        </button>
        <button className={modo === 'fuente' ? 'on' : ''} onClick={() => cambiarModo('fuente')}>
          <b>Consulta a la fuente</b>
          <span>Los agentes no guardan nada, preguntan qué es verdad justo antes de contestar.</span>
        </button>
      </div>

      <div className="guia">
        <b>Pruébalo así.</b> Con el interruptor en copia, cancela la función del sábado y vuelve a preguntar por los dos
        canales, los dos siguen vendiéndola. Pásalo luego a consulta a la fuente y pregunta otra vez, sin tocar ningún
        agente. Después tira la fuente y compara qué contesta cada uno cuando no hay dato.
      </div>

      <div className="grid">
        <Fuente
          funciones={funciones}
          version={version}
          caida={caida}
          onCambiarEstado={cambiarEstado}
          onCaida={tirarFuente}
        />
        <Agente
          titulo="Agente de WhatsApp"
          canal="WhatsApp"
          mensajes={msgsWa}
          preguntas={PREGUNTAS_WHATSAPP}
          copia={copiaWa}
          onPreguntar={(p) => preguntar('wa', p)}
          onResync={() => resync('wa')}
        />
        <Agente
          titulo="Agente de voz"
          canal="teléfono"
          mensajes={msgsVoz}
          preguntas={PREGUNTAS_VOZ}
          copia={copiaVoz}
          onPreguntar={(p) => preguntar('voz', p)}
          onResync={() => resync('voz')}
        />
      </div>

      <div className="reset">
        <Registro lineas={log} />
      </div>

      <div className="reset">
        <button className="mini" onClick={reiniciar}>
          Volver a empezar
        </button>
      </div>

      <p className="pie">
        Demo con datos inventados. Ni los teatros, ni las obras, ni los horarios son reales, y nada de lo que aparece
        aquí es una oferta. La marca de cada respuesta, con la hora y la versión del dato usado, es la misma que se
        guardaría en el registro de conversaciones.
      </p>
    </main>
  )
}
