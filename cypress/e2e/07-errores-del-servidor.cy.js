// E2E 7: qué ve el usuario cuando falla el backend. Los fallos se provocan con los
// modos del servidor mock (el mismo "Panel de pruebas" del pie de página de la aplicación).
describe('Errores del servidor', () => {
  it('error 500: muestra un mensaje claro y la aplicación se recupera cuando el servidor vuelve', () => {
    cy.abrir('/entrenamientos', 'error500')
    cy.get('[role="alert"]').should('contain', 'El servidor tuvo un problema')
    cy.window().then((win) => win.localStorage.setItem('fitness:modo-mock', 'normal'))
    cy.reload()
    cy.contains('Mostrando 8 de 8 entrenamientos').should('be.visible')
  })

  it('si solo falla GraphQL, el entrenamiento se ve igual y los ejercicios muestran el error', () => {
    cy.abrir('/entrenamientos/2', 'errorGraphQL')
    cy.contains('h1', 'Full body con pesas').should('be.visible') // viene de la API REST
    cy.get('[role="alert"]').should('contain', 'El servicio de detalles falló')
    cy.get('[data-ejercicio]').should('not.exist')
  })

  it('sin conexión se explica que no hay conexión con el servidor', () => {
    cy.abrir('/entrenamientos', 'sinConexion')
    cy.get('[role="alert"]').should('contain', 'No hay conexión con el servidor')
  })

  it('un entrenamiento que no existe muestra "no encontrado" sin botón Reintentar', () => {
    cy.abrir('/entrenamientos/99')
    cy.get('[role="alert"]').should('contain', 'No encontramos lo que buscas')
    cy.contains('button', 'Reintentar').should('not.exist')
    cy.contains('a', 'Ver todos los entrenamientos').should('be.visible')
  })

  it('el Panel de pruebas activa un modo de falla y la app muestra los últimos datos guardados', () => {
    cy.abrir('/entrenamientos')
    cy.contains('Mostrando 8 de 8 entrenamientos').should('be.visible') // así queda un respaldo en el equipo
    cy.contains('summary', 'Panel de pruebas').click()
    cy.contains('label', 'Error 500').find('input[type="radio"]').check() // la página se recarga con el modo activo
    cy.contains('No pudimos actualizar los datos').should('be.visible')
    cy.contains('Mostrando 8 de 8 entrenamientos').should('be.visible') // sigue mostrando lo guardado
    cy.contains('button', 'Reintentar').should('be.visible')
  })
})
