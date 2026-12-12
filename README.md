# FitTrack – Seguimiento de entrenamientos (React + Jest + React Testing Library + MSW + Cypress)

- **Curso:** Desarrollo Frontend II (PFY2202) · Duoc UC
- **Actividad:** Semana 8 (sumativa) – "Desarrollando componentes frontend con calidad en el código"
- **Alumno:** Tomás Zúñiga
- **Repositorio:** `fitness-tomas-zuniga-PFY2202`

FitTrack es una aplicación para **registrar y seguir planes de ejercicio**. Se explora una lista de entrenamientos, se revisan sus ejercicios, repeticiones y calorías, se arma un plan por día de la semana y se registra lo que se va haciendo para seguir el progreso.

Está hecha con **HTML, CSS (Tailwind), JavaScript y React** (React Router, Context API y hooks propios). Los datos vienen de dos APIs simuladas con **MSW**:

| API | Ruta | Qué entrega |
|---|---|---|
| **REST** (mock) | `GET /api/entrenamientos` y `GET /api/entrenamientos/:id` | Lista de entrenamientos con **título, duración y categoría** (cardio, fuerza, HIIT, flexibilidad, funcional), además de nivel, descripción y equipamiento. |
| **GraphQL** (mock) | `POST /graphql` · consulta `detalleEntrenamiento(id, musculo)` | **Ejercicios específicos, series, repeticiones y calorías quemadas** de cada entrenamiento (con filtro por grupo muscular). |

## Resumen de la calidad del código

| Nivel | Herramientas | Resultado |
|---|---|---|
| Pruebas unitarias y de integración | Jest + React Testing Library + MSW | **194 pruebas** · cobertura **99,5 % Statements · 99,4 % Functions · 100 % Lines** (se pedía 70 %) |
| Pruebas end-to-end (E2E) | Cypress | **27 pruebas en 7 archivos** (se pedían 4) |
| Análisis estático (linting) | ESLint | 0 errores |

Detalle de la cobertura por archivo en [`docs/cobertura.txt`](docs/cobertura.txt).

| Métrica | Resultado | Exigido |
|---|---|---|
| Statements | **99,51 %** | 70 % |
| Functions | **99,40 %** | 70 % |
| Lines | **100 %** | 70 % |
| Branches | 98,00 % | – |

El umbral configurado en `jest.config.cjs` es de **90 %**: si la cobertura baja de eso, `npm run test:coverage` falla.

## Cómo ejecutarlo

```bash
npm install

npm run dev                # la aplicación (con las APIs mock dentro del navegador)

# Pruebas unitarias (Jest + RTL + MSW)
npm test
npm run test:coverage      # con reporte de cobertura (coverage/index.html)

# Pruebas E2E (Cypress)
npm run e2e                # levanta la app y ejecuta todas las pruebas en consola (modo headless)
npm run e2e:abrir          # levanta la app y abre la interfaz de Cypress para verlas paso a paso

# Calidad de código
npm run lint
npm run build
```

> En PowerShell de Windows, si `npm` está bloqueado, usar `npm.cmd` (por ejemplo `npm.cmd run e2e`).
> La primera vez que se instala, Cypress descarga su navegador de pruebas (~200 MB); luego queda guardado en el equipo.
> Si la ventana de Cypress (`e2e:abrir`) sale en blanco en Windows, usar `npm run e2e`, que no la necesita.

`npm run e2e` usa `start-server-and-test`: enciende `npm run dev` (puerto 5173), espera a que responda y ejecuta `cypress run`; al terminar apaga el servidor. **No se necesita ningún servidor externo**: las respuestas las entrega el mock de MSW que ya viene dentro de la aplicación.

## Funcionalidades

| Página | Ruta | Qué hace |
|---|---|---|
| Inicio | `#/` | Presentación, entrenamientos destacados (REST), avance de la semana y pendientes. |
| Entrenamientos | `#/entrenamientos` | Lista (REST) con filtro por categoría, buscador y orden por duración. |
| Detalle | `#/entrenamientos/:id` | Información (REST) + ejercicios, repeticiones y calorías (GraphQL), filtro por grupo muscular y botón para **agregar al plan** en el día elegido. |
| Mi plan | `#/mi-plan` | Entrenamientos planificados agrupados por día, con tiempo y calorías totales. Se pueden **marcar como hechos** o quitar. |
| Progreso | `#/progreso` | Meta semanal (1 a 7 sesiones) con barra de avance, estadísticas de los últimos 7 días e historial. |

Además: manejo de errores claro (sin conexión, tiempo agotado, 404, error 500, error de GraphQL) con botón *Reintentar*, caché de 5 minutos, indicador global de carga, datos de respaldo en `localStorage` cuando el servidor falla y un **Panel de pruebas** en el pie de página para simular esas fallas.

## Capturas

| Entrenamientos | Detalle (filtrado por músculo) |
|---|---|
| ![Entrenamientos](docs/capturas/1_entrenamientos.png) | ![Detalle](docs/capturas/2_detalle_filtrado.png) |

| Mi plan | Progreso |
|---|---|
| ![Mi plan](docs/capturas/3_mi_plan.png) | ![Progreso](docs/capturas/4_progreso.png) |

## Pruebas unitarias (Jest + React Testing Library + MSW)

- **Jest 30** ejecuta las pruebas; **React Testing Library** prueba componentes y páginas como las usa una persona (por rol, etiqueta y texto, con `user-event`); **MSW** intercepta `fetch` y responde la API REST y la GraphQL (`src/test/servidor.js`).
- Cada prueba puede cambiar la respuesta del servidor con `servidor.use(...)` para probar errores 500, errores de GraphQL, listas vacías, sin conexión y respuestas lentas.
- `onUnhandledRequest: 'error'`: una llamada al backend sin mock hace fallar la prueba.

| Ubicación | Qué cubre |
|---|---|
| `src/utils.test.js` | Formato de duración, calorías y fechas; cálculo del resumen semanal. |
| `src/servicios/__tests__/` | Cliente de la API: caché, deduplicación, timeout de 8 s, clasificación de errores (red, tiempo, 404, servidor, GraphQL, respuesta inválida), respaldo en `localStorage` y contador de carga. |
| `src/mocks/__tests__/` | Esquema GraphQL (consultas reales con variables y filtros), handlers REST/GraphQL y modos de falla. |
| `src/context/__tests__/` | Estado del plan: agregar, no duplicar, quitar, completar, meta semanal y persistencia. |
| `src/hooks/__tests__/` | `useApi`, `useGraphQL` y `useCargaGlobal` con `renderHook`. |
| `src/components/__tests__/` | Tarjetas, filtros, barra de progreso, mensajes de error por tipo, menú, panel de pruebas y Layout. |
| `src/pages/__tests__/` | Las 6 páginas con datos de MSW y el **flujo completo**: listado → detalle → agregar al plan → marcar como hecho → progreso. |

## Pruebas E2E (Cypress)

Configuración en [`cypress.config.js`](cypress.config.js); pruebas en `cypress/e2e/`; comandos reutilizables en `cypress/support/comandos.js` (`cy.abrir`, `cy.agregarAlPlan`, `cy.irA`).

| Archivo | Flujo de usuario que simula |
|---|---|
| `01-navegacion.cy.js` | Inicio → Entrenamientos, menú con página activa, título de pestaña, destacados desde la API, recorrer el menú y página 404. |
| `02-entrenamientos-filtros.cy.js` | Lista de 8 entrenamientos, filtro por categoría, buscador (por título y por nivel, y sin resultados) y orden por duración. |
| `03-detalle-entrenamiento.cy.js` | Detalle con información REST y ejercicios GraphQL (series, repeticiones, calorías), filtro por grupo muscular y volver a la lista. |
| `04-armar-plan-y-registrar.cy.js` | **Flujo principal:** elegir Full body → agregar al viernes → ver el plan → marcar como hecho → ver 1 de 3 sesiones, 45 min y 197 kcal en el progreso. El plan se conserva al recargar. |
| `05-gestion-del-plan.cy.js` | Plan vacío, agrupar por día con totales, aviso de duplicado, quitar y vaciar. |
| `06-progreso-y-meta.cy.js` | Meta semanal entre 1 y 7, celebración al cumplirla y borrar historial. |
| `07-errores-del-servidor.cy.js` | Error 500 y recuperación, falla solo de GraphQL, sin conexión, 404 de entrenamiento y Panel de pruebas con datos de respaldo. |

Las pruebas son independientes entre sí (Cypress limpia `localStorage` antes de cada una), esperan los datos con aserciones que reintentan automáticamente (sin `cy.wait` fijos) y buscan los elementos por texto o por atributos `data-*` de la aplicación.

## Linting

`npm run lint` ejecuta ESLint (reglas recomendadas de JavaScript, React y hooks de React) sobre la aplicación, las pruebas unitarias y las pruebas Cypress, con 0 errores. Configuración en `eslint.config.js`.

## Estructura

```
src/
├── components/ context/ hooks/ pages/ servicios/ mocks/   (aplicación)
│   └── __tests__/                                          (pruebas unitarias junto al código)
├── test/                    configuración de Jest/MSW (servidor, fixtures, utilidades)
cypress/
├── e2e/                     7 archivos de pruebas E2E
└── support/                 comandos propios
cypress.config.js  jest.config.cjs  babel.config.cjs  eslint.config.js
docs/                        cobertura.txt y capturas
```

## Decisiones técnicas

- **MSW 2:** la versión 3 es solo ESM y no se carga bien en Jest.
- **`import.meta.env`:** Jest no lo soporta; se aisló en `src/config.js` y en las pruebas se reemplaza por `src/test/config.js`.
- **Cypress y MSW:** en E2E no se simula nada desde Cypress; se usa el mismo mock de MSW (service worker) con que corre la aplicación, de modo que se prueba el sistema completo tal como lo ve el usuario. Los fallos se provocan con los modos del mock (`fitness:modo-mock`).
- **Cobertura:** `src/main.jsx`, `src/config.js` y `src/mocks/browser.js` (solo arrancan la app en el navegador) quedan fuera del cálculo.

Todos los datos (entrenamientos, ejercicios y calorías) son **ficticios**.
