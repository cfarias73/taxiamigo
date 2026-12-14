# Reporte de Ajustes Realizados (Ronda 3) y Plan de Pruebas — Taxi Amigo

**Cliente:** Taxi Amigo  
**Proyecto:** Plataforma de Despacho Satelital, PWA Conductor y Panel Administrativo Multi-Sucursal  
**Referencia:** *Lista de Verificación y Comentarios (Ronda 3)*  
**Estado:** 100% Implementado y Verificado  
**Base de Datos (Supabase):** Activa y sincronizada *(no requiere ejecutar ninguna nueva migración SQL)*  

---

## 1. Resumen Ejecutivo

En atención a los **5 puntos reportados** en el documento *Lista de Verificación y Comentarios*, se realizaron los ajustes técnicos de interfaz, arquitectura en tiempo real y precisión cartográfica tanto en la **Consola de Call Center / Administración** como en la **PWA del Conductor**.

Además, se actualizó el Service Worker de la aplicación a la versión **`taxi-amigo-v4`** para que los navegadores de PC y teléfonos móviles (incluyendo Motorola Moto e20 con Android 11 Go) renueven su caché automáticamente al abrir la plataforma.

---

## 2. Detalle de los 5 Ajustes Implementados

### Punto 1 — Límite de Sugerencias Telefónicas (Al coincidir 7+ dígitos)
* **Pregunta / Observación del Cliente:** ¿Qué sucede si al capturar 7 dígitos coinciden 30 teléfonos distintos? La lista no debe desbordar ni empujar el formulario hacia abajo.
* **Ajuste Realizado:**
  * Se acotó la caja de sugerencias automáticas a un **máximo de 4 domicilios visibles** dentro de un contenedor de altura fija con desplazamiento interno (`scroll` suave), ordenados por mayor frecuencia de uso.
  * Cada fila muestra ahora la dirección, el **número telefónico exacto del cliente** y el nombre del solicitante para confirmar sin margen de error.
  * Cuando existen más de 4 coincidencias, aparece automáticamente el botón **"Ver todos los domicilios en el Directorio"** para abrir el visor completo sin saturar el formulario principal.

---

### Punto 2 — Recuadro Flotante de Mensajes en Pantalla del Chofer con Botón `LEÍDO`
* **Observación del Cliente:** Los mensajes enviados desde el mapa del Call Center llegaban al teléfono, pero solo se mostraban como un indicador pequeño en el ícono de la bandeja superior; se requiere un **recuadro flotante en la pantalla principal del conductor** con un botón visible para confirmar lectura.
* **Ajuste Realizado:**
  * Se integró una **tarjeta flotante de alta visibilidad** sobre el mapa del conductor que aparece automáticamente al recibir:
    1. **Todos los mensajes directos** dirigidos a esa unidad.
    2. **Todos los avisos generales** marcados como urgentes/prioritarios.
  * Incluye un botón táctil grande **`LEÍDO`** (altura ergonómica ≥ 48 px) que confirma la lectura, cierra el aviso, sincroniza `is_read = true` en Supabase y conserva copia en la bandeja de *Mensajes*.
  * Si entra una oferta de viaje con cronómetro de 20 segundos, el aviso cede prioridad visual automáticamente para nunca tapar los botones de aceptar/rechazar viaje.

---

### Punto 3 — Separación Real de Unidades por Sucursal (Perfil Maestro)
* **Observación del Cliente:** Al cambiar entre **Xalapa**, **Veracruz** y **Puebla** en el Perfil Maestro, seguían apareciendo las mismas unidades.
* **Ajuste Realizado:**
  * Se asignó una sucursal (`branch_id`) y coordenadas reales por ciudad a toda la flotilla de demostración:

| Sucursal / Plaza | Código | Unidades Asignadas | Choferes | Estado / PIN |
| :--- | :---: | :--- | :--- | :--- |
| **Xalapa (Matriz)** | `XAL` | `Eco-10153`, `Eco-14` | Luis Alan Rodríguez, Carlos Mendoza | Activos · PIN `1234` |
| **Veracruz Puerto** | `VER` | `Eco-01`, `Eco-07` | Roberto Sánchez, Javier Ortiz | `01` Activo / `07` Saldo 0 · PIN `1234` |
| **Puebla Angelópolis** | `PUE` | `Eco-22`, `Eco-33` | Miguel Ángel Torres, Fernando Herrera | Activos · PIN `1234` |

  * Se aplicó **filtrado estricto por sucursal** en el Mapa de Flota (`FleetMap`), en los listados y selectores de Call Center, y en todas las tablas de Administración (*Conductores, Vehículos, Operadores e Historial*).
  * Al alternar entre plazas, el mapa se desplaza suavemente (`flyTo`) hacia la ciudad seleccionada.
  * Se añadió el selector **"Sucursal / Plaza Operativa"** en el formulario de alta y edición de conductores, sincronizado con Supabase.

---

### Punto 4 — Ajustador Interactivo de Pin GPS en Mapa Editable
* **Observación del Cliente:** OpenStreetMap puede presentar desfases en calles locales; el operador necesita una herramienta para **ajustar manualmente el pin en el mapa** tanto al capturar un viaje como en domicilios ya guardados.
* **Ajuste Realizado:**
  * Se agregó el botón **`Ajustar Pin GPS`** directamente junto al campo *Dirección de Origen* en Call Center.
  * Se agregó el botón **`Ajustar Pin`** en cada fila del *Directorio de Domicilios del Teléfono* (*Ver Domicilios*).
  * Al pulsarlo, abre un mapa interactivo Leaflet donde el operador puede **arrastrar el pin o hacer clic en el punto exacto de la calle**, buscar referencias rápidas, ver las coordenadas exactas (`Lat / Lng`) y opcionalmente actualizar el texto de la calle.
  * Al confirmar, las coordenadas precisas se guardan en el domicilio frecuente y se envían al conductor al despachar el servicio.

---

### Punto 5 — Corrección Definitiva de Alerta de Viaje en Vivo (PC → Celular Físico)
* **Observación del Cliente:** Al asignar un viaje manualmente desde la PC hacia `Eco-10153`, los mensajes sí llegaban al Motorola Moto e20, pero no se disparaba la alarma sonora ni el recuadro de aceptación de 20 segundos.
* **Causa Raíz Detectada y Solución de Triple Capa:**
  1. **Canal Realtime Estable sin Desconexiones:** El canal `taxi-amigo-realtime` se reiniciaba cada vez que cambiaba el estado del conductor justo en el instante del despacho. Se corrigió manteniéndolo conectado permanentemente mediante referencias estables (`useRef`).
  2. **Despacho Directo Atómico:** La captura del servicio y la asignación directa a una unidad se unificaron en una sola escritura atómica hacia Supabase, eliminando condiciones de carrera.
  3. **Entrega Garantizada en Triple Capa:**
     * Escucha en vivo de base de datos (`postgres_changes` en `services`, `drivers`, `internal_messages`).
     * Señal instantánea por WebSocket (`broadcast` evento `dispatch:assigned`).
     * Respaldo ligero cada 4 segundos en la PWA móvil para compensar suspensiones de red o ahorro de batería en Android 11 Go.
  4. **Disparo Garantizado del Modal de 20 Segundos:** Todo viaje en estado `asignado` para la unidad dispara de inmediato la sirena, vibración y el modal de aceptación antes de pasar a viaje activo (`en_camino`).

---

## 3. Plan de Pruebas de Validación para el Cliente (QA Checklist)

### Precondiciones Generales
1. **PC (Central):** Abrir la aplicación en el navegador (recargar una vez con `Ctrl + F5` para activar caché `v4`) y confirmar el indicador verde **Supabase** en la barra superior.
2. **Teléfono Físico (Motorola Moto e20 u otro celular):** Abrir la PWA, recargar la página e iniciar sesión con Económico **`10153`** y PIN **`1234`** (Luis Alan Rodríguez). Confirmar que el botón inferior esté en verde (**Disponible**) y el volumen del teléfono arriba.
3. **Migración SQL:** No se requiere ejecutar ningún script nuevo en Supabase.

---

### Matriz de Casos de Prueba

| ID | Módulo / Función | Pasos de Ejecución | Resultado Esperado | Estatus Cliente |
| :---: | :--- | :--- | :--- | :---: |
| **P-01** | **Límite de sugerencias (7+ dígitos)** | 1. Ir a **Call Center**.<br>2. En *Teléfono del Pasajero*, escribir 5 dígitos (ej. `22815`) y verificar que no satura.<br>3. Completar a 7+ dígitos (ej. `2281590`).<br>4. Observar el recuadro de sugerencias. | • No despliega lista con menos de 7 dígitos.<br>• Con 7+ dígitos muestra caja compacta (máximo 4 filas visibles con scroll interno), con el teléfono visible en cada fila.<br>• Si hay más de 4 coincidencias, aparece el botón **"Ver todos los domicilios en el Directorio"**. | `[ ] OK` <br> `[ ] Obs.` |
| **P-02** | **Mensaje flotante con botón `LEÍDO` (PC → Celular)** | 1. En el **Mapa del Call Center (PC)**, seleccionar sucursal **Xalapa** y tocar el ícono de `Eco-10153`.<br>2. Pulsar **"Enviar Mensaje a Chofer"** dentro de la burbuja blanca, escribir un texto de prueba y enviar.<br>3. Observar la pantalla principal del celular.<br>4. Tocar el botón **`LEÍDO`**. | • En 1–3 segundos aparece la **tarjeta flotante sobre el mapa del celular** mostrando remitente, hora y texto completo.<br>• Al pulsar **`LEÍDO`**, el recuadro se cierra y el mensaje permanece consultable en la bandeja de *Mensajes*. | `[ ] OK` <br> `[ ] Obs.` |
| **P-03** | **Separación por Sucursal (Perfil Maestro)** | 1. En la barra **Perfil Maestro Multi-Sucursal**, seleccionar **Xalapa (XAL)**.<br>2. Cambiar a **Veracruz Puerto (VER)**.<br>3. Cambiar a **Puebla Angelópolis (PUE)**.<br>4. Seleccionar **Todas (Perfil Maestro)**.<br>5. Ir a **Administración → Nuevo Conductor** y verificar el campo *Sucursal*. | • **Xalapa:** mapa centrado en Xalapa, solo `Eco-10153` y `Eco-14`.<br>• **Veracruz:** mapa viaja a Veracruz, solo `Eco-01` y `Eco-07`.<br>• **Puebla:** mapa viaja a Puebla, solo `Eco-22` y `Eco-33`.<br>• **Todas:** muestra las 6 unidades.<br>• El alta de conductor incluye selector **Sucursal / Plaza Operativa**. | `[ ] OK` <br> `[ ] Obs.` |
| **P-04** | **Ajustador de Pin GPS (Origen y Directorio)** | 1. En **Call Center**, capturar una dirección y pulsar **`Ajustar Pin GPS`**.<br>2. Arrastrar el marcador o hacer clic en otra esquina del mapa y pulsar **"Confirmar Ubicación Exacta"**.<br>3. Abrir **`Ver Domicilios`** en un teléfono con historial y pulsar **`Ajustar Pin`** en una fila.<br>4. Mover el pin y confirmar. | • Se abre el mapa interactivo con pin arrastrable y coordenadas exactas (`Lat / Lng`).<br>• Al confirmar, actualiza las coordenadas del origen (y del domicilio guardado si vino del directorio) mostrando aviso de confirmación. | `[ ] OK` <br> `[ ] Obs.` |
| **P-05** | **Alerta de Viaje en Vivo (PC → Moto e20 `Eco-10153`)** | 1. Confirmar que el celular (`Eco-10153`) está **Disponible** en pantalla.<br>2. En la **PC (Call Center)**, llenar un servicio de prueba en Xalapa.<br>3. En *"Asignar directamente a Unidad"*, elegir **`Eco-10153 (Luis Alan Rodríguez)`**.<br>4. Pulsar **"Registrar y Despachar"**.<br>5. Aceptar el viaje en el celular. | • En segundos suena la **sirena**, vibra el teléfono y se despliega el **modal de oferta con cronómetro de 20 segundos** (origen, cliente y tarifa).<br>• Al pulsar **Aceptar**, cambia a viaje activo (*En Camino*) y se refleja en la PC. | `[ ] OK` <br> `[ ] Obs.` |
| **P-06** | **Prioridad de Alerta de Viaje sobre Mensaje Flotante** | 1. Con un mensaje flotante visible sin cerrar en el celular, despachar un viaje a `Eco-10153` desde la PC.<br>2. Aceptar o rechazar el viaje. | • El modal de viaje de 20 segundos toma prioridad total y oculta temporalmente la tarjeta del mensaje para no estorbar la aceptación. | `[ ] OK` <br> `[ ] Obs.` |

---

## 4. Registro de Resultados y Validación del Cliente

* **Fecha de prueba:** ____ / ____ / 2026  
* **Dispositivos probados:** PC Central (Navegador: _______________) · Móvil (Modelo: Motorola Moto e20 / _______________)  
* **Resultado General:** `[ ] Aprobado para siguiente fase` · `[ ] Aprobado con observaciones menores`  
* **Observaciones adicionales:**  
  > ___________________________________________________________________________________  
  > ___________________________________________________________________________________  

---
*Documento emitido por el equipo de ingeniería de Taxi Amigo — Ronda 3.*
