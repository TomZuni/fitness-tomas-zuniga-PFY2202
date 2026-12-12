// Consultas GraphQL de la aplicación. Cada una tiene un nombre y el texto de la consulta.
// En GraphQL el cliente decide QUÉ campos quiere recibir: aquí se piden solo los que la pantalla muestra.
// Las variables ($id, $musculo) se envían aparte, sin armar el texto a mano.

export const CONSULTA_DETALLE = {
  nombre: 'DetalleEntrenamiento',
  texto: `
    query DetalleEntrenamiento($id: ID!, $musculo: String) {
      detalleEntrenamiento(id: $id, musculo: $musculo) {
        entrenamientoId
        musculos
        seriesTotales
        caloriasTotales
        ejercicios {
          id
          nombre
          musculo
          series
          repeticiones
          medida
          descansoSeg
          caloriasPorSerie
          calorias
        }
      }
    }
  `,
}
