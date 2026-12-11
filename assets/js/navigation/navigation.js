// La navegación usa enlaces relativos para funcionar tanto en localhost como
// cuando el repositorio se publica dentro de una subruta de GitHub Pages.
export function markCurrentView(){const current=location.pathname.split('/').pop()||'index.html';document.querySelectorAll('.app-nav a').forEach(link=>{const active=new URL(link.href).pathname.split('/').pop()===current;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});}
