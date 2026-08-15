'use client'

export type Linea = { id: number; hora: string; texto: string; tono?: 'hi' | 'warn' }

export default function Registro({ lineas }: { lineas: Linea[] }) {
  return (
    <div className="card">
      <header>
        <h2>Registro</h2>
        <span className="ver">{lineas.length} eventos</span>
      </header>
      <div className="body log">
        {lineas.length === 0 ? (
          <div className="vacio">Todavía no ha pasado nada. Cancela una función o escribe a un agente.</div>
        ) : (
          lineas.map((l) => (
            <div key={l.id} className={l.tono ?? ''}>
              <span>{l.hora}</span>
              {l.texto}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
