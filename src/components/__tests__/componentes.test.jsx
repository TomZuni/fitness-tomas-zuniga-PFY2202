// Pruebas de los componentes reutilizables con React Testing Library.
import { render, screen, within, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderConRouter } from '../../test/utilidades.jsx'
import { ENTRENAMIENTOS_PRUEBA, EJERCICIOS_PRUEBA } from '../../test/fixtures.js'
import { ErrorApi } from '../../servicios/api.js'
import { peticionIniciada, peticionTerminada } from '../../servicios/estadoCarga.js'
import InsigniaNivel from '../InsigniaNivel.jsx'
import TarjetaEntrenamiento from '../TarjetaEntrenamiento.jsx'
import TarjetaEjercicio from '../TarjetaEjercicio.jsx'
import BarraProgreso from '../BarraProgreso.jsx'
import EstadoVacio from '../EstadoVacio.jsx'
import ControlCantidad from '../ControlCantidad.jsx'
import FiltroChips from '../FiltroChips.jsx'
import Cargando from '../Cargando.jsx'
import IndicadorCarga from '../IndicadorCarga.jsx'
import AvisoRespaldo from '../AvisoRespaldo.jsx'
import MensajeError from '../MensajeError.jsx'
import Peticion from '../Peticion.jsx'

describe('InsigniaNivel', () => {
  test.each(['Principiante', 'Intermedio', 'Avanzado'])('muestra el nivel %s', (nivel) => {
    render(<InsigniaNivel nivel={nivel} />)
    expect(screen.getByText(nivel)).toBeInTheDocument()
  })

  test('un nivel desconocido igual se muestra, con un color neutro', () => {
    render(<InsigniaNivel nivel="Experto" />)
    expect(screen.getByText('Experto')).toHaveClass('bg-slate-200')
  })
})

describe('TarjetaEntrenamiento', () => {
  test('muestra título, categoría, duración, nivel y enlaza al detalle', () => {
    renderConRouter(<TarjetaEntrenamiento entrenamiento={ENTRENAMIENTOS_PRUEBA[1]} />)
    expect(screen.getByRole('heading', { name: 'Full body con pesas' })).toBeInTheDocument()
    expect(screen.getByText('Fuerza · 45 min')).toBeInTheDocument()
    expect(screen.getByText('Intermedio')).toBeInTheDocument()
    expect(screen.getByRole('link')).toHaveAttribute('href', '/entrenamientos/2')
  })

  test('una duración de más de una hora se muestra en horas y minutos', () => {
    renderConRouter(<TarjetaEntrenamiento entrenamiento={{ ...ENTRENAMIENTOS_PRUEBA[0], duracionMin: 75 }} />)
    expect(screen.getByText('Cardio · 1 h 15 min')).toBeInTheDocument()
  })
})

describe('TarjetaEjercicio', () => {
  const dibujar = (ejercicio) => render(<ul><TarjetaEjercicio ejercicio={ejercicio} /></ul>)

  test('un ejercicio por repeticiones muestra series, repeticiones, descanso y calorías', () => {
    dibujar(EJERCICIOS_PRUEBA[2][0])
    const tarjeta = screen.getByRole('listitem')
    expect(within(tarjeta).getByRole('heading', { name: 'Sentadilla con barra' })).toBeInTheDocument()
    expect(within(tarjeta).getByText('Piernas')).toBeInTheDocument()
    expect(within(tarjeta).getByText('Repeticiones')).toBeInTheDocument()
    expect(within(tarjeta).getByText('12 rep.')).toBeInTheDocument()
    expect(within(tarjeta).getByText('1 min 30 s')).toBeInTheDocument()
    expect(within(tarjeta).getByText('56 kcal')).toBeInTheDocument()
  })

  test('un ejercicio medido en segundos muestra "Duración"', () => {
    dibujar(EJERCICIOS_PRUEBA[2][2])
    expect(screen.getByText('Duración')).toBeInTheDocument()
    expect(screen.getAllByText('45 s', { selector: 'dd' })).toHaveLength(2) // duración y descanso
  })

  test('sin descanso lo indica', () => {
    dibujar(EJERCICIOS_PRUEBA[1][0])
    expect(screen.getByText('Sin descanso')).toBeInTheDocument()
    expect(screen.getByText('20 min')).toBeInTheDocument() // 1200 s
  })
})

describe('BarraProgreso', () => {
  test('expone el avance para lectores de pantalla', () => {
    render(<BarraProgreso valor={2} maximo={3} etiqueta="Avance" />)
    const barra = screen.getByRole('progressbar', { name: 'Avance' })
    expect(barra).toHaveAttribute('aria-valuenow', '2')
    expect(barra).toHaveAttribute('aria-valuemax', '3')
    expect(barra.firstChild).toHaveStyle({ width: '67%' })
  })

  test('nunca pasa del 100 %', () => {
    render(<BarraProgreso valor={5} maximo={3} etiqueta="Avance" />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '3')
    expect(screen.getByRole('progressbar').firstChild).toHaveStyle({ width: '100%' })
  })

  test('con máximo cero no divide por cero', () => {
    render(<BarraProgreso valor={0} maximo={0} etiqueta="Avance" />)
    expect(screen.getByRole('progressbar').firstChild).toHaveStyle({ width: '0%' })
  })
})

describe('EstadoVacio', () => {
  test('muestra título, texto y contenido adicional (children)', () => {
    render(<EstadoVacio titulo="Nada aquí" texto="Vuelve luego"><button>Ir</button></EstadoVacio>)
    expect(screen.getByRole('heading', { name: 'Nada aquí' })).toBeInTheDocument()
    expect(screen.getByText('Vuelve luego')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ir' })).toBeInTheDocument()
  })

  test('el texto y los botones son opcionales', () => {
    render(<EstadoVacio titulo="Solo título" />)
    expect(screen.getByRole('heading', { name: 'Solo título' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})

describe('ControlCantidad', () => {
  test('los botones llaman a onRestar y onSumar', async () => {
    const onRestar = jest.fn()
    const onSumar = jest.fn()
    render(<ControlCantidad valor={3} etiqueta="Sesiones por semana" onRestar={onRestar} onSumar={onSumar} />)
    expect(screen.getByRole('group', { name: 'Sesiones por semana' })).toHaveTextContent('3')
    const usuario = userEvent.setup()
    await usuario.click(screen.getByRole('button', { name: 'Restar uno (Sesiones por semana)' }))
    await usuario.click(screen.getByRole('button', { name: 'Sumar uno (Sesiones por semana)' }))
    expect(onRestar).toHaveBeenCalledTimes(1)
    expect(onSumar).toHaveBeenCalledTimes(1)
  })

  test('se pueden deshabilitar los botones', async () => {
    const onRestar = jest.fn()
    render(<ControlCantidad valor={1} etiqueta="Meta" onRestar={onRestar} onSumar={() => {}} restarDeshabilitado sumarDeshabilitado />)
    expect(screen.getByRole('button', { name: /Restar uno/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /Sumar uno/ })).toBeDisabled()
    await userEvent.setup().click(screen.getByRole('button', { name: /Restar uno/ }))
    expect(onRestar).not.toHaveBeenCalled()
  })
})

describe('FiltroChips', () => {
  const opciones = [{ nombre: 'Todos', cantidad: 3 }, { nombre: 'Cardio', cantidad: 1 }]

  test('marca la opción activa y muestra la cantidad de cada una', () => {
    render(<FiltroChips opciones={opciones} activa="Cardio" onCambiar={() => {}} etiqueta="Categorías" />)
    expect(screen.getByRole('group', { name: 'Categorías' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Cardio/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /Todos/ })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'Todos (3)' })).toBeInTheDocument()
  })

  test('la cantidad es opcional', () => {
    render(<FiltroChips opciones={[{ nombre: 'Piernas' }]} activa="Piernas" onCambiar={() => {}} etiqueta="Músculos" />)
    expect(screen.getByRole('button', { name: 'Piernas' })).toBeInTheDocument()
  })

  test('avisa qué opción se tocó', async () => {
    const onCambiar = jest.fn()
    render(<FiltroChips opciones={opciones} activa="Todos" onCambiar={onCambiar} etiqueta="Categorías" />)
    await userEvent.setup().click(screen.getByRole('button', { name: /Cardio/ }))
    expect(onCambiar).toHaveBeenCalledWith('Cardio')
  })
})

describe('Indicadores de carga', () => {
  test('Cargando muestra el texto y la cantidad de esqueletos pedida', () => {
    const { container } = render(<Cargando texto="Cargando cosas..." cantidad={2} />)
    expect(screen.getByRole('status')).toHaveTextContent('Cargando cosas...')
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(2)
  })

  test('Cargando usa valores por defecto', () => {
    const { container } = render(<Cargando />)
    expect(screen.getByText('Cargando...')).toBeInTheDocument()
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(6)
  })

  test('IndicadorCarga solo muestra la barra mientras hay peticiones en curso', () => {
    const { container } = render(<IndicadorCarga />)
    expect(container.querySelector('.barra-carga')).toBeNull()
    act(() => peticionIniciada())
    expect(container.querySelector('.barra-carga')).not.toBeNull()
    expect(screen.getByText(/1 petición en curso/)).toBeInTheDocument()
    act(() => peticionIniciada())
    expect(screen.getByText(/2 peticiones en curso/)).toBeInTheDocument()
    act(() => { peticionTerminada(); peticionTerminada() })
    expect(container.querySelector('.barra-carga')).toBeNull()
  })
})

describe('AvisoRespaldo y MensajeError', () => {
  test('AvisoRespaldo explica que son datos guardados y permite reintentar', async () => {
    const onReintentar = jest.fn()
    render(<AvisoRespaldo onReintentar={onReintentar} />)
    expect(screen.getByText(/No pudimos actualizar los datos/)).toBeInTheDocument()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(onReintentar).toHaveBeenCalled()
  })

  test.each([
    ['red', 'No hay conexión con el servidor'],
    ['tiempo', 'El servidor no responde'],
    ['no-encontrado', 'No encontramos lo que buscas'],
    ['servidor', 'El servidor tuvo un problema'],
    ['graphql', 'El servicio de detalles falló'],
    ['cliente', 'No pudimos cargar la información'],
  ])('MensajeError del tipo "%s" muestra "%s"', (tipo, titulo) => {
    renderConRouter(<MensajeError error={new ErrorApi(tipo, null, 'x')} />)
    expect(screen.getByRole('alert')).toHaveTextContent(titulo)
  })

  test('muestra el código de respuesta cuando existe', () => {
    renderConRouter(<MensajeError error={new ErrorApi('servidor', 500, 'x')} />)
    expect(screen.getByText(/Código de respuesta: 500/)).toBeInTheDocument()
  })

  test('el botón Reintentar aparece y funciona, salvo en un 404', async () => {
    const onReintentar = jest.fn()
    const { unmount } = renderConRouter(<MensajeError error={new ErrorApi('red', null, 'x')} onReintentar={onReintentar} />)
    await userEvent.setup().click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(onReintentar).toHaveBeenCalledTimes(1)
    unmount()

    renderConRouter(<MensajeError error={new ErrorApi('no-encontrado', 404, 'x')} onReintentar={onReintentar} />)
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
  })

  test('muestra los enlaces alternativos recibidos', () => {
    renderConRouter(<MensajeError error={new ErrorApi('red', null, 'x')} alternativas={[{ a: '/entrenamientos', texto: 'Ver entrenamientos' }]} />)
    expect(screen.getByRole('link', { name: 'Ver entrenamientos' })).toHaveAttribute('href', '/entrenamientos')
  })
})

describe('Peticion', () => {
  const api = (cambios) => ({ datos: null, error: null, desdeRespaldo: false, cargando: false, reintentar: jest.fn(), ...cambios })

  test('mientras carga muestra el indicador de carga', () => {
    renderConRouter(<Peticion api={api({ cargando: true })} textoCarga="Cargando cosas...">{() => <p>contenido</p>}</Peticion>)
    expect(screen.getByText('Cargando cosas...')).toBeInTheDocument()
    expect(screen.queryByText('contenido')).not.toBeInTheDocument()
  })

  test('con error y sin datos muestra el mensaje de error', () => {
    renderConRouter(<Peticion api={api({ error: new ErrorApi('servidor', 500, 'x') })}>{() => <p>contenido</p>}</Peticion>)
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  test('con datos entrega los datos a la función hija', () => {
    renderConRouter(<Peticion api={api({ datos: { titulo: 'Yoga' } })}>{(datos) => <p>Hola {datos.titulo}</p>}</Peticion>)
    expect(screen.getByText('Hola Yoga')).toBeInTheDocument()
  })

  test('con datos de respaldo muestra el aviso y los datos', () => {
    renderConRouter(<Peticion api={api({ datos: { titulo: 'Yoga' }, desdeRespaldo: true, error: new ErrorApi('red', null, 'x') })}>{(d) => <p>{d.titulo}</p>}</Peticion>)
    expect(screen.getByText(/No pudimos actualizar/)).toBeInTheDocument()
    expect(screen.getByText('Yoga')).toBeInTheDocument()
  })
})
