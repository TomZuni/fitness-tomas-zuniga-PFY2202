// Hook para leer o modificar el plan de entrenamiento del usuario.
import { useContext } from 'react'
import { PlanContext } from '../context/PlanContext.jsx'

export default function usePlan() {
  const contexto = useContext(PlanContext)
  if (!contexto) throw new Error('usePlan debe usarse dentro de <PlanProvider>')
  return contexto
}
