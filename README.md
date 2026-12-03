# Backoffice y Portafolio

Proyecto final: un **backoffice** para administrar proyectos y un **portafolio público** que los muestra.

- Portafolio público (`index.html`): muestra los proyectos desde `GET /publicProjects/:itsonId`.
- Backoffice: registro (`register.html`), inicio de sesión (`login.html`) y CRUD de proyectos (`home.html`).

## Funciones del backoffice
- Registrar usuarios e iniciar sesión (el token se guarda en el navegador).
- Listar, crear, editar y eliminar proyectos (`GET/POST/PUT/DELETE /projects`), enviando el token en los headers.
- Cerrar sesión.

## Tecnologías
HTML, CSS y JavaScript (sin frameworks). Librerías: [AOS](https://michalsnik.github.io/aos/) y [Typed.js](https://github.com/mattboldt/typed.js).

## Estructura
Todos los archivos están en la raíz del repositorio y se enlazan con rutas relativas (`./styles.css`, `./api.js`, ...).

| Archivo | Para qué sirve |
|---|---|
| `index.html`, `portfolio.js`, `portfolio.css`, `profile.js` | Portafolio público y tus datos personales |
| `login.html`, `register.html`, `home.html` | Páginas del backoffice |
| `login.js`, `register.js`, `home.js` | Lógica de cada página |
| `api.js`, `config.js` | Peticiones a la API y configuración |
| `styles.css` | Estilos del backoffice |

## Cómo correrlo
Abre la carpeta en VS Code y usa la extensión **Live Server** sobre `index.html`.
