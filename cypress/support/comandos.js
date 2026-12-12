// Comandos propios para no repetir pasos en las pruebas.

// Abre la aplicación (rutas con "#", porque usa HashRouter) y, si se pide,
// deja activo un modo de falla del servidor mock ANTES de que cargue la página.
Cypress.Commands.add('abrir', (ruta = '/', modo) => {
  cy.visit(`/#${ruta}`, {
    onBeforeLoad(win) {
      if (modo) win.localStorage.setItem('fitness:modo-mock', modo)
    },
  })
})

// Desde el detalle de un entrenamiento: elige el día y lo agrega al plan.
Cypress.Commands.add('agregarAlPlan', (dia) => {
  cy.get('[data-ejercicio]').should('exist') // los ejercicios (GraphQL) ya cargaron
  cy.get('#dia').select(dia)
  cy.contains('button', 'Agregar a mi plan').click()
  cy.contains(`Agregado a tu plan para el ${dia}.`).should('be.visible')
})

// Enlace del menú principal por su texto.
Cypress.Commands.add('irA', (texto) => {
  cy.get('nav').contains('a', texto).click()
})
