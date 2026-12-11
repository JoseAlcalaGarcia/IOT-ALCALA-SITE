import {guardPage,logout} from '../auth/session.js';
import {CONFIG} from '../config/app.config.js';
import {commandsApi} from '../api/commands.api.js';
import {asList} from '../utils/validators.js';
const s=guardPage();if(!s||s.guest||![1,2].includes(Number(s.usu_rol)))location.replace('./index.html');else import('./scene.js?v=15').then(({start})=>start(CONFIG,commandsApi,asList,logout)).catch(e=>document.getElementById('note').textContent='No se pudo iniciar 3D: '+e.message);
