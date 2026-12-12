// Datos de ejemplo para las pruebas (pequeños y fáciles de recordar).
export const ENTRENAMIENTOS_PRUEBA = [
  { id: 1, titulo: 'Trote suave', categoria: 'Cardio', nivel: 'Principiante', duracionMin: 30, icono: '🏃', equipamiento: ['Zapatillas deportivas'], descripcion: 'Trote continuo a ritmo conversable.' },
  { id: 2, titulo: 'Full body con pesas', categoria: 'Fuerza', nivel: 'Intermedio', duracionMin: 45, icono: '🏋️', equipamiento: ['Barra', 'Banco'], descripcion: 'Cuerpo completo con movimientos básicos.' },
  { id: 3, titulo: 'HIIT quema grasa', categoria: 'HIIT', nivel: 'Avanzado', duracionMin: 25, icono: '🔥', equipamiento: ['Colchoneta'], descripcion: 'Intervalos de alta intensidad.' },
]

// Ejercicios del entrenamiento 2 (el que más se usa en las pruebas): 4x12 sentadilla (14 kcal/serie), 4x10 press (12), 3x45 s plancha (6)
export const EJERCICIOS_PRUEBA = {
  1: [{ id: 'e1', nombre: 'Trote continuo', musculo: 'Piernas', series: 1, repeticiones: 1200, medida: 'segundos', descansoSeg: 0, caloriasPorSerie: 210, calorias: 210 }],
  2: [
    { id: 'e2a', nombre: 'Sentadilla con barra', musculo: 'Piernas', series: 4, repeticiones: 12, medida: 'repeticiones', descansoSeg: 90, caloriasPorSerie: 14, calorias: 56 },
    { id: 'e2b', nombre: 'Press de banca', musculo: 'Pecho', series: 4, repeticiones: 10, medida: 'repeticiones', descansoSeg: 90, caloriasPorSerie: 12, calorias: 48 },
    { id: 'e2c', nombre: 'Plancha', musculo: 'Core', series: 3, repeticiones: 45, medida: 'segundos', descansoSeg: 45, caloriasPorSerie: 6, calorias: 18 },
  ],
  3: [{ id: 'e3', nombre: 'Burpees', musculo: 'Cuerpo completo', series: 5, repeticiones: 15, medida: 'repeticiones', descansoSeg: 30, caloriasPorSerie: 14, calorias: 70 }],
}
