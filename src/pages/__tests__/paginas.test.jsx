// Pruebas de las páginas con React Testing Library. Los datos llegan desde MSW (ver src/test/servidor.js).
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { servidor } from '../../test/servidor.js'
import { renderApp } from '../../test/utilidades.jsx'
import { vaciarCache } from '../../servicios/api.js'

const usuario = () => userEvent.setup()
const ERROR_GRAPHQL = { data: null, errors: [{ message: 'caído', extensions: { code: 'INTERNAL_SERVER_ERROR' } }] }
const iso = (diasAtras) => new Date(Date.now() - diasAtras * 24 * 60 * 60 * 1000).toISOString()
const item = (uid, dia, id = 1, titulo = 'Trote suave', calorias = 210, duracionMin = 30) => ({
  uid, dia, calorias, entrenamiento: { id, titulo, categoria: 'Cardio', duracionMin, icono: '🏃' },
})
const guardarPlan = (estado) => localStorage.setItem('fitness:plan', JSON.stringify({ plan: [], historial: [], metaSemanal: 3, contador: 10, ...estado }))

describe('Inicio', () => {
  test('muestra la presentación, los pasos y 3 entrenamientos destacados desde la API', async () => {
    renderApp('/')
    expect(screen.getByRole('heading', { name: /Entrena con un plan/ })).toBeInTheDocument()
    expect(screen.getByText('Cargando entrenamientos...')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Trote suave' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'HIIT quema grasa' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /1\. Explora entrenamientos/ })).toBeInTheDocument()
  })

  test('muestra el avance de la semana y los entrenamientos pendientes', async () => {
    guardarPlan({ plan: [item('p1', 'lunes')], historial: [{ ...item('p2', 'martes'), fecha: iso(1) }] })
    renderApp('/')
    expect(screen.getByText('1 de 3')).toBeInTheDocument()
    expect(screen.getByText('entrenamiento pendiente', { exact: false })).toBeInTheDocument()
    await screen.findByRole('heading', { name: 'Trote suave' })
  })

  test('con varios pendientes usa el plural', async () => {
    guardarPlan({ plan: [item('p1', 'lunes'), item('p2', 'martes')] })
    renderApp('/')
    expect(screen.getByText(/entrenamientos pendientes en tu plan/)).toBeInTheDocument()
    await screen.findByRole('heading', { name: 'Trote suave' })
  })

  test('si la API falla muestra un error con opción de reintentar', async () => {
    servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.json({}, { status: 500 }), { once: true }))
    renderApp('/')
    expect(await screen.findByRole('alert')).toHaveTextContent('El servidor tuvo un problema')
    await usuario().click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('heading', { name: 'Trote suave' })).toBeInTheDocument()
  })

  test('el botón principal lleva a Entrenamientos', async () => {
    renderApp('/')
    await usuario().click(screen.getByRole('link', { name: 'Explorar entrenamientos' }))
    expect(await screen.findByRole('heading', { name: 'Entrenamientos', level: 1 })).toBeInTheDocument()
  })
})

describe('Entrenamientos (API REST)', () => {
  test('lista los entrenamientos y muestra el contador', async () => {
    renderApp('/entrenamientos')
    expect(await screen.findByText('Mostrando 3 de 3 entrenamientos')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /Ver detalle/ })).toHaveLength(3)
  })

  test('el filtro por categoría muestra solo esos entrenamientos y se puede volver a "Todos"', async () => {
    renderApp('/entrenamientos')
    await screen.findByText('Mostrando 3 de 3 entrenamientos')
    expect(screen.getByRole('button', { name: 'Todos (3)' })).toBeInTheDocument()
    await usuario().click(screen.getByRole('button', { name: /Fuerza/ }))
    expect(screen.getByText('Mostrando 1 de 3 entrenamientos')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Trote suave' })).not.toBeInTheDocument()
    await usuario().click(screen.getByRole('button', { name: /Todos/ }))
    expect(screen.getByText('Mostrando 3 de 3 entrenamientos')).toBeInTheDocument()
  })

  test('el buscador filtra por título, categoría o nivel', async () => {
    renderApp('/entrenamientos')
    await screen.findByText('Mostrando 3 de 3 entrenamientos')
    await usuario().type(screen.getByLabelText('Buscar entrenamiento'), 'avanz')
    expect(screen.getByText('Mostrando 1 de 3 entrenamientos')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'HIIT quema grasa' })).toBeInTheDocument()
  })

  test('una búsqueda sin coincidencias muestra un mensaje', async () => {
    renderApp('/entrenamientos')
    await screen.findByText('Mostrando 3 de 3 entrenamientos')
    await usuario().type(screen.getByLabelText('Buscar entrenamiento'), 'zzzz')
    expect(screen.getByRole('heading', { name: 'Sin resultados' })).toBeInTheDocument()
  })

  test('se puede ordenar por duración', async () => {
    renderApp('/entrenamientos')
    await screen.findByText('Mostrando 3 de 3 entrenamientos')
    const titulos = () => screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(titulos()).toEqual(['Trote suave', 'Full body con pesas', 'HIIT quema grasa'])

    await usuario().selectOptions(screen.getByLabelText('Ordenar por'), 'menor')
    expect(titulos()).toEqual(['HIIT quema grasa', 'Trote suave', 'Full body con pesas'])
    await usuario().selectOptions(screen.getByLabelText('Ordenar por'), 'mayor')
    expect(titulos()).toEqual(['Full body con pesas', 'Trote suave', 'HIIT quema grasa'])
  })

  test('si no hay entrenamientos muestra el estado vacío', async () => {
    servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.json([])))
    renderApp('/entrenamientos')
    expect(await screen.findByRole('heading', { name: 'Aún no hay entrenamientos' })).toBeInTheDocument()
  })

  test('si falla la API muestra el error', async () => {
    servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.error()))
    renderApp('/entrenamientos')
    expect(await screen.findByRole('alert')).toHaveTextContent('No hay conexión con el servidor')
  })
})

describe('Detalle del entrenamiento (REST + GraphQL)', () => {
  test('muestra la información (REST) y los ejercicios con series, repeticiones y calorías (GraphQL)', async () => {
    renderApp('/entrenamientos/2')
    expect(await screen.findByRole('heading', { name: 'Full body con pesas', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('Fuerza · 45 min')).toBeInTheDocument()
    expect(screen.getByText('Banco')).toBeInTheDocument()

    expect(await screen.findByRole('heading', { name: 'Sentadilla con barra' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').filter((li) => li.hasAttribute('data-ejercicio'))).toHaveLength(3)
    expect(screen.getByText(/11 series/)).toBeInTheDocument()
    expect(screen.getByText('122 kcal')).toBeInTheDocument()
  })

  test('filtrar por grupo muscular vuelve a consultar con la variable y se puede volver a "Todos"', async () => {
    renderApp('/entrenamientos/2')
    await screen.findByRole('heading', { name: 'Sentadilla con barra' })
    await usuario().click(screen.getByRole('button', { name: 'Pecho' }))
    await waitFor(() => expect(document.querySelectorAll('[data-ejercicio]')).toHaveLength(1))
    expect(screen.getByRole('heading', { name: 'Press de banca' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pecho' })).toHaveAttribute('aria-pressed', 'true')

    await usuario().click(screen.getByRole('button', { name: 'Todos' }))
    await waitFor(() => expect(document.querySelectorAll('[data-ejercicio]')).toHaveLength(3))
  })

  test('un grupo muscular sin ejercicios muestra un estado vacío', async () => {
    servidor.use(http.post('*/graphql', async ({ request }) => {
      const { variables } = await request.json()
      const vacio = { entrenamientoId: '2', musculos: ['Pecho'], seriesTotales: 4, caloriasTotales: 48, ejercicios: [] }
      return HttpResponse.json({ data: { detalleEntrenamiento: variables.musculo ? vacio : { ...vacio, ejercicios: [{ id: 'x', nombre: 'Press', musculo: 'Pecho', series: 4, repeticiones: 10, medida: 'repeticiones', descansoSeg: 60, caloriasPorSerie: 12, calorias: 48 }] } } })
    }))
    renderApp('/entrenamientos/2')
    await screen.findByRole('heading', { name: 'Press' })
    await usuario().click(screen.getByRole('button', { name: 'Pecho' }))
    expect(await screen.findByRole('heading', { name: 'Sin ejercicios para mostrar' })).toBeInTheDocument()
  })

  test('un entrenamiento que no existe muestra un 404 sin consultar GraphQL', async () => {
    let consultasGraphQL = 0
    servidor.use(http.post('*/graphql', () => { consultasGraphQL += 1; return HttpResponse.json({ data: {} }) }))
    renderApp('/entrenamientos/99')
    expect(await screen.findByRole('alert')).toHaveTextContent('No encontramos lo que buscas')
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver todos los entrenamientos' })).toBeInTheDocument()
    expect(consultasGraphQL).toBe(0)
  })

  test('si GraphQL falla, el entrenamiento se ve igual y los ejercicios muestran el error con Reintentar', async () => {
    servidor.use(http.post('*/graphql', () => HttpResponse.json(ERROR_GRAPHQL), { once: true }))
    renderApp('/entrenamientos/2')
    expect(await screen.findByRole('alert')).toHaveTextContent('El servicio de detalles falló')
    expect(screen.getByRole('heading', { name: 'Full body con pesas', level: 1 })).toBeInTheDocument()
    await usuario().click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('heading', { name: 'Sentadilla con barra' })).toBeInTheDocument()
  })

  test('si GraphQL cae pero hay ejercicios guardados, los muestra con un aviso', async () => {
    const { unmount } = renderApp('/entrenamientos/2')
    await screen.findByRole('heading', { name: 'Sentadilla con barra' })
    unmount()
    vaciarCache() // el usuario vuelve más tarde (se pierde el caché en memoria) y el servicio está caído
    servidor.use(http.post('*/graphql', () => HttpResponse.json(ERROR_GRAPHQL)))
    renderApp('/entrenamientos/2')
    expect(await screen.findByText(/No pudimos actualizar los datos/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sentadilla con barra' })).toBeInTheDocument()
  })

  test('agregar al plan guarda el entrenamiento en el día elegido, con sus calorías', async () => {
    renderApp('/entrenamientos/2')
    await screen.findByRole('heading', { name: 'Sentadilla con barra' })
    await usuario().selectOptions(screen.getByLabelText('Día de la semana'), 'miércoles')
    await usuario().click(screen.getByRole('button', { name: 'Agregar a mi plan' }))
    expect(screen.getByText('Agregado a tu plan para el miércoles.')).toBeInTheDocument()
    expect(screen.getByLabelText('1 entrenamientos pendientes')).toBeInTheDocument()

    const guardado = JSON.parse(localStorage.getItem('fitness:plan'))
    expect(guardado.plan[0]).toEqual(expect.objectContaining({ dia: 'miércoles', calorias: 122 }))
  })

  test('agregar el mismo entrenamiento el mismo día avisa que ya está, y cambiar de día limpia el aviso', async () => {
    renderApp('/entrenamientos/2')
    await screen.findByRole('heading', { name: 'Sentadilla con barra' })
    const agregar = screen.getByRole('button', { name: 'Agregar a mi plan' })
    await usuario().click(agregar)
    await usuario().click(agregar)
    expect(screen.getByText('Ya tienes este entrenamiento en tu plan el lunes.')).toBeInTheDocument()
    expect(screen.getByLabelText('1 entrenamientos pendientes')).toBeInTheDocument()

    await usuario().selectOptions(screen.getByLabelText('Día de la semana'), 'viernes')
    expect(screen.queryByText(/Ya tienes este entrenamiento/)).not.toBeInTheDocument()
    await usuario().click(agregar)
    expect(screen.getByLabelText('2 entrenamientos pendientes')).toBeInTheDocument()
  })
})

describe('Mi plan', () => {
  test('sin entrenamientos muestra un estado vacío con enlace a la lista', () => {
    renderApp('/mi-plan')
    expect(screen.getByRole('heading', { name: 'Tu plan está vacío' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explorar entrenamientos' })).toHaveAttribute('href', '/entrenamientos')
  })

  test('agrupa por día (en orden de la semana) y suma tiempo y calorías', () => {
    guardarPlan({ plan: [item('p1', 'viernes', 2, 'Full body con pesas', 197, 45), item('p2', 'lunes'), item('p3', 'lunes', 3, 'HIIT quema grasa', 225, 25)] })
    renderApp('/mi-plan')
    expect(screen.getByText(/3 entrenamientos pendientes · 1 h 40 min · 632 kcal/)).toBeInTheDocument()
    const dias = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(dias).toEqual(['Lunes', 'Viernes'])
    const lunes = within(document.querySelector('[data-dia="lunes"]'))
    expect(lunes.getAllByRole('listitem')).toHaveLength(2)
    expect(lunes.getByRole('link', { name: /Trote suave/ })).toHaveAttribute('href', '/entrenamientos/1')
  })

  test('con un solo entrenamiento usa el singular', () => {
    guardarPlan({ plan: [item('p1', 'martes')] })
    renderApp('/mi-plan')
    expect(screen.getByText(/1 entrenamiento pendiente · 30 min · 210 kcal/)).toBeInTheDocument()
  })

  test('"Quitar" elimina un entrenamiento del plan', async () => {
    guardarPlan({ plan: [item('p1', 'lunes'), item('p2', 'martes', 2, 'Full body con pesas')] })
    renderApp('/mi-plan')
    await usuario().click(within(document.querySelector('[data-plan="p1"]')).getByRole('button', { name: 'Quitar' }))
    expect(document.querySelector('[data-plan="p1"]')).toBeNull()
    expect(screen.getByLabelText('1 entrenamientos pendientes')).toBeInTheDocument()
  })

  test('"Marcar como hecho" lo pasa al historial', async () => {
    guardarPlan({ plan: [item('p1', 'lunes')] })
    renderApp('/mi-plan')
    await usuario().click(screen.getByRole('button', { name: 'Marcar como hecho' }))
    expect(screen.getByRole('heading', { name: 'Tu plan está vacío' })).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('fitness:plan')).historial).toHaveLength(1)
  })

  test('"Vaciar plan" quita todo lo pendiente', async () => {
    guardarPlan({ plan: [item('p1', 'lunes'), item('p2', 'martes')] })
    renderApp('/mi-plan')
    await usuario().click(screen.getByRole('button', { name: 'Vaciar plan' }))
    expect(screen.getByRole('heading', { name: 'Tu plan está vacío' })).toBeInTheDocument()
  })
})

describe('Progreso', () => {
  test('sin historial muestra el estado vacío y la meta en cero', () => {
    renderApp('/progreso')
    expect(screen.getByRole('heading', { name: 'Aún no registras entrenamientos' })).toBeInTheDocument()
    expect(screen.getByText(/0 de 3/)).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Avance de la meta semanal' })).toHaveAttribute('aria-valuenow', '0')
    expect(screen.getByRole('link', { name: 'Ir a mi plan' })).toHaveAttribute('href', '/mi-plan')
  })

  test('con historial muestra estadísticas de 7 días, total y la lista (lo más reciente primero)', () => {
    guardarPlan({
      historial: [
        { ...item('p3', 'lunes', 3, 'HIIT quema grasa', 225, 25), fecha: iso(1) },
        { ...item('p2', 'lunes', 1, 'Trote suave', 210, 30), fecha: iso(3) },
        { ...item('p1', 'lunes', 2, 'Full body con pesas', 197, 45), fecha: iso(20) },
      ],
    })
    renderApp('/progreso')
    expect(screen.getByText('Sesiones (7 días)').nextSibling).toHaveTextContent('2')
    expect(screen.getByText('Tiempo entrenado (7 días)').nextSibling).toHaveTextContent('55 min')
    expect(screen.getByText('Calorías (7 días)').nextSibling).toHaveTextContent('435 kcal')
    expect(screen.getByText(/En total: 3 sesiones · 1 h 40 min · 632 kcal/)).toBeInTheDocument()
    const lista = [...document.querySelectorAll('[data-historial]')].map((li) => li.getAttribute('data-historial'))
    expect(lista).toEqual(['p3', 'p2', 'p1'])
  })

  test('al llegar a la meta lo celebra, y la barra queda completa', () => {
    guardarPlan({ metaSemanal: 1, historial: [{ ...item('p1', 'lunes'), fecha: iso(0) }] })
    renderApp('/progreso')
    expect(screen.getByText(/Meta cumplida/)).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1')
    expect(screen.getByText(/En total: 1 sesión ·/)).toBeInTheDocument()
  })

  test('la meta semanal se puede subir y bajar, entre 1 y 7', async () => {
    renderApp('/progreso')
    const sumar = screen.getByRole('button', { name: /Sumar uno/ })
    const restar = screen.getByRole('button', { name: /Restar uno/ })
    await usuario().click(sumar)
    expect(screen.getByText(/0 de 4/)).toBeInTheDocument()
    for (let i = 0; i < 3; i += 1) await usuario().click(sumar)
    expect(screen.getByText(/0 de 7/)).toBeInTheDocument()
    expect(sumar).toBeDisabled()
    for (let i = 0; i < 6; i += 1) await usuario().click(restar)
    expect(screen.getByText(/0 de 1/)).toBeInTheDocument()
    expect(restar).toBeDisabled()
  })

  test('"Borrar historial" lo deja vacío', async () => {
    guardarPlan({ historial: [{ ...item('p1', 'lunes'), fecha: iso(1) }] })
    renderApp('/progreso')
    await usuario().click(screen.getByRole('button', { name: 'Borrar historial' }))
    expect(screen.getByRole('heading', { name: 'Aún no registras entrenamientos' })).toBeInTheDocument()
  })
})

describe('Página no encontrada', () => {
  test('una ruta que no existe muestra el 404 con enlace al inicio', () => {
    renderApp('/ruta/inexistente')
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/')
  })
})

describe('Flujo completo: del listado al progreso', () => {
  test('elegir un entrenamiento, planificarlo, marcarlo como hecho y verlo en el progreso', async () => {
    const u = usuario()
    renderApp('/entrenamientos')

    // 1. Listado (REST) -> detalle
    await u.click(await screen.findByRole('link', { name: /Full body con pesas/ }))
    expect(await screen.findByRole('heading', { name: 'Full body con pesas', level: 1 })).toBeInTheDocument()

    // 2. Ejercicios (GraphQL) -> agregar al plan el viernes
    await screen.findByRole('heading', { name: 'Sentadilla con barra' })
    await u.selectOptions(screen.getByLabelText('Día de la semana'), 'viernes')
    await u.click(screen.getByRole('button', { name: 'Agregar a mi plan' }))
    expect(screen.getByLabelText('1 entrenamientos pendientes')).toBeInTheDocument()

    // 3. Mi plan: aparece el viernes con 122 kcal -> marcar como hecho
    await u.click(screen.getByRole('link', { name: /^Mi plan/ }))
    expect(await screen.findByRole('heading', { name: 'Mi plan semanal' })).toBeInTheDocument()
    expect(within(document.querySelector('[data-dia="viernes"]')).getByText(/122 kcal/)).toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: 'Marcar como hecho' }))
    expect(screen.queryByLabelText(/pendientes/)).not.toBeInTheDocument()

    // 4. Progreso: 1 sesión de 3, 45 min y 122 kcal
    await u.click(screen.getByRole('link', { name: 'Progreso' }))
    expect(await screen.findByText(/1 de 3/)).toBeInTheDocument()
    expect(screen.getByText('Tiempo entrenado (7 días)').nextSibling).toHaveTextContent('45 min')
    expect(screen.getByText('Calorías (7 días)').nextSibling).toHaveTextContent('122 kcal')
    expect(document.querySelectorAll('[data-historial]')).toHaveLength(1)
  })
})
