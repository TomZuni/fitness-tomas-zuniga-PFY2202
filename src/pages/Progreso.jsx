// Progreso: meta semanal, estadísticas y el historial de entrenamientos hechos.
import { Link } from 'react-router-dom'
import usePlan from '../hooks/usePlan.js'
import BarraProgreso from '../components/BarraProgreso.jsx'
import ControlCantidad from '../components/ControlCantidad.jsx'
import EstadoVacio from '../components/EstadoVacio.jsx'
import { tarjeta, botonAcento, botonSecundario } from '../estilos.js'
import { META_MAXIMA, META_MINIMA } from '../context/PlanContext.jsx'
import { formatoCalorias, formatoDuracion, formatoFechaHora } from '../utils.js'

function Estadistica({ titulo, valor }) {
  return (
    <div className={tarjeta}>
      <dt className="text-sm text-noche-700">{titulo}</dt>
      <dd className="mt-1 text-2xl font-bold">{valor}</dd>
    </div>
  )
}

export default function Progreso() {
  const { historial, metaSemanal, resumen, cambiarMeta, borrarHistorial } = usePlan()
  const cumplida = resumen.semana.sesiones >= metaSemanal

  return (
    <section aria-labelledby="tituloProgreso">
      <h1 id="tituloProgreso" className="text-2xl font-bold">Progreso</h1>

      <div className={`${tarjeta} mt-6`} data-resumen="meta">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Meta semanal</h2>
          <ControlCantidad
            valor={metaSemanal}
            etiqueta="Sesiones por semana"
            onRestar={() => cambiarMeta(metaSemanal - 1)}
            onSumar={() => cambiarMeta(metaSemanal + 1)}
            restarDeshabilitado={metaSemanal <= META_MINIMA}
            sumarDeshabilitado={metaSemanal >= META_MAXIMA}
          />
        </div>
        <p className="mt-3 mb-2 text-sm">
          <strong>{resumen.semana.sesiones} de {metaSemanal}</strong> sesiones en los últimos 7 días
          {cumplida && <span className="ml-2 font-bold text-emerald-800">¡Meta cumplida! 🎉</span>}
        </p>
        <BarraProgreso valor={resumen.semana.sesiones} maximo={metaSemanal} etiqueta="Avance de la meta semanal" />
      </div>

      <dl className="mt-6 grid gap-4 sm:grid-cols-3" aria-label="Estadísticas de los últimos 7 días">
        <Estadistica titulo="Sesiones (7 días)" valor={resumen.semana.sesiones} />
        <Estadistica titulo="Tiempo entrenado (7 días)" valor={formatoDuracion(resumen.semana.minutos)} />
        <Estadistica titulo="Calorías (7 días)" valor={formatoCalorias(resumen.semana.calorias)} />
      </dl>

      <h2 className="mt-10 mb-4 text-xl font-bold">Historial</h2>
      {historial.length === 0 ? (
        <EstadoVacio icono="🏁" titulo="Aún no registras entrenamientos" texto="Cuando marques uno de tu plan como hecho, quedará guardado aquí.">
          <Link to="/mi-plan" className={botonAcento}>Ir a mi plan</Link>
        </EstadoVacio>
      ) : (
        <>
          <p className="mb-3 text-sm text-noche-700" data-resumen="total">
            En total: {resumen.total.sesiones} {resumen.total.sesiones === 1 ? 'sesión' : 'sesiones'} · {formatoDuracion(resumen.total.minutos)} · {formatoCalorias(resumen.total.calorias)}
          </p>
          <ul className="grid gap-3">
            {historial.map((h) => (
              <li key={h.uid} data-historial={h.uid} className="rounded-xl border border-cielo-100 bg-white p-4">
                <p className="font-bold"><span aria-hidden="true">{h.entrenamiento.icono}</span> {h.entrenamiento.titulo}</p>
                <p className="text-sm text-noche-700">
                  {formatoFechaHora(h.fecha)} · {formatoDuracion(h.entrenamiento.duracionMin)} · {formatoCalorias(h.calorias)}
                </p>
              </li>
            ))}
          </ul>
          <button type="button" className={`${botonSecundario} mt-4`} onClick={borrarHistorial}>Borrar historial</button>
        </>
      )}
    </section>
  )
}
