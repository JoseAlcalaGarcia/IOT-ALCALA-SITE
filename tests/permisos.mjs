import assert from 'node:assert/strict';
import {request} from '../assets/js/api/http.client.js';
import {MovementManager} from '../assets/js/domain/movement.manager.js';
let session, calls=[];
globalThis.sessionStorage={getItem:()=>JSON.stringify(session)};
globalThis.document={getElementById:()=>null};
globalThis.fetch=async(url,options)=>{calls.push([url.pathname,options.method]);return {ok:true,text:async()=> '{}'}};
for(const role of [0,2,3,null]){
 session=role===null?null:{usu_rol:role,guest:role===0};calls=[];
 for(const path of ['/api/vehiculos/1/estado','/api/vehiculos/1/demos/2/ejecutar','/api/demos/detener'])await assert.rejects(request(path,{method:'POST'}),/administrador/);
 const m=new MovementManager();const c={id_comando:1,nombre:'AVANZAR'};m.setCommands([c]);await m.activate(c);assert.equal(m.snapshot().activeId,1);m.syncFromServer(1,false);assert.equal(m.snapshot().activeId,1);await m.stop();assert.equal(m.snapshot().activeId,null);assert.equal(calls.length,0);
 await request('/api/vehiculos/1/comandos');assert.equal(calls.length,1);
}
session={usu_rol:1};calls=[];const m=new MovementManager();await m.activate({id_comando:1,nombre:'AVANZAR'});await m.stop();assert.equal(calls.length,2);console.log('Permisos y simulación: OK');
