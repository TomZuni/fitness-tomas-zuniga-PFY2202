// "Base de datos" de los servidores mock (todos los datos son ficticios).
//  - ENTRENAMIENTOS se entrega por la API REST (título, duración y categoría).
//  - EJERCICIOS se entrega por la API GraphQL (ejercicios, repeticiones y calorías de cada entrenamiento).

export const ENTRENAMIENTOS = [
  { id: 1, titulo: 'Trote suave', categoria: 'Cardio', nivel: 'Principiante', duracionMin: 30, icono: '🏃', equipamiento: ['Zapatillas deportivas'],
    descripcion: 'Un trote continuo a ritmo conversable para construir base aeróbica sin agotarte.' },
  { id: 2, titulo: 'Full body con pesas', categoria: 'Fuerza', nivel: 'Intermedio', duracionMin: 45, icono: '🏋️', equipamiento: ['Barra', 'Banco', 'Mancuernas'],
    descripcion: 'Rutina de cuerpo completo con los movimientos básicos de fuerza.' },
  { id: 3, titulo: 'HIIT quema grasa', categoria: 'HIIT', nivel: 'Avanzado', duracionMin: 25, icono: '🔥', equipamiento: ['Colchoneta'],
    descripcion: 'Intervalos de alta intensidad con descansos cortos para elevar el pulso al máximo.' },
  { id: 4, titulo: 'Yoga matutino', categoria: 'Flexibilidad', nivel: 'Principiante', duracionMin: 40, icono: '🧘', equipamiento: ['Colchoneta'],
    descripcion: 'Posturas suaves para despertar el cuerpo, ganar movilidad y empezar el día con calma.' },
  { id: 5, titulo: 'Piernas y glúteos', categoria: 'Fuerza', nivel: 'Intermedio', duracionMin: 50, icono: '🦵', equipamiento: ['Barra', 'Mancuernas'],
    descripcion: 'Trabajo enfocado en el tren inferior con ejercicios unilaterales y de cadena posterior.' },
  { id: 6, titulo: 'Ciclismo con intervalos', categoria: 'Cardio', nivel: 'Intermedio', duracionMin: 45, icono: '🚴', equipamiento: ['Bicicleta'],
    descripcion: 'Bloques alternados de esfuerzo fuerte y recuperación sobre la bicicleta.' },
  { id: 7, titulo: 'Core y abdomen', categoria: 'Funcional', nivel: 'Principiante', duracionMin: 20, icono: '🎯', equipamiento: ['Colchoneta'],
    descripcion: 'Circuito corto para fortalecer el centro del cuerpo y mejorar la postura.' },
  { id: 8, titulo: 'Tren superior', categoria: 'Fuerza', nivel: 'Avanzado', duracionMin: 55, icono: '💪', equipamiento: ['Barra de dominadas', 'Mancuernas', 'Paralelas'],
    descripcion: 'Espalda, pecho, hombros y brazos con ejercicios de empuje y tracción.' },
]

// medida: 'repeticiones' o 'segundos' (por serie). caloriasPorSerie: calorías estimadas de una serie.
const ej = (id, entrenamientoId, nombre, musculo, series, repeticiones, medida, descansoSeg, caloriasPorSerie) => ({
  id, entrenamientoId, nombre, musculo, series, repeticiones, medida, descansoSeg, caloriasPorSerie,
})

export const EJERCICIOS = [
  ej('e101', 1, 'Caminata de calentamiento', 'Piernas', 1, 300, 'segundos', 0, 25),
  ej('e102', 1, 'Trote continuo', 'Piernas', 1, 1200, 'segundos', 0, 210),
  ej('e103', 1, 'Enfriamiento caminando', 'Piernas', 1, 300, 'segundos', 0, 20),

  ej('e201', 2, 'Sentadilla con barra', 'Piernas', 4, 12, 'repeticiones', 90, 14),
  ej('e202', 2, 'Press de banca', 'Pecho', 4, 10, 'repeticiones', 90, 12),
  ej('e203', 2, 'Remo con barra', 'Espalda', 4, 10, 'repeticiones', 90, 12),
  ej('e204', 2, 'Press militar', 'Hombros', 3, 10, 'repeticiones', 75, 9),
  ej('e205', 2, 'Plancha', 'Core', 3, 45, 'segundos', 45, 6),

  ej('e301', 3, 'Burpees', 'Cuerpo completo', 5, 15, 'repeticiones', 30, 14),
  ej('e302', 3, 'Mountain climbers', 'Core', 5, 40, 'segundos', 30, 10),
  ej('e303', 3, 'Saltos de tijera', 'Cuerpo completo', 5, 45, 'segundos', 20, 9),
  ej('e304', 3, 'Sentadilla con salto', 'Piernas', 5, 20, 'repeticiones', 30, 12),

  ej('e401', 4, 'Saludo al sol', 'Cuerpo completo', 4, 60, 'segundos', 15, 8),
  ej('e402', 4, 'Postura del guerrero', 'Piernas', 3, 45, 'segundos', 10, 6),
  ej('e403', 4, 'Perro boca abajo', 'Espalda', 3, 45, 'segundos', 10, 5),
  ej('e404', 4, 'Postura del niño', 'Espalda', 2, 60, 'segundos', 0, 3),

  ej('e501', 5, 'Sentadilla búlgara', 'Piernas', 4, 10, 'repeticiones', 75, 13),
  ej('e502', 5, 'Peso muerto rumano', 'Glúteos', 4, 10, 'repeticiones', 90, 14),
  ej('e503', 5, 'Puente de glúteo', 'Glúteos', 4, 15, 'repeticiones', 60, 8),
  ej('e504', 5, 'Zancadas con mancuernas', 'Piernas', 3, 12, 'repeticiones', 60, 10),
  ej('e505', 5, 'Elevación de talones', 'Piernas', 3, 20, 'repeticiones', 45, 5),

  ej('e601', 6, 'Calentamiento pedaleando', 'Piernas', 1, 600, 'segundos', 0, 55),
  ej('e602', 6, 'Intervalo fuerte', 'Piernas', 6, 60, 'segundos', 90, 14),
  ej('e603', 6, 'Recuperación pedaleando', 'Piernas', 6, 120, 'segundos', 0, 9),
  ej('e604', 6, 'Enfriamiento', 'Piernas', 1, 300, 'segundos', 0, 25),

  ej('e701', 7, 'Plancha frontal', 'Core', 3, 40, 'segundos', 30, 6),
  ej('e702', 7, 'Abdominales bicicleta', 'Core', 3, 20, 'repeticiones', 30, 7),
  ej('e703', 7, 'Elevación de piernas', 'Core', 3, 12, 'repeticiones', 30, 6),
  ej('e704', 7, 'Plancha lateral', 'Core', 2, 30, 'segundos', 30, 5),

  ej('e801', 8, 'Dominadas', 'Espalda', 4, 8, 'repeticiones', 120, 13),
  ej('e802', 8, 'Fondos en paralelas', 'Pecho', 4, 10, 'repeticiones', 90, 11),
  ej('e803', 8, 'Press inclinado con mancuernas', 'Pecho', 4, 10, 'repeticiones', 90, 12),
  ej('e804', 8, 'Curl de bíceps', 'Brazos', 3, 12, 'repeticiones', 60, 7),
  ej('e805', 8, 'Extensión de tríceps', 'Brazos', 3, 12, 'repeticiones', 60, 7),
  ej('e806', 8, 'Elevaciones laterales', 'Hombros', 3, 15, 'repeticiones', 45, 5),
]
