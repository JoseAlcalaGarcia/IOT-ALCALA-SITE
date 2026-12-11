import assert from 'node:assert/strict';
import {armMotion} from '../assets/js/modelo/bucket-motion.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8);
let p=armMotion(0,'EXCAVAR',1); assert.ok(p.boom<0 && p.stick<0); assert.equal(p.bucket,0);
let q=armMotion(0,'SOLTAR',1); near(q.boom,-p.boom); near(q.stick,p.stick);
let r=armMotion(p.phase,'SOLTAR',1);near(r.boom,0);near(r.stick,0);
for(const c of [null,'AVANZAR','LUZ','SONIDO'])assert.deepEqual(armMotion(p.phase,c,1),p);
let phase=0;for(let i=0;i<80;i++)phase=armMotion(phase,'EXCAVAR',.05).phase;near(Math.min(phase,2*Math.PI-phase),0);
console.log('Brazos: ciclo, inversión, detención y cucharón fijo correctos');
