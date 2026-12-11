import {aliases,normalize,lightOff} from './catalog.js';
import {setup,$,names} from './remote.js';
import {AudioManager} from './audio-manager.js';
import {interpret} from './ai-client.js';
const remote=setup();
if(remote){
 const audio=new AudioManager();let generation=0,abort,timer,watchdog,busy=false;
 const status=s=>$('status').textContent=s;
 function cancel(){generation++;clearTimeout(timer);clearTimeout(watchdog);abort?.abort();audio.cancel();busy=false;remote.disarm();status('Detención solicitada');}
 $('cancel').onclick=cancel;$('stop').addEventListener('click',cancel);$('provider').onchange=()=>{if(busy){generation++;clearTimeout(timer);abort?.abort();audio.cancel();busy=false;status('Grabación cancelada; envío sin cambios');}};
 for(const event of ['pagehide','offline'])window.addEventListener(event,cancel);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
 $('record').onclick=async()=>{if(busy)return;busy=true;const g=++generation;try{if(!$('token').value)throw Error('Introduce el token auxiliar');await audio.start($('wave'));if(g!==generation)return;status('Grabando');timer=setTimeout(finish,8000);}catch(e){if(g===generation){cancel();status(e.message);}}};
 async function finish(){if(!busy||audio.rec?.state!=='recording')return;clearTimeout(timer);const g=generation;try{
 status('Interpretando audio');const blob=await audio.finish();if(g!==generation)return;abort=new AbortController();const p=await interpret(blob,$('provider').value,$('token').value,abort.signal);if(g!==generation)return;
 $('transcript').textContent=p.transcripcion||'';$('proposal').textContent=JSON.stringify(p,null,2);
 if(p.valido!==true||aliases[normalize(p.transcripcion)]!==p.codigo||!Number.isInteger(p.codigo)||p.codigo<0||p.codigo>10){status('Orden rechazada; conexión y envío sin cambios');return;}
 if(p.codigo===0){cancel();return;}
 if(!remote.isArmed()){status('Reconocido: '+names[p.codigo-1]+'; envío no habilitado');return;}
 clearTimeout(watchdog);watchdog=setTimeout(cancel,30000);await remote.emit(names[p.codigo-1],p.codigo===9&&lightOff.has(normalize(p.transcripcion)));if(g===generation)status(remote.isArmed()?'Orden solicitada; verifica HTTP y WSS':'Envío bloqueado o fallido');
 }catch(e){if(g===generation){status('Error de voz: '+e.message+'; verifica conexión y envío');}}finally{if(g===generation)busy=false;}}
 $('finish').onclick=finish;
}
