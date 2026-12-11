import { logActivity } from "../utils/dom.js";

export function onSocketMessage(event, demo, movement, onMonitoringEvent = () => {}) {
  let message;
  try { message = JSON.parse(event.data); }
  catch { logActivity("Mensaje WSS no es JSON válido.", "warn"); return; }
  if (!message || typeof message.tipo !== "string") { logActivity("Estructura WSS no reconocida.", "warn"); return; }
  if (message.tipo === "conexion") {
    logActivity(message.mensaje || "Conexión WSS confirmada.", "ok");
    onMonitoringEvent({ kind: "connection", message });
    return;
  }
  if (message.tipo === "estado_vehiculo") {
    const data = message.datos || {};
    movement?.syncFromServer(data.id_comando, data.conectado);
    onMonitoringEvent({ kind: "vehicle-state", data, message });
    logActivity(`Estado ${data.comando || data.id_comando || "?"}: conectado=${String(data.conectado)}`);
    return;
  }
  if (message.tipo === "demo") {
    const data = message.datos || {};
    if (message.accion === "ejecutar_movimiento") {
      demo?.observeRunning(data.id_demo);
      movement?.setLocked(true);
      if(demo||movement)lockDemoControls(true);
      const state = document.getElementById("demo-state");
      if (state&&(demo||movement)) state.textContent = `DEMO ${data.id_demo} en ejecución. Solo está disponible Cancelar DEMO.`;
      logActivity(`DEMO ${data.id_demo}: orden ${data.orden}, comando ${data.id_comando}`);
    } else if (message.accion === "finalizada") {
      demo?.finish(data.id_demo, data.mensaje);
      movement?.setLocked(false);
      if(demo||movement)lockDemoControls(false, data.mensaje || "DEMO finalizada según el servidor.");
      logActivity("Control manual habilitado nuevamente.", "ok");
    } else if (message.accion === "cancelada" || message.accion === "detenida") {
      demo?.cancelled(data.id_demo);
      movement?.setLocked(false);
      if(demo||movement)lockDemoControls(false, "DEMO cancelada según el servidor.");
      logActivity("Control manual habilitado nuevamente.", "ok");
    } else if (message.accion === "detener") {
      logActivity("El servidor recibió la solicitud de detener la DEMO.", "warn");
    } else {
      logActivity(`Evento DEMO: ${message.accion || "sin acción"}`);
    }
    return;
  }
  logActivity(`Evento WSS: ${message.tipo}`);
}


function lockDemoControls(active, message = "") {
  const select = document.getElementById("demo-select");
  const start = document.getElementById("demo-start");
  const cancel = document.getElementById("demo-cancel");
  const state = document.getElementById("demo-state");
  if (select) select.disabled = active;
  if (start) start.disabled = active || !select?.value;
  if (cancel) cancel.disabled = !active;
  document.querySelectorAll("#command-buttons button,#stop-button,#joystick").forEach(el => {
    el.disabled = active;
    el.setAttribute("aria-disabled", String(active));
  });
  if (state && message) state.textContent = message;
}
