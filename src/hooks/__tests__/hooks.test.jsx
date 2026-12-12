// Pruebas de los hooks que piden datos (useApi, useGraphQL) y de useCargaGlobal.
import { renderHook, waitFor, act } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { servidor } from '../../test/servidor.js'
import { ENTRENAMIENTOS_PRUEBA } from '../../test/fixtures.js'
import useApi from '../useApi.js'
import useGraphQL from '../useGraphQL.js'
import useCargaGlobal from '../useCargaGlobal.js'
import { CONSULTA_DETALLE } from '../../servicios/consultas.js'
import { obtener, claveRest, rutas } from '../../servicios/api.js'

describe('useApi (REST)', () => {
  test('primero está cargando y luego entrega los datos', async () => {
    const { result } = renderHook(() => useApi(rutas.entrenamientos))
    expect(result.current.cargando).toBe(true)
    expect(result.current.datos).toBeNull()

    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.datos).toHaveLength(3)
    expect(result.current.error).toBeNull()
    expect(result.current.desdeRespaldo).toBe(false)
  })

  test('si la petición falla y no hay respaldo, entrega el error', async () => {
    const { result } = renderHook(() => useApi(rutas.entrenamiento(99)))
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.error.tipo).toBe('no-encontrado')
    expect(result.current.datos).toBeNull()
  })

  test('si falla el servidor pero hay datos guardados, los muestra como respaldo', async () => {
    localStorage.setItem(`fitness:respaldo:${claveRest(rutas.entrenamientos)}`, JSON.stringify(ENTRENAMIENTOS_PRUEBA.slice(0, 2)))
    servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.json({}, { status: 500 })))
    const { result } = renderHook(() => useApi(rutas.entrenamientos))
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.desdeRespaldo).toBe(true)
    expect(result.current.datos).toHaveLength(2)
    expect(result.current.error.tipo).toBe('servidor')
  })

  test('un 404 no usa el respaldo, aunque exista', async () => {
    localStorage.setItem(`fitness:respaldo:${claveRest(rutas.entrenamiento(99))}`, JSON.stringify({ titulo: 'viejo' }))
    const { result } = renderHook(() => useApi(rutas.entrenamiento(99)))
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.desdeRespaldo).toBe(false)
    expect(result.current.datos).toBeNull()
  })

  test('reintentar vuelve a pedir los datos y se recupera del error', async () => {
    servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.json({}, { status: 500 }), { once: true }))
    const { result } = renderHook(() => useApi(rutas.entrenamientos))
    await waitFor(() => expect(result.current.error).not.toBeNull())

    act(() => result.current.reintentar())
    expect(result.current.cargando).toBe(true)
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.error).toBeNull()
    expect(result.current.datos).toHaveLength(3)
  })

  test('si los datos ya están en caché, no pasa por "cargando"', async () => {
    await obtener(rutas.entrenamientos)
    const { result } = renderHook(() => useApi(rutas.entrenamientos))
    expect(result.current.cargando).toBe(false)
    expect(result.current.datos).toHaveLength(3)
    // el hook igual confirma la consulta en segundo plano; se espera ese último paso para cerrar la prueba limpia
    await act(async () => {})
    expect(result.current.datos).toHaveLength(3)
  })

  test('al cambiar de ruta vuelve a cargar los datos de la nueva', async () => {
    const { result, rerender } = renderHook(({ ruta }) => useApi(ruta), { initialProps: { ruta: rutas.entrenamiento(1) } })
    await waitFor(() => expect(result.current.datos?.titulo).toBe('Trote suave'))
    rerender({ ruta: rutas.entrenamiento(2) })
    expect(result.current.cargando).toBe(true)
    await waitFor(() => expect(result.current.datos?.titulo).toBe('Full body con pesas'))
  })
})

describe('useGraphQL', () => {
  test('entrega el detalle pedido con variables', async () => {
    const { result } = renderHook(() => useGraphQL(CONSULTA_DETALLE, { id: '2', musculo: null }))
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.datos.detalleEntrenamiento.ejercicios).toHaveLength(3)
  })

  test('al cambiar una variable, vuelve a consultar', async () => {
    const { result, rerender } = renderHook(({ m }) => useGraphQL(CONSULTA_DETALLE, { id: '2', musculo: m }), { initialProps: { m: null } })
    await waitFor(() => expect(result.current.datos?.detalleEntrenamiento.ejercicios).toHaveLength(3))
    rerender({ m: 'Pecho' })
    await waitFor(() => expect(result.current.datos?.detalleEntrenamiento.ejercicios).toHaveLength(1))
  })

  test('un error de GraphQL llega como error del hook', async () => {
    const { result } = renderHook(() => useGraphQL(CONSULTA_DETALLE, { id: '99' }))
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.error.tipo).toBe('no-encontrado')
  })

  test('un fallo del servicio con respaldo guardado muestra el respaldo', async () => {
    const respaldo = { detalleEntrenamiento: { entrenamientoId: '2', ejercicios: [], musculos: [], seriesTotales: 0, caloriasTotales: 0 } }
    const clave = `fitness:respaldo:graphql:DetalleEntrenamiento:${JSON.stringify({ id: '2', musculo: null })}`
    localStorage.setItem(clave, JSON.stringify(respaldo))
    servidor.use(http.post('*/graphql', () => HttpResponse.json({ data: null, errors: [{ message: 'caído', extensions: { code: 'INTERNAL_SERVER_ERROR' } }] })))
    const { result } = renderHook(() => useGraphQL(CONSULTA_DETALLE, { id: '2', musculo: null }))
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.desdeRespaldo).toBe(true)
    expect(result.current.error.tipo).toBe('graphql')
  })
})

describe('useCargaGlobal', () => {
  test('refleja las peticiones en curso de toda la aplicación', async () => {
    const { result } = renderHook(() => useCargaGlobal())
    expect(result.current).toBe(0)
    let promesa
    act(() => { promesa = obtener(rutas.entrenamientos) })
    expect(result.current).toBe(1)
    await act(async () => { await promesa })
    expect(result.current).toBe(0)
  })
})
