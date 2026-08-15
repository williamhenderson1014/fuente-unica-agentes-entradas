'use client'

import type { Funcion } from '@/lib/mock'

type Props = {
  funciones: Funcion[]
  version: number
  caida: boolean
  onCambiarEstado: (id: string) => void
  onCaida: () => void
}

export default function Fuente({ funciones, version, caida, onCambiarEstado, onCaida }: Props) {
  return (
    <div className="card">
      <header>
        <h2>Fuente central</h2>
        <span className="ver">versión {version}</span>
      </header>
      <div className="body">
        {funciones.map((f) => {
          const off = f.estado === 'cancelada'
          return (
            <div key={f.id} className={off ? 'func off' : 'func'}>
              <div className="obra">{f.obra}</div>
              <div className="meta">
                {f.teatro} · {f.dia} · {f.hora}
              </div>
              <div className="fila">
                <span className={off ? 'pill no' : 'pill ok'}>{off ? 'cancelada' : 'programada'}</span>
                <button className={off ? 'mini' : 'mini peligro'} onClick={() => onCambiarEstado(f.id)}>
                  {off ? 'Reprogramar' : 'Cancelar función'}
                </button>
              </div>
            </div>
          )
        })}

        <div className="caida">
          <span className="lbl">{caida ? 'La fuente no responde' : 'La fuente responde bien'}</span>
          <button className={caida ? 'mini' : 'mini peligro'} onClick={onCaida}>
            {caida ? 'Levantar fuente' : 'Tirar la fuente'}
          </button>
        </div>
      </div>
    </div>
  )
}
