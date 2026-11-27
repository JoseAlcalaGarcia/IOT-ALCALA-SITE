import { CONFIG } from "../config/app.config.js";
const base = "/api";
function api(path) { return `${base}${path}`; }

export async function adminRequest(path, { method = "GET", body } = {}) {
  const url = new URL(api(path), CONFIG.apiBaseUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CONFIG.timeoutMs);
  try {
    const response = await fetch(url, {
      method,
      headers: { Accept: "application/json", ...(body !== undefined ? { "Content-Type": "application/json" } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
      mode: "cors",
      credentials: "omit",
      cache: "no-store"
    });
    const text = await response.text();
    let data = null;
    if (text) { try { data = JSON.parse(text); } catch { data = text; } }
    if (!response.ok) {
      const detail = data?.detail ?? data?.mensaje ?? data?.message;
      const message = typeof detail === "string" ? detail : detail ? JSON.stringify(detail) : `HTTP ${response.status}`;
      const error = new Error(message);
      error.status = response.status;
      error.data = data;
      throw error;
    }
    return data;
  } catch (error) {
    if (error.name === "AbortError") throw new Error("La solicitud agotó el tiempo de espera.");
    throw error;
  } finally { clearTimeout(timer); }
}

export const adminApi = {
  login: (usuario, pswd) => adminRequest("/usuarios/login", { method: "POST", body: { usuario, pswd } }),
  clients: () => adminRequest("/admin/clientes"),
  vehicles: () => adminRequest("/vehiculos"),
  adminVehicles: () => adminRequest("/admin/vehiculos"),
  clientVehicles: id => adminRequest(`/usuarios/${encodeURIComponent(id)}/vehiculos`),
  vehicleDemos: id => adminRequest(`/vehiculos/${encodeURIComponent(id)}/demos`),
  acquisitionDemos: id => adminRequest(`/adquisiciones/${encodeURIComponent(id)}/demos`),
  adminDemoMovements: id => adminRequest(`/admin/demos/${encodeURIComponent(id)}/movimientos`),
  clientDemoMovements: id => adminRequest(`/demos-usuario/${encodeURIComponent(id)}/movimientos`),
  commands: id => adminRequest(`/vehiculos/${encodeURIComponent(id)}/comandos`),
  purchase: (usuarioId, vehiculo) => adminRequest("/adquisiciones", { method: "POST", body: { usuario: String(usuarioId), vehiculo } }),
  register: payload => adminRequest("/usuarios/registrar", { method: "POST", body: payload }),
  createDemo: payload => adminRequest("/demos-usuario", { method: "POST", body: payload }),
  addMovement: (id, payload) => adminRequest(`/demos-usuario/${encodeURIComponent(id)}/movimientos`, { method: "POST", body: payload }),
  deleteDemo: id => adminRequest(`/demos-usuario/${encodeURIComponent(id)}`, { method: "DELETE" }),
  deleteMovement: id => adminRequest(`/movimientos-demo-usuario/${encodeURIComponent(id)}`, { method: "DELETE" })
};
