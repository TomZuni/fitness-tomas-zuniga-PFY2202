// E2E 6: progreso: meta semanal, celebración al cumplirla e historial.
describe('Progreso y meta semanal', () => {
  it('sin historial muestra el estado vacío y la meta por defecto de 3 sesiones', () => {
    cy.abrir('/progreso')
    cy.contains('0 de 3').should('be.visible')
    cy.contains('Aún no registras entrenamientos').should('be.visible')
    cy.get('[role="progressbar"]').should('have.attr', 'aria-valuenow', '0')
  })

  it('la meta semanal se puede subir y bajar, entre 1 y 7', () => {
    cy.abrir('/progreso')
    cy.get('button[aria-label^="Sumar uno"]').click() // el botón muestra "+"; su nombre está en aria-label
    cy.contains('0 de 4').should('be.visible')
    cy.get('button[aria-label^="Restar uno"]').click()
    cy.get('button[aria-label^="Restar uno"]').click()
    cy.get('button[aria-label^="Restar uno"]').click()
    cy.contains('0 de 1').should('be.visible')
    cy.get('button[aria-label^="Restar uno"]').should('be.disabled')
  })

  it('al cumplir la meta se celebra, y "Borrar historial" lo deja vacío', () => {
    cy.abrir('/progreso')
    cy.get('button[aria-label^="Restar uno"]').click()
    cy.get('button[aria-label^="Restar uno"]').click() // meta: 1 sesión

    cy.abrir('/entrenamientos/7')
    cy.agregarAlPlan('sábado')
    cy.irA('Mi plan')
    cy.contains('button', 'Marcar como hecho').click()
    cy.irA('Progreso')
    cy.contains('¡Meta cumplida!').should('be.visible')
    cy.get('[role="progressbar"]').should('have.attr', 'aria-valuenow', '1')
    cy.get('[data-resumen="total"]').should('contain', '1 sesión').and('contain', '20 min').and('contain', '67 kcal')

    cy.contains('button', 'Borrar historial').click()
    cy.contains('Aún no registras entrenamientos').should('be.visible')
  })
})
