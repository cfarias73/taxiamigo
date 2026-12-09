import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export function buildClientReportPdf(): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
  };

  // Top Header Banner (Dark Slate + Amber Accent)
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 42, 'F');
  doc.setFillColor(245, 158, 11); // amber-500
  doc.rect(0, 42, pageWidth, 2.5, 'F');

  // Badge
  doc.setFillColor(245, 158, 11);
  doc.roundedRect(margin, 8, 72, 6, 1.5, 1.5, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('INFORME TECNICO OFICIAL - RONDA 1 Y 2', margin + 3, 12.2);

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('Informe de Ajustes y Correcciones - Prueba Alpha Taxi Amigo', margin, 22);

  // Metadata row
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225); // slate-300
  doc.text(
    'Cliente: Taxi Amigo   |   Fecha: Octubre 2026   |   Estado: Correcciones Completadas y Verificadas (Ronda 1 + Ronda 2)',
    margin,
    29
  );
  doc.setTextColor(251, 191, 36); // amber-400
  doc.text(
    'Proyecto: Plataforma de Despacho Central, PWA Conductor & Panel Administrativo Multi-Sucursal (Supabase Realtime)',
    margin,
    35.5
  );

  y = 52;

  const drawSectionHeader = (title: string, bgRgb: [number, number, number] = [15, 23, 42]) => {
    checkPageBreak(14);
    doc.setFillColor(bgRgb[0], bgRgb[1], bgRgb[2]);
    doc.roundedRect(margin, y, contentWidth, 8.5, 1.5, 1.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(title, margin + 4, y + 5.7);
    y += 12.5;
  };

  const drawCard = (
    title: string,
    badge: string,
    badgeColor: [number, number, number],
    items: { label?: string; text: string }[]
  ) => {
    // Estimate height first
    doc.setFontSize(8.8);
    let estimatedH = 12;
    const processedItems: { label?: string; lines: string[] }[] = [];

    for (const item of items) {
      const prefix = item.label ? `${item.label} ` : '';
      const lines = doc.splitTextToSize(`${prefix}${item.text}`, contentWidth - 10);
      processedItems.push({ label: item.label, lines });
      estimatedH += lines.length * 4.2 + 2;
    }

    checkPageBreak(estimatedH + 4);

    // Card Background & Border
    doc.setFillColor(248, 250, 252); // slate-50
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.roundedRect(margin, y, contentWidth, estimatedH, 2, 2, 'FD');

    // Left accent strip
    doc.setFillColor(badgeColor[0], badgeColor[1], badgeColor[2]);
    doc.rect(margin, y + 1.5, 1.8, estimatedH - 3, 'F');

    // Card Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin + 5, y + 6.5);

    // Status Badge on right
    const badgeWidth = doc.getTextWidth(badge) + 6;
    doc.setFillColor(badgeColor[0], badgeColor[1], badgeColor[2]);
    doc.roundedRect(margin + contentWidth - badgeWidth - 4, y + 2.5, badgeWidth, 5.2, 1.2, 1.2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7.2);
    doc.text(badge, margin + contentWidth - badgeWidth - 1, y + 6.1);

    let innerY = y + 12;
    for (const pItem of processedItems) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.6);
      doc.setTextColor(51, 65, 85); // slate-700

      for (let i = 0; i < pItem.lines.length; i++) {
        const lineText = pItem.lines[i];
        if (i === 0 && pItem.label) {
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(15, 23, 42);
          doc.text(pItem.label, margin + 5, innerY);
          const labelW = doc.getTextWidth(`${pItem.label} `);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(51, 65, 85);
          const restOfFirstLine = lineText.substring(pItem.label.length).trimStart();
          doc.text(restOfFirstLine, margin + 5 + labelW, innerY);
        } else {
          doc.text(lineText, margin + 5, innerY);
        }
        innerY += 4.2;
      }
      innerY += 1.6;
    }

    y += estimatedH + 4;
  };

  // Executive Summary
  drawSectionHeader('1. Resumen Ejecutivo');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const summaryLines = doc.splitTextToSize(
    'A partir de las observaciones recopiladas en los documentos de retroalimentacion de la Prueba Alpha (Ronda 1 y Ronda 2 - "PRUEBA Y COMENTARIOS N 2"), se llevaron a cabo los desarrollos, correcciones de interfaz, optimizaciones de sincronizacion en tiempo real con Supabase y guias operativas. Este documento consolida punto por punto todas las soluciones verificadas.',
    contentWidth
  );
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 4.5 + 4;

  // SECTION 2: RONDA 2 (Highlighted first for immediate visibility)
  drawSectionHeader('2. Ronda 2 de Pruebas y Comentarios ("PRUEBA Y COMENTARIOS N 2")', [180, 83, 9]); // amber-700

  drawCard(
    'A. Impacto del Proyecto Supabase en Pausa y Sincronizacion Realtime PC <-> Celular (Pruebas 2 y 3)',
    'SUPABASE REALTIME',
    [37, 99, 235],
    [
      {
        label: 'Observacion (Pruebas 2 y 3):',
        text: 'En la Prueba 2 el cliente dio de alta en su PC al conductor Luis Alan Rodriguez (Eco-10153, Tel. 228 1590922, Chevrolet BEAT 2021) y al intentar loguearse desde el telefono fisico Motorola Moto e20 recibio "No se encontro ningun conductor registrado con el Eco 10153". En la Prueba 3 el despacho manual funciono entre pestanas de la misma PC pero no sono en el telefono fisico.',
      },
      {
        label: 'Causa Raiz (Supabase en Pausa):',
        text: 'Durante las pruebas, el proyecto de Supabase se encontraba en estado de PAUSA por inactividad. Cuando Supabase esta pausado, la aplicacion opera en Modo Respaldo Local (localStorage del navegador), cuya memoria pertenece exclusivamente a la PC y no puede ser leida por un celular externo.',
      },
      {
        label: 'Solucion 1 (Sincronizacion Cloud + Realtime):',
        text: 'Se conectaron las tablas public.drivers, public.services y public.internal_messages mediante canales Supabase Realtime (postgres_changes). Con Supabase activo, cualquier alta de conductor en PC, recarga, bloqueo o despacho manual se transmite en menos de 1 segundo por Internet al celular del chofer, disparando la sirena satelital y el cronometro de 20 segundos.',
      },
      {
        label: 'Solucion 2 (Pre-carga Oficial de Eco-10153):',
        text: 'Se incorporo de forma nativa en la base inicial a la unidad Eco-10153 (Luis Alan Rodriguez | Tel. 228 1590922 | Chevrolet BEAT 2021 Placas A-311-TY | 7 dias de saldo | PIN 1234) para que pueda iniciar sesion desde cualquier celular de inmediato.',
      },
    ]
  );

  drawCard(
    'B.1 Prueba 1: Instalacion de Icono PWA en Motorola Moto e20 (Android 11 Go Edition - 2.0 GB RAM)',
    'EXPLICACION SO + UI',
    [5, 150, 105],
    [
      {
        label: 'Observacion del Cliente:',
        text: 'En el telefono Motorola Moto e20 con Android 11 (2 GB RAM), no aparecio un banner automatico de instalacion y en el menu de Chrome figura "Agregar a la pantalla principal".',
      },
      {
        label: 'Explicacion del Sistema Operativo (No es error de la App):',
        text: 'El Motorola Moto e20 cuenta con 2.0 GB de RAM y opera con Android 11 (Go Edition). Por diseno de Google en Android Go, Chrome desactiva los avisos emergentes automaticos (beforeinstallprompt) para ahorrar memoria RAM y utiliza la opcion "Agregar a la pantalla principal" dentro del menu de 3 puntos (esquina superior derecha de Chrome) para colocar el icono oficial de Taxi Amigo en el escritorio.',
      },
      {
        label: 'Mejora Implementada en la App:',
        text: 'El boton interno "Instalar App" ahora permanece SIEMPRE VISIBLE en la barra superior y en el menu del conductor, y al tocarlo abre una guia visual paso a paso especifica para telefonos Android 11 Go (Motorola Moto e20) y iPhone.',
      },
    ]
  );

  drawCard(
    'B.2 Prueba 4: Columna "Ruta Satelital / Ver Ruta" en el Historial de Viajes',
    'CACHE ACTUALIZADO v3',
    [5, 150, 105],
    [
      {
        label: 'Observacion del Cliente:',
        text: 'En la captura enviada de la tabla "Historico General de Viajes", solo se observaban 6 columnas y no aparecia el boton "Ver Ruta".',
      },
      {
        label: 'Explicacion y Solucion:',
        text: 'La 7a columna ("Ruta Satelital") y el boton "Ver Ruta" ya estaban programados, pero el navegador de la PC mostraba la version en cache del Service Worker anterior (taxi-amigo-v1). Se actualizo el Service Worker a taxi-amigo-v3 para purgar automaticamente la cache antigua.',
      },
      {
        label: 'Donde encontrarlo:',
        text: 'Ir a la pestana superior "Administracion & Saldo" -> sub-pestana "Historial de Servicios" -> en la 7a columna a la derecha ("Ruta Satelital") hacer clic en el boton ambar "Ver Ruta" sobre los folios AM-4815 o AM-4816.',
      },
    ]
  );

  drawCard(
    'B.3 Prueba 5 (Parte 2): Ubicacion del "Perfil Maestro Multi-Sucursal" y "Mensaje a Chofer" en Mapa',
    'MEJORA VISUAL DIRECTA',
    [5, 150, 105],
    [
      {
        label: 'Observacion del Cliente:',
        text: 'El cliente reporto no visualizar el Perfil Maestro ni el boton para enviar mensaje al chofer al tocar la unidad en el mapa (en su captura se observa la burbuja blanca sobre la Unidad Eco-10153).',
      },
      {
        label: 'Solucion 1 (Boton DENTRO de la Burbuja Blanca del Mapa):',
        text: 'Anteriormente el boton estaba en la barra oscura inferior del mapa. Ahora se integro un boton azul destacado "Enviar Mensaje a Chofer" DIRECTAMENTE DENTRO de la burbuja blanca emergente al tocar cualquier taxi en el mapa.',
      },
      {
        label: 'Solucion 2 (Barra Visible de Perfil Maestro Multi-Sucursal):',
        text: 'Se hizo siempre visible el selector de sucursales en el encabezado superior y ademas se agrego una barra dedicada de ancho completo arriba del Call Center con botones directos: "Todas (Perfil Maestro)", "Xalapa (XAL)", "Veracruz (VER)" y "Puebla (PUE)".',
      },
    ]
  );

  drawCard(
    'C. Prueba 5 (Parte 1): Umbral de 7 Digitos en Autocompletado de Directorio Telefonico',
    'AJUSTE TECNICO APLICADO',
    [217, 119, 6],
    [
      {
        label: 'Observacion del Cliente:',
        text: 'El autocompletado de domicilios frecuentes se activaba desde los primeros digitos (ej. 22815), lo cual en una ciudad donde todos los telefonos inician con la misma clave LADA de 3 digitos (228 en Xalapa) desplegaria cientos de numeros antes de terminar de escribir.',
      },
      {
        label: 'Solucion Implementada:',
        text: 'Se configuro el disparador automatico para que SOLO despliegue sugerencias cuando el operador haya capturado al menos 7 digitos numericos (cleanClientPhone.length >= 7), es decir, superada la LADA (3 digitos) + 4 digitos locales. Mientras escribe entre 1 y 6 digitos aparece un indicador discreto de LADA detectada, y el boton manual "Ver Domicilios" permanece disponible en todo momento.',
      },
    ]
  );

  // SECTION 3: RONDA 1 RESUMEN
  drawSectionHeader('3. Resumen de Correcciones Previas (Ronda 1 - Puntos 1 al 7)');

  drawCard(
    'Puntos 1 al 4: Iconos PNG Android 11, Asignacion Manual con Alarma, Login Flexible y Bloqueo por Saldo 0',
    'VERIFICADO RONDA 1',
    [15, 23, 42],
    [
      {
        label: '1. Iconos PNG PWA (/icon-192.png y /icon-512.png):',
        text: 'Se reemplazaron iconos SVG por mapas de bits PNG oficiales con soporte maskable y apple-touch-icon para compatibilidad con instaladores WebAPK en Android 11 o inferiores.',
      },
      {
        label: '2. Asignacion Manual y Sirena Satelital:',
        text: 'Se anadio selector directo de unidad tanto en el formulario de captura de llamada como en cada tarjeta de la Cola de Pendientes, disparando la sirena (playTripAlert) y el cronometro de 20 segundos.',
      },
      {
        label: '3. Login Flexible de Economico + PIN:',
        text: 'El buscador limpia prefijos ("Eco-", "Unidad", "#") permitiendo ingresar solo "10153", "14" o "07" con PIN personal (por defecto 1234).',
      },
      {
        label: '4. Pantalla Roja de Unidad Bloqueada por Saldo Vencido (Eco-07):',
        text: 'Al ingresar con una unidad con 0 dias de saldo (ej. Eco-07), despliega la alerta roja de alta visibilidad "UNIDAD BLOQUEADA POR SALDO VENCIDO (0 DIAS)" con boton de acceso a recargas.',
      },
    ]
  );

  drawCard(
    'Puntos 5 al 7: Turnos Personalizados, Trazado de Ruta GPS, Radio Directo y Multi-Sucursal',
    'VERIFICADO RONDA 1',
    [15, 23, 42],
    [
      {
        label: '5. Turnos Personalizados de Operadores:',
        text: 'Se habilito la opcion de horario "Personalizado" con campo de texto libre en el catalogo de operadores de Call Center.',
      },
      {
        label: '6. Trazado de Ruta Satelital (GPS Route Trace):',
        text: 'Modal interactivo Leaflet (ServiceRouteModal) con marcadores de Origen (A), Destino (B), polilinea GPS del recorrido y ficha tecnica del viaje.',
      },
      {
        label: '7. Mensaje Radio Directo, Directorio Historico y Perfil Maestro:',
        text: 'Transmision de mensajes privados a cabina desde el mapa, boton "Ver Domicilios" por telefono del cliente y filtro global multi-sucursal (Todas, Xalapa, Veracruz, Puebla).',
      },
    ]
  );

  // SECTION 4: VERIFICATION TABLE
  drawSectionHeader('4. Tabla Resumen de Verificacion (Ronda 1 + Ronda 2)');

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['Punto Reportado', 'Clasificacion', 'Estado', 'Solucion / Explicacion Implementada']],
    body: [
      [
        'Prueba 1: Icono PWA en Moto e20 (Android 11 Go)',
        'Comportamiento SO + Mejora UI',
        'RESUELTO',
        'Android 11 Go (2GB RAM) usa "Agregar a la pantalla principal" en el menu de Chrome. Se anadio boton permanente "Instalar App" con guia paso a paso.',
      ],
      [
        'Prueba 2: Alta de Eco-10153 en PC y Login en Celular',
        'Supabase en Pausa + Sync Cloud',
        'RESUELTO',
        'Se pre-cargo Eco-10153 (Luis Alan Rodriguez) y se activo sincronizacion en la nube con Supabase para que altas en PC aparezcan al instante en moviles.',
      ],
      [
        'Prueba 3: Despacho Manual en Vivo PC -> Celular',
        'Supabase Realtime',
        'RESUELTO',
        'Se habilito el canal taxi-amigo-realtime en Supabase para disparar alerta, sirena y cronometro de 20s entre PC y celulares fisicos.',
      ],
      [
        'Prueba 4: Columna "Ver Ruta" en Historial',
        'Cache de Navegador (sw.js)',
        'RESUELTO',
        'Se actualizo el Service Worker a taxi-amigo-v3 para purgar cache antigua y mostrar siempre la 7a columna "Ruta Satelital / Ver Ruta".',
      ],
      [
        'Prueba 5A: Autocompletado Telefono tras LADA',
        'Ajuste Tecnico Solicitado',
        'RESUELTO',
        'El autocompletado ahora espera a tener 7+ digitos capturados para no saturar con la misma clave LADA (228).',
      ],
      [
        'Prueba 5B: Perfil Maestro y Mensaje en Mapa',
        'Guia Ubicacion + Mejora UI',
        'RESUELTO',
        'Se incluyo el boton "Enviar Mensaje a Chofer" dentro de la burbuja blanca del mapa y una barra visible de Perfil Maestro Multi-Sucursal.',
      ],
    ],
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: 2.8,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.2,
    },
    columnStyles: {
      0: { cellWidth: 42, fontStyle: 'bold' },
      1: { cellWidth: 34 },
      2: { cellWidth: 22, fontStyle: 'bold', textColor: [5, 150, 105], halign: 'center' },
      3: { cellWidth: 'auto' },
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  // SECTION 5: STEP BY STEP RE-TEST GUIDE
  drawSectionHeader('5. Guia Paso a Paso para Re-Test del Cliente (Ronda 2)', [5, 150, 105]);

  const steps = [
    {
      label: 'Paso 1. Verificar Supabase Activo:',
      text: 'Con el proyecto activo en Supabase y el script SQL ejecutado, observar en la barra superior de Taxi Amigo el indicador verde "Supabase" y el badge "Sync Realtime Activo" en Call Center.',
    },
    {
      label: 'Paso 2. Login inmediato de Eco-10153 (Luis Alan Rodriguez):',
      text: 'En el celular Motorola Moto e20, abrir la PWA e ingresar el economico 10153 y PIN 1234. Ingresara directamente a la cabina de Luis Alan Rodriguez (Chevrolet BEAT 2021 - 7 dias de saldo).',
    },
    {
      label: 'Paso 3. Probar Umbral de 7 Digitos en Telefono (Call Center):',
      text: 'Escribir en Telefono del Pasajero "22815" (5 digitos): verificar que NO satura con sugerencias. Completar hasta "2281590" (7 digitos): verificar que aparece automaticamente el domicilio frecuente en Xalapa.',
    },
    {
      label: 'Paso 4. Probar "Enviar Mensaje a Chofer" en la Burbuja Blanca del Mapa:',
      text: 'En el mapa del Call Center, hacer clic sobre el icono circular de cualquier unidad (ej. 10153 o 14) y pulsar el boton azul "Enviar Mensaje a Chofer" dentro del recuadro blanco emergente.',
    },
    {
      label: 'Paso 5. Probar "Perfil Maestro Multi-Sucursal" y "Ver Ruta":',
      text: 'Alternar entre Todas (Perfil Maestro), Xalapa, Veracruz y Puebla en la barra superior del Call Center. Luego ir a Administracion & Saldo -> Historial de Servicios -> 7a columna "Ruta Satelital" -> clic en "Ver Ruta".',
    },
  ];

  drawCard('Lista de Verificacion Rapida para el Cliente', 'GUIA RE-TEST', [5, 150, 105], steps);

  // Page Numbers & Footer on all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 11, pageWidth - margin, pageHeight - 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Taxi Amigo - Informe Oficial de Ajustes y Correcciones (Prueba Alpha Ronda 1 y Ronda 2)',
      margin,
      pageHeight - 6.5
    );
    doc.text(`Pagina ${i} de ${totalPages}`, pageWidth - margin - 22, pageHeight - 6.5);
  }

  return doc;
}

export function downloadClientReportPdf(): void {
  const doc = buildClientReportPdf();
  doc.save('INFORME_AJUSTES_PRUEBA_ALPHA_TAXI_AMIGO.pdf');
}
