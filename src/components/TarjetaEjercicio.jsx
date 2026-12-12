// Un ejercicio del detalle: series, repeticiones (o segundos), descanso y calorías.
// Props: ejercicio ({ nombre, musculo, series, repeticiones, medida, descansoSeg, calorias }).
import { formatoCalorias, formatoMedida, formatoSegundos } from '../utils.js'

export default function TarjetaEjercicio({ ejercicio }) {
  const { id, nombre, musculo, series, repeticiones, medida, descansoSeg, calorias } = ejercicio
  return (
    <li data-ejercicio={id} className="rounded-xl border border-cielo-100 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold">{nombre}</h3>
        <span className="rounded-full bg-cielo-100 px-2 py-0.5 text-xs font-semibold text-noche-800">{musculo}</span>
      </div>
      <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
        <div><dt className="text-noche-700">Series</dt><dd className="font-semibold">{series}</dd></div>
        <div><dt className="text-noche-700">{medida === 'segundos' ? 'Duración' : 'Repeticiones'}</dt><dd className="font-semibold">{formatoMedida(repeticiones, medida)}</dd></div>
        <div><dt className="text-noche-700">Descanso</dt><dd className="font-semibold">{descansoSeg === 0 ? 'Sin descanso' : formatoSegundos(descansoSeg)}</dd></div>
        <div><dt className="text-noche-700">Calorías</dt><dd className="font-semibold">{formatoCalorias(calorias)}</dd></div>
      </dl>
    </li>
  )
}
