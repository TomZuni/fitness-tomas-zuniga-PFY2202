// Menú de navegación principal. Usa NavLink de React Router: cambia de página sin recargar y
// marca con otro estilo la opción activa. "Mi plan" muestra una insignia con los entrenamientos pendientes.
import { NavLink } from 'react-router-dom'
import usePlan from '../hooks/usePlan.js'

const claseEnlace = ({ isActive }) =>
  `relative rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
    isActive ? 'bg-white text-noche-900' : 'text-cielo-100 hover:bg-noche-700'
  }`

export default function MenuPrincipal() {
  const { pendientes } = usePlan()

  return (
    <nav aria-label="Navegación principal" className="flex flex-wrap gap-1">
      <NavLink to="/" end className={claseEnlace}>Inicio</NavLink>
      <NavLink to="/entrenamientos" className={claseEnlace}>Entrenamientos</NavLink>
      <NavLink to="/mi-plan" className={claseEnlace}>
        Mi plan
        {/* Renderizado condicional: la insignia solo aparece si hay entrenamientos pendientes */}
        {pendientes > 0 && (
          <span className="ml-1.5 inline-block min-w-5 rounded-full bg-sol-600 px-1 text-center text-[11px] leading-5 font-bold text-white" aria-label={`${pendientes} entrenamientos pendientes`}>
            {pendientes}
          </span>
        )}
      </NavLink>
      <NavLink to="/progreso" className={claseEnlace}>Progreso</NavLink>
    </nav>
  )
}
