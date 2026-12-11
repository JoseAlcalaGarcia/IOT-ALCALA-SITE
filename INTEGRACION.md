# Integración de gestos y sensores
Abrir login.html mediante servidor HTTP local (localhost) o HTTPS. Cámara y sensores requieren contexto seguro. Iniciar sesión, entrar a Gestos o Sensores, conectar API/WSS, iniciar detector y calibrar sensores. Administrador: habilitar envío explícitamente, pasar por neutral; sensores: mantener botón de habilitación. Cliente: detección local y escucha, sin POST desde estos módulos. Invitado: redirección. Luz y sonido inerciales conservan botones del laboratorio; no son gestos de inclinación. No hay demos en estos módulos. Las tablas están en cada página.
Se reutilizan CONFIG, commandsApi y request; el receptor WSS específico filtra vehículo 1 y muestra JSON. El catálogo valida activo, nombre e ID de vehículo. No se modificó API, BD ni firmware. El control manual anterior conserva sus permisos originales: la autorización real del servidor sigue pendiente. No usar con hardware conectado hasta verificar parada física, watchdog, exclusión entre sesiones y autenticación. La desconexión o cierre de pestaña puede impedir enviar OFF. No se garantiza parada física. Los signos de sensores y geometría de manos necesitan pruebas reales. La interfaz usa paneles con desplazamiento interno cuando no cabe la tabla; no se ha comprobado en dispositivos. No se realizaron llamadas reales a AWS.

## Correcciones de reconocimiento
Direcciones según vista espejo; geometría 3D de articulaciones. Orientación independiente de aceleración; diagnóstico de muestras y estimación de gravedad cuando falta aceleración lineal. Pruebas sintéticas: node --experimental-default-type=module tests/correcciones.mjs. Pendiente validar cámara y teléfono reales.

### Revisión 3
Gestos: tolerancia angular ampliada, flexión menos restrictiva, proyección mínima y estabilidad de 350 ms. Sensores: escucha de orientación absoluta y respaldo por gravedad (aceleración incluyendo gravedad menos aceleración lineal, si existe); giro relativo integrado desde rotationRate.alpha cuando está disponible. Recalibrar si cambia la fuente. Sin gravedad ni orientación no se puede estimar inclinación; sin giro no se puede estimar rotación horizontal. Los signos y la deriva requieren prueba física. No se modifican API, permisos ni firmware.

## Revisión 4
Pulgar individual en cuatro direcciones; dos palmas para SONIDO. Sensores: calibrar con pantalla arriba, umbrales 18°/25°, sin botones LUZ/SONIDO. Para transmitir: calibrar, conectar, habilitar envío como administrador, mantener pulsado en neutral hasta que se indique mover celular. Se informa el motivo de bloqueo HTTP. Pruebas sintéticas, no hardware ni AWS.

## Revisión 5 — solo sensores
Se invierten Beta y Alpha para desplazamiento; Gamma no cambia. Selector de modo brazo: Beta relativo menor a -18° EXCAVAR, mayor a +18° SOLTAR. El selector evita conflicto con avance y reversa; cambiar modo detiene y desarma. Calibrar, conectar, habilitar como administrador, mantener pulsado en neutral hasta que se indique mover. El módulo remoto de sensores es independiente del de gestos. POST de estado existente, recepción WSS y diagnóstico de bloqueo. Prueba local: `node tests/inercial-envio.mjs` (HTTP/WSS simulados, no AWS). No se verificó hardware real.

## Revisión 6
Brazo: umbral relativo de 8 grados, cambiar modo ya no deshabilita el envío. El estado registrado activo bloquea el armado; el administrador puede solicitar su detención explícita antes de armar. No se envían comandos automáticamente al conectar. Voz: usa el servicio Render existente https://voz-iot-api.onrender.com/voice/interpret, token auxiliar manual, Gemini/Groq, confirmación y pulso máximo 2 s. Mantener claves de proveedores en Render; configurar CORS_ORIGINS con el origen del sitio. El frontend no constituye autorización de servidor. Pruebas reales pendientes; la detención por navegador no garantiza seguridad ante pérdida de red.

## Revisión 7
Sensores: envío continuo tras habilitar, sin botón de pulsación sostenida. Se exige neutral estable antes del primer movimiento. DETENER, pérdida de orientación y salida deshabilitan el envío. La detención remota depende de disponibilidad HTTP.

## Revisión 10
Voz: catálogo determinista, Groq transcribe sin segunda llamada, Gemini transcribe JSON. Modelo 3D procedural de solo lectura mediante Three.js CDN; requiere WebGL e internet. No mide posición física. Reconexión no reproduce órdenes; requiere habilitar de nuevo.

## Revisión 11
Navegación compartida con iconos y salida; simulación local para cliente/invitado, sin POST de movimiento. El cliente conserva administración de sus adquisiciones y demos personales. El modelo 3D sigue siendo lectura WSS. Protección de frontend únicamente; falta autorización en FastAPI.

## Revisión 12
README consolidado como referencia vigente (las secciones anteriores son históricas). EXCAVAR/SOLTAR giran la pala continuamente alrededor de su articulación local Z en sentidos opuestos; el brazo queda fijo, una vuelta visual tarda cuatro segundos. Al desactivar se conserva el ángulo. Sin cambios en otros módulos. Prueba: `node --experimental-default-type=module tests/modelo-pala.mjs`. Renderizado real pendiente.

## Revisión 14
EXCAVAR y SOLTAR recorren un ciclo coordinado de ambos brazos en sentidos opuestos; el cucharón permanece fijo respecto al brazo secundario. Se sustituye el giro independiente de la revisión 12.
