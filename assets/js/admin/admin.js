import { adminApi } from "../api/admin.api.js";
import { guardPage, logout } from "../auth/session.js";

const session = guardPage();
if (!session) throw new Error("Sesión no disponible");
const root = document.getElementById("admin-root");
const modalRoot = document.getElementById("modal-root");
document.getElementById("logout").addEventListener("click", logout);
document.getElementById("admin-user").textContent = `${session.nombre || session.usuario} · ${session.usu_rol === 1 ? "ADMINISTRADOR" : "CLIENTE"}`;

const list = data => Array.isArray(data) ? data : Array.isArray(data?.datos) ? data.datos : Array.isArray(data?.resultado) ? data.resultado : [];
function esc(value) { return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char])); }
function table(title, headers, rows, { subtitle = "", toolbar = "" } = {}) {
  return `<article class="panel admin-card"><div class="admin-card-head"><h2>${esc(title)}</h2><span class="subtitle">${esc(subtitle)}</span>${toolbar}</div><div class="admin-table-wrap"><table class="admin-table"><thead><tr>${headers.map(header => `<th>${esc(header)}</th>`).join("")}</tr></thead><tbody>${rows.length ? rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("") : `<tr><td class="admin-empty" colspan="${headers.length}">Sin registros</td></tr>`}</tbody></table></div></article>`;
}
function bindRows(selector, callback, items) {
  root.querySelectorAll(selector).forEach((row, index) => row.addEventListener("click", () => { if (items[index]) callback(items[index]); }));
}
function closeModal() { modalRoot.replaceChildren(); }
function modal(title, content, submitLabel = "Confirmar", onSubmit = null) {
  modalRoot.innerHTML = `<div class="modal-backdrop"><section class="admin-modal" role="dialog" aria-modal="true"><button type="button" class="close-x" aria-label="Cerrar">×</button><h2>${esc(title)}</h2><form>${content}<p class="modal-error" aria-live="polite"></p><div class="modal-actions"><button type="button" class="admin-btn cancel">Cancelar</button><button type="submit" class="admin-btn primary">${esc(submitLabel)}</button></div></form></section></div>`;
  const backdrop = modalRoot.querySelector(".modal-backdrop"), form = modalRoot.querySelector("form");
  modalRoot.querySelector(".close-x").onclick = closeModal;
  modalRoot.querySelector(".cancel").onclick = closeModal;
  backdrop.addEventListener("click", event => { if (event.target === backdrop) closeModal(); });
  if (onSubmit) form.addEventListener("submit", async event => {
    event.preventDefault();
    const submit = form.querySelector('[type="submit"]'); submit.disabled = true;
    try { await onSubmit(new FormData(form)); closeModal(); }
    catch (error) { form.querySelector(".modal-error").textContent = error.message || "No se pudo completar"; submit.disabled = false; }
  });
}
function field(label, name, type = "text", required = true, extra = "") { return `<label>${esc(label)}<input name="${esc(name)}" type="${esc(type)}" ${required ? "required" : ""} ${extra}></label>`; }
function textarea(label, name) { return `<label>${esc(label)}<textarea name="${esc(name)}" required></textarea></label>`; }
function notice(message, type = "ok") { const p = document.createElement("p"); p.className = `admin-message admin-notice ${type}`; p.textContent = message; document.body.append(p); setTimeout(() => p.remove(), 4000); }

let clients = [], vehicles = [], adminSelectedVehicle = null, adminSelectedDemos = [];
let ownedVehicles = [], vehicleCatalog = [], selectedAcq = null, selectedDemo = null;

async function refreshAdminData() {
  [clients, vehicles] = await Promise.all([adminApi.clients().then(list), adminApi.adminVehicles().then(list)]);
  renderAdmin();
}
async function openRegister() {
  modal("Registrar cliente", `${field("Nombre", "nombre")}${field("Apellido paterno", "apellido1")}${field("Apellido materno", "apellido2")}${field("Correo", "correo", "email")}${field("Teléfono", "telefono", "tel")}${field("Usuario", "usuario")}${field("Contraseña", "pswd", "password")}`, "Registrar", async form => {
    await adminApi.register({ nombre: form.get("nombre"), apellido1: form.get("apellido1"), apellido2: form.get("apellido2"), correo: form.get("correo"), telefono: form.get("telefono"), usuario: form.get("usuario"), pswd: form.get("pswd"), rol: 2 });
    await refreshAdminData(); notice("Cliente registrado correctamente.");
  });
}
async function openPurchase(client) {
  if (!client) return;
  try {
    const allVehicles = list(await adminApi.vehicles());
    if (!allVehicles.length) throw new Error("No hay vehículos disponibles para adquisición.");
    modal(`Adquisición · ${client.nombre}`, `<label>Vehículo<select name="vehiculo" required>${allVehicles.map(vehicle => `<option value="${esc(vehicle.id_vehiculo)}">${esc(vehicle.nombre)}</option>`).join("")}</select></label><div class="payment-choice"><button type="button" class="admin-btn pay" data-pay="tarjeta">Tarjeta</button><button type="button" class="admin-btn pay" data-pay="efectivo">Efectivo</button></div>`, "Concretar compra", async form => {
      const vehicleId = Number(form.get("vehiculo"));
      // La compra debe asociarse al cliente seleccionado en la tabla admin/clientes,
      // no al usuario administrador que inició sesión.
      const clientId = Number(client.usu_id);
      if (!Number.isInteger(clientId) || clientId <= 0) {
        throw new Error("El cliente seleccionado no contiene un usu_id válido.");
      }
      const result = await adminApi.purchase(clientId, vehicleId);
      await refreshAdminData();
      notice(result?.mensaje || "Adquisición registrada correctamente.");
    });
    modalRoot.querySelectorAll(".pay").forEach(button => button.addEventListener("click", () => {
      modalRoot.querySelectorAll(".pay").forEach(item => item.classList.remove("selected")); button.classList.add("selected");
    }));
  } catch (error) { alert(error.message); }
}
async function showAdminDemos(vehicle) {
  adminSelectedVehicle = vehicle;
  try { adminSelectedDemos = list(await adminApi.vehicleDemos(vehicle.id_vehiculo)); renderAdminVehicleDemos(vehicle, adminSelectedDemos); }
  catch (error) { adminSelectedDemos = []; renderAdminVehicleDemos(vehicle, [], error); }
}
function renderAdminVehicleDemos(vehicle, demos, error = null) {
  const rows = demos.map(demo => [`<strong>${esc(demo.nombre)}</strong>`, `<span title="${esc(demo.descripcion)}">${esc(demo.descripcion)}</span>`]);
  root.classList.remove("client-layout");
  root.innerHTML = table(`${vehicle.nombre} · Demos`, ["Demo", "Descripción"], rows, { subtitle: "Vehículo", toolbar: `<button class="admin-btn" id="back-vehicles">← Vehículos</button>` }) + (error ? `<p class="admin-message">${esc(error.message)}</p>` : "");
  document.getElementById("back-vehicles").onclick = renderAdmin;
  bindRows("tbody tr", demo => showAdminMovements(demo), demos);
}
async function showAdminMovements(demo) {
  try { renderAdminMovements(demo, list(await adminApi.adminDemoMovements(demo.id_demo))); }
  catch (error) { renderAdminMovements(demo, [], error); }
}
function renderAdminMovements(demo, movements, error = null) {
  const rows = movements.map(move => [esc(move.nombre), esc(move.descripcion), esc(move.duracion_ms), esc(move.pausa_ms)]);
  root.classList.remove("client-layout");
  root.innerHTML = table(`Movimientos · ${demo.nombre}`, ["Movimiento", "Descripción", "Duración ms", "Pausa ms"], rows, { subtitle: "Demo", toolbar: `<button class="admin-btn" id="back-demos">← Demos</button>` }) + (error ? `<p class="admin-message">${esc(error.message)}</p>` : "");
  document.getElementById("back-demos").onclick = () => renderAdminVehicleDemos(adminSelectedVehicle, adminSelectedDemos);
}
function renderAdmin() {
  root.classList.remove("client-layout");
  root.innerHTML = table("Clientes", ["Nombre", "Correo", "Teléfono"], clients.map(client => [esc(client.nombre), esc(client.usu_correo), esc(client.usu_telefono)]), { subtitle: "Clientes registrados", toolbar: `<button class="admin-btn add" id="add-client" aria-label="Registrar usuario">＋</button>` }) + table("Vehículos", ["Nombre", "Modelo", "Precio", "Stock"], vehicles.map(vehicle => [esc(vehicle.nombre), esc(vehicle.modelo || "—"), esc(vehicle.precio), esc(vehicle.stock)]), { subtitle: "Catálogo" });
  document.getElementById("add-client").onclick = openRegister;
  const cards = root.querySelectorAll(".admin-card");
  cards[0]?.querySelectorAll("tbody tr").forEach((row, index) => row.addEventListener("click", () => openPurchase(clients[index])));
  cards[1]?.querySelectorAll("tbody tr").forEach((row, index) => row.addEventListener("click", () => showAdminDemos(vehicles[index])));
}
async function initAdmin() {
  root.classList.remove("client-layout"); root.innerHTML = `<p class="admin-message">Consultando datos…</p>`;
  try { await refreshAdminData(); }
  catch (error) { root.innerHTML = `<p class="admin-message">No se pudieron consultar los datos: ${esc(error.message)}</p>`; }
}

// El endpoint de vehículos de cliente no incluye id_vehiculo en la consulta SQL
// del backend incluido; se resuelve contra el catálogo solo para cargar comandos.
function norm(value) { return String(value ?? "").trim().toLocaleLowerCase(); }
function resolveVehicleId(owned) {
  if (Number(owned?.id_vehiculo) > 0) return Number(owned.id_vehiculo);
  const matches = vehicleCatalog.filter(item => norm(item.nombre) === norm(owned.nombre) && norm(item.modelo) === norm(owned.modelo));
  if (matches.length === 1 && Number(matches[0].id_vehiculo) > 0) return Number(matches[0].id_vehiculo);
  throw new Error(matches.length > 1 ? "No se pudo identificar de forma única el vehículo para cargar comandos." : "La respuesta de vehículos del cliente no contiene id_vehiculo y no se encontró coincidencia en el catálogo.");
}
async function initClient() {
  root.classList.add("client-layout"); root.innerHTML = `<p class="admin-message">Consultando tus vehículos…</p>`;
  try { [ownedVehicles, vehicleCatalog] = await Promise.all([adminApi.clientVehicles(session.usu_id).then(list), adminApi.vehicles().then(list)]); renderClientVehicles(); }
  catch (error) { root.innerHTML = `<p class="admin-message">No se pudieron consultar tus vehículos: ${esc(error.message)}</p>`; }
}
function renderClientVehicles() {
  root.classList.add("client-layout");
  root.innerHTML = table("Mis vehículos", ["Nombre", "Modelo", "Descripción"], ownedVehicles.map(vehicle => [esc(vehicle.nombre), esc(vehicle.modelo || "—"), esc(vehicle.descripcion)]), { subtitle: "Selecciona un vehículo" });
  bindRows("tbody tr", selectAcquisition, ownedVehicles);
}
async function selectAcquisition(vehicle) {
  selectedAcq = vehicle;
  try { renderClientDemos(vehicle, list(await adminApi.acquisitionDemos(vehicle.adq_id))); }
  catch (error) { renderClientDemos(vehicle, [], error); }
}
function renderClientDemos(vehicle, demos, error = null) {
  const rows = demos.map(demo => [esc(demo.dem_nombre), esc(demo.dem_descripcion), `<button class="admin-btn danger delete-demo" data-id="${esc(demo.dem_id)}" data-name="${esc(demo.dem_nombre)}" aria-label="Eliminar demo">×</button>`]);
  root.innerHTML = table(`Demos · ${vehicle.nombre}`, ["Nombre", "Descripción", "Eliminar"], rows, { subtitle: "Vehículo adquirido", toolbar: `<button class="admin-btn" id="client-back">← Vehículos</button><button class="admin-btn add" id="create-demo" aria-label="Agregar demo">＋</button>` }) + (error ? `<p class="admin-message">${esc(error.message)}</p>` : "");
  document.getElementById("client-back").onclick = renderClientVehicles;
  document.getElementById("create-demo").onclick = () => modal("Crear demo", `${field("Nombre", "nombre")}${textarea("Descripción", "descripcion")}`, "Crear", async form => {
    await adminApi.createDemo({ id_adq: selectedAcq.adq_id, nombre: form.get("nombre"), descripcion: form.get("descripcion") });
    await selectAcquisition(selectedAcq); notice("Demo creada correctamente.");
  });
  bindRows("tbody tr", demo => selectDemo(demo), demos);
  root.querySelectorAll(".delete-demo").forEach(button => button.addEventListener("click", event => {
    event.stopPropagation(); confirmDelete(`¿Está seguro de borrar ${button.dataset.name}?`, async () => {
      const demoId = String(button.dataset.id);
      await adminApi.deleteDemo(demoId);
      const refreshedDemos = list(await adminApi.acquisitionDemos(selectedAcq.adq_id));
      if (refreshedDemos.some(demo => String(demo.dem_id) === demoId)) {
        throw new Error("La API aceptó la solicitud, pero el demo sigue registrado. El procedimiento sp_eliminar_demo no lo eliminó o recibió un identificador que no corresponde.");
      }
      renderClientDemos(selectedAcq, refreshedDemos);
      notice("Demo eliminada correctamente.");
    });
  }));
}
async function selectDemo(demo) {
  selectedDemo = demo;
  try { renderClientMovements(demo, list(await adminApi.clientDemoMovements(demo.dem_id))); }
  catch (error) { renderClientMovements(demo, [], error); }
}
async function renderClientMovements(demo, movements, error = null) {
  let commands = [], commandError = null;
  try { commands = list(await adminApi.commands(resolveVehicleId(selectedAcq))); }
  catch (e) { commandError = e; }
  const rows = movements.map(move => [esc(move.nombre), esc(move.descripcion), esc(move.dmv_duracion_ms), esc(move.dmv_pausa_ms), `<button class="admin-btn danger delete-move" data-id="${esc(move.dmv_id)}" aria-label="Eliminar movimiento">×</button>`]);
  root.innerHTML = table(`Movimientos · ${demo.dem_nombre}`, ["Movimiento", "Descripción", "Duración", "Pausa", "Eliminar"], rows, { subtitle: "Demo", toolbar: `<button class="admin-btn" id="client-back-demos">← Demos</button><button class="admin-btn add" id="add-movement" aria-label="Agregar movimiento" ${commandError ? "disabled" : ""}>＋</button>` }) + (error ? `<p class="admin-message">${esc(error.message)}</p>` : commandError ? `<p class="admin-message">Comandos: ${esc(commandError.message)}</p>` : "");
  document.getElementById("client-back-demos").onclick = () => selectAcquisition(selectedAcq);
  document.getElementById("add-movement").onclick = () => {
    if (commandError || !commands.length) { alert(commandError?.message || "No hay comandos disponibles para este vehículo."); return; }
    modal("Agregar movimiento", `<label>Comando<select name="movimiento" required>${commands.map(command => `<option value="${esc(command.id_comando)}">${esc(command.nombre)}</option>`).join("")}</select></label>${field("Duración (ms)", "duracion", "number", true, 'min="0" step="1"')}${field("Pausa (ms)", "pausa", "number", true, 'min="0" step="1"')}`, "Agregar", async form => {
      const duration = Number(form.get("duracion")), pause = Number(form.get("pausa"));
      if (!Number.isInteger(duration) || !Number.isInteger(pause) || duration < 0 || pause < 0) throw new Error("Duración y pausa deben ser enteros no negativos.");
      await adminApi.addMovement(demo.dem_id, { movimiento: Number(form.get("movimiento")), duracion: duration, pausa: pause });
      await selectDemo(demo); notice("Movimiento agregado correctamente.");
    });
  };
  root.querySelectorAll(".delete-move").forEach(button => button.addEventListener("click", event => {
    event.stopPropagation(); confirmDelete("¿Está seguro de borrar este movimiento?", async () => { await adminApi.deleteMovement(button.dataset.id); await selectDemo(demo); notice("Movimiento eliminado."); });
  }));
}
function confirmDelete(message, action) { modal("Confirmar eliminación", `<p>${esc(message)}</p>`, "Eliminar", async () => { await action(); }); }

if (session.guest) { document.querySelector('nav.app-nav a[href="./admin.html"]')?.remove(); root.innerHTML = `<p class="admin-message">Los invitados no tienen acceso a Administración.</p>`; location.replace("./index.html"); }
else if (Number(session.usu_rol) === 1) initAdmin();
else if (Number(session.usu_rol) === 2) initClient();
else location.replace("./index.html");
