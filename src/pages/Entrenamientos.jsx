// Página de entrenamientos (API REST). Filtra por categoría, busca por texto y ordena por duración.
// El filtro y el orden se calculan en el navegador a partir de la lista que entregó la API.
import { useMemo, useState } from 'react'
import useApi from '../hooks/useApi.js'
import { rutas } from '../servicios/api.js'
import Peticion from '../components/Peticion.jsx'
import FiltroChips from '../components/FiltroChips.jsx'
import TarjetaEntrenamiento from '../components/TarjetaEntrenamiento.jsx'
import EstadoVacio from '../components/EstadoVacio.jsx'
import { tarjeta } from '../estilos.js'

const TODOS = 'Todos'
const ORDENES = {
  predeterminado: { texto: 'Predeterminado', comparar: () => 0 },
  menor: { texto: 'Duración: de menor a mayor', comparar: (a, b) => a.duracionMin - b.duracionMin },
  mayor: { texto: 'Duración: de mayor a menor', comparar: (a, b) => b.duracionMin - a.duracionMin },
}

function ListaEntrenamientos({ entrenamientos }) {
  const [categoria, setCategoria] = useState(TODOS)
  const [busqueda, setBusqueda] = useState('')
  const [orden, setOrden] = useState('predeterminado')

  const opciones = useMemo(() => {
    const cuentas = new Map()
    entrenamientos.forEach((e) => cuentas.set(e.categoria, (cuentas.get(e.categoria) ?? 0) + 1))
    return [{ nombre: TODOS, cantidad: entrenamientos.length }, ...[...cuentas].map(([nombre, cantidad]) => ({ nombre, cantidad }))]
  }, [entrenamientos])

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    return entrenamientos
      .filter((e) => categoria === TODOS || e.categoria === categoria)
      .filter((e) => !texto || `${e.titulo} ${e.categoria} ${e.nivel}`.toLowerCase().includes(texto))
      .sort(ORDENES[orden].comparar)
  }, [entrenamientos, categoria, busqueda, orden])

  return (
    <>
      <div className={`${tarjeta} mb-6 grid gap-4`}>
        <FiltroChips opciones={opciones} activa={categoria} onCambiar={setCategoria} etiqueta="Filtrar por categoría" />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-semibold" htmlFor="busqueda">
            Buscar entrenamiento
            <input id="busqueda" type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Ej.: yoga, fuerza, avanzado"
              className="rounded-lg border border-cielo-100 px-3 py-2 font-normal" />
          </label>
          <label className="grid gap-1 text-sm font-semibold" htmlFor="orden">
            Ordenar por
            <select id="orden" value={orden} onChange={(e) => setOrden(e.target.value)} className="rounded-lg border border-cielo-100 bg-white px-3 py-2 font-normal">
              {Object.entries(ORDENES).map(([clave, { texto }]) => (
                <option key={clave} value={clave}>{texto}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <p className="mb-4 text-sm text-noche-700" aria-live="polite">Mostrando {visibles.length} de {entrenamientos.length} entrenamientos</p>
      {visibles.length === 0 ? (
        <EstadoVacio icono="🔍" titulo="Sin resultados" texto="Prueba con otra palabra o elige otra categoría." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibles.map((e) => (
            <TarjetaEntrenamiento key={e.id} entrenamiento={e} />
          ))}
        </div>
      )}
    </>
  )
}

export default function Entrenamientos() {
  const api = useApi(rutas.entrenamientos)

  return (
    <section aria-labelledby="tituloEntrenamientos">
      <h1 id="tituloEntrenamientos" className="text-2xl font-bold">Entrenamientos</h1>
      <p className="mt-1 mb-6 text-noche-700">Elige un entrenamiento para ver sus ejercicios, repeticiones y calorías.</p>
      <Peticion api={api} textoCarga="Cargando entrenamientos..." alternativas={[{ a: '/', texto: 'Volver al inicio' }]}>
        {(entrenamientos) =>
          entrenamientos.length === 0 ? (
            <EstadoVacio titulo="Aún no hay entrenamientos" texto="Vuelve pronto: estamos preparando nuevas rutinas." />
          ) : (
            <ListaEntrenamientos entrenamientos={entrenamientos} />
          )
        }
      </Peticion>
    </section>
  )
}
