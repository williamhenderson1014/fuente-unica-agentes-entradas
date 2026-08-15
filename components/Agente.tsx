'use client'

import { useEffect, useRef } from 'react'
import type { Pregunta } from '@/lib/mock'

export type Mensaje = {
  id: number
  quien: 'cliente' | 'agente'
  texto: string
  stamp?: string
  alerta?: string
  transferir?: boolean
}

type Props = {
  titulo: string
  canal: string
  mensajes: Mensaje[]
  preguntas: Pregunta[]
  copia: { version: number; hora: string } | null
  onPreguntar: (p: Pregunta) => void
  onResync: () => void
}

export default function Agente({ titulo, canal, mensajes, preguntas, copia, onPreguntar, onResync }: Props) {
  const chat = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (chat.current) chat.current.scrollTop = chat.current.scrollHeight
  }, [mensajes])

  return (
    <div className="card">
      <header>
        <h2>{titulo}</h2>
        <span className="ver">{copia ? `copia v${copia.version}` : 'sin copia'}</span>
      </header>

      <div className="body chat" ref={chat}>
        {mensajes.length === 0 ? (
          <div className="vacio">Elige abajo lo que pregunta el cliente por {canal}.</div>
        ) : (
          mensajes.map((m) => (
            <div key={m.id} className={m.quien === 'cliente' ? 'msg cli' : 'msg ag'}>
              <div className="burb">{m.texto}</div>
              {m.stamp ? <div className="stamp">{m.stamp}</div> : null}
              {m.transferir ? <div className="traspaso">Pasa a una persona con la conversación entera</div> : null}
              {m.alerta ? <div className="alerta">{m.alerta}</div> : null}
            </div>
          ))
        )}
      </div>

      <div className="preg">
        {preguntas.map((p) => (
          <button key={p.id} onClick={() => onPreguntar(p)}>
            {p.texto}
          </button>
        ))}
        {copia ? (
          <button className="mini resync" onClick={onResync}>
            Reeditar este agente a mano
          </button>
        ) : null}
      </div>
    </div>
  )
}
