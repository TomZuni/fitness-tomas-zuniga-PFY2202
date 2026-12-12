// Mi plan: los entrenamientos planificados, agrupados por día de la semana.
// Desde aquí se marcan como hechos (pasan al historial) o se quitan del plan.
import { Link } from 'react-router-dom'
import usePlan from '../hooks/usePlan.js'
import EstadoVacio from '../components/EstadoVacio.jsx'
import { tarjeta, boton, botonAcento, botonSecundario } from '../estilos.js'
import { DIAS, capitalizar, formatoCalorias, formatoDuracion } from '../utils.js'

export default function MiPlan() {
  const { plan, pendientes, completar, quitar, vaciarPlan } = usePlan()

  if (pendientes === 0) {
    return (
      <EstadoVacio icono="📋" titulo="Tu plan está vacío" texto="Agrega entrenamientos desde su detalle y aparecerán aquí, ordenados por día.">
        <Link to="/entrenamientos" className={botonAcento}>Explorar entrenamientos</Link>
      </EstadoVacio>
    )
  }

  const minutos = plan.reduce((suma, p) => suma + p.entrenamiento.duracionMin, 0)
  const calorias = plan.reduce((suma, p) => suma + p.calorias, 0)

  return (
    <section aria-labelledby="tituloPlan">
      <h1 id="tituloPlan" className="text-2xl font-bold">Mi plan semanal</h1>
      <p className="mt-1 mb-6 text-noche-700" data-resumen="plan">
        {pendientes} {pendientes === 1 ? 'entrenamiento pendiente' : 'entrenamientos pendientes'} · {formatoDuracion(minutos)} · {formatoCalorias(calorias)}
      </p>

      <div className="grid gap-4">
        {DIAS.filter((dia) => plan.some((p) => p.dia === dia)).map((dia) => (
          <section key={dia} className={tarjeta} aria-labelledby={`dia-${dia}`} data-dia={dia}>
            <h2 id={`dia-${dia}`} className="text-lg font-bold">{capitalizar(dia)}</h2>
            <ul className="mt-3 grid gap-3">
              {plan.filter((p) => p.dia === dia).map((item) => (
                <li key={item.uid} data-plan={item.uid} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-cielo-50 p-3">
                  <div>
                    <Link to={`/entrenamientos/${item.entrenamiento.id}`} className="font-bold hover:underline">
                      <span aria-hidden="true">{item.entrenamiento.icono}</span> {item.entrenamiento.titulo}
                    </Link>
                    <p className="text-sm text-noche-700">
                      {item.entrenamiento.categoria} · {formatoDuracion(item.entrenamiento.duracionMin)} · {formatoCalorias(item.calorias)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" className={boton} onClick={() => completar(item.uid)}>Marcar como hecho</button>
                    <button type="button" className={botonSecundario} onClick={() => quitar(item.uid)}>Quitar</button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <button type="button" className={`${botonSecundario} mt-6`} onClick={vaciarPlan}>Vaciar plan</button>
    </section>
  )
}
