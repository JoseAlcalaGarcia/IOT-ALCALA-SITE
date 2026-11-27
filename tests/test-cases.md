# Casos de prueba
- T01 catálogo de comandos: carga y valida registros.
- T02 catálogo DEMO: carga identificadores/nombres válidos.
- T03 joystick cuatro direcciones: POST con true.
- T04 soltar/cancelar puntero: mismo comando con false.
- T05 cambio rápido de dirección: detener anterior y activar siguiente.
- T06 DETENER: prioridad sobre movimiento manual.
- T07 DEMO: POST de ejecución y eventos WSS.
- T08 cancelar DEMO: botón disponible al detectar una demo activa por WSS y solicita `POST /api/demos/detener`.
- T09 caída WSS: reconexión progresiva.
- T10 fallo REST: API no disponible.
- T11 RDS: consultar `GET /api/estado/basedatos` en CONTROL y MONITOREO; reflejar `conectado=true`.
- T12 GitHub Pages subruta: favicon, CSS y módulos cargan.
- T13 teclado: flechas y Escape/espacio.
- T14 botón de movimiento: primer clic activa y cambia a verde solo tras respuesta HTTP satisfactoria.
- T15 segundo clic en el mismo botón: envía OFF y restaura el estilo normal.
- T16 cambio entre botones: el POST OFF del movimiento anterior termina antes del POST ON del nuevo.
- T17 clic en DETENER durante una solicitud pendiente: la intención OFF prevalece y no queda otro comando activo.
- T18 clics rápidos en varios botones: se procesa la última intención sin solapar comandos.
- T19 joystick y botones comparten el mismo gestor; cambiar de origen desactiva el comando previo.
- T20 iniciar DEMO: bloquea nuevos controles manuales, confirma OFF y después solicita ejecución.
- T21 evento WSS estado_vehiculo: sincroniza el botón correspondiente con el estado reportado.
- T22 evento WSS demo finalizada/cancelada: libera el bloqueo manual.

## Monitoreo y navegación
- T23 navegación Control → Monitoreo → Control: ambos enlaces conservan rutas relativas.
- T24 carga inicial de MONITOREO: consulta GET de estado y GET de historial sin parámetros adicionales.
- T25 historial: orden descendente por `id_historial` cuando está disponible y muestra como máximo 10 filas.
- T26 historial vacío: se muestra un mensaje sin fabricar movimientos.
- T27 WSS `estado_vehiculo`: actualiza el estado actual y solicita nuevamente el historial REST.
- T28 evento WSS sin `id_historial`/`fecha_hora`: no se agrega una fila artificial al historial.
- T29 eventos `demo/ejecutar_movimiento` y `demo/finalizada`: no se agregan como movimientos al historial.
- T30 reconexión WSS: vuelve a consultar estado e historial mediante REST.
- T31 fechas REST sin offset: se interpretan y presentan en `America/Mexico_City`.
- T32 timestamp WSS/REST con offset explícito: se presenta convertido a `America/Mexico_City`.
- T33 indicador API: se interpreta como respuesta de consultas REST utilizadas, no como salud de los 21 servicios.
- T34 indicador RDS: permanece en `Sin verificar`.
- T35 GitHub Pages subruta: `monitoreo.html`, CSS, favicon y módulos cargan correctamente.


## Diseño adaptable sin scroll

- **T23 – CONTROL escritorio sin scroll:** abrir `index.html` a 1366×768; verificar que header, conectividad, joystick, movimientos, DEMO, actividad y footer sean visibles sin scroll vertical u horizontal.
- **T24 – MONITOREO escritorio sin scroll:** abrir `monitoreo.html` a 1366×768; verificar que conectividad, estado actual, último movimiento y los 10 registros quepan en la ventana sin scroll.
- **T25 – CONTROL móvil compacto:** abrir CONTROL a 390×844; verificar joystick, movimientos, DEMO, indicadores y actividad visibles sin scroll, sin superposición de controles.
- **T26 – MONITOREO móvil compacto:** abrir MONITOREO a 390×844; verificar indicadores, estado, último movimiento e historial visibles, con columnas legibles y sin desbordamiento horizontal.
- **T27 – Alturas reducidas:** repetir en 1366×720 y comprobar que las reglas compactas reduzcan espacios y tamaños sin ocultar los controles principales.


### Ajustes de compactación de CONTROL
- [ ] T28. El joystick se muestra centrado y reducido, sin invadir los paneles vecinos.
- [ ] T29. DETENER conserva su funcionalidad y ocupa menos altura que antes.
- [ ] T30. WSS, API y RDS se muestran como indicadores compactos, legibles y sin desbordamiento.
- [ ] T31. Las dos leyendas redundantes ya no aparecen en la vista CONTROL.
- [ ] T32. El encabezado ocupa menos altura y la vista no presenta scroll en escritorio ni móvil.


## Ajustes móviles de conectividad y distribución
- T28: CONTROL en móvil vertical (320×568, 390×844): indicadores sin encabezado; joystick, movimientos y DEMO permanecen en sus áreas y no se superponen.
- T29: CONTROL en móvil horizontal (844×390): joystick, movimientos y DEMO se distribuyen en tres columnas sin invadir otros paneles.
- T30: MONITOREO en móvil vertical: indicadores compactos; no aparece el texto explicativo de REST/RDS; tabla ajustada al ancho disponible.
- T31: MONITOREO en móvil horizontal (844×390): tarjetas de estado y tabla se mantienen dentro del viewport sin scroll horizontal ni superposición.


## Correcciones de Administración y sesión
- T36: entrar como invitado y verificar que se consulta y muestra el estado real de RDS, sin ocultarlo por rol.
- T37: una DEMO iniciada por otra sesión genera `demo/ejecutar_movimiento`; habilita CANCELAR DEMO y bloquea los controles restantes.
- T38: cancelar DEMO como invitado o usuario; el endpoint se solicita y el evento WSS `detenida` libera controles.
- T39: administrador: el módulo API se importa sin error de sintaxis; seleccionar un vehículo, cargar sus demos y abrir los movimientos de un demo.
- T40: compra: confirmar adquisición manda el username guardado en la sesión y el id de vehículo; errores HTTP se muestran en el modal y éxito se confirma en pantalla.
- T41: cliente: mostrar solo vehículos de `usuarios/{usu_id}/vehiculos`; seleccionar uno muestra sus demos; regresar vuelve a vehículos.
- T42: cliente: crear demo con `adq_id`; eliminar demo requiere confirmación y refresca la tabla.
- T43: cliente: abrir movimientos de demo; agregar movimiento con comando, duración y pausa enteros; eliminar movimiento requiere confirmación y refresca la tabla.
- T44: tablas y formularios permiten scroll propio cuando el contenido supera el área; la página completa mantiene `overflow:hidden` y no presenta scroll.
- T45: resolver `id_vehiculo` para comandos desde el catálogo cuando la respuesta de vehículos de usuario no lo incluye; si no hay coincidencia única, mostrar error y no mandar un ID supuesto.
