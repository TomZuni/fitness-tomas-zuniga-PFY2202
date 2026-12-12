// Detalle de un entrenamiento (ruta /entrenamientos/:id).
//  - La información general (título, categoría, duración) viene de la API REST.
//  - Los ejercicios, repeticiones y calorías vienen de la API GraphQL. El grupo muscular elegido es una
//    VARIABLE de la consulta: cuando cambia, se vuelve a consultar solo con los ejercicios de ese grupo.
//  - Desde aquí se agrega el entrenamiento al plan, en el día elegido.
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import useApi from '../hooks/useApi.js'
import useGraphQL from '../hooks/useGraphQL.js'
import usePlan from '../hooks/usePlan.js'
import { rutas } from '../servicios/api.js'
import { CONSULTA_DETALLE } from '../servicios/consultas.js'
import Peticion from '../components/Peticion.jsx'
import FiltroChips from '../components/FiltroChips.jsx'
import InsigniaNivel from '../components/InsigniaNivel.jsx'
import TarjetaEjercicio from '../components/TarjetaEjercicio.jsx'
import EstadoVacio from '../components/EstadoVacio.jsx'
import { tarjeta, botonAcento, botonSecundario } from '../estilos.js'
import { DIAS, capitalizar, formatoCalorias, formatoDuracion } from '../utils.js'

const TODOS = 'Todos'

function AgregarAlPlan({ entrenamiento, calorias }) {
  const { agregar } = usePlan()
  const [dia, setDia] = useState(DIAS[0])
  const [mensaje, setMensaje] = useState(null)

  const alAgregar = () => {
    const agregado = agregar(entrenamiento, dia, calorias)
    setMensaje(agregado ? { tipo: 'ok', texto: `Agregado a tu plan para el ${dia}.` } : { tipo: 'repetido', texto: `Ya tienes este entrenamiento en tu plan el ${dia}.` })
  }

  return (
    <div className={`${tarjeta} mb-6`}>
      <h2 className="text-lg font-bold">Agregar a mi plan</h2>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm font-semibold" htmlFor="dia">
          Día de la semana
          <select id="dia" value={dia} onChange={(e) => { setDia(e.target.value); setMensaje(null) }} className="rounded-lg border border-cielo-100 bg-white px-3 py-2 font-normal">
            {DIAS.map((d) => (
              <option key={d} value={d}>{capitalizar(d)}</option>
            ))}
          </select>
        </label>
        <button type="button" className={botonAcento} onClick={alAgregar}>Agregar a mi plan</button>
        <Link to="/mi-plan" className={botonSecundario}>Ver mi plan</Link>
      </div>
      {mensaje && (
        <p role="status" data-estado="plan" className={`mt-3 text-sm font-semibold ${mensaje.tipo === 'ok' ? 'text-emerald-800' : 'text-amber-800'}`}>
          {mensaje.texto}
        </p>
      )}
    </div>
  )
}

function Ejercicios({ entrenamiento }) {
  const [musculo, setMusculo] = useState(TODOS)
  const api = useGraphQL(CONSULTA_DETALLE, { id: String(entrenamiento.id), musculo: musculo === TODOS ? null : musculo })

  return (
    <section aria-labelledby="tituloEjercicios">
      <h2 id="tituloEjercicios" className="mb-4 text-xl font-bold">Ejercicios</h2>
      <Peticion api={api} textoCarga="Consultando ejercicios..." cantidadEsqueletos={3} alternativas={[{ a: '/entrenamientos', texto: 'Ver otros entrenamientos' }]}>
        {({ detalleEntrenamiento: detalle }) => (
          <>
            <AgregarAlPlan entrenamiento={entrenamiento} calorias={detalle.caloriasTotales} />
            <p className="mb-4 text-sm" data-resumen="detalle">
              <strong>{detalle.seriesTotales} series</strong> en total · <strong>{formatoCalorias(detalle.caloriasTotales)}</strong> quemadas en todo el entrenamiento
            </p>
            <div className="mb-4">
              <FiltroChips
                etiqueta="Filtrar por grupo muscular"
                activa={musculo}
                onCambiar={setMusculo}
                opciones={[TODOS, ...detalle.musculos].map((nombre) => ({ nombre }))}
              />
            </div>
            {detalle.ejercicios.length === 0 ? (
              <EstadoVacio icono="🏋️" titulo="Sin ejercicios para mostrar" texto="Prueba con otro grupo muscular." />
            ) : (
              <ul className="grid gap-3">
                {detalle.ejercicios.map((ejercicio) => (
                  <TarjetaEjercicio key={ejercicio.id} ejercicio={ejercicio} />
                ))}
              </ul>
            )}
          </>
        )}
      </Peticion>
    </section>
  )
}

export default function DetalleEntrenamiento() {
  const { id } = useParams()
  const api = useApi(rutas.entrenamiento(id))

  return (
    <section aria-labelledby="tituloEntrenamiento">
      <Link to="/entrenamientos" className="mb-4 inline-block text-sm font-semibold text-sol-600 hover:underline">← Volver a los entrenamientos</Link>
      <Peticion api={api} textoCarga="Cargando entrenamiento..." cantidadEsqueletos={2} alternativas={[{ a: '/entrenamientos', texto: 'Ver todos los entrenamientos' }]}>
        {(entrenamiento) => (
          <>
            <header className={`${tarjeta} mb-6`}>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-5xl" aria-hidden="true">{entrenamiento.icono}</span>
                <div>
                  <h1 id="tituloEntrenamiento" className="text-2xl font-bold">{entrenamiento.titulo}</h1>
                  <p className="font-semibold text-sol-600">{entrenamiento.categoria} · {formatoDuracion(entrenamiento.duracionMin)}</p>
                </div>
                <InsigniaNivel nivel={entrenamiento.nivel} />
              </div>
              <p className="mt-3 text-noche-700">{entrenamiento.descripcion}</p>
              <h2 className="mt-4 text-sm font-bold tracking-wide text-noche-800 uppercase">Equipamiento</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {entrenamiento.equipamiento.map((item) => (
                  <li key={item} className="rounded-full bg-cielo-100 px-3 py-1 text-sm text-noche-800">{item}</li>
                ))}
              </ul>
            </header>
            <Ejercicios entrenamiento={entrenamiento} />
          </>
        )}
      </Peticion>
    </section>
  )
}
