// Esquema de la API GraphQL mock (lenguaje SDL de GraphQL).
// Define qué se puede consultar: el detalle de un entrenamiento (ejercicios, repeticiones y calorías).
export const ESQUEMA = `
  type Ejercicio {
    id: ID!
    nombre: String!
    musculo: String!
    series: Int!
    repeticiones: Int!
    "Cómo se mide cada serie: 'repeticiones' o 'segundos'."
    medida: String!
    descansoSeg: Int!
    caloriasPorSerie: Int!
    "Calorías de todas las series del ejercicio."
    calorias: Int!
  }

  type DetalleEntrenamiento {
    entrenamientoId: ID!
    ejercicios: [Ejercicio!]!
    "Grupos musculares del entrenamiento completo (aunque se filtre la lista de ejercicios)."
    musculos: [String!]!
    seriesTotales: Int!
    "Calorías de todo el entrenamiento."
    caloriasTotales: Int!
  }

  type Query {
    "Detalle de un entrenamiento. Con 'musculo' solo devuelve los ejercicios de ese grupo muscular."
    detalleEntrenamiento(id: ID!, musculo: String): DetalleEntrenamiento!
  }
`
