// Servidor MSW para las pruebas (corre en Node, sin navegador ni Service Worker).
// Responde a las mismas rutas que usa la aplicación: REST (/api/entrenamientos) y GraphQL (/graphql).
// Cada prueba puede cambiar una respuesta con servidor.use(...) para simular fallas.
import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'
import { ENTRENAMIENTOS_PRUEBA, EJERCICIOS_PRUEBA } from './fixtures.js'

export const handlersBase = [
  http.get('*/api/entrenamientos', () => HttpResponse.json(ENTRENAMIENTOS_PRUEBA)),

  http.get('*/api/entrenamientos/:id', ({ params }) => {
    const entrenamiento = ENTRENAMIENTOS_PRUEBA.find((e) => String(e.id) === params.id)
    return entrenamiento ? HttpResponse.json(entrenamiento) : HttpResponse.json({ mensaje: 'no existe' }, { status: 404 })
  }),

  http.post('*/graphql', async ({ request }) => {
    const { operationName, variables } = await request.json()
    if (operationName !== 'DetalleEntrenamiento') return HttpResponse.json({ errors: [{ message: 'Operación desconocida' }] }, { status: 400 })

    const { id, musculo } = variables
    const todos = EJERCICIOS_PRUEBA[id]
    if (!todos) {
      return HttpResponse.json({ data: null, errors: [{ message: `El entrenamiento "${id}" no existe`, extensions: { code: 'NOT_FOUND' } }] })
    }
    return HttpResponse.json({
      data: {
        detalleEntrenamiento: {
          entrenamientoId: id,
          musculos: [...new Set(todos.map((e) => e.musculo))],
          seriesTotales: todos.reduce((s, e) => s + e.series, 0),
          caloriasTotales: todos.reduce((s, e) => s + e.calorias, 0),
          ejercicios: musculo ? todos.filter((e) => e.musculo === musculo) : todos,
        },
      },
    })
  }),
]

export const servidor = setupServer(...handlersBase)
