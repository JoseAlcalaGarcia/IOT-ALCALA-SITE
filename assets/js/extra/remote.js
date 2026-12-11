import {guardPage,getSession,logout} from '../auth/session.js';
import {CONFIG} from '../config/app.config.js';
import {commandsApi} from '../api/commands.api.js';
import {asList,validCommand} from '../utils/validators.js';
import {request} from '../api/http.client.js';
import {ENDPOINTS} from '../config/endpoints.js';
export const $=id=>document.getElementById(id);
export const names=['AVANZAR','RETROCEDER','GIRO_DERECHA','GIRO_IZQUIERDA','ROTAR_DERECHA','ROTAR_IZQUIERDA','EXCAVAR','SOLTAR','LUZ','SONIDO'];
export function setup(){
 const s=guardPage();if(!s||s.guest||![1,2].includes(Number(s.usu_rol))){location.replace('./index.html');return null;}
 const admin=()=>{const x=getSession();return x&&!x.guest&&Number(x.usu_rol)===1};
 let neutralSeen=false;let catalog=[],ws=null,ready=false,armed=false,desired=null,active=null,tail=Promise.resolve(),demo=false,observed=null,closed=false,retry,epoch=0;
 const show=(id,v)=>$(id).textContent=v;
 const log=v=>{show('event',v);};
 const available=()=>admin()&&ready&&ws?.readyState===WebSocket.OPEN&&!demo&&!document.hidden;
 function refresh(){ $('arm').disabled=!available()||!!active||!!observed;show('mode',armed?'Control habilitado':admin()?'Desarmado':'Solo lectura / simulación'); }
 function enqueue(){tail=tail.then(async()=>{while(true){const target=armed&&available()?desired:null;if(active&&active!==target){await commandsApi.state(active.id_comando,false);active=null;show('http','Desactivación aceptada');continue;}if(target&&!active){active=target;await commandsApi.state(target.id_comando,true);show('http','Activación aceptada: '+target.nombre);continue;}break;}}).catch(e=>{armed=false;desired=null;show('http','Error / estado incierto: '+e.message);refresh();});return tail;}
 function stop(){if(!desired&&!active)return tail;desired=null;return enqueue();}
 function disarm(){armed=false;refresh();return stop();}
 function emit(name){show('command',name);if(name==='STOP'){neutralSeen=true;return stop();}if(!armed||!available()||!neutralSeen)return;const c=catalog.find(c=>c.nombre.toUpperCase()===name);if(!c){show('http','Comando no disponible');return disarm();}if(desired!==c){desired=c;return enqueue();}}
 function connect(){if(closed)return;ws=new WebSocket(CONFIG.websocketUrl);ws.onopen=()=>{show('ws','Conectado');refresh();};ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return;}const d=m.datos||{};if(Number(d.id_vehiculo)!==CONFIG.vehicleId)return;log(JSON.stringify(m));if(m.tipo==='estado_vehiculo'){if(d.conectado===true)observed=Number(d.id_comando);else if(d.conectado===false&&observed===Number(d.id_comando))observed=null;show('remote',observed===null?'DETENIDO':catalog.find(c=>Number(c.id_comando)===observed)?.nombre||d.comando||String(observed));if(armed&&observed!==null&&Number(active?.id_comando)!==observed)disarm();}if(m.tipo==='demo'){if(m.accion==='ejecutar_movimiento'){demo=true;show('remote','DEMO externa: '+d.id_comando);disarm();}else if(['finalizada','cancelada','detenida'].includes(m.accion)){demo=false;show('remote','DEMO terminada; estado por verificar');}}refresh();};ws.onerror=()=>{show('ws','Error');disarm();};ws.onclose=()=>{show('ws','Desconectado');ready=false;disarm();if(!closed)retry=setTimeout(network,3000);};}
 async function network(){const n=++epoch;ready=false;await disarm();if(closed||n!==epoch)return;if(!ws||ws.readyState>1)connect();try{catalog=asList(await commandsApi.list(),'comandos').filter(c=>validCommand(c)&&Number(c.activo)===1&&Number(c.id_vehiculo)===CONFIG.vehicleId&&names.includes(c.nombre.toUpperCase()));const state=await request(ENDPOINTS.state);if(n!==epoch||closed)return;const d=Array.isArray(state)?state[0]:state?.datos??state;if(!d||typeof d.conectado!=='boolean'&&![0,1].includes(d.conectado))throw Error('Estado inicial no reconocido');observed=d.conectado?Number(d.id_comando):null;show('remote',observed===null?'DETENIDO':catalog.find(c=>Number(c.id_comando)===observed)?.nombre||String(observed));ready=true;show('api','Disponible');}catch(e){show('api',e.message);}refresh();}
 $('network').onclick=network;$('arm').onclick=()=>{if(available()&&!active&&!observed){armed=true;neutralSeen=false;refresh();}};$('stop').onclick=disarm;$('logout').onclick=async()=>{await disarm();logout();};document.addEventListener('visibilitychange',()=>{if(document.hidden)disarm();});window.addEventListener('blur',disarm);window.addEventListener('offline',disarm);window.addEventListener('pagehide',()=>{closed=true;clearTimeout(retry);disarm();ws?.close();});refresh();return {emit,stop,disarm,isArmed:()=>armed};
}
