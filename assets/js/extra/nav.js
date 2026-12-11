import {guardPage,logout} from '../auth/session.js';
const s=guardPage(),nav=document.querySelector('.app-nav,.extra-nav');
if(s&&nav){
 const full=!s.guest&&[1,2].includes(Number(s.usu_rol));
 const items=[['index.html','Control','M3 9h18v9H3z M7 11v5 M5 13h4 M15 12h1 M18 15h1'],['monitoreo.html','Monitoreo','M2 12h5l3-7 4 14 3-7h5'],['gestos.html','Gestos','M8 13V5a2 2 0 0 1 4 0v7-3a2 2 0 0 1 4 0v3a2 2 0 0 1 4 0v4a6 6 0 0 1-6 6h-2l-7-8a2 2 0 0 1 3-2z'],['inercial.html','Sensores','M7 2h10v20H7z M10 19h4'],['voz.html','Voz','M9 3h6v12H9z M5 11v3a7 7 0 0 0 14 0v-3 M12 21v2'],['modelo.html','Modelo 3D','M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10'],['admin.html','Administración','M4 5h16v14H4z M8 9h8 M8 13h8 M8 16h4']];
 const icon=(el,d,label)=>{el.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg><span>${label}</span>`;el.title=label;el.setAttribute('aria-label',label);};
 const exit=document.getElementById('logout')||document.createElement('button');exit.id='logout';exit.type='button';
 // Preserve existing element and its listeners, including asynchronous shutdown.
 if(!document.getElementById('logout')&&!location.pathname.endsWith('/index.html')&&!location.pathname.endsWith('/'))exit.onclick=logout;
 nav.replaceChildren();nav.classList.add('unified-nav');nav.setAttribute('aria-label','Navegación principal');
 for(const [href,label,d] of items.slice(0,full?7:2)){const a=document.createElement('a');a.href='./'+href;icon(a,d,label);if(location.pathname.endsWith('/'+href)||(href==='index.html'&&location.pathname.endsWith('/'))){a.classList.add('active');a.setAttribute('aria-current','page');}nav.append(a);}
 icon(exit,'M10 3H3v18h7 M9 12h12 M16 7l5 5-5 5','Salir');nav.append(exit);if(location.pathname.endsWith('/modelo.html'))exit.addEventListener('click',()=>{if(!exit.onclick)logout();});
 if(!full||Number(s.usu_rol)!==1)document.body.classList.add('simulation-role');
}
