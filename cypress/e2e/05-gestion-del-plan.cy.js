// E2E 5: gestión del plan semanal: varios días, duplicados, quitar y vaciar.
describe('Mi plan: gestión de entrenamientos', () => {
  it('sin entrenamientos muestra un estado vacío con enlace a la lista', () => {
    cy.abrir('/mi-plan')
    cy.contains('Tu plan está vacío').should('be.visible')
    cy.contains('a', 'Explorar entrenamientos').click()
    cy.location('hash').should('eq', '#/entrenamientos')
  })

  it('agrupa por día y suma el tiempo y las calorías del plan', () => {
    cy.abrir('/entrenamientos/1')
    cy.agregarAlPlan('jueves')
    cy.abrir('/entrenamientos/3')
    cy.agregarAlPlan('lunes')
    cy.irA('Mi plan')
    cy.get('[data-dia]').should('have.length', 2)
    cy.get('[data-dia="lunes"]').should('contain', 'HIIT quema grasa')
    cy.get('[data-dia="jueves"]').should('contain', 'Trote suave')
    // 30 + 25 = 55 min y 255 + 225 = 480 kcal
    cy.get('[data-resumen="plan"]').should('contain', '2 entrenamientos pendientes').and('contain', '55 min').and('contain', '480 kcal')
  })

  it('agregar el mismo entrenamiento el mismo día avisa que ya está en el plan', () => {
    cy.abrir('/entrenamientos/7')
    cy.agregarAlPlan('martes')
    cy.contains('button', 'Agregar a mi plan').click()
    cy.contains('Ya tienes este entrenamiento en tu plan el martes.').should('be.visible')
    cy.get('nav [aria-label="1 entrenamientos pendientes"]').should('be.visible')
  })

  it('"Quitar" elimina un entrenamiento y "Vaciar plan" elimina todo', () => {
    cy.abrir('/entrenamientos/1')
    cy.agregarAlPlan('lunes')
    cy.agregarAlPlan('miércoles')
    cy.irA('Mi plan')
    cy.get('[data-plan]').should('have.length', 2)
    cy.contains('[data-dia="lunes"] button', 'Quitar').click()
    cy.get('[data-plan]').should('have.length', 1)
    cy.contains('button', 'Vaciar plan').click()
    cy.contains('Tu plan está vacío').should('be.visible')
  })
})
