// Página de inicio: presentación, entrenamientos destacados (API REST), avance de la semana y cómo funciona.
// Usa la misma petición REST que la página Entrenamientos: gracias al caché, ir de una a otra no vuelve a pedir los datos.
import { Link } from 'react-router-dom'
import useApi from '../hooks/useApi.js'
import usePlan from '../hooks/usePlan.js'
import { rutas } from '../servicios/api.js'
import Peticion from '../components/Peticion.jsx'
import TarjetaEntrenamiento from '../components/TarjetaEntrenamiento.jsx'
import { botonAcento, tarjeta } from '../estilos.js'

const PASOS = [
  { icono: '🔎', titulo: 'Explora entrenamientos', texto: 'Filtra por categoría y nivel y mira la duración de cada rutina.' },
  { icono: '📋', titulo: 'Arma tu plan semanal', texto: 'Revisa ejercicios, repeticiones y calorías y agrégalos al día que quieras.' },
  { icono: '📈', titulo: 'Registra tu progreso', texto: 'Marca lo que haces y sigue tu meta semanal.' },
]

export default function Inicio() {
  const api = useApi(rutas.entrenamientos)
  const { pendientes, resumen, metaSemanal } = usePlan()

  return (
    <>
      <section className="rounded-3xl bg-noche-900 px-6 py-12 text-center text-white sm:py-16" aria-labelledby="tituloInicio">
        <p className="text-5xl" aria-hidden="true">💪</p>
        <h1 id="tituloInicio" className="mt-3 text-3xl font-extrabold sm:text-4xl">Entrena con un plan, no al azar</h1>
        <p className="mx-auto mt-3 max-w-xl text-cielo-100">
          Descubre entrenamientos, planifica tu semana y registra cada sesión en un solo lugar.
        </p>
        <Link to="/entrenamientos" className={`${botonAcento} mt-6`}>Explorar entrenamientos</Link>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2" aria-label="Resumen de tu semana">
        <p className={tarjeta} data-resumen="semana">
          <strong className="block text-2xl">{resumen.semana.sesiones} de {metaSemanal}</strong>
          sesiones hechas en los últimos 7 días
        </p>
        <p className={tarjeta} data-resumen="pendientes">
          <strong className="block text-2xl">{pendientes}</strong>
          {pendientes === 1 ? 'entrenamiento pendiente' : 'entrenamientos pendientes'} en tu plan
        </p>
      </section>

      <section className="mt-10" aria-labelledby="tituloDestacados">
        <h2 id="tituloDestacados" className="mb-4 text-2xl font-bold">Entrenamientos destacados</h2>
        <Peticion api={api} textoCarga="Cargando entrenamientos..." cantidadEsqueletos={3} alternativas={[{ a: '/entrenamientos', texto: 'Ir a entrenamientos' }]}>
          {(entrenamientos) => (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {entrenamientos.slice(0, 3).map((e) => (
                <TarjetaEntrenamiento key={e.id} entrenamiento={e} />
              ))}
            </div>
          )}
        </Peticion>
      </section>

      <section className="mt-10" aria-labelledby="tituloPasos">
        <h2 id="tituloPasos" className="mb-4 text-2xl font-bold">Así de simple</h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {PASOS.map((paso, i) => (
            <li key={paso.titulo} className={tarjeta}>
              <span className="text-3xl" aria-hidden="true">{paso.icono}</span>
              <h3 className="mt-2 font-bold">{i + 1}. {paso.titulo}</h3>
              <p className="mt-1 text-sm text-noche-700">{paso.texto}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
