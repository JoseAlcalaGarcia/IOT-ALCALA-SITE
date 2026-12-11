import {setup,$,names} from './remote.js';
import {AudioManager} from './audio-manager.js';
import {interpret} from './ai-client.js';
const remote=setup();
if(remote){const audio=new AudioManager();let generation=0,abort,timer,pulse,proposal,busy=false;
const status=s=>$('status').textContent=s;
function cancel(){generation++;clearTimeout(timer);clearTimeout(pulse);pulse=null;abort?.abort();audio.cancel();proposal=null;busy=false;$('confirm').disabled=true;remote.disarm();status('Cancelado');}
$('cancel').onclick=cancel;$('stop').addEventListener('click',cancel);$('provider').onchange=cancel;window.addEventListener('pagehide',cancel);window.addEventListener('blur',cancel);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
$('record').onclick=async()=>{if(busy||pulse)return;proposal=null;$('confirm').disabled=true;busy=true;const g=++generation;try{if(!$('token').value)throw Error('Introduce el token auxiliar');await audio.start($('wave'));if(g!==generation)return;status('Grabando');timer=setTimeout(finish,8000);}catch(e){if(g===generation){cancel();status(e.message);}}};
async function finish(){if(!busy||audio.rec?.state!=='recording')return;clearTimeout(timer);const g=generation;try{status('Interpretando audio');const blob=await audio.finish();if(g!==generation)return;abort=new AbortController();const p=await interpret(blob,$('provider').value,$('token').value,abort.signal);if(g!==generation)return;$('transcript').textContent=p.transcripcion||'';$('proposal').textContent=JSON.stringify(p,null,2);if(p.valido===true&&Number.isInteger(p.codigo)&&p.codigo>=1&&p.codigo<=10&&Number.isInteger(p.duracion_ms)&&p.duracion_ms>=250&&p.duracion_ms<=2000){proposal=p;$('confirm').disabled=false;status('Revisa la propuesta; habilita envío antes de confirmar');}else status('Orden rechazada');}catch(e){if(g===generation)status(e.message);}finally{if(g===generation)busy=false;}}
$('finish').onclick=finish;$('confirm').onclick=async()=>{if(!proposal||!remote.isArmed()){status('Solo administrador con envío habilitado puede confirmar');return;}const p=proposal;proposal=null;$('confirm').disabled=true;const g=++generation;await remote.emit('STOP');if(g!==generation||!remote.isArmed())return;const pending=remote.emit(names[p.codigo-1]);pulse=setTimeout(()=>{remote.disarm();pulse=null;status('Detención solicitada');},p.duracion_ms);await pending;};
}
