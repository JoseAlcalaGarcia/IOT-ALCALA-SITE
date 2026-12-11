import {config} from './config.js';
export const valid=(...v)=>v.every(Number.isFinite);
export const delta=(a,b)=>((a-b+540)%360)-180;
export function relative(o,n){if(!o||!n||!valid(o.beta,o.gamma,n.beta,n.gamma)||o.screen!==n.screen)return null;const r=o.screen*Math.PI/180,b=delta(o.beta,n.beta),g=delta(o.gamma,n.gamma);return {alpha:valid(o.alpha,n.alpha)?delta(o.alpha,n.alpha):0,beta:b*Math.cos(r)+g*Math.sin(r),gamma:g*Math.cos(r)-b*Math.sin(r)};}
export function classify(r,c=config){if(!r)return 'STOP';const a=[];if(Math.abs(r.beta)>c.dead)a.push(r.beta>0?'RETROCEDER':'AVANZAR');if(Math.abs(r.gamma)>c.dead)a.push(r.gamma>0?'GIRO_DERECHA':'GIRO_IZQUIERDA');if(Math.abs(r.alpha)>c.yawDead)a.push(r.alpha>0?'ROTAR_IZQUIERDA':'ROTAR_DERECHA');return a.length===1?a[0]:'STOP';}
export const neutral=(r,c=config)=>!!r&&Math.abs(r.beta)<=c.dead&&Math.abs(r.gamma)<=c.dead&&Math.abs(r.alpha)<=c.yawDead;
export function vertical(a,o){if(!a||!o||!valid(a.x,a.y,a.z,o.beta,o.gamma))return null;const b=o.beta*Math.PI/180,g=o.gamma*Math.PI/180;return -Math.cos(b)*Math.sin(g)*a.x+Math.sin(b)*a.y+Math.cos(b)*Math.cos(g)*a.z;}

export function classifyArm(r,c=config){return !r||Math.abs(r.beta)<=(c.armDead??8)?'STOP':r.beta<0?'EXCAVAR':'SOLTAR';}
