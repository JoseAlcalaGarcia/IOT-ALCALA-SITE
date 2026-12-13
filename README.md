# Control_Vehiculo · Excavadora IoT Alcalá

Revisión 13 · Aplicación web modular para controlar, monitorear y representar virtualmente una excavadora 970 TOP. HTML5, CSS, JavaScript ES modules, MediaPipe Tasks Vision y Three.js. El sitio es estático; la API FastAPI, MySQL/RDS, firmware ESP8266 y servicio de voz son proyectos externos.

## Arquitectura

```text
Control manual / gestos / sensores / voz
        | (solo administrador: POST de estado)
        v
FastAPI en AWS EC2 (IIS / HTTPS / WSS) <--> MySQL RDS
        | WebSocket /ws
        +--> ESP8266 (vehículo físico)
        +--> Control, monitoreo y módulos de reconocimiento
        +--> Modelo 3D (solo lectura)
Voz: navegador --> servicio auxiliar Render --> Gemini / Groq
Cliente e invitado: simulación local, sin POST de movimiento.
```

El modelo 3D representa órdenes, no telemetría de posición. Los comandos se resuelven con el catálogo de la API; el identificador de base de datos no se debe confundir con el código lógico de voz.

## Requisitos e instalación

- Navegador moderno con módulos ES, WebSocket y WebGL para 3D.
- Python 3 para servir archivos localmente (no se necesita instalar paquetes Python para este frontend).
- HTTPS o localhost para cámara y micrófono; para sensores en celular usar HTTPS y conceder permisos. Los sensores disponibles dependen del dispositivo y navegador.
- Internet para API, WSS, Render y dependencias CDN/modelo MediaPipe.

```powershell
python -m http.server 5500
```

Abrir `http://localhost:5500/login.html`. No abrir HTML con `file://`. El inicio de sesión real necesita la API; la sesión invitada dura tres minutos. Para probar en celular publicar por HTTPS, por ejemplo GitHub Pages.

## Configuración

| Archivo | Parámetro |
|---|---|
| `assets/js/config/app.config.js` | API `https://iot-alcala.duckdns.org`, WSS `wss://iot-alcala.duckdns.org/ws`, vehículo 1, timeout 9000 ms, zona America/Mexico_City |
| `assets/js/config/endpoints.js` | Rutas REST del vehículo |
| `assets/js/inercial/config.js` | Umbrales de orientación y estabilidad |
| `assets/js/gestos/config.js` | MediaPipe 0.10.14, modelo de manos, confianza |
| `assets/js/voz/config.js` | Render `https://voz-iot-api.onrender.com/voice/interpret` |
| `assets/js/modelo/bucket-motion.js` | Ciclo coordinado de ambos brazos: 4 s |

No introducir claves Gemini/Groq en el frontend. Configurarlas en las variables de entorno del servicio `voz_iot` en Render. El token auxiliar se introduce en la página de voz. CORS de ambos servicios debe permitir el origen HTTPS del sitio. El token público de la API principal permanece vacío en esta versión.

## Páginas y permisos

| Página | Administrador | Cliente | Invitado |
|---|---|---|---|
| `login.html` | Inicio de sesión | Inicio de sesión | Acceso invitado |
| `index.html` | Control real | Simulación | Simulación |
| `monitoreo.html` | Lectura | Lectura | Lectura |
| `admin.html` | Administración | Adquisiciones y demos personales | No |
| `gestos.html` | Control real | Simulación | No |
| `inercial.html` | Control real | Simulación | No |
| `voz.html` | Control real | Simulación | No |
| `modelo.html` | Lectura WSS | Lectura WSS | No |

La navegación compartida utiliza iconos compactos y salida de sesión. El cliente conserva sus operaciones administrativas permitidas. Las simulaciones no publican movimientos ni alteran el modelo 3D. Las demos físicas están reservadas al administrador.

## Control manual y monitoreo

El joystick y los botones comparten el gestor de movimiento. Un movimiento manual activo se desactiva antes de activar otro. DETENER solicita desactivación; las demos bloquean el control manual y se pueden cancelar. Monitoreo consulta estado e historial REST y actualiza con WSS; muestra los diez registros recientes. No fabrica registros de historial a partir de eventos WSS. Las fechas sin offset se interpretan en America/Mexico_City. Los indicadores API, WSS y RDS reflejan las consultas y conexiones respectivas, no una prueba exhaustiva de todos los servicios.

## Catálogo de movimientos

Los códigos siguientes son lógicos/históricos; se consulta el ID real para enviar órdenes.

| Código | Nombre | Gesto (cualquiera de las manos salvo indicación) | Celular | Voz (ejemplos) |
|---:|---|---|---|---|
| 1 | AVANZAR | Índice arriba | β < −18° | avanza, avanzar, marcha adelante |
| 2 | RETROCEDER | Índice abajo | β > 18° | retrocede, reversa, marcha atrás |
| 3 | GIRO_DERECHA | Índice derecha | γ > 18° | giro derecha, gira a la derecha, vuelta a la derecha |
| 4 | GIRO_IZQUIERDA | Índice izquierda | γ < −18° | giro izquierda, gira a la izquierda, vuelta a la izquierda |
| 5 | ROTAR_DERECHA | Pulgar derecha | α < −25° | rota derecha, rotar a la derecha |
| 6 | ROTAR_IZQUIERDA | Pulgar izquierda | α > 25° | rota izquierda, rotar a la izquierda |
| 7 | EXCAVAR | Pulgar abajo | Brazo: β < −8° | excava, excavar, baja el brazo |
| 8 | SOLTAR | Pulgar arriba | Brazo: β > 8° | suelta, soltar, sube el brazo |
| 9 | LUZ | Una palma abierta | No disponible | luz, activa luz, apaga luz |
| 10 | SONIDO | Dos palmas abiertas | No disponible | sonido, toca la bocina |
| — | DETENER | Puño o gesto inválido | Neutral / DETENER | detener, alto, stop |
| 11 | DEMO_DEFECTO | No disponible | No disponible | No disponible |

### Gestos

Conectar, activar cámara y habilitar envío (administrador) o simulación (cliente). MediaPipe detecta hasta dos manos; las direcciones corresponden a la vista espejo. La geometría tridimensional de articulaciones y la estabilidad temporal reducen falsas detecciones; la oclusión de dedos puede impedir reconocerlos. Dos palmas tienen prioridad sobre una. Los gestos contradictorios no activan movimientos.

### Sensores

Activar sensores, conceder permisos, calibrar con pantalla hacia arriba, conectar y habilitar envío. Pasar por neutral antes de mover; no se necesita mantener un botón. Seleccionar Desplazamiento o Brazo para evitar conflicto del eje beta. Los ángulos son relativos a la calibración. El sistema puede estimar inclinación con gravedad y giro con velocidad angular cuando no hay orientación directa; la deriva y disponibilidad dependen del dispositivo. DETENER deshabilita el envío. No hay botones de luz o sonido.

### Voz

Conectar API/WSS, introducir token auxiliar, elegir Gemini o Groq y habilitar envío. Grabar una orden y finalizar la grabación. La respuesta válida se ejecuta automáticamente, sin confirmación. Se normalizan acentos, mayúsculas, guiones bajos y puntuación; el catálogo de alias está en `assets/js/voz/catalog.js`. El código y la transcripción deben coincidir con una expresión permitida. Una respuesta inválida no deshabilita el envío por sí sola. DETENER o una orden de detención desarma el control. Existe un temporizador de respaldo de 30 segundos en el navegador; no garantiza parada física. El servicio auxiliar y su página independiente se mantienen en el repositorio `voz_iot`.

## Contratos de comunicación

| Método | Ruta | Uso |
|---|---|---|
| POST | `/api/usuarios/login` | Inicio de sesión |
| GET | `/api/vehiculos/1` | Vehículo |
| GET | `/api/vehiculos/1/comandos` | Catálogo |
| GET | `/api/vehiculos/1/estado` | Estado inicial |
| POST | `/api/vehiculos/1/estado` | Activar/desactivar |
| GET | `/api/vehiculos/1/historial` | Historial |
| GET | `/api/vehiculos/1/demos` | Demos |
| POST | `/api/vehiculos/1/demos/{id}/ejecutar` | Ejecutar demo |
| POST | `/api/demos/detener` | Cancelar demo |
| GET | `/api/estado/basedatos` | Conectividad RDS |
| WSS | `/ws` | Eventos |

Las rutas administrativas y de adquisiciones se encuentran en `assets/js/api/admin.api.js`. Ejemplo de POST (ID ilustrativo):

```json
{"id_comando":1,"conectado":true,"origen":"WEBSOCKET"}
```

Para desactivar se utiliza el mismo ID con `conectado:false`. Ejemplo de evento:

```json
{"tipo":"estado_vehiculo","accion":"actualizar","datos":{"id_vehiculo":1,"id_comando":1,"conectado":true,"comando":"AVANZAR","origen":"WEBSOCKET"}}
```

La API publica el evento; el navegador no envía directamente órdenes WSS. Los eventos de demo incluyen `ejecutar_movimiento`, `finalizada` y `cancelada`. La aceptación HTTP, recepción WSS y ejecución física son estados distintos.

## Modelo 3D

Three.js 0.169.0 mediante CDN. Geometría procedural aproximada de la excavadora 970 TOP basada en fotografías: orugas, cabina, carrocería, brazo articulado, cucharón y foco amarillo. Arrastrar para orbitar, pellizcar para acercar, usar Centrar cámara para recuperar la vista. No envía POST ni comandos.

| Evento | Animación |
|---|---|
| AVANZAR / RETROCEDER | Traslación y orugas |
| GIRO_DERECHA / GIRO_IZQUIERDA | Giro de la base |
| ROTAR_DERECHA / ROTAR_IZQUIERDA | Rotación de la carrocería superior |
| EXCAVAR | Ciclo coordinado del brazo principal y secundario |
| SOLTAR | Mismo ciclo en sentido contrario |
| LUZ | Emisión amarilla del foco |
| SONIDO | Texto, sin audio |
| Desactivación / desconexión | Detiene la animación activa |

Ambos brazos conservan su posición al detenerse y al invertir el sentido; el ciclo dura aproximadamente cuatro segundos. El cucharón gris permanece fijo respecto al brazo secundario. La trayectoria es una aproximación visual, sin simulación de colisiones ni calibración mecánica. El modelo filtra eventos por vehículo, no reconstruye órdenes perdidas ni mide posición. La latencia y sincronización física no se han medido.

## Organización

```text
login.html, index.html, monitoreo.html, admin.html
 gestos.html, inercial.html, voz.html, modelo.html
assets/
  css/                 estilos y navegación responsiva
  favicon.svg
  js/
    auth/, admin/      sesión y administración
    api/, config/      HTTP, catálogo y configuración
    controllers/, domain/, ui/  control y demos
    monitoring/, websocket/    monitoreo y eventos
    extra/, navigation/         navegación y comunicación auxiliar
    gestos/, inercial/, voz/    modalidades de reconocimiento
    modelo/            escena 3D y movimiento de pala
    utils/             utilidades
 tests/                pruebas sintéticas y casos manuales
 INTEGRACION.md        historial de integración
 README.md             documentación actual
```

## Publicación y mantenimiento

Publicar la raíz del repositorio Control_Vehiculo en GitHub Pages. Conservar `.git` local y usar `git status`, `git add .`, `git commit -m "Actualizar modelo y documentación"`, `git push origin main` (o la rama configurada). Para esta revisión actualizar también el repositorio voz_iot y verificar el commit desplegado en Render. No se requiere modificar FastAPI principal, RDS ni firmware. No subir `.env`, claves ni respaldos de datos privados.

## Pruebas

Desde la raíz, con Node.js moderno:

```bash
node --experimental-default-type=module tests/modelo-pala.mjs
node --experimental-default-type=module tests/correcciones.mjs
node --experimental-default-type=module tests/inercial-envio.mjs
node --experimental-default-type=module tests/permisos.mjs
```

Las pruebas son sintéticas o simuladas. Consultar `tests/test-cases.md` para comprobaciones manuales. Validar en móvil y escritorio, verificar permisos, comprobar WSS y observar que ambos brazos recorren el ciclo en sentidos opuestos y conservan su posición al detenerse. No usar hardware conectado hasta verificar parada física y exclusión entre controladores.

## Seguridad, límites y mejoras

El bloqueo por rol del frontend no es autorización del servidor: FastAPI debe validar identidad, rol y acceso al vehículo en cada operación y conexión WSS. La pérdida de red puede impedir enviar OFF; se necesita watchdog en firmware, parada física independiente, arbitraje de control y caducidad de órdenes. No confiar en la simulación como garantía de seguridad. Las páginas intentan ajustar el contenido al viewport; comprobar desbordamientos en dispositivos reales.

Para evolucionar hacia un gemelo digital, incorporar encoders, sensores de ángulo en articulaciones, IMU y sensores de distancia, publicar telemetría con timestamps, medir latencia extremo a extremo y ajustar velocidades, límites y cinemática del modelo. El realismo visual no equivale a sincronización física.

### Alias de voz (revisión 13)

LUZ conserva el mismo código lógico 9. Encender solicita activación; apagar desactiva únicamente LUZ iniciada por esta sesión de voz, sin activar otro movimiento. Las órdenes negativas o combinadas se rechazan.

### Revisión 15
La cinemática se integra directamente en scene.js para evitar una dependencia de carga adicional. El renderizado inicia antes de conectar WSS.

## Revisión 16
Conexión inicial automática en gestos, sensores y voz; diagnóstico de bloqueo y recuperación explícita con DETENER para administrador. Se mantienen los permisos y la simulación local.
