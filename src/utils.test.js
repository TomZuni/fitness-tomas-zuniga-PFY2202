// Pruebas de las funciones de formato y de cálculo de src/utils.js.
import {
  DIAS, capitalizar, formatoDuracion, formatoCalorias, formatoSegundos, formatoMedida, formatoFechaHora, enUltimosDias, calcularResumen, recargarPagina,
} from './utils.js'

describe('formatos', () => {
  test.each([
    [20, '20 min'],
    [59, '59 min'],
    [60, '1 h'],
    [65, '1 h 5 min'],
    [120, '2 h'],
  ])('formatoDuracion(%i) -> "%s"', (minutos, esperado) => {
    expect(formatoDuracion(minutos)).toBe(esperado)
  })

  test.each([
    [45, '45 s'],
    [60, '1 min'],
    [90, '1 min 30 s'],
    [300, '5 min'],
  ])('formatoSegundos(%i) -> "%s"', (segundos, esperado) => {
    expect(formatoSegundos(segundos)).toBe(esperado)
  })

  test('formatoMedida distingue repeticiones de segundos', () => {
    expect(formatoMedida(12, 'repeticiones')).toBe('12 rep.')
    expect(formatoMedida(45, 'segundos')).toBe('45 s')
  })

  test('formatoCalorias usa separador de miles de Chile', () => {
    expect(formatoCalorias(197)).toBe('197 kcal')
    expect(formatoCalorias(1250)).toMatch(/^1\.?250 kcal$/)
  })

  test('formatoFechaHora entrega día, mes, año y hora', () => {
    const texto = formatoFechaHora('2027-01-15T15:30:00.000Z')
    expect(texto).toMatch(/2027/)
    expect(texto).toMatch(/\d{2}:\d{2}/)
  })

  test('capitalizar pone la primera letra en mayúscula', () => {
    expect(capitalizar('miércoles')).toBe('Miércoles')
  })

  test('hay 7 días de la semana, de lunes a domingo', () => {
    expect(DIAS).toHaveLength(7)
    expect(DIAS[0]).toBe('lunes')
    expect(DIAS[6]).toBe('domingo')
  })
})

describe('enUltimosDias y calcularResumen', () => {
  const AHORA = new Date('2027-01-15T12:00:00.000Z').getTime()
  const hace = (dias) => new Date(AHORA - dias * 24 * 60 * 60 * 1000).toISOString()
  const hecho = (uid, fecha, duracionMin, calorias) => ({ uid, fecha, calorias, entrenamiento: { duracionMin } })

  test('una fecha de hace 2 días está dentro de los últimos 7', () => {
    expect(enUltimosDias(hace(2), 7, AHORA)).toBe(true)
  })

  test('una fecha de hace 8 días queda fuera', () => {
    expect(enUltimosDias(hace(8), 7, AHORA)).toBe(false)
  })

  test('una fecha futura no cuenta', () => {
    expect(enUltimosDias(hace(-1), 7, AHORA)).toBe(false)
  })

  test('usa la hora actual si no se indica "ahora"', () => {
    expect(enUltimosDias(new Date().toISOString(), 7)).toBe(true)
  })

  test('calcularResumen separa la última semana del total histórico', () => {
    const historial = [hecho('a', hace(1), 30, 200), hecho('b', hace(3), 45, 190), hecho('c', hace(20), 60, 400)]
    expect(calcularResumen(historial, AHORA)).toEqual({
      semana: { sesiones: 2, minutos: 75, calorias: 390 },
      total: { sesiones: 3, minutos: 135, calorias: 790 },
    })
  })

  test('sin historial todo es cero', () => {
    expect(calcularResumen([], AHORA)).toEqual({ semana: { sesiones: 0, minutos: 0, calorias: 0 }, total: { sesiones: 0, minutos: 0, calorias: 0 } })
  })

  test('calcularResumen usa la hora actual por defecto', () => {
    expect(calcularResumen([hecho('a', new Date().toISOString(), 10, 50)]).semana.sesiones).toBe(1)
  })
})

describe('recargarPagina', () => {
  test('es una función (se reemplaza en las pruebas de componentes para no recargar jsdom)', () => {
    expect(typeof recargarPagina).toBe('function')
  })
})
