import {setup,$} from './remote.js';
import {SensorManager} from './sensor-manager.js';
import {relative,classify,classifyArm,neutral,delta} from './orientation-engine.js';
import {Controller} from './command-controller.js';
const remote=setup();
if(remote){
 const sensors=new SensorManager(),ctl=new Controller(v=>remote.emit(v));
 let n=null,filtered=null; const status=$('sensor-status'),hold=$('hold'),mode=$('sensor-mode');
 function stop(){ctl.stop();remote.stop();}
 function off(){stop();remote.disarm();sensors.stop();n=null;filtered=null;status.textContent='Sensores apagados';$('gesture').textContent='STOP';}
 $('start').onclick=async()=>{off();try{await sensors.start();status.textContent='Esperando muestras';}catch(e){status.textContent=e.message;}};
 $('off').onclick=off;
 $('cal').onclick=()=>{stop();remote.disarm();const t=performance.now();n=sensors.o&&t-sensors.o.t<500&&Math.abs(sensors.o.beta)<18&&Math.abs(sensors.o.gamma)<18?{...sensors.o}:null;filtered=null;$('gesture').textContent=n?'Calibrado':'Coloca la pantalla hacia arriba y espera datos válidos';};
 mode.onchange=()=>{stop();filtered=null;};
 hold.onpointerdown=e=>{e.preventDefault();if(!remote.isArmed()){ $('http').textContent='Conecta API/WSS y habilita envío como administrador';return;}if(!n){$('http').textContent='Calibra primero';return;}hold.setPointerCapture(e.pointerId);remote.emit('STOP');ctl.hold(performance.now());$('http').textContent='Mantén pulsado en posición neutral';};
 for(const k of ['pointerup','pointercancel','lostpointercapture'])hold.addEventListener(k,stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)off();});window.addEventListener('blur',stop);window.addEventListener('pagehide',off);$('stop').addEventListener('click',stop);
 setInterval(()=>{if(!sensors.active)return;const t=performance.now(),o=sensors.o,a=sensors.a,of=!!(o&&t-o.t<500),af=!!(a&&t-a.t<500);
 status.textContent=`Orientación: ${of?o.source:'sin datos'} (${sensors.orientationCount}) · Aceleración: ${af?sensors.source:'sin datos'} (${sensors.motionCount}) · Giro α: ${of&&o.alpha!==null?'OK':'no disponible'}`;
 const r=of&&n&&o.source===n.source?relative(o,n):null;
 if(!r){if(ctl.held){stop();$('http').textContent='Orientación perdida o fuente cambiada; recalibra';}filtered=null;$('gesture').textContent=of?'Calibra en posición neutral':'Esperando orientación válida';return;}
 filtered=filtered?{alpha:filtered.alpha+.25*delta(r.alpha,filtered.alpha),beta:filtered.beta+.25*(r.beta-filtered.beta),gamma:filtered.gamma+.25*(r.gamma-filtered.gamma)}:r;
 const arm=mode.value==='arm',v=arm?classifyArm(filtered):classify(filtered),isNeutral=arm?classifyArm(r)==='STOP'&&v==='STOP':neutral(r)&&neutral(filtered);
 if(ctl.held&&!remote.isArmed()){stop();}
 if(ctl.held&&!ctl.armed)$('hold-status').textContent=isNeutral?'Estabilizando neutral':'Regresa a neutral';else $('hold-status').textContent=ctl.armed?'Control activo':'Pulsa y mantén para transmitir';
 hold.textContent=ctl.armed?'Mover celular (mantén pulsado)':ctl.held?'Espera en posición neutral':'Mantener para mover';
 $('gesture').textContent=`${v} · α ${o.alpha===null?'N/D':r.alpha.toFixed(0)+'°'} β ${r.beta.toFixed(0)}° γ ${r.gamma.toFixed(0)}°`;
 ctl.update({t,valid:true,neutral:isNeutral,gesture:v,busy:false,shake:null,manual:null});
 },25);
}
