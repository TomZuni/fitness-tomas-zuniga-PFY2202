// Barra de progreso accesible. Props: valor, maximo y etiqueta (lo que lee un lector de pantalla).
export default function BarraProgreso({ valor, maximo, etiqueta }) {
  const porcentaje = maximo > 0 ? Math.min(100, Math.round((valor / maximo) * 100)) : 0
  return (
    <div
      role="progressbar"
      aria-label={etiqueta}
      aria-valuemin={0}
      aria-valuemax={maximo}
      aria-valuenow={Math.min(valor, maximo)}
      className="h-3 w-full overflow-hidden rounded-full bg-cielo-100"
    >
      <div className="h-full rounded-full bg-cielo-600 transition-all" style={{ width: `${porcentaje}%` }} />
    </div>
  )
}
