// Pruebas del menú, el panel de pruebas del mock y la estructura común (Layout).
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp, renderConPlan } from '../../test/utilidades.jsx'
import * as utils from '../../utils.js'
import { obtener, rutas, leerRespaldo, claveRest } from '../../servicios/api.js'
import { leerModo } from '../../mocks/modo.js'
import MenuPrincipal from '../MenuPrincipal.jsx'
import PanelPruebas from '../PanelPruebas.jsx'

const guardarPlan = (plan) => localStorage.setItem('fitness:plan', JSON.stringify({ plan, historial: [], metaSemanal: 3, contador: plan.length }))
const ITEM = (uid, dia) => ({ uid, dia, calorias: 100, entrenamiento: { id: 1, titulo: 'Trote suave', categoria: 'Cardio', duracionMin: 30, icono: '🏃' } })

describe('MenuPrincipal', () => {
  test('muestra los cuatro enlaces y marca el activo', () => {
    renderConPlan(<MenuPrincipal />, { ruta: '/entrenamientos' })
    expect(screen.getByRole('link', { name: 'Inicio' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Entrenamientos' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: /Mi plan/ })).toHaveAttribute('href', '/mi-plan')
    expect(screen.getByRole('link', { name: 'Progreso' })).toHaveAttribute('href', '/progreso')
  })

  test('sin nada pendiente no muestra la insignia de Mi plan', () => {
    renderConPlan(<MenuPrincipal />)
    expect(screen.queryByLabelText(/pendientes/)).not.toBeInTheDocument()
  })

  test('muestra la cantidad de entrenamientos pendientes', () => {
    guardarPlan([ITEM('p1', 'lunes'), ITEM('p2', 'jueves')])
    renderConPlan(<MenuPrincipal />)
    expect(screen.getByLabelText('2 entrenamientos pendientes')).toHaveTextContent('2')
  })
})

describe('PanelPruebas', () => {
  beforeEach(() => jest.spyOn(utils, 'recargarPagina').mockImplementation(() => {}))

  test('muestra las 6 opciones y el modo actual marcado', () => {
    renderConPlan(<PanelPruebas />)
    expect(screen.getAllByRole('radio')).toHaveLength(6)
    expect(screen.getByRole('radio', { name: /Normal/ })).toBeChecked()
  })

  test('elegir un modo lo guarda y recarga la página', async () => {
    renderConPlan(<PanelPruebas />)
    await userEvent.setup().click(screen.getByRole('radio', { name: /Error 500/ }))
    expect(leerModo()).toBe('error500')
    expect(utils.recargarPagina).toHaveBeenCalledTimes(1)
  })

  test('si hay un modo activo, lo muestra junto al título', () => {
    localStorage.setItem('fitness:modo-mock', 'lento')
    renderConPlan(<PanelPruebas />)
    expect(screen.getByRole('radio', { name: /Lento/ })).toBeChecked()
    expect(within(screen.getByText(/Panel de pruebas/).closest('summary')).getByText('Lento (4 s)')).toBeInTheDocument()
  })

  test('"Borrar datos guardados" elimina los respaldos y recarga', async () => {
    await obtener(rutas.entrenamientos)
    expect(leerRespaldo(claveRest(rutas.entrenamientos))).not.toBeNull()
    renderConPlan(<PanelPruebas />)
    await userEvent.setup().click(screen.getByRole('button', { name: /Borrar datos guardados/ }))
    expect(leerRespaldo(claveRest(rutas.entrenamientos))).toBeNull()
    expect(utils.recargarPagina).toHaveBeenCalled()
  })
})

describe('Layout', () => {
  test.each([
    ['/', 'Inicio | FitTrack'],
    ['/entrenamientos', 'Entrenamientos | FitTrack'],
    ['/entrenamientos/1', 'Detalle del entrenamiento | FitTrack'],
    ['/mi-plan', 'Mi plan | FitTrack'],
    ['/progreso', 'Progreso | FitTrack'],
    ['/no-existe', 'Página no encontrada | FitTrack'],
  ])('la ruta %s tiene el título de pestaña "%s"', async (ruta, titulo) => {
    renderApp(ruta)
    await waitFor(() => expect(document.title).toBe(titulo))
  })

  test('si el navegador no pudo iniciar el mock, avisa con un mensaje', () => {
    renderApp('/mi-plan', { mockFallo: true })
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudieron iniciar las APIs mock')
  })

  test('sin fallo del mock no aparece el aviso', () => {
    renderApp('/mi-plan')
    expect(screen.queryByText(/No se pudieron iniciar las APIs mock/)).not.toBeInTheDocument()
  })

  test('el pie de página incluye el panel de pruebas', () => {
    renderApp('/mi-plan')
    expect(screen.getByText(/Panel de pruebas del servidor mock/)).toBeInTheDocument()
  })
})
