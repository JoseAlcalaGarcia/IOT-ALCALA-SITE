const vec=(a,b)=>[a.x-b.x,a.y-b.y,(a.z??0)-(b.z??0)];
const norm=v=>Math.hypot(...v);
const dist=(a,b)=>norm(vec(a,b));
function cosine(a,b,c){const u=vec(a,b),v=vec(c,b);return u.reduce((s,x,i)=>s+x*v[i],0)/(norm(u)*norm(v)||1);}
// Directions in the mirrored preview, with image Y increasing downwards.
function direction(base,tip,aspect=1){const x=(base.x-tip.x)*aspect,y=base.y-tip.y;if(Math.hypot(x,y)<.025)return null;if(Math.abs(x)>1.12*Math.abs(y))return x>0?'RIGHT':'LEFT';if(Math.abs(y)>1.12*Math.abs(x))return y>0?'UP':'DOWN';return null;}
export function hand(p,world,aspect=1){if(!p||p.length!==21)return null;const q=world?.length===21?world:p.map(v=>({...v,x:v.x*aspect,z:(v.z??0)*aspect}));const size=dist(q[0],q[9]);if(!Number.isFinite(size)||size<1e-5)return null;
 const f=[5,9,13,17].map(i=>{const a=dist(q[i],q[i+1]),b=dist(q[i+1],q[i+2]),c=dist(q[i+2],q[i+3]);return cosine(q[i],q[i+1],q[i+2])<-.35&&cosine(q[i+1],q[i+2],q[i+3])<-.30&&dist(q[i],q[i+3])>(a+b+c)*.70;});
 const thumb=cosine(q[2],q[3],q[4])<-.55&&dist(q[4],q[5])>size*.48&&dist(q[4],q[2])>size*.32;
 const count=f.filter(Boolean).length;if(!count&&!thumb)return {kind:'FIST'};if(count===4&&thumb)return {kind:'PALM'};if(f[0]&&f[1]&&count===2&&!thumb)return {kind:'VICTORY'};if(f[0]&&count===1)return {kind:'INDEX',dir:direction(p[5],p[8],aspect)};if(!count&&thumb)return {kind:'THUMB',dir:direction(p[2],p[4],aspect)};return null;}
export function classify(hands,world=[],aspect=1){const h=hands.map((p,i)=>hand(p,world[i],aspect));if(h.some(x=>x?.kind==='FIST'))return 'STOP';if(h.length===2){const [a,b]=h;if(!a||!b||a.kind!==b.kind||a.dir!==b.dir)return 'STOP';if(a.kind==='INDEX')return {UP:'SOLTAR',DOWN:'EXCAVAR'}[a.dir]||'STOP';if(a.kind==='THUMB')return {RIGHT:'ROTAR_DERECHA',LEFT:'ROTAR_IZQUIERDA'}[a.dir]||'STOP';return 'STOP';}const a=h[0];if(!a)return 'STOP';if(a.kind==='PALM')return 'LUZ';if(a.kind==='VICTORY')return 'SONIDO';return a.kind==='INDEX'?({UP:'AVANZAR',DOWN:'RETROCEDER',RIGHT:'GIRO_DERECHA',LEFT:'GIRO_IZQUIERDA'}[a.dir]||'STOP'):'STOP';}
