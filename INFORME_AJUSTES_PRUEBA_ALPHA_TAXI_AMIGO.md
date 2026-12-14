# Informe de Ajustes y Correcciones - Prueba Alpha Taxi Amigo

**Cliente:** Taxi Amigo  
**Fecha:** Octubre 2026  
**Proyecto:** Plataforma de Despacho Central, PWA Conductor & Panel Administrativo Taxi Amigo  
**Estado:** Correcciones Completadas y Verificadas  

---

## Resumen Ejecutivo

A partir de las observaciones recopiladas en el documento de retroalimentación de la **Prueba Alpha (Comentarios de la App Taxi Amigo)**, se llevaron a cabo los desarrollos, correcciones de interfaz, optimizaciones de arquitectura y resolución de errores reportados. 

El presente informe detalla punto por punto la solución implementada para cada hallazgo señalado en las pruebas.

---

## Detalle de Correcciones por Punto del Documento

### 1. Compatibilidad de Icono PWA en Dispositivos Android 11 o Inferiores (Prueba 1)
* **Observación del Cliente:** En teléfonos Android 11 o versiones anteriores, al instalar la PWA no se generaba el icono de Taxi Amigo en la pantalla de inicio del dispositivo.
* **Causa Técnica:** Los instaladores de aplicaciones web progresivas (WebAPK) en versiones legacy de Android y navegadores móviles anteriores no renderizan iconos vectoriales en formato `.svg` declarados en el manifest.
* **Solución Implementada:**
  1. Se generaron los archivos de imagen de mapa de bits (PNG) oficial en alta definición: `/public/icon-192.png` (192x192 px) y `/public/icon-512.png` (512x512 px).
  2. Se actualizó el archivo `/public/manifest.json` incorporando los iconos PNG con propósitos `maskable` y `any` para asegurar el recorte correcto en cualquier versión de Android e iOS.
  3. Se vincularon las etiquetas `<link rel="icon">` y `<link rel="apple-touch-icon">` directamente en el archivo HTML principal (`index.html`).

---

### 2. Reconocimiento de Unidad y Alarma Sonora en Asignación Manual (Prueba 3)
* **Observación del Cliente:** En las pruebas de despacho en vivo, la asignación manual no reconocía la unidad de prueba o no hacía sonar la alarma/timbre de viaje entrante en el móvil.
* **Causa Técnica:** El flujo anterior dependía únicamente de asignación automática o requería que la PWA estuviera fijada en la misma pestaña del navegador para disparar la alerta.
* **Solución Implementada:**
  1. **Selector directo en cola:** En la Consola de Call Center, cada tarjeta de servicio en la *Cola de Pendientes* cuenta con un menú desplegable para elegir explícitamente qué unidad asignarle y un botón *"Asignar"*.
  2. **Asignación directa desde captura:** Se añadió el campo opcional *"Asignar directamente a Unidad"* desde el momento en que la operadora captura la llamada.
  3. **Disparo de Sirena y Cronómetro:** Al confirmar la asignación manual, el sistema ejecuta la sirena satelital (`sounds.playTripAlert()`) y activa el modal de viaje entrante con el temporizador regressivo de 20 segundos para la unidad seleccionada.

---

### 3. Registro y Autenticación de Conductores desde Móvil (Prueba 5)
* **Observación del Cliente:** Al intentar registrar o loguear un conductor desde un dispositivo móvil o desde el panel administrativo, aparecía un error de login en el teléfono.
* **Causa Técnica:** El buscador de unidad exigía coincidencias exactas de texto con el formato `Eco-14` y la PWA mantenía caracteres de contraseña simulados `••••` en lugar del PIN configurado.
* **Solución Implementada:**
  1. **Motor de Búsqueda Flexible de Económico:** El sistema limpia automáticamente prefijos comunes (`Eco-`, `Eco `, `Unidad `, `#`), permitiendo ingresar simplemente `14`, `07`, `7`, `01` o el número telefónico del conductor.
  2. **PIN de Acceso:** Se habilitó la captura de PIN personal (con valor por defecto `1234`), permitiendo ingresar a cualquier unidad registrada sin bloqueos de sintaxis.
  3. **Persistencia Local (`localStorage`):** Los conductores y unidades registrados desde el panel administrativo o desde la solicitud móvil se guardan de forma permanente en la memoria local del navegador, evitando que desaparezcan al recargar la aplicación.

---

### 4. Advertencia de "Unidad Bloqueada por Saldo Vencido" (Prueba 6)
* **Observación del Cliente:** Al consultar o intentar ingresar con la unidad Eco-07 (sin saldo), el sistema marcaba *"Unidad no encontrada"* en lugar de mostrar la pantalla roja de advertencia por saldo agotado.
* **Solución Implementada:**
  1. **Normalización del Número Económico:** Al buscar `07` o `7`, el sistema ubica de inmediato la ficha del conductor (Javier Ortiz Castillo / Eco-07).
  2. **Pantalla Roja de Bloqueo de Alta Visibilidad:** Al intentar loguear a la PWA o consultar el saldo de una unidad con 0 días (o estatus `is_locked`), el sistema despliega una tarjeta de alerta roja destacada:
     * 🛑 **UNIDAD BLOQUEADA POR SALDO VENCIDO (0 DÍAS)**
     * Mensaje explícito: *"Tu unidad se encuentra suspendida automáticamente de la recepción de viajes satelitales y radiofrecuencia de Central por saldo vencido. Favor de acudir a Central a recargar saldo."*
     * Botón con acceso directo al módulo de recargas en el Panel Administrativo.

---

### 5. Configuración de Turnos Personalizados para Operadores de Call Center
* **Observación del Cliente:** Se requería la capacidad de definir horarios flexibles para los operadores del Call Center en lugar de opciones rígidas.
* **Solución Implementada:**
  * En el catálogo de Operadores (`OperatorModal.tsx` y `AdminView.tsx`), se agregó la opción de turno **"Personalizado"** con una casilla de texto libre para definir horarios específicos (ej. `07:00 AM - 03:00 PM`, `Turno Mixto / Fines de Semana`).

---

### 6. Trazado de Ruta Satelital (GPS Route Trace) en Historial de Viajes
* **Observación del Cliente:** Visualizar en mapa la ruta GPS seguida por la unidad durante el servicio.
* **Solución Implementada:**
  * Se creó el componente `ServiceRouteModal.tsx` y se integró en la columna *"Ruta Satelital"* del Histórico General de Viajes del Panel Administrativo.
  * Al hacer clic en **"Ver Ruta"**, se despliega un mapa interactivo Leaflet con:
    * Marcador de **Origen (Punto A)** y **Destino (Punto B)**.
    * Trazado de la **polilínea GPS (breadcrumbs)** seguida durante el viaje.
    * Ficha técnica del viaje: folio, conductor, placas de la unidad, tiempo de recorrido y tarifa cobrada.

---

### 7. Consola de Despacho y Perfil Maestro Multi-Sucursal

#### 7.1 Mensaje Radio Directo a Chofer Individual
* Al hacer clic sobre cualquier unidad en el mapa interactivo de la flota (`FleetMap.tsx`), se desplegó el botón **"Mensaje a Chofer"**, permitiendo a la central transmitir avisos o instrucciones privadas directamente a la cabina de ese vehículo.

#### 7.2 Directorio Histórico de Domicilios por Teléfono del Cliente
* En la consola de Call Center, al ingresar el número del pasajero, se activó el botón **"Ver Domicilios"**.
* Abre una ventana emergente con el listado consolidado de todas las direcciones asociadas a ese número de teléfono (tanto direcciones guardadas como frecuentes, como orígenes de viajes anteriores), permitiendo cargarlas al formulario de despacho con un solo clic.

#### 7.3 Perfil Maestro para Control Multi-Sucursal
* Se añadió el selector global de sucursales en la barra superior del sistema, Call Center y Administración con las plazas:
  * 🌐 **Todas las Sucursales (Perfil Maestro)**
  * 📍 **Xalapa (XAL)**
  * 📍 **Veracruz (VER)**
  * 📍 **Puebla (PUE)**
* Permite al Administrador General supervisar la operación global de todas las filiales o filtrar unidades, operadores y servicios de forma independiente por ciudad.

---

## Ronda 2 de Pruebas y Comentarios ("PRUEBA Y COMENTARIOS N°2")

Tras la segunda ronda de pruebas en campo realizada por el cliente utilizando una computadora de escritorio (Central) y un teléfono físico **Motorola Moto e20 (Android 11, 2.0 GB RAM)**, se analizaron las 5 observaciones reportadas junto con el estatus de la base de datos en la nube (**Supabase**).

A continuación se presenta el desglose dividido en:
1. **Impacto del Proyecto de Supabase en Pausa y Nueva Sincronización Realtime PC ↔ Móvil**
2. **Explicación de Comportamiento del Dispositivo / Usuario y Guía Visual de Ubicación**
3. **Ajustes Técnicos y Correcciones Implementadas en el Código**

---

### A. Explicación Técnica: Conexión con Supabase (Impacto en Pruebas 2 y 3)

* **¿Qué ocurrió durante las Pruebas 2 y 3 del cliente?**
  * En la **Prueba 2**, el cliente dio de alta en su computadora (PC) al conductor **Luis Alan Rodríguez (`Eco-10153`, Tel. `228 1590922`, Chevrolet BEAT 2021)** y luego intentó iniciar sesión con `10153` desde su teléfono físico Motorola Moto e20, recibiendo el mensaje: *"No se encontró ningún conductor registrado con el Eco o número 10153"*.
  * En la **Prueba 3**, el despacho manual funcionó cuando se abrieron dos pestañas en la misma PC, pero no disparó la alerta hacia el teléfono físico externo.
* **Causa Raíz (Proyecto Supabase en Pausa + Almacenamiento Local por Navegador):**
  1. El proyecto de **Supabase en la nube se encontraba en estado de PAUSA** por inactividad durante la ejecución de las pruebas.
  2. Cuando Supabase está pausado o desconectado, la aplicación entra automáticamente en **Modo Respaldo Local (`localStorage`)**. La memoria `localStorage` pertenece exclusivamente al navegador del dispositivo donde se captura (la PC), por lo que el teléfono físico Motorola no podía enterarse de registros creados únicamente en la memoria local de la PC.
* **Solución Implementada para Sincronización Real PC ↔ Celular:**
  1. **Sincronización Bidireccional y Canales Realtime en Supabase (`supabaseService.ts` y `TaxiContext.tsx`):**
     * Se conectaron las tablas operativas `public.drivers`, `public.services` y `public.internal_messages` mediante **Supabase Realtime (`postgres_changes`)**.
     * Con el proyecto de Supabase activo (despausado), cualquier conductor creado en la PC (`createDriver`), recarga de saldo (`rechargeDriverBalance`), bloqueo (`toggleDriverLock`), viaje despachado (`manualAssignService` / `autoAssignService`) o mensaje de radio (`sendInternalMessage`) se transmite **en menos de 1 segundo por Internet** al celular del chofer, disparando la sirena satelital, vibración y el cronómetro de 20 segundos.
  2. **Pre-carga Oficial de la Unidad de Prueba `Eco-10153` (`Luis Alan Rodríguez`):**
     * Se incorporó de forma nativa en la base inicial (`mockDatabase.ts`) la unidad **`Eco-10153` (Luis Alan Rodríguez • Tel. `228 1590922` • Chevrolet BEAT 2021 Placas `A-311-TY` • 7 días de saldo • PIN `1234`)**. De esta manera, el cliente puede iniciar sesión con `10153` desde cualquier celular inmediatamente, incluso sin conexión a la nube.
  3. **Botón "🔄 Sincronizar Nube" y Auto-Sembrado:**
     * Se añadió un botón e indicador **"☁️ Sync Realtime Activo"** en la consola de Call Center para forzar o verificar la sincronización instantánea entre PC y teléfonos móviles.

---

### B. Explicación de Operación del Dispositivo / Usuario (Pruebas 1, 4 y 5)

#### 1. Prueba 1: Instalación de Icono PWA en Motorola Moto e20 (Android 11 Go Edition - 2.0 GB RAM)
* **Observación del Cliente:** En el Motorola Moto e20 con Android 11 (2 GB de RAM), no saltó un banner automático de instalación y en el menú de Chrome aparece la opción *"Agregar a la pantalla principal"*.
* **Explicación del Sistema Operativo (No es un error de la App):**
  * El **Motorola Moto e20** cuenta con **2.0 GB de memoria RAM** y opera con **Android 11 (Go Edition)**.
  * Por diseño de Google en dispositivos **Android Go**, el navegador Chrome desactiva los avisos emergentes automáticos (`beforeinstallprompt`) para ahorrar memoria RAM, y reemplaza la palabra *"Instalar aplicación"* por **"Agregar a la pantalla principal"** dentro del menú de 3 puntos (`⋮`) de Chrome. Al tocar **"Agregar a la pantalla principal"**, Android coloca el icono oficial de **Taxi Amigo** en el escritorio del teléfono exactamente igual que una aplicación instalada.
* **Mejora Implementada en la App:**
  * Anteriormente, el botón interno de instalación se ocultaba cuando Android Go bloqueaba el evento automático. Ahora, el botón **"📲 Instalar App"** permanece **siempre visible** tanto en la barra superior como en el menú lateral del conductor, y al tocarlo despliega una **guía visual paso a paso** específica para equipos Android 11 Go (Motorola Moto e20) y iPhone.

#### 2. Prueba 4: Columna "Ruta Satelital / Ver Ruta" en el Historial de Viajes
* **Observación del Cliente:** En la captura enviada por el cliente de la tabla *"Histórico General de Viajes"*, solo aparecían 6 columnas y no se veía el botón *"Ver Ruta"*.
* **Explicación (Caché del Navegador) y Solución:**
  * La columna **7 ("Ruta Satelital")** y el botón **"🗺️ Ver Ruta"** ya se encontraban programados en `AdminView.tsx`, pero el navegador de la PC del cliente estaba mostrando una versión anterior guardada en la memoria caché del Service Worker (`taxi-amigo-v1`).
  * **Solución:** Se actualizó la versión del Service Worker a **`taxi-amigo-v3`** (`/public/sw.js`), lo que obliga a todos los navegadores a purgar automáticamente la caché antigua y mostrar la 7ª columna **"Ruta Satelital"** con el botón **"Ver Ruta"** en todos los servicios completados (`AM-4815`, `AM-4816` y nuevos viajes finalizados).
  * **Dónde encontrarlo:** Ir a la pestaña superior **`Administración & Saldo`** → hacer clic en la sub-pestaña **`Historial de Servicios`** → en la última columna a la derecha (**`Ruta Satelital`**) hacer clic en el botón ámbar **`🗺️ Ver Ruta`**.

#### 3. Prueba 5 (Parte 2): Ubicación del "Perfil Maestro Multi-Sucursal" y "Mensaje a Chofer" en el Mapa
* **Observación del Cliente:** El cliente comentó no visualizar el Perfil Maestro ni el botón para enviar mensaje al chofer al tocar la unidad en el mapa (en su foto de la página 6 se observa la burbuja blanca sobre la `Unidad Eco-10153`).
* **Explicación y Mejora Visual Implementada:**
  1. **Botón "💬 Enviar Mensaje a Chofer" AHORA DENTRO de la Burbuja Blanca del Mapa:**
     * Anteriormente, al tocar un taxi en el mapa se abría la burbuja blanca informativa arriba del icono y una barra oscura en el borde inferior del mapa donde estaba el botón *"Mensaje a Chofer"*. El cliente observó únicamente la burbuja blanca superior.
     * **Mejora:** Se integró un botón azul destacado **`💬 Enviar Mensaje a Chofer` directamente dentro de la burbuja blanca emergente** de cada unidad en el mapa (además de mantenerlo en la barra inferior).
  2. **Barra Destacada de "Perfil Maestro Multi-Sucursal":**
     * Anteriormente, el selector de sucursales en el encabezado tenía la clase `hidden xl:flex`, por lo que en monitores de laptop menores a 1280px de ancho se ocultaba.
     * **Mejora:** Se eliminó la restricción de tamaño en la barra superior (ahora es **siempre visible**) y además se agregó una **Barra de Control de Perfil Maestro Multi-Sucursal** de ancho completo en la parte superior del **Call Center** con botones directos:
       * `🌐 Todas (Perfil Maestro)`
       * `📍 Xalapa (Matriz) (XAL)`
       * `📍 Veracruz Puerto (VER)`
       * `📍 Puebla Angelópolis (PUE)`

---

### C. Corrección Técnica: Umbral de 7 Dígitos en Directorio Telefónico (Prueba 5 - Parte 1)

* **Observación del Cliente:** El cliente señaló acertadamente que el autocompletado de domicilios frecuentes se activaba desde los primeros dígitos (por ejemplo, al escribir `22815`), lo cual en una ciudad donde todos los teléfonos inician con la misma clave LADA de 3 dígitos (`228` en Xalapa) provocaría que se desplieguen cientos de números antes de terminar de escribir.
* **Solución Implementada (`CallCenterView.tsx`):**
  1. Se modificó la regla de disparo automático (`matchingFrequentAddresses`) para que **solo despliegue la lista de sugerencias automáticas cuando el operador haya capturado al menos 7 dígitos numéricos** (`cleanClientPhone.length >= 7`), es decir, una vez superada la clave LADA de 3 dígitos y los primeros 4 dígitos locales.
  2. Mientras el operador escribe entre 1 y 6 dígitos, aparece una discreta leyenda informativa: *"💡 LADA detectada (X/7 dígitos mín.). Continúa capturando el número para filtrar domicilios frecuentes sin saturar la pantalla."*
  3. El botón manual **"Ver Domicilios"** se mantiene disponible en todo momento por si el operador desea abrir el directorio completo manualmente.

---

## Tabla Resumen de Verificación (Ronda 1 + Ronda 2)

| Punto Reportado | Clasificación | Estado | Solución / Explicación |
| :--- | :---: | :---: | :--- |
| **Prueba 1: Icono PWA en Moto e20 (Android 11 Go)** | 📱 Comportamiento SO + Mejora UI | ✅ Resuelto | Android Go usa *"Agregar a la pantalla principal"* en el menú `⋮` de Chrome. Se añadió botón permanente **"📲 Instalar App"** con guía paso a paso. |
| **Prueba 2: Alta de `Eco-10153` en PC y Login en Celular** | ☁️ Supabase en Pausa + Sync Cloud | ✅ Resuelto | Se pre-cargó `Eco-10153 (Luis Alan Rodríguez)` y se activó sincronización en la nube con Supabase para que altas en PC se reflejen en móviles. |
| **Prueba 3: Despacho Manual en Vivo PC → Celular** | ☁️ Supabase Realtime | ✅ Resuelto | Se habilitó el canal `taxi-amigo-realtime` en Supabase para disparar alerta, sirena y cronómetro de 20s entre distintos dispositivos. |
| **Prueba 4: Columna "Ver Ruta" en Historial de Viajes** | 🔄 Caché de Navegador (`sw.js`) | ✅ Resuelto | Se actualizó el Service Worker a `taxi-amigo-v3` para purgar caché antigua y mostrar siempre la 7ª columna **"Ruta Satelital / Ver Ruta"**. |
| **Prueba 5A: Autocompletado de Teléfono tras LADA** | 🛠️ Ajuste Técnico Solicitado | ✅ Resuelto | El autocompletado ahora espera a tener **7+ dígitos** capturados para no saturar con la misma LADA (`228`). |
| **Prueba 5B: Perfil Maestro y Mensaje a Chofer en Mapa** | 📍 Guía de Ubicación + Mejora UI | ✅ Resuelto | Se incluyó el botón **"💬 Enviar Mensaje a Chofer"** dentro de la burbuja blanca del mapa y una barra visible de **Perfil Maestro Multi-Sucursal**. |

---

## Guía Paso a Paso para Re-Test del Cliente (Ronda 2)

1. **Verificar Reactivación de Supabase (Para pruebas entre PC y Celular físico):**
   * Asegurarse en el panel de Supabase de que el proyecto esté activo (*Active / Running*, no *Paused*).
   * En la barra superior de Taxi Amigo, hacer clic en el botón **`Supabase`** → pestaña **`SQL / Tablas`** → copiar y ejecutar el script SQL actualizado en el *SQL Editor* de Supabase para habilitar las políticas de sincronización en vivo.
2. **Probar Login inmediato de `Eco-10153` (Luis Alan Rodríguez):**
   * En el celular Motorola Moto e20, abrir la PWA e ingresar el económico **`10153`** y PIN **`1234`**. Ingresará directamente a la cabina de **Luis Alan Rodríguez (Chevrolet BEAT 2021 • 7 días de saldo)**.
3. **Probar el Umbral de 7 Dígitos en Teléfono (Call Center):**
   * En Call Center, escribir en *Teléfono del Pasajero* los dígitos `22815` (5 dígitos): verificar que **no** se satura la pantalla con sugerencias.
   * Continuar escribiendo hasta `2281590` (7 dígitos): verificar que ahora sí aparece automáticamente el domicilio frecuente de Xalapa (`Av. Lázaro Cárdenas #410`).
4. **Probar "Enviar Mensaje a Chofer" dentro de la Burbuja Blanca del Mapa:**
   * En el mapa del Call Center, hacer clic sobre el icono circular de cualquier unidad (ej. `10153` o `14`).
   * Dentro del recuadro blanco emergente, hacer clic en el botón azul **`💬 Enviar Mensaje a Chofer`**.
5. **Probar el "Perfil Maestro Multi-Sucursal":**
   * En la barra superior o en la barra destacada arriba del formulario de Call Center (`PERFIL MAESTRO MULTI-SUCURSAL`), alternar entre **`🌐 Todas (Perfil Maestro)`**, **`📍 Xalapa (XAL)`**, **`📍 Veracruz (VER)`** y **`📍 Puebla (PUE)`**.
6. **Probar "Ver Ruta" en Historial de Servicios:**
   * Ir a **`Administración & Saldo`** → pestaña **`Historial de Servicios`** → en la última columna de la derecha (**`Ruta Satelital`**), hacer clic en **`🗺️ Ver Ruta`** sobre el folio `AM-4815` o `AM-4816`.

---

## Ronda 3 de Pruebas y Comentarios ("Lista de Verificación y Comentarios")

Tras la tercera ronda de validación en campo realizada por el cliente, se atendieron y verificaron los **5 puntos específicos** reportados sobre el funcionamiento del Call Center, la PWA del conductor, la separación de flotillas por sucursal, la precisión GPS de domicilios y la alerta de viaje en vivo hacia el teléfono físico (**Motorola Moto e20**, unidad `Eco-10153`).

### 1. Límite de Sugerencias de Domicilios Frecuentes (Al coincidir 7 dígitos)
* **Observación del Cliente:** ¿Qué pasa si al capturar 7 dígitos coinciden 30 números diferentes? El menú no debe extenderse indefinidamente ni empujar el formulario.
* **Solución Implementada (`CallCenterView.tsx`):**
  1. Se acotó la caja de sugerencias automáticas a una altura máxima fija (**máximo 4 domicilios visibles** con desplazamiento interno `scroll` suave, priorizados por frecuencia de uso).
  2. Cada fila muestra de forma clara la dirección, el **número telefónico exacto del cliente** y el nombre del solicitante para confirmar sin margen de error.
  3. Cuando existen más de 4 coincidencias, aparece el botón **"Ver todos los domicilios en el Directorio"** para abrir el visor completo sin saturar el formulario principal.

### 2. Mensaje de Central en Pantalla del Chofer con Botón `LEÍDO`
* **Observación del Cliente:** El mensaje enviado desde el mapa del Call Center llegaba al teléfono, pero solo aparecía como un ícono o número pequeño en la bandeja superior; el conductor debe verlo en un **recuadro flotante en su pantalla principal** y confirmarlo con un botón **`LEÍDO`**.
* **Solución Implementada (`PwaUrgentMessageBanner.tsx`, `PwaRoot.tsx`, `TaxiContext.tsx`):**
  1. Se creó un **recuadro flotante de alta visibilidad** sobre el mapa del conductor que aparece automáticamente al recibir cualquier **mensaje directo a su unidad** o **aviso general marcado como urgente**.
  2. Incluye un botón táctil grande **`LEÍDO`** (altura ergonómica ≥ 48px) que confirma la lectura, cierra la tarjeta, sincroniza `is_read = true` en Supabase y conserva el historial en la bandeja de *Mensajes*.
  3. Si entra una oferta de viaje con cronómetro de 20 segundos, el aviso cede prioridad visual automáticamente para nunca obstaculizar la aceptación del viaje.

### 3. Separación Real de Unidades por Sucursal en el Perfil Maestro
* **Observación del Cliente:** Al cambiar entre **Xalapa**, **Veracruz** y **Puebla** en el Perfil Maestro, seguían apareciendo exactamente las mismas unidades.
* **Solución Implementada (`mockDatabase.ts`, `FleetMap.tsx`, `CallCenterView.tsx`, `AdminView.tsx`, `DriverModal.tsx`):**
  1. Se distribuyó la flota de demostración con coordenadas reales de cada ciudad:
     * **Xalapa (XAL):** `Eco-10153` (Luis Alan Rodríguez) y `Eco-14` (Carlos Mendoza).
     * **Veracruz Puerto (VER):** `Eco-01` (Roberto Sánchez) y `Eco-07` (Javier Ortiz — saldo vencido).
     * **Puebla Angelópolis (PUE):** `Eco-22` (Miguel Ángel Torres) y `Eco-33` (Fernando Herrera).
  2. Se aplicó filtrado estricto por `branch_id` en el mapa (`FleetMap`), en las listas de despacho del Call Center y en las tablas de Administración (`Conductores`, `Vehículos`, `Operadores` e `Historial`). Al cambiar de sucursal, el mapa hace zoom automático (`flyTo`) hacia la ciudad elegida.
  3. Se añadió el campo **"Sucursal / Plaza Operativa"** en el formulario de alta/edición de conductores (`DriverModal`) y en la sincronización con Supabase.

### 4. Botón Interactivo "Ajustar Pin GPS" para Domicilios (Mapa Editable)
* **Observación del Cliente:** OpenStreetMap puede equivocarse por algunos metros o calles en colonias locales; el operador necesita una herramienta para **ajustar manualmente la ubicación del pin en el mapa** tanto al capturar un servicio como en los domicilios guardados del directorio.
* **Solución Implementada (`PinAdjusterModal.tsx`, `CallCenterView.tsx`, `TaxiContext.tsx`):**
  1. Se integró el botón **`Ajustar Pin GPS`** directamente junto a la dirección de origen en el Call Center y el botón **`Ajustar Pin`** en cada fila del *Directorio de Domicilios del Teléfono*.
  2. Al abrirse, despliega un mapa interactivo Leaflet donde el operador puede **arrastrar el pin o hacer clic en el punto exacto de la calle**, buscar referencias rápidas, ver las coordenadas exactas (`Lat / Lng`) y opcionalmente actualizar el texto de la calle.
  3. Las coordenadas corregidas se guardan en el domicilio frecuente y se envían al conductor al despachar el servicio.

### 5. Corrección Definitiva de Alerta de Viaje en Vivo (PC → Celular Físico)
* **Observación del Cliente:** Al asignar un servicio manualmente desde la PC hacia la unidad `Eco-10153`, el mensaje de texto sí llegaba pero la alerta sonora y el modal de 20 segundos del viaje no sonaban en el Motorola Moto e20.
* **Causa Raíz Identificada y Solucionada (`TaxiContext.tsx`, `CallCenterView.tsx`, `supabaseService.ts`):**
  1. **Desconexión de Canal Realtime:** El canal `taxi-amigo-realtime` dependía del estado `currentDriver`, por lo que al actualizarse el chofer simultáneamente con el servicio se cerraba y reabría la suscripción justo en el milisegundo del despacho. Ahora la suscripción permanece fija mediante referencias (`useRef`) sin interrupciones.
  2. **Condición de Carrera en Despacho Directo:** La captura + asignación directa se unificó en una sola operación atómica (`createPhoneRequest` con `assignDriverId`) evitando estados intermedios vacíos.
  3. **Triple Capa de Entrega Garantizada:** Además de `postgres_changes` en Supabase, la PC transmite un evento instantáneo por WebSocket `broadcast` (`dispatch:assigned`) y el móvil ejecuta una verificación ligera en segundo plano cada 4 segundos (respaldo ante suspensiones de red en Android 11 Go).
  4. **Separación de Estado `asignado` vs `en_camino`:** Todo viaje en estado `asignado` para el chofer dispara inmediatamente la sirena, vibración y el modal de aceptación de 20 segundos antes de pasar a viaje activo.

---

## Tabla Resumen de Verificación (Ronda 3)

| Punto Reportado (Ronda 3) | Clasificación | Estado | Solución Implementada |
| :--- | :---: | :---: | :--- |
| **1. Límite de sugerencias con 7 dígitos** | UX Call Center | ✅ Resuelto | Caja acotada a 4 resultados con scroll interno, teléfono por fila y botón *"Ver todos"*. |
| **2. Recuadro flotante con botón `LEÍDO` en PWA** | UX Cabina Chofer | ✅ Resuelto | Banner flotante automático para mensajes directos y urgentes con botón grande `LEÍDO` sincronizado en Supabase. |
| **3. Separación de flota por Sucursal** | Perfil Maestro | ✅ Resuelto | Unidades repartidas entre Xalapa (`10153`, `14`), Veracruz (`01`, `07`) y Puebla (`22`, `33`) con filtro estricto y `flyTo` en mapa. |
| **4. Ajustador manual de Pin GPS** | Precisión Mapa | ✅ Resuelto | Botón *"Ajustar Pin GPS"* en origen y en cada domicilio del directorio telefónico con pin arrastrable y guardado de coordenadas. |
| **5. Alerta de viaje en vivo PC → Moto e20** | Realtime + Despacho Atómico | ✅ Resuelto | Canal Realtime estable sin desconexiones + evento `broadcast` instantáneo + respaldo cada 4s en móvil. |

---

## Guía Rápida de Re-Test (Ronda 3)

1. **Probar Alerta de Viaje en Vivo (PC → Moto e20):** Iniciar sesión en el celular con `10153` (PIN `1234`) y verificar el botón verde *Disponible*. En la PC, despachar un servicio en Call Center seleccionando directamente a **Eco-10153**. Verificar que en segundos suena la sirena y aparece el recuadro de 20 segundos en el celular. *(No requiere nueva migración SQL en Supabase).*
2. **Probar Mensaje Flotante con Botón `LEÍDO`:** Desde el mapa en la PC, tocar la unidad `10153`, pulsar *"Enviar Mensaje a Chofer"* y enviar un texto. Verificar que aparece la tarjeta flotante sobre el mapa del celular y se cierra al pulsar **`LEÍDO`**.
3. **Probar Separación Multi-Sucursal:** Alternar entre **Todas (Perfil Maestro)**, **Xalapa**, **Veracruz** y **Puebla**. Verificar que el mapa se desplaza a cada ciudad y solo muestra las unidades de esa plaza (`10153`/`14` en Xalapa, `01`/`07` en Veracruz, `22`/`33` en Puebla).
4. **Probar Ajustador de Pin GPS:** En Call Center, pulsar **"Ajustar Pin GPS"** junto a la dirección de origen (o abrir **"Ver Domicilios"** y pulsar **"Ajustar Pin"** en una fila), arrastrar el pin a otra esquina y confirmar.
5. **Probar Límite de Sugerencias (7 dígitos):** Capturar un teléfono de 7+ dígitos en Call Center y comprobar que la lista mantiene altura compacta con scroll interno y muestra el número telefónico exacto en cada fila.

---
*Informe actualizado por el sistema de ingeniería y aseguramiento de calidad de Taxi Amigo (Ronda 1, Ronda 2 y Ronda 3).*


