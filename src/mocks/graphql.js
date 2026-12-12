// Servidor GraphQL mock: ejecuta de verdad las consultas contra el esquema
// (con la librería "graphql"), igual que lo haría un backend real.
// Si la consulta tiene errores, la respuesta trae un arreglo "errors".
import { buildSchema, graphql, GraphQLError } from 'graphql'
import { ESQUEMA } from './esquema.js'
import { ENTRENAMIENTOS, EJERCICIOS } from './datos.js'

const esquema = buildSchema(ESQUEMA)

const conCalorias = (e) => ({ ...e, calorias: e.series * e.caloriasPorSerie })

// Resolvers: una función por cada campo de Query.
const resolvers = {
  detalleEntrenamiento: ({ id, musculo }) => {
    if (!ENTRENAMIENTOS.some((e) => String(e.id) === String(id))) {
      throw new GraphQLError(`El entrenamiento "${id}" no existe`, { extensions: { code: 'NOT_FOUND' } })
    }
    const todos = EJERCICIOS.filter((e) => String(e.entrenamientoId) === String(id)).map(conCalorias)
    return {
      entrenamientoId: id,
      ejercicios: musculo ? todos.filter((e) => e.musculo === musculo) : todos,
      musculos: [...new Set(todos.map((e) => e.musculo))],
      seriesTotales: todos.reduce((suma, e) => suma + e.series, 0),
      caloriasTotales: todos.reduce((suma, e) => suma + e.calorias, 0),
    }
  },
}

export function ejecutarConsulta({ query, variables, operationName }) {
  return graphql({ schema: esquema, source: query, rootValue: resolvers, variableValues: variables, operationName })
}
