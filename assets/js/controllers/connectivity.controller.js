import {commandsApi} from "../api/commands.api.js";
import {setStatus} from "../ui/connectivity.view.js";
import {CONFIG} from "../config/app.config.js";
import {logActivity} from "../utils/dom.js";
const dbUrl=new URL("/api/estado/basedatos",CONFIG.apiBaseUrl);
// Comprueba REST y la conexión de base de datos mediante endpoints específicos.
export function startApiCheck(){let busy=false;const check=async()=>{if(busy)return;busy=true;setStatus("api","checking");try{const vehicle=await commandsApi.vehicle();if(typeof vehicle?.nombre==="string"&&document.getElementById("vehicle-name"))document.getElementById("vehicle-name").textContent=vehicle.nombre;setStatus("api","available")}catch(e){setStatus("api","unavailable");logActivity(`Comprobación REST: ${e.message}`,"err")}try{const r=await fetch(dbUrl,{headers:{Accept:"application/json"},mode:"cors",credentials:"omit",cache:"no-store"});const data=await r.json();setStatus("rds",r.ok&&data?.conectado===true?"available":"unavailable")}catch{setStatus("rds","unavailable")}finally{busy=false}};check();return setInterval(check,CONFIG.apiCheckMs)}
