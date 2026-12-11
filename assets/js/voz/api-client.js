import {config} from './config.js';
export async function request(url,options={}){
 if(!url) throw Error('Configura RENDER_URL en js/config.js');
 const target=new URL(url,location.href);
 if(target.origin!==config.voiceOrigin || target.pathname!=='/voice/interpret' || options.method!=='POST') throw Error('Destino no autorizado');
 const controller=new AbortController();const cancel=()=>controller.abort();
 if(options.signal?.aborted) cancel();
 options.signal?.addEventListener('abort',cancel,{once:true});
 const timer=setTimeout(cancel,120000);
 try{const r=await fetch(target,{...options,signal:controller.signal,redirect:'error'});
 if(!r.ok){const data=await r.json().catch(()=>({}));throw Error(`HTTP ${r.status}: ${typeof data.detail==='string'?data.detail:'Solicitud rechazada'}`)}return await r.json();}
 finally{clearTimeout(timer);options.signal?.removeEventListener('abort',cancel)}
}
export const catalog=async()=>['AVANZAR','RETROCEDER','GIRO_DERECHA','GIRO_IZQUIERDA','ROTAR_DERECHA','ROTAR_IZAUIERDA','EXCAVAR','SOLTAR','LUZ','SONIDO'].map((nombre,i)=>({codigo:i+1,nombre,activo:1}));
