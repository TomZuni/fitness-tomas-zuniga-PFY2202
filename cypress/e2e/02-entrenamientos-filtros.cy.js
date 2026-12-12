// E2E 2: lista de entrenamientos (API REST): filtro por categoría, buscador y orden.
describe('Entrenamientos: filtros, búsqueda y orden', () => {
  beforeEach(() => cy.abrir('/entrenamientos'))

  it('lista los 8 entrenamientos que entrega la API REST', () => {
    cy.contains('Mostrando 8 de 8 entrenamientos').should('be.visible')
    cy.get('[data-entrenamiento]').should('have.length', 8)
  })

  it('el filtro por categoría deja solo los de Fuerza y se puede volver a "Todos"', () => {
    cy.contains('Mostrando 8 de 8 entrenamientos')
    cy.contains('button', 'Fuerza').click()
    cy.contains('Mostrando 3 de 8 entrenamientos').should('be.visible')
    cy.contains('h3', 'Full body con pesas').should('be.visible')
    cy.contains('h3', 'Piernas y glúteos').should('be.visible')
    cy.contains('h3', 'Tren superior').should('be.visible')
    cy.contains('h3', 'Yoga matutino').should('not.exist')
    cy.contains('button', 'Todos').click()
    cy.contains('Mostrando 8 de 8 entrenamientos').should('be.visible')
  })

  it('el buscador filtra por título y avisa cuando no hay resultados', () => {
    cy.contains('Mostrando 8 de 8 entrenamientos')
    cy.get('#busqueda').type('yoga')
    cy.contains('Mostrando 1 de 8 entrenamientos').should('be.visible')
    cy.contains('h3', 'Yoga matutino').should('be.visible')
    cy.get('#busqueda').clear()
    cy.get('#busqueda').type('zzzz')
    cy.contains('Sin resultados').should('be.visible')
  })

  it('el buscador también encuentra por nivel', () => {
    cy.contains('Mostrando 8 de 8 entrenamientos')
    cy.get('#busqueda').type('avanzado')
    cy.contains('Mostrando 2 de 8 entrenamientos').should('be.visible')
    cy.contains('h3', 'HIIT quema grasa').should('be.visible')
    cy.contains('h3', 'Tren superior').should('be.visible')
  })

  it('ordenar por duración pone primero el más corto', () => {
    cy.contains('Mostrando 8 de 8 entrenamientos')
    cy.get('#orden').select('menor')
    cy.get('[data-entrenamiento]').first().should('contain', 'Core y abdomen') // 20 min
    cy.get('#orden').select('mayor')
    cy.get('[data-entrenamiento]').first().should('contain', 'Tren superior') // 55 min
  })
})
