// Estado global del plan de entrenamiento: lo que el usuario planificó (por día), lo que ya hizo (historial)
// y su meta semanal. Con Context + useState, cualquier página lee y modifica el mismo plan.
// Con useEffect todo se guarda en el navegador para que no se pierda al recargar.
import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { calcularResumen } from '../utils.js'

export const PlanContext = createContext(null)

export const CLAVE_PLAN = 'fitness:plan'
export const META_MINIMA = 1
export const META_MAXIMA = 7
const ESTADO_INICIAL = { plan: [], historial: [], metaSemanal: 3, contador: 0 }

function leerPlanGuardado() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_PLAN))
    if (!guardado || typeof guardado !== 'object') return ESTADO_INICIAL
    return {
      ...ESTADO_INICIAL,
      ...guardado,
      plan: Array.isArray(guardado.plan) ? guardado.plan : [],
      historial: Array.isArray(guardado.historial) ? guardado.historial : [],
    }
  } catch {
    return ESTADO_INICIAL
  }
}

export function PlanProvider({ children }) {
  const [estado, setEstado] = useState(leerPlanGuardado)

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_PLAN, JSON.stringify(estado))
    } catch {
      /* sin almacenamiento: el plan solo dura mientras la página esté abierta */
    }
  }, [estado])

  // Agrega un entrenamiento a un día. Devuelve false si ya estaba ese día (no se duplica).
  const agregar = useCallback(
    (entrenamiento, dia, calorias) => {
      if (estado.plan.some((p) => p.entrenamiento.id === entrenamiento.id && p.dia === dia)) return false
      setEstado((actual) => ({
        ...actual,
        contador: actual.contador + 1,
        plan: [
          ...actual.plan,
          {
            uid: `p${actual.contador + 1}`,
            dia,
            calorias,
            entrenamiento: {
              id: entrenamiento.id,
              titulo: entrenamiento.titulo,
              categoria: entrenamiento.categoria,
              duracionMin: entrenamiento.duracionMin,
              icono: entrenamiento.icono,
            },
          },
        ],
      }))
      return true
    },
    [estado.plan],
  )

  const quitar = useCallback((uid) => setEstado((a) => ({ ...a, plan: a.plan.filter((p) => p.uid !== uid) })), [])

  // Marca un entrenamiento como hecho: sale del plan y queda registrado en el historial con la fecha.
  const completar = useCallback((uid, ahora = new Date()) => {
    setEstado((a) => {
      const item = a.plan.find((p) => p.uid === uid)
      if (!item) return a
      return { ...a, plan: a.plan.filter((p) => p.uid !== uid), historial: [{ ...item, fecha: ahora.toISOString() }, ...a.historial] }
    })
  }, [])

  const cambiarMeta = useCallback(
    (meta) => setEstado((a) => ({ ...a, metaSemanal: Math.min(META_MAXIMA, Math.max(META_MINIMA, meta)) })),
    [],
  )
  const vaciarPlan = useCallback(() => setEstado((a) => ({ ...a, plan: [] })), [])
  const borrarHistorial = useCallback(() => setEstado((a) => ({ ...a, historial: [] })), [])

  const valor = useMemo(
    () => ({
      plan: estado.plan,
      historial: estado.historial,
      metaSemanal: estado.metaSemanal,
      pendientes: estado.plan.length,
      resumen: calcularResumen(estado.historial),
      agregar,
      quitar,
      completar,
      cambiarMeta,
      vaciarPlan,
      borrarHistorial,
    }),
    [estado, agregar, quitar, completar, cambiarMeta, vaciarPlan, borrarHistorial],
  )

  return <PlanContext.Provider value={valor}>{children}</PlanContext.Provider>
}
