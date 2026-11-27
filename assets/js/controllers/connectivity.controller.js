import { commandsApi } from "../api/commands.api.js";
import { setStatus } from "../ui/connectivity.view.js";
import { CONFIG } from "../config/app.config.js";
import { logActivity } from "../utils/dom.js";

const dbUrl = new URL("/api/estado/basedatos", CONFIG.apiBaseUrl);
export function startApiCheck() {
  let busy = false;
  const check = async () => {
    if (busy) return;
    busy = true;
    try {
      const vehicle = await commandsApi.vehicle();
      if (typeof vehicle?.nombre === "string" && document.getElementById("vehicle-name")) {
        document.getElementById("vehicle-name").textContent = vehicle.nombre;
      }
      setStatus("api", "available");
    } catch (error) {
      setStatus("api", "unavailable");
      logActivity(`Comprobación REST: ${error.message}`, "err");
    }
    // Esta consulta no depende del rol ni de que el usuario haya iniciado sesión.
    try {
      const response = await fetch(dbUrl, { headers: { Accept: "application/json" }, mode: "cors", credentials: "omit", cache: "no-store" });
      const data = await response.json();
      setStatus("rds", response.ok && data?.conectado === true ? "available" : "unavailable");
      if (!response.ok || data?.conectado !== true) logActivity(data?.mensaje || "La base de datos no está disponible.", "warn");
    } catch (error) {
      setStatus("rds", "unavailable");
      logActivity(`Comprobación de BD: ${error.message || "No se pudo consultar el endpoint."}`, "err");
    } finally { busy = false; }
  };
  check();
  return setInterval(check, CONFIG.apiCheckMs);
}
