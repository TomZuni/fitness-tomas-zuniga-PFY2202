// Pruebas del estado global del plan de entrenamiento (Context API) y del hook usePlan.
import { renderHook, act } from '@testing-library/react'
import { PlanProvider, CLAVE_PLAN } from '../PlanContext.jsx'
import usePlan from '../../hooks/usePlan.js'

const TROTE = { id: 1, titulo: 'Trote suave', categoria: 'Cardio', nivel: 'Principiante', duracionMin: 30, icono: '🏃', descripcion: 'no se guarda' }
const PESAS = { id: 2, titulo: 'Full body con pesas', categoria: 'Fuerza', nivel: 'Intermedio', duracionMin: 45, icono: '🏋️' }

const montar = () => renderHook(() => usePlan(), { wrapper: PlanProvider })
const guardado = () => JSON.parse(localStorage.getItem(CLAVE_PLAN))

describe('PlanContext', () => {
  test('empieza vacío, con una meta de 3 sesiones por semana', () => {
    const { result } = montar()
    expect(result.current.plan).toEqual([])
    expect(result.current.historial).toEqual([])
    expect(result.current.metaSemanal).toBe(3)
    expect(result.current.pendientes).toBe(0)
  })

  test('agregar guarda solo los datos necesarios del entrenamiento, el día y las calorías', () => {
    const { result } = montar()
    let agregado
    act(() => { agregado = result.current.agregar(TROTE, 'lunes', 210) })
    expect(agregado).toBe(true)
    expect(result.current.pendientes).toBe(1)
    expect(result.current.plan[0]).toEqual({
      uid: 'p1', dia: 'lunes', calorias: 210,
      entrenamiento: { id: 1, titulo: 'Trote suave', categoria: 'Cardio', duracionMin: 30, icono: '🏃' },
    })
  })

  test('el mismo entrenamiento no se duplica el mismo día, pero sí se puede repetir otro día', () => {
    const { result } = montar()
    act(() => { result.current.agregar(TROTE, 'lunes', 210) })
    let repetido
    act(() => { repetido = result.current.agregar(TROTE, 'lunes', 210) })
    expect(repetido).toBe(false)
    expect(result.current.pendientes).toBe(1)

    act(() => { result.current.agregar(TROTE, 'jueves', 210) })
    expect(result.current.pendientes).toBe(2)
    expect(result.current.plan.map((p) => p.uid)).toEqual(['p1', 'p2'])
  })

  test('quitar elimina un entrenamiento del plan', () => {
    const { result } = montar()
    act(() => { result.current.agregar(TROTE, 'lunes', 210) })
    act(() => { result.current.agregar(PESAS, 'martes', 197) })
    act(() => result.current.quitar('p1'))
    expect(result.current.plan.map((p) => p.entrenamiento.id)).toEqual([2])
  })

  test('completar pasa el entrenamiento al historial con su fecha y lo saca del plan', () => {
    const { result } = montar()
    act(() => { result.current.agregar(TROTE, 'lunes', 210) })
    act(() => result.current.completar('p1', new Date('2027-01-15T10:00:00.000Z')))
    expect(result.current.plan).toEqual([])
    expect(result.current.historial).toHaveLength(1)
    expect(result.current.historial[0]).toEqual(expect.objectContaining({ uid: 'p1', calorias: 210, fecha: '2027-01-15T10:00:00.000Z' }))
  })

  test('completar usa la fecha actual si no se indica otra, y lo más reciente queda primero', () => {
    const { result } = montar()
    act(() => { result.current.agregar(TROTE, 'lunes', 210) })
    act(() => { result.current.agregar(PESAS, 'martes', 197) })
    act(() => result.current.completar('p1'))
    act(() => result.current.completar('p2'))
    expect(result.current.historial.map((h) => h.uid)).toEqual(['p2', 'p1'])
    expect(result.current.resumen.semana.sesiones).toBe(2)
    expect(result.current.resumen.semana.minutos).toBe(75)
    expect(result.current.resumen.semana.calorias).toBe(407)
  })

  test('completar un entrenamiento que no está en el plan no cambia nada', () => {
    const { result } = montar()
    act(() => result.current.completar('p99'))
    expect(result.current.historial).toEqual([])
  })

  test('la meta semanal se mantiene entre 1 y 7', () => {
    const { result } = montar()
    act(() => result.current.cambiarMeta(5))
    expect(result.current.metaSemanal).toBe(5)
    act(() => result.current.cambiarMeta(99))
    expect(result.current.metaSemanal).toBe(7)
    act(() => result.current.cambiarMeta(0))
    expect(result.current.metaSemanal).toBe(1)
  })

  test('vaciarPlan y borrarHistorial limpian cada lista por separado', () => {
    const { result } = montar()
    act(() => { result.current.agregar(TROTE, 'lunes', 210) })
    act(() => { result.current.agregar(PESAS, 'martes', 197) })
    act(() => result.current.completar('p1'))
    act(() => result.current.vaciarPlan())
    expect(result.current.plan).toEqual([])
    expect(result.current.historial).toHaveLength(1)
    act(() => result.current.borrarHistorial())
    expect(result.current.historial).toEqual([])
  })

  test('el plan se guarda en localStorage y se recupera al volver a abrir', () => {
    const primera = montar()
    act(() => { primera.result.current.agregar(TROTE, 'lunes', 210) })
    act(() => primera.result.current.cambiarMeta(4))
    expect(guardado().plan).toHaveLength(1)
    primera.unmount()

    const segunda = montar()
    expect(segunda.result.current.plan[0].entrenamiento.titulo).toBe('Trote suave')
    expect(segunda.result.current.metaSemanal).toBe(4)
  })

  test('los identificadores siguen creciendo aunque se quiten elementos (no se repiten)', () => {
    const { result } = montar()
    act(() => { result.current.agregar(TROTE, 'lunes', 210) })
    act(() => result.current.quitar('p1'))
    act(() => { result.current.agregar(TROTE, 'lunes', 210) })
    expect(result.current.plan[0].uid).toBe('p2')
  })

  test('datos guardados dañados o con otra forma se ignoran', () => {
    localStorage.setItem(CLAVE_PLAN, '{no es json')
    expect(montar().result.current.plan).toEqual([])
    localStorage.setItem(CLAVE_PLAN, JSON.stringify({ plan: 'no es lista', historial: 5, metaSemanal: 6 }))
    const { result } = montar()
    expect(result.current.plan).toEqual([])
    expect(result.current.historial).toEqual([])
    expect(result.current.metaSemanal).toBe(6)
    localStorage.setItem(CLAVE_PLAN, 'null')
    expect(montar().result.current.metaSemanal).toBe(3)
  })

  test('si localStorage no permite guardar, el plan igual funciona en memoria', () => {
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('lleno') })
    const { result } = montar()
    act(() => { result.current.agregar(TROTE, 'lunes', 210) })
    expect(result.current.pendientes).toBe(1)
  })

  test('usePlan fuera del proveedor lanza un error claro', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => usePlan())).toThrow(/PlanProvider/)
  })
})
