// Funciones para mostrar duraciones, calorías y fechas en español de Chile, y para calcular el avance.
export const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']

export const capitalizar = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1)

// 30 -> "30 min"   65 -> "1 h 5 min"   120 -> "2 h"
export const formatoDuracion = (minutos) => {
  if (minutos < 60) return `${minutos} min`
  const horas = Math.floor(minutos / 60)
  const resto = minutos % 60
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`
}

// 1250 -> "1.250 kcal"
export const formatoCalorias = (calorias) => `${new Intl.NumberFormat('es-CL').format(calorias)} kcal`

// 45 -> "45 s"   300 -> "5 min"   90 -> "1 min 30 s"
export const formatoSegundos = (segundos) => {
  if (segundos < 60) return `${segundos} s`
  const minutos = Math.floor(segundos / 60)
  const resto = segundos % 60
  return resto === 0 ? `${minutos} min` : `${minutos} min ${resto} s`
}

// Cada serie se mide en repeticiones o en segundos: (12, 'repeticiones') -> "12 rep."   (45, 'segundos') -> "45 s"
export const formatoMedida = (cantidad, medida) => (medida === 'segundos' ? formatoSegundos(cantidad) : `${cantidad} rep.`)

const formatoFecha = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
// "2027-01-15T07:30:00.000Z" -> "15 ene 2027, 04:30" (según la hora local)
export const formatoFechaHora = (iso) => formatoFecha.format(new Date(iso))

const MS_POR_DIA = 24 * 60 * 60 * 1000

// ¿La fecha está dentro de los últimos "dias" días (contados hacia atrás desde "ahora")?
export const enUltimosDias = (iso, dias, ahora = Date.now()) => {
  const diferencia = ahora - new Date(iso).getTime()
  return diferencia >= 0 && diferencia < dias * MS_POR_DIA
}

// Resume el historial: lo hecho en los últimos 7 días y el total de siempre.
export function calcularResumen(historial, ahora = Date.now()) {
  const sumar = (lista) => ({
    sesiones: lista.length,
    minutos: lista.reduce((suma, h) => suma + h.entrenamiento.duracionMin, 0),
    calorias: lista.reduce((suma, h) => suma + h.calorias, 0),
  })
  return { semana: sumar(historial.filter((h) => enUltimosDias(h.fecha, 7, ahora))), total: sumar(historial) }
}

// Recarga la página. Está en una función aparte para poder reemplazarla en las pruebas automáticas.
export const recargarPagina = () => window.location.reload()
