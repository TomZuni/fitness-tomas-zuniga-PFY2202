// Servidores mock. MSW (Mock Service Worker) intercepta las peticiones fetch del navegador
// y responde como lo haría un backend real, con códigos HTTP y JSON.
//
// API REST (entrenamientos):
//   GET  /api/entrenamientos       -> lista de entrenamientos (título, duración y categoría)
//   GET  /api/entrenamientos/:id   -> un entrenamiento (404 si no existe)
// API GraphQL (detalle):
//   POST /graphql                  -> consulta { detalleEntrenamiento(...) } con ejercicios, repeticiones y calorías
import { http, HttpResponse, delay } from 'msw'
import { ENTRENAMIENTOS } from './datos.js'
import { ejecutarConsulta } from './graphql.js'
import { leerModo } from './modo.js'

const LATENCIA = 700 // milisegundos: simula el tiempo de un servidor real

// Aplica el modo de pruebas elegido. Devuelve una respuesta si debe fallar, o null si todo sigue normal.
async function simularEstadoDelServidor() {
  const modo = leerModo()
  if (modo === 'lento') await delay(4000)
  else if (modo === 'colgado') await delay('infinite')
  else await delay(LATENCIA)

  if (modo === 'error500') return HttpResponse.json({ mensaje: 'Error interno del servidor' }, { status: 500 })
  if (modo === 'sinConexion') return HttpResponse.error()
  return null
}

export const handlers = [
  // ---------------------------------------------------------------- REST
  http.get('*/api/entrenamientos', async () => {
    const falla = await simularEstadoDelServidor()
    if (falla) return falla
    return HttpResponse.json(ENTRENAMIENTOS)
  }),

  http.get('*/api/entrenamientos/:id', async ({ params }) => {
    const falla = await simularEstadoDelServidor()
    if (falla) return falla

    const entrenamiento = ENTRENAMIENTOS.find((e) => String(e.id) === params.id)
    if (!entrenamiento) return HttpResponse.json({ mensaje: `El entrenamiento ${params.id} no existe` }, { status: 404 })
    return HttpResponse.json(entrenamiento)
  }),

  // ---------------------------------------------------------------- GraphQL
  http.post('*/graphql', async ({ request }) => {
    const falla = await simularEstadoDelServidor()
    if (falla) return falla

    // En GraphQL un fallo del servicio viaja dentro del JSON (con código 200), en el campo "errors".
    if (leerModo() === 'errorGraphQL') {
      return HttpResponse.json({
        data: null,
        errors: [{ message: 'El servicio de detalles de entrenamientos no está disponible', extensions: { code: 'INTERNAL_SERVER_ERROR' } }],
      })
    }

    let cuerpo
    try {
      cuerpo = await request.json()
    } catch {
      return HttpResponse.json({ errors: [{ message: 'La petición no es un JSON válido' }] }, { status: 400 })
    }
    if (typeof cuerpo.query !== 'string') {
      return HttpResponse.json({ errors: [{ message: 'Falta el campo "query"' }] }, { status: 400 })
    }
    return HttpResponse.json(await ejecutarConsulta(cuerpo))
  }),
]
