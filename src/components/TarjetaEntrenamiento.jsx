// Tarjeta de un entrenamiento en los listados. Toda la tarjeta es un enlace a su detalle.
// Props: entrenamiento ({ id, titulo, categoria, nivel, duracionMin, icono, descripcion }).
import { Link } from 'react-router-dom'
import InsigniaNivel from './InsigniaNivel.jsx'
import { formatoDuracion } from '../utils.js'

export default function TarjetaEntrenamiento({ entrenamiento }) {
  const { id, titulo, categoria, nivel, duracionMin, icono, descripcion } = entrenamiento
  return (
    <Link
      to={`/entrenamientos/${id}`}
      data-entrenamiento={id}
      className="block rounded-2xl border border-cielo-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-sol-500 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sol-500"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-4xl" aria-hidden="true">{icono}</span>
        <InsigniaNivel nivel={nivel} />
      </div>
      <h3 className="mt-3 text-lg font-bold">{titulo}</h3>
      <p className="text-sm font-semibold text-cielo-700">{categoria} · {formatoDuracion(duracionMin)}</p>
      <p className="mt-2 text-sm text-noche-700">{descripcion}</p>
      <p className="mt-3 text-sm font-semibold text-sol-600">Ver detalle →</p>
    </Link>
  )
}
