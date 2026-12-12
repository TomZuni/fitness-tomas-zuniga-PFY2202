// E2E 4: el flujo principal. Un usuario elige un entrenamiento, lo agrega a su plan, lo hace
// y lo ve registrado en su progreso: lista (REST) -> detalle (GraphQL) -> plan -> hecho -> progreso.
describe('Flujo completo: planificar y registrar un entrenamiento', () => {
  it('agrega Full body al viernes, lo marca como hecho y lo ve en el progreso', () => {
    cy.abrir('/entrenamientos')

    // 1. Elegir el entrenamiento
    cy.contains('a', 'Full body con pesas').click()
    cy.contains('h1', 'Full body con pesas').should('be.visible')

    // 2. Agregarlo al plan el viernes (el menú muestra 1 pendiente)
    cy.agregarAlPlan('viernes')
    cy.get('nav [aria-label="1 entrenamientos pendientes"]').should('be.visible')

    // 3. Mi plan: aparece el viernes con sus calorías
    cy.irA('Mi plan')
    cy.contains('h1', 'Mi plan semanal').should('be.visible')
    cy.get('[data-dia="viernes"]').should('contain', 'Full body con pesas').and('contain', '197 kcal')
    cy.get('[data-resumen="plan"]').should('contain', '1 entrenamiento pendiente').and('contain', '45 min')

    // 4. Marcarlo como hecho
    cy.contains('button', 'Marcar como hecho').click()
    cy.contains('Tu plan está vacío').should('be.visible')
    cy.get('nav [aria-label$="pendientes"]').should('not.exist')

    // 5. Progreso: 1 sesión de la meta de 3, con su tiempo y calorías
    cy.irA('Progreso')
    cy.contains('1 de 3').should('be.visible')
    cy.get('dl').should('contain', '45 min').and('contain', '197 kcal')
    cy.get('[data-historial]').should('have.length', 1).and('contain', 'Full body con pesas')
  })

  it('el plan se conserva al recargar la página', () => {
    cy.abrir('/entrenamientos/7')
    cy.agregarAlPlan('lunes')
    cy.reload()
    cy.get('nav [aria-label="1 entrenamientos pendientes"]').should('be.visible')
    cy.irA('Mi plan')
    cy.get('[data-dia="lunes"]').should('contain', 'Core y abdomen')
  })
})
