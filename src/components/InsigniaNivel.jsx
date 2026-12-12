// Etiqueta de color con el nivel de un entrenamiento (Principiante, Intermedio o Avanzado).
const COLORES = {
  Principiante: 'bg-emerald-100 text-emerald-800',
  Intermedio: 'bg-amber-100 text-amber-900',
  Avanzado: 'bg-rose-100 text-rose-800',
}

export default function InsigniaNivel({ nivel }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${COLORES[nivel] ?? 'bg-slate-200 text-slate-700'}`}>{nivel}</span>
}
