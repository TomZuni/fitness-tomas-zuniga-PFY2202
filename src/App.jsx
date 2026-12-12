// Rutas de la aplicación (React Router):
//   /                         -> Inicio
//   /entrenamientos           -> Lista de entrenamientos (API REST)
//   /entrenamientos/:id       -> Detalle: información (API REST) + ejercicios y calorías (API GraphQL)
//   /mi-plan                  -> Entrenamientos planificados por día
//   /progreso                 -> Meta semanal e historial de entrenamientos hechos
//   *                         -> Página no encontrada
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Inicio from './pages/Inicio.jsx'
import Entrenamientos from './pages/Entrenamientos.jsx'
import DetalleEntrenamiento from './pages/DetalleEntrenamiento.jsx'
import MiPlan from './pages/MiPlan.jsx'
import Progreso from './pages/Progreso.jsx'
import NoEncontrada from './pages/NoEncontrada.jsx'
import { PlanProvider } from './context/PlanContext.jsx'

export default function App({ mockFallo = false }) {
  return (
    <PlanProvider>
      <Routes>
        <Route element={<Layout mockFallo={mockFallo} />}>
          <Route index element={<Inicio />} />
          <Route path="entrenamientos" element={<Entrenamientos />} />
          <Route path="entrenamientos/:id" element={<DetalleEntrenamiento />} />
          <Route path="mi-plan" element={<MiPlan />} />
          <Route path="progreso" element={<Progreso />} />
          <Route path="*" element={<NoEncontrada />} />
        </Route>
      </Routes>
    </PlanProvider>
  )
}
