// E2E 3: detalle de un entrenamiento. Información general (API REST) + ejercicios, repeticiones y calorías (API GraphQL).
describe('Detalle de un entrenamiento', () => {
  it('desde la lista se abre el detalle con sus ejercicios, series, repeticiones y calorías', () => {
    cy.abrir('/entrenamientos')
    cy.contains('a', 'Full body con pesas').click()
    cy.location('hash').should('eq', '#/entrenamientos/2')

    // API REST: información general
    cy.contains('h1', 'Full body con pesas').should('be.visible')
    cy.contains('Fuerza · 45 min').should('be.visible')
    cy.contains('li', 'Banco').should('be.visible')

    // API GraphQL: ejercicios
    cy.get('[data-ejercicio]').should('have.length', 5)
    cy.get('[data-ejercicio="e201"]').should('contain', 'Sentadilla con barra').and('contain', '12 rep.').and('contain', '56 kcal')
    cy.get('[data-ejercicio="e205"]').should('contain', 'Plancha').and('contain', '45 s')
    cy.get('[data-resumen="detalle"]').should('contain', '18 series').and('contain', '197 kcal')
  })

  it('filtrar por grupo muscular consulta de nuevo la API y se puede volver a "Todos"', () => {
    cy.abrir('/entrenamientos/2')
    cy.get('[data-ejercicio]').should('have.length', 5)
    cy.contains('button', 'Pecho').click()
    cy.get('[data-ejercicio]').should('have.length', 1)
    cy.get('[data-ejercicio]').should('contain', 'Press de banca')
    cy.contains('button', 'Todos').click()
    cy.get('[data-ejercicio]').should('have.length', 5)
  })

  it('los ejercicios de cardio se miden en segundos', () => {
    cy.abrir('/entrenamientos/1')
    cy.get('[data-ejercicio="e102"]').should('contain', 'Trote continuo').and('contain', '20 min')
  })

  it('el enlace "Volver" regresa a la lista', () => {
    cy.abrir('/entrenamientos/3')
    cy.contains('h1', 'HIIT quema grasa').should('be.visible')
    cy.contains('a', 'Volver a los entrenamientos').click()
    cy.location('hash').should('eq', '#/entrenamientos')
    cy.contains('Mostrando 8 de 8 entrenamientos').should('be.visible')
  })
})
