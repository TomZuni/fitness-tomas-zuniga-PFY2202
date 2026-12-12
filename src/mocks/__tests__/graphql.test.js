// Pruebas del servidor GraphQL mock: se ejecutan consultas reales contra el esquema.
import { ejecutarConsulta } from '../graphql.js'

const DETALLE = `query D($id: ID!, $m: String) {
  detalleEntrenamiento(id: $id, musculo: $m) {
    entrenamientoId musculos seriesTotales caloriasTotales
    ejercicios { id nombre musculo series repeticiones medida descansoSeg caloriasPorSerie calorias }
  }
}`
const detalleDe = async (id, m) => (await ejecutarConsulta({ query: DETALLE, variables: { id, m } })).data.detalleEntrenamiento

describe('GraphQL mock: detalleEntrenamiento', () => {
  test('devuelve los ejercicios del entrenamiento con series, repeticiones y calorías', async () => {
    const detalle = await detalleDe('2')
    expect(detalle.ejercicios).toHaveLength(5)
    const sentadilla = detalle.ejercicios[0]
    expect(sentadilla).toEqual(expect.objectContaining({ nombre: 'Sentadilla con barra', series: 4, repeticiones: 12, medida: 'repeticiones', caloriasPorSerie: 14 }))
  })

  test('las calorías de un ejercicio son series x calorías por serie', async () => {
    const { ejercicios } = await detalleDe('2')
    ejercicios.forEach((e) => expect(e.calorias).toBe(e.series * e.caloriasPorSerie))
    expect(ejercicios[0].calorias).toBe(56)
  })

  test('los totales suman todos los ejercicios del entrenamiento', async () => {
    const detalle = await detalleDe('2')
    expect(detalle.seriesTotales).toBe(18) // 4 + 4 + 4 + 3 + 3
    expect(detalle.caloriasTotales).toBe(197) // 56 + 48 + 48 + 27 + 18
  })

  test('musculo filtra los ejercicios, pero los totales y la lista de músculos siguen siendo del entrenamiento completo', async () => {
    const detalle = await detalleDe('2', 'Pecho')
    expect(detalle.ejercicios).toHaveLength(1)
    expect(detalle.ejercicios[0].nombre).toBe('Press de banca')
    expect(detalle.musculos).toEqual(['Piernas', 'Pecho', 'Espalda', 'Hombros', 'Core'])
    expect(detalle.caloriasTotales).toBe(197)
  })

  test('un músculo que el entrenamiento no trabaja devuelve una lista vacía', async () => {
    expect((await detalleDe('2', 'Brazos')).ejercicios).toEqual([])
  })

  test('los ejercicios de cardio se miden en segundos', async () => {
    const { ejercicios } = await detalleDe('1')
    expect(ejercicios.every((e) => e.medida === 'segundos')).toBe(true)
  })

  test('un entrenamiento que no existe devuelve un error NOT_FOUND', async () => {
    const respuesta = await ejecutarConsulta({ query: DETALLE, variables: { id: '99' } })
    expect(respuesta.data).toBeNull()
    expect(respuesta.errors[0].extensions.code).toBe('NOT_FOUND')
    expect(respuesta.errors[0].message).toMatch(/99/)
  })

  test('una consulta con un campo inexistente devuelve errores de validación', async () => {
    const respuesta = await ejecutarConsulta({ query: '{ detalleEntrenamiento(id: "1") { campoInventado } }' })
    expect(respuesta.errors[0].message).toMatch(/campoInventado/)
  })

  test('pedir menos campos devuelve solo esos campos (el cliente decide)', async () => {
    const { data } = await ejecutarConsulta({ query: 'query ($id: ID!) { detalleEntrenamiento(id: $id) { seriesTotales } }', variables: { id: '7' } })
    expect(data.detalleEntrenamiento).toEqual({ seriesTotales: 11 })
  })
})
