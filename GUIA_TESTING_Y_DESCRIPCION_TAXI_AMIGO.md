# 🚖 Taxi Amigo - Documentación Técnica y Programa de Pruebas Beta

---

## 1. Descripción General del Proyecto.

**Taxi Amigo** es una plataforma integral diseñada específicamente para bases de radio-taxis y empresas de transporte concesionado. Su objetivo es modernizar la operación tradicional de radiofrecuencia mediante una arquitectura digital que combina:

1. **Portal Público (Landing Page):** Para presencia de marca, solicitud de viajes y afiliación rápida de nuevos taxistas.
2. **Consola de Call Center & Despacho:** Para que los operadores capturen llamadas de pasajeros, coticen tarifas y asignen servicios a las unidades más cercanas sobre un mapa en vivo.
3. **PWA Móvil para el Conductor (Volante Virtual):** Aplicación instalable en teléfonos Android e iOS (sin pasar por tiendas de apps) con taxímetro integrado, recepción de viajes con cronómetro de 20s, mapa interactivo y botón de pánico satelital SOS.
4. **Panel de Administración & Control Financiero:** Gestión de catálogo de vehículos y choferes, cortes de caja y control estricto de **Saldo Prepago por Días** (bloqueo automático de unidades con saldo vencido).
5. **Infraestructura Cloud (Supabase):** Base de datos relacional PostgreSQL con suscripciones en tiempo real (`Realtime`), autenticación segura y políticas de seguridad RLS.

---

## 2. Arquitectura y Estructura del Código

El proyecto está construido con estándares modernos de alta velocidad:
* **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS 4.
* **Componentes e Iconografía:** Lucide React + Motion (animaciones fluidas).
* **Mapas & Geocodificación:** Leaflet + OpenStreetMap (OSM) / Nominatim.
* **Sonidos Operativos:** Web Audio API con osciladores nativos (sin dependencias de archivos de audio externos pesados).
* **Base de Datos & Tiempo Real:** Supabase JS SDK (PostgreSQL, Auth y Realtime).

### Árbol de Carpetas:
```text
taxiamigo/
├── public/
│   ├── icon.svg                     # Icono oficial en alta resolución
│   ├── manifest.json                # Manifiesto PWA para instalación en Android/iOS
│   └── sw.js                        # Service Worker para funcionamiento offline y caché
├── src/
│   ├── components/
│   │   ├── NavigationHeader.tsx     # Barra superior con selector de roles y simuladores
│   │   ├── SupabaseConfigModal.tsx  # Panel de estado y credenciales de la base de datos
│   │   └── ...
│   ├── context/
│   │   └── TaxiContext.tsx          # Motor global de estado, geolocalización, despacho y sonidos
│   ├── dashboard/
│   │   ├── admin/                   # Módulo de Administración (Conductores, Autos, Saldos)
│   │   │   ├── AdminView.tsx
│   │   │   └── components/          # Modales de alta, edición y vinculación de unidades
│   │   └── callcenter/              # Módulo de Despacho y Operador de Radio
│   │       ├── CallCenterView.tsx   # Formulario de llamadas, cotizador y cola de viajes
│   │       └── FleetMap.tsx         # Mapa interactivo de la flota en tiempo real
│   ├── data/
│   │   └── mockDatabase.ts          # Datos iniciales y fallback de prueba
│   ├── pwa/
│   │   ├── PwaRoot.tsx              # Contenedor móvil con soporte de vista standalone / simulador
│   │   └── components/              # Volante virtual, estados, taxímetro, SOS y fotos de equipaje
│   ├── services/
│   │   ├── osmGeocoding.ts          # Búsqueda de calles y coordenadas vía OpenStreetMap
│   │   ├── soundEffects.ts          # Alertas acústicas sintetizadas en tiempo real
│   │   ├── supabaseClient.ts        # Inicializador del cliente Supabase
│   │   └── supabaseSchema.ts        # Schema SQL completo e instrucciones de base de datos
│   └── types/
│       └── index.ts                 # Interfaces TypeScript del sistema
├── vercel.json                      # Configuración de despliegue SPA para Vercel
├── package.json                     # Dependencias y scripts de construcción
└── vite.config.ts                   # Configuración del bundler Vite
```

---

## 3. Módulos y Funcionamiento

### 1. Portal Público / Landing Page
* **Afiliación de Conductores:** Formulario directo donde un chofer registra su Nombre, Teléfono, Vehículo, Placas y su **PIN de 4 dígitos**. El sistema le otorga **7 días de saldo promocional** y lo habilita de inmediato para trabajar.
* **Acceso / Iniciar Sesión:** Ventana modal inteligente con dos pestañas:
  * **Conductor:** Ingreso ultra-sencillo con **Número Económico (Eco)** y **PIN** (diseñado para evitar la fricción de correos largos en la calle).
  * **Central / Admin:** Ingreso corporativo con **Correo Electrónico** y **Contraseña**.

### 2. PWA Móvil del Conductor
* **Volante de Control de Estados:** Botones táctiles grandes para alternar entre:
  * 🟢 **Libre:** Listo para recibir viajes de la base.
  * 🟡 **En Camino:** Dirigiéndose a recoger al cliente con cálculo de ruta.
  * 🟣 **A Bordo:** Pasajero en el auto con taxímetro en vivo.
  * 🔴 **Fuera de Servicio:** Pausa para descanso o recarga de combustible.
* **Recepción de Servicios:** Alerta sonora envolvente, tarjeta con origen/destino y **cronómetro de cuenta regresiva de 20 segundos** para aceptar o rechazar.
* **Seguridad & Auxilio SOS:** Botón de pánico que envía la ubicación GPS exacta a la central al instante.
* **Registro Fotográfico:** Captura de fotos de equipaje olvidado o incidentes para auditoría de la base.

### 3. Call Center (Consola de Despacho)
* **Captura Telefónica Rápida:** Búsqueda autocompletable de calles y colonias con OSM.
* **Asignación Inteligente:** Selección de la unidad libre más cercana o asignación manual directa.
* **Mensajería de Radio:** Envío de boletines operativos y avisos urgentes a todas las unidades o a un chofer específico.

### 4. Administración & Control de Saldos
* **Gestión de Flota:** Vinculación de choferes con vehículos (modelo, placas, año y vigencia de licencia).
* **Caja y Prepago:** Recargas de saldo por días (ej. 7, 15 o 30 días). Si el saldo de un conductor llega a 0 días, su PWA se bloquea automáticamente hasta que acuda a la base a renovar.

---

## 4. Programa de Pruebas Sugeridas para el Cliente (Testing Beta)

Para evaluar la plataforma de forma completa, se sugiere realizar las siguientes **6 pruebas prácticas** utilizando dos dispositivos en simultáneo (una PC y un teléfono móvil):

```
┌────────────────────────────────────────────────────────┐
│                   DISPOSITIVO A (PC)                   │
│             Pantalla: Call Center / Admin              │
└───────────────────────────┬────────────────────────────┘
                            │  Comunicación en Tiempo Real
┌───────────────────────────┴────────────────────────────┐
│                DISPOSITIVO B (MÓVIL)                   │
│                PWA Conductor (Eco-14)                  │
└────────────────────────────────────────────────────────┘
```

---

### 🧪 Prueba 1: Instalación de la PWA en el Celular
1. En el teléfono móvil, abrir el navegador (Safari en iPhone o Chrome en Android).
2. Entrar al enlace de la aplicación.
3. En el menú del navegador, seleccionar **"Agregar a Pantalla de Inicio"** (o *"Instalar App"*).
4. **Resultado esperado:** Se crea el icono de **Taxi Amigo** en el teléfono y abre en pantalla completa sin barra de navegación, funcionando como una app nativa.

---

### 🧪 Prueba 2: Inicio de Sesión del Conductor
1. Abrir la PWA en el celular y hacer clic en **`Iniciar Sesión`**.
2. Seleccionar la pestaña **`🚕 Soy Conductor`**.
3. Ingresar:
   * **Número Económico (Eco):** `14`
   * **PIN:** `1234`
4. Presionar **`Ingresar a mi Volante PWA`**.
5. **Resultado esperado:** Se abre la cabina de conductor a nombre de *Roberto Gómez Morales* mostrando el mapa, estado "Libre" y 18 días de saldo activo.

---

### 🧪 Prueba 3: Despacho de Viaje en Vivo (Flujo Extremo a Extremo)
1. **En la PC (Central de Despacho):**
   * Ir a la pestaña **`🎧 Call Center (Despacho)`**.
   * Presionar el botón superior **`⚡ Simular Asignación`** (o llenar los datos de un pasajero y presionar *Despachar* asignándolo al Eco 14).
2. **En el Celular (PWA Conductor):**
   * Sonará la alarma acústica de viaje entrante y aparecerá la tarjeta del pasajero con un cronómetro de 20 segundos.
   * Presionar **`Aceptar Servicio`**.
3. **Completar las etapas del viaje:**
   * Presionar **`Llegué al Punto`** (el estado cambia a *En Camino*).
   * Presionar **`Pasajero a Bordo`** (inicia el taxímetro digital).
   * Presionar **`Finalizar Viaje y Cobrar`**.
4. **Resultado esperado:** El servicio se guarda en el historial de ambos lados y el taxi vuelve a quedar "Libre" en el mapa.

---

### 🧪 Prueba 4: Botón de Pánico Satelital (SOS)
1. En el celular del conductor, presionar el botón rojo **`🚨 SOS Pánico`** y confirmar la alerta.
2. **En la PC:**
   * Aparecerá una notificación de emergencia crítica en la barra superior con el indicador de auxilio parpadeante.
   * La central puede ubicar las coordenadas exactas de la unidad en peligro y marcar el reporte como atendido.

---

### 🧪 Prueba 5: Alta de un Nuevo Conductor en la Base
1. En la PC, ir a **`🛡️ Administración`** ➔ Pestaña **`Conductores`** ➔ Botón **`+ Dar de Alta Conductor`**.
2. Llenar los datos de una unidad nueva:
   * **Nombre:** *Carlos Prueba*
   * **Eco:** `99`
   * **PIN:** `4321`
   * **Saldo inicial:** `10 días`
3. Guardar el conductor.
4. En el celular, cerrar sesión y entrar con **Eco `99`** y **PIN `4321`**.
5. **Resultado esperado:** El nuevo chofer ingresa de inmediato con su ficha personalizada.

---

### 🧪 Prueba 6: Control de Saldo y Bloqueo de Unidad Morosa
1. En la PC (**Administración** ➔ **Control de Saldo & Recargas**), buscar una unidad con 0 días (o presionar el icono de candado para bloquear manualmente).
2. Intentar ingresar a la PWA con ese Eco.
3. **Resultado esperado:** El sistema impide el acceso mostrando una pantalla roja de advertencia: *"Unidad bloqueada por saldo vencido. Favor de acudir a la central a realizar su recarga"*.

---

## 5. Próximos Pasos tras la Aprobación Beta
Una vez que el cliente valide este flujo:
1. **Activar el bloqueo estricto por Login (RBAC):** Se ocultarán los botones públicos de la barra superior para que el ingreso a la central y administración sea forzoso mediante correo y contraseña.
2. **Configuración de Dominio Personalizado:** Conexión de un dominio oficial (ej. `app.taxiamigo.com` o `taxiamigo.mx`).
3. **Carga Masiva de Flotilla:** Importación del padrón real de taxistas, vehículos y concesiones de la empresa.
