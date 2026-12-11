import {request} from './api-client.js';import {config} from './config.js';
export function interpret(blob,provider,token,signal){const f=new FormData();f.append('audio',blob,'audio.wav');f.append('provider',provider);return request(config.voice,{method:'POST',body:f,headers:{Authorization:`Bearer ${token}`},signal})}
