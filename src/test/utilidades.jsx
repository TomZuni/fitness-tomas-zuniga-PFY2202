// Funciones auxiliares para dibujar componentes en las pruebas.
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App.jsx'
import { PlanProvider } from '../context/PlanContext.jsx'

// Dibuja la aplicación completa (con sus rutas) partiendo desde una dirección, sin abrir un navegador real.
export function renderApp(ruta = '/', propiedades = {}) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <App {...propiedades} />
    </MemoryRouter>,
  )
}

// Dibuja un componente suelto con router y con el estado del plan disponible.
export function renderConPlan(ui, { ruta = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <PlanProvider>{ui}</PlanProvider>
    </MemoryRouter>,
  )
}

// Dibuja un componente suelto solo con router (para tarjetas con enlaces).
export function renderConRouter(ui, { ruta = '/' } = {}) {
  return render(<MemoryRouter initialEntries={[ruta]}>{ui}</MemoryRouter>)
}
