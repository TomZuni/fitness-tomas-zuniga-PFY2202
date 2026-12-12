// E2E 1: navegación básica por la aplicación.
describe('Navegación', () => {
  it('desde el inicio llega a Entrenamientos y el menú marca la página activa', () => {
    cy.abrir('/')
    cy.contains('h1', 'Entrena con un plan, no al azar').should('be.visible')
    cy.contains('a', 'Explorar entrenamientos').click()
    cy.location('hash').should('eq', '#/entrenamientos')
    cy.contains('h1', 'Entrenamientos').should('be.visible')
    cy.get('nav a[aria-current="page"]').should('contain.text', 'Entrenamientos')
    cy.title().should('eq', 'Entrenamientos | FitTrack')
  })

  it('el inicio muestra 3 entrenamientos destacados cargados desde la API REST', () => {
    cy.abrir('/')
    cy.contains('h3', 'Trote suave').should('be.visible')
    cy.contains('h3', 'Full body con pesas').should('be.visible')
    cy.contains('h3', 'HIIT quema grasa').should('be.visible')
    cy.get('[data-entrenamiento]').should('have.length', 3)
  })

  it('se puede recorrer el menú completo: Mi plan y Progreso', () => {
    cy.abrir('/')
    cy.irA('Mi plan')
    cy.location('hash').should('eq', '#/mi-plan')
    cy.contains('Tu plan está vacío').should('be.visible')
    cy.irA('Progreso')
    cy.location('hash').should('eq', '#/progreso')
    cy.contains('h1', 'Progreso').should('be.visible')
    cy.irA('Inicio')
    cy.location('hash').should('eq', '#/')
  })

  it('una ruta inexistente muestra la página 404 y permite volver al inicio', () => {
    cy.abrir('/ruta/que/no/existe')
    cy.contains('h2', 'Página no encontrada').should('be.visible')
    cy.contains('a', 'Volver al inicio').click()
    cy.location('hash').should('eq', '#/')
  })
})
