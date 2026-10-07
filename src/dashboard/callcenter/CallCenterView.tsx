import React, { useState } from 'react';
import { 
  PhoneCall, 
  MapPin, 
  User, 
  Send, 
  Clock, 
  DollarSign, 
  Sparkles, 
  Check, 
  X, 
  Car, 
  Calendar, 
  Bookmark, 
  Search, 
  AlertCircle,
  Radio,
  AirVent,
  MessageSquare,
  Navigation,
  RefreshCw,
  Plus,
  Compass,
  LocateFixed
} from 'lucide-react';
import { useTaxi } from '../../context/TaxiContext';
import { FleetMap } from './FleetMap';
import { FrequentAddress, Service } from '../../types';
import { searchAddressOSM, reverseGeocodeOSM, GeocodingResult } from '../../services/osmGeocoding';

export const CallCenterView: React.FC = () => {
  const { 
    services, 
    drivers, 
    frequentAddresses, 
    createPhoneRequest, 
    autoAssignService,
    manualAssignService,
    cancelService,
    sendInternalMessage,
    currentUser,
    simulateNewCustomerCall,
    userLocation,
    requestUserLocation
  } = useTaxi();

  // Form State
  const [clientPhone, setClientPhone] = useState('');
  const [clientName, setClientName] = useState('');
  const [originAddress, setOriginAddress] = useState('');
  const [originCoords, setOriginCoords] = useState<{ lat: number; lng: number }>({ lat: 19.4326, lng: -99.1332 });
  const [originBetween, setOriginBetween] = useState('');
  const [destinationAddress, setDestinationAddress] = useState('');
  const [destinationCoords, setDestinationCoords] = useState<{ lat: number; lng: number } | undefined>(undefined);
  const [zone, setZone] = useState('Centro - Juárez / Cuauhtémoc');
  const [fareEstimated, setFareEstimated] = useState<number>(75);
  const [notes, setNotes] = useState('');
  const [requiresAC, setRequiresAC] = useState(false);
  const [saveAsFrequent, setSaveAsFrequent] = useState(false);
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledDateTime, setScheduledDateTime] = useState('');

  // OSM Search state
  const [originOsmResults, setOriginOsmResults] = useState<GeocodingResult[]>([]);
  const [destOsmResults, setDestOsmResults] = useState<GeocodingResult[]>([]);
  const [isSearchingOrigin, setIsSearchingOrigin] = useState(false);
  const [isSearchingDest, setIsSearchingDest] = useState(false);

  // UI Control states
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null);
  const [cancelModalService, setCancelModalService] = useState<Service | null>(null);
  const [cancelReason, setCancelReason] = useState('Cliente canceló por tiempo');
  const [broadcastModalOpen, setBroadcastModalOpen] = useState(false);
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastSubject, setBroadcastSubject] = useState('Aviso Operativo de Central');
  const [broadcastUrgent, setBroadcastUrgent] = useState(false);
  const [createdFeedback, setCreatedFeedback] = useState<string | null>(null);

  // Search OSM for Origin
  const handleSearchOriginOSM = async () => {
    if (!originAddress || originAddress.length < 3) return;
    setIsSearchingOrigin(true);
    const res = await searchAddressOSM(originAddress);
    setOriginOsmResults(res);
    setIsSearchingOrigin(false);
  };

  const handleSelectOriginOSM = (res: GeocodingResult) => {
    setOriginAddress(res.display_name);
    setOriginCoords({ lat: parseFloat(res.lat), lng: parseFloat(res.lon) });
    setOriginOsmResults([]);
  };

  // Search OSM for Destination
  const handleSearchDestOSM = async () => {
    if (!destinationAddress || destinationAddress.length < 3) return;
    setIsSearchingDest(true);
    const res = await searchAddressOSM(destinationAddress);
    setDestOsmResults(res);
    setIsSearchingDest(false);
  };

  const handleSelectDestOSM = (res: GeocodingResult) => {
    setDestinationAddress(res.display_name);
    setDestinationCoords({ lat: parseFloat(res.lat), lng: parseFloat(res.lon) });
    setDestOsmResults([]);
  };

  // Get current real GPS location for Origin
  const handleUseCurrentLocation = async () => {
    setIsSearchingOrigin(true);
    let coords = userLocation;
    if (!coords) {
      coords = await requestUserLocation();
    }
    if (coords) {
      setOriginCoords({ lat: coords.lat, lng: coords.lng });
      const address = await reverseGeocodeOSM(coords.lat, coords.lng);
      setOriginAddress(address);
    } else {
      alert('Por favor concede permiso de ubicación GPS en tu navegador.');
    }
    setIsSearchingOrigin(false);
  };

  // Filter frequent addresses by phone match
  const matchingFrequentAddresses = frequentAddresses.filter(f => 
    clientPhone.length > 2 && f.client_phone.includes(clientPhone)
  );

  const handleSelectFrequent = (item: FrequentAddress) => {
    setClientPhone(item.client_phone);
    setClientName(item.client_name);
    setOriginAddress(item.address);
    setOriginBetween(item.between_streets);
    setZone('Centro - Juárez / Cuauhtémoc');
    setFareEstimated(85);
    if (item.reference) setNotes(item.reference);
  };

  const handleCreateService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!originAddress || !clientName) {
      alert('Por favor completa al menos el nombre del cliente y la dirección de origen.');
      return;
    }

    const newService = createPhoneRequest({
      client_name: clientName,
      client_phone: clientPhone || '55-0000-0000',
      origin_address: originAddress,
      origin_between_streets: originBetween || 'Calles aledañas',
      destination_address: destinationAddress || undefined,
      zone,
      fare_estimated: fareEstimated,
      notes: notes || undefined,
      saveAsFrequent,
      frequentLabel: 'Trabajo / Frecuente',
    });

    setCreatedFeedback(`¡Servicio Folio ${newService.folio} creado con éxito!`);
    setTimeout(() => setCreatedFeedback(null), 3000);

    // Reset Form
    setClientPhone('');
    setClientName('');
    setOriginAddress('');
    setOriginBetween('');
    setDestinationAddress('');
    setNotes('');
    setIsScheduled(false);
    setScheduledDateTime('');
  };

  const handleAutoAssign = (serviceId: string) => {
    const res = autoAssignService(serviceId);
    if (!res.success) {
      alert(res.message);
    }
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMessage) return;

    sendInternalMessage({
      recipient_type: 'all',
      subject: broadcastSubject,
      message: broadcastMessage,
      is_urgent: broadcastUrgent,
    });

    setBroadcastMessage('');
    setBroadcastModalOpen(false);
    alert('Mensaje transmitido a todas las unidades activas.');
  };

  const pendingServices = services.filter(s => s.status === 'solicitado' || s.status === 'asignado');
  const activeServices = services.filter(s => ['en_camino', 'a_bordo'].includes(s.status));
  const scheduledServices = services.filter(s => s.status === 'agendado');

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Top Header & Simulation Trigger Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-4 rounded-3xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black text-xl shadow-md">
            🎧
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-white">CONSOLA DE DESPACHO &amp; CALL CENTER</h1>
              <span className="bg-emerald-950 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-800">
                En Vivo
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Operador activo: <strong className="text-amber-400">{currentUser?.name || 'Operador en Turno'}</strong> • Registro rápido de llamadas y asignación inteligente
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={simulateNewCustomerCall}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-400/40 text-xs font-bold transition flex items-center gap-1.5 shadow"
          >
            <PhoneCall className="w-4 h-4 animate-bounce" />
            <span>Simular Llamada Entrante</span>
          </button>

          <button
            onClick={() => setBroadcastModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Mensaje General</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Column (Capture Form) & Right Column (Interactive Fleet Map & Queues) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN (5 cols): Rapid Capture Form */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl relative overflow-hidden">
            <div className="taxi-checker-band absolute top-0 inset-x-0" />

            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mt-2 mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-400/20 text-amber-400">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-white">Captura Rápida de Llamada</h2>
                  <p className="text-[10px] text-slate-400">Atención a pasajero y cotización</p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-amber-400 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800">
                Nuevo Viaje
              </span>
            </div>

            {createdFeedback && (
              <div className="mb-4 p-3 rounded-2xl bg-emerald-950/80 border border-emerald-500 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>{createdFeedback}</span>
              </div>
            )}

            <form onSubmit={handleCreateService} className="space-y-3.5 text-left">
              {/* Phone & Frequent Address Autocomplete Bar */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Teléfono del Pasajero (Búsqueda automática):
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={clientPhone}
                    onChange={e => setClientPhone(e.target.value)}
                    placeholder="Ej. 55-1234-5678"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                  />
                  <Search className="w-4 h-4 text-slate-500 absolute right-3 top-2.5" />
                </div>

                {/* Frequent Addresses Dropdown Suggestions */}
                {matchingFrequentAddresses.length > 0 && (
                  <div className="mt-1.5 p-2 bg-slate-950 border border-amber-500/40 rounded-xl space-y-1 shadow-lg">
                    <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block px-1">
                      ⭐ Domicilios Frecuentes Encontrados:
                    </span>
                    {matchingFrequentAddresses.map(fa => (
                      <button
                        key={fa.id}
                        type="button"
                        onClick={() => handleSelectFrequent(fa)}
                        className="w-full text-left p-1.5 rounded-lg hover:bg-slate-900 flex items-center justify-between text-xs transition"
                      >
                        <div className="overflow-hidden">
                          <span className="font-bold text-white block truncate">{fa.address}</span>
                          <span className="text-[10px] text-slate-400">{fa.client_name} ({fa.label})</span>
                        </div>
                        <span className="text-[10px] font-mono text-emerald-400 font-bold shrink-0 ml-2">
                          Usado {fa.times_used} veces
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Client Name */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Nombre del Cliente / Solicitante:
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={e => setClientName(e.target.value)}
                  placeholder="Ej. Sra. Guadalupe Mendoza"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Origin Address & Between Streets */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-300">
                      Dirección de Origen (Calle y Número):
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleUseCurrentLocation}
                        className="text-[10px] text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800"
                        title="Usar mi posición GPS actual"
                      >
                        <LocateFixed className="w-3 h-3" />
                        <span>Mi GPS</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleSearchOriginOSM}
                        className="text-[10px] text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1"
                      >
                        <MapPin className="w-3 h-3" />
                        <span>{isSearchingOrigin ? 'Buscando...' : 'Buscar OSM'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={originAddress}
                      onChange={e => setOriginAddress(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSearchOriginOSM();
                        }
                      }}
                      placeholder="Ej. Calle Havre 28, Col. Juárez"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  {/* OSM Origin Suggestions */}
                  {originOsmResults.length > 0 && (
                    <div className="mt-1.5 p-1.5 bg-slate-950 border border-amber-400/50 rounded-xl space-y-1 shadow-2xl max-h-40 overflow-y-auto">
                      <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider block px-1">
                        📍 Ubicaciones encontradas en OpenStreetMap:
                      </span>
                      {originOsmResults.map(item => (
                        <button
                          key={item.place_id}
                          type="button"
                          onClick={() => handleSelectOriginOSM(item)}
                          className="w-full text-left p-1.5 rounded-lg hover:bg-slate-900 flex items-start gap-1.5 text-xs text-slate-200 transition"
                        >
                          <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <span className="truncate">{item.display_name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    Entre Calles (Cruces de referencia):
                  </label>
                  <input
                    type="text"
                    value={originBetween}
                    onChange={e => setOriginBetween(e.target.value)}
                    placeholder="Ej. Entre Londres y Liverpool"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Destination Address */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-300">
                    Dirección de Destino (Opcional):
                  </label>
                  <button
                    type="button"
                    onClick={handleSearchDestOSM}
                    className="text-[10px] text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1"
                  >
                    <Compass className="w-3 h-3" />
                    <span>{isSearchingDest ? 'Buscando...' : 'Buscar en OSM'}</span>
                  </button>
                </div>

                <input
                  type="text"
                  value={destinationAddress}
                  onChange={e => setDestinationAddress(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSearchDestOSM();
                    }
                  }}
                  placeholder="Ej. Terminal 2 Aeropuerto CDMX"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />

                {/* OSM Dest Suggestions */}
                {destOsmResults.length > 0 && (
                  <div className="mt-1.5 p-1.5 bg-slate-950 border border-amber-400/50 rounded-xl space-y-1 shadow-2xl max-h-40 overflow-y-auto">
                    <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider block px-1">
                      🏁 Destinos sugeridos OpenStreetMap:
                    </span>
                    {destOsmResults.map(item => (
                      <button
                        key={item.place_id}
                        type="button"
                        onClick={() => handleSelectDestOSM(item)}
                        className="w-full text-left p-1.5 rounded-lg hover:bg-slate-900 flex items-start gap-1.5 text-xs text-slate-200 transition"
                      >
                        <Compass className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span className="truncate">{item.display_name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Zone Selector & Estimated Fare */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Zona Operativa:</label>
                  <select
                    value={zone}
                    onChange={e => setZone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="Centro - Juárez / Cuauhtémoc">Centro - Juárez</option>
                    <option value="Roma - Condesa">Roma - Condesa</option>
                    <option value="Polanco - Anzures">Polanco - Anzures</option>
                    <option value="Del Valle - Narvarte">Del Valle - Narvarte</option>
                    <option value="Coyoacán - Sur">Coyoacán - Sur</option>
                    <option value="Aeropuerto T1 / T2">Aeropuerto T1 / T2</option>
                    <option value="Santa Fe - Cuajimalpa">Santa Fe</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Tarifa Estimada ($):</label>
                  <input
                    type="number"
                    value={fareEstimated}
                    onChange={e => setFareEstimated(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono font-bold text-emerald-400 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Checkboxes: AC & Programmed Service */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <label className="flex items-center gap-2 p-2 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700">
                  <input
                    type="checkbox"
                    checked={requiresAC}
                    onChange={e => setRequiresAC(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-400 focus:ring-0 bg-slate-900 border-slate-700"
                  />
                  <div className="text-[11px] font-bold text-slate-300 flex items-center gap-1">
                    <AirVent className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Requiere A/A</span>
                  </div>
                </label>

                <label className="flex items-center gap-2 p-2 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700">
                  <input
                    type="checkbox"
                    checked={saveAsFrequent}
                    onChange={e => setSaveAsFrequent(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-400 focus:ring-0 bg-slate-900 border-slate-700"
                  />
                  <div className="text-[11px] font-bold text-slate-300 flex items-center gap-1">
                    <Bookmark className="w-3.5 h-3.5 text-amber-400" />
                    <span>Guardar Frecuente</span>
                  </div>
                </label>
              </div>

              {/* Notes */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Notas de Despacho (Equipaje, mascota, indicaciones):
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Ej. Lleva 2 maletas grandes, portón blanco"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full min-h-[50px] rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm uppercase tracking-wider transition active:scale-95 shadow-lg shadow-amber-400/20 flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>DESPACHAR SERVICIO A FLOTA</span>
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN (7 cols): Live Fleet Map & Pending Queue */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Live Interactive Fleet Map */}
          <div className="h-[380px]">
            <FleetMap
              selectedDriverId={selectedDriverId}
              onSelectDriver={d => setSelectedDriverId(d.id)}
            />
          </div>

          {/* 2. Pending Requests Queue */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-400/10 text-amber-400">
                  <Radio className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Cola de Servicios Pendientes</h3>
                  <p className="text-[11px] text-slate-400">Solicitudes en espera de asignación de unidad</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-400 text-xs font-black font-mono border border-amber-400/30">
                {pendingServices.length} pendientes
              </span>
            </div>

            {pendingServices.length === 0 ? (
              <div className="text-center py-8 bg-slate-950/60 rounded-2xl border border-slate-800 p-4">
                <Check className="w-8 h-8 text-emerald-500 mx-auto mb-1" />
                <p className="text-xs font-bold text-slate-300">¡Cola al día! No hay servicios en espera.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingServices.map(service => (
                  <div
                    key={service.id}
                    className="bg-slate-950 p-4 rounded-2xl border border-amber-500/40 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3 text-left"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800">
                          {service.folio}
                        </span>
                        <h4 className="text-sm font-black text-white">{service.client_name}</h4>
                        <span className="text-[10px] text-slate-400 font-mono">({service.client_phone})</span>
                      </div>

                      <div className="flex items-start gap-1.5 text-xs text-slate-300">
                        <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <strong>Origen:</strong> {service.origin_address}
                          <span className="text-slate-400 block text-[11px]">Entre: {service.origin_between_streets}</span>
                        </div>
                      </div>

                      {service.destination_address && (
                        <div className="text-xs text-slate-400">
                          <strong>Destino:</strong> {service.destination_address}
                        </div>
                      )}
                    </div>

                    {/* Assignment Action Buttons */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleAutoAssign(service.id)}
                        className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md transition active:scale-95 flex items-center gap-1.5"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Auto-Asignar</span>
                      </button>

                      <button
                        onClick={() => setCancelModalService(service)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-red-950 hover:text-red-400 text-slate-400 border border-slate-700 transition"
                        title="Cancelar servicio"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. Services in Progress Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
            <h3 className="text-base font-black text-white mb-3">Servicios en Curso Activos</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-[10px] text-slate-400 uppercase font-mono">
                  <tr>
                    <th className="p-2.5 rounded-l-xl">Folio</th>
                    <th className="p-2.5">Unidad</th>
                    <th className="p-2.5">Cliente</th>
                    <th className="p-2.5">Origen</th>
                    <th className="p-2.5">Estatus</th>
                    <th className="p-2.5 rounded-r-xl text-right">Tarifa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {activeServices.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-4 text-slate-500">
                        No hay servicios en ruta actualmente.
                      </td>
                    </tr>
                  ) : (
                    activeServices.map(s => (
                      <tr key={s.id} className="hover:bg-slate-850">
                        <td className="p-2.5 font-mono font-bold text-amber-400">{s.folio}</td>
                        <td className="p-2.5 font-bold text-white">
                          <span className="bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                            Eco-{s.driver_eco}
                          </span>
                        </td>
                        <td className="p-2.5">{s.client_name}</td>
                        <td className="p-2.5 truncate max-w-[150px]">{s.origin_address}</td>
                        <td className="p-2.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            s.status === 'en_camino'
                              ? 'bg-amber-950 text-amber-400 border border-amber-800'
                              : 'bg-purple-950 text-purple-300 border border-purple-800'
                          }`}>
                            {s.status === 'en_camino' ? 'En Camino' : 'Pasajero a Bordo'}
                          </span>
                        </td>
                        <td className="p-2.5 text-right font-mono font-bold text-emerald-400">
                          ${s.fare_estimated} MXN
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Broadcast Message Modal */}
      {broadcastModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-slate-900 rounded-3xl border border-slate-800 p-5 shadow-2xl text-left">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-blue-400" />
                <span>Transmitir Comunicado a Flota</span>
              </h3>
              <button
                onClick={() => setBroadcastModalOpen(false)}
                className="p-1 rounded-lg bg-slate-800 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendBroadcast} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Asunto / Título:</label>
                <input
                  type="text"
                  value={broadcastSubject}
                  onChange={e => setBroadcastSubject(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Mensaje para Conductores:</label>
                <textarea
                  rows={3}
                  required
                  value={broadcastMessage}
                  onChange={e => setBroadcastMessage(e.target.value)}
                  placeholder="Escribe el aviso general..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={broadcastUrgent}
                  onChange={e => setBroadcastUrgent(e.target.checked)}
                  className="w-4 h-4 rounded text-red-600 bg-slate-950 border-slate-800"
                />
                <span className="text-xs font-bold text-red-400">Marcar como URGENTE (Alerta sonora a conductores)</span>
              </label>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBroadcastModalOpen(false)}
                  className="py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow"
                >
                  Transmitir Mensaje
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancel Service Confirmation Modal */}
      {cancelModalService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-sm bg-slate-900 rounded-3xl border border-red-500/50 p-5 shadow-2xl text-left">
            <h3 className="text-base font-black text-white mb-2">Cancelar Servicio {cancelModalService.folio}</h3>
            <p className="text-xs text-slate-300 mb-3">
              Selecciona el motivo de cancelación para registrar en la bitácora:
            </p>

            <select
              value={cancelReason}
              onChange={e => setCancelReason(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white mb-4"
            >
              <option value="Cliente canceló por tiempo de espera">Cliente canceló por tiempo de espera</option>
              <option value="Cliente no se encontró en el domicilio">Cliente no se encontró en el domicilio</option>
              <option value="Unidad no disponible en la zona">Unidad no disponible en la zona</option>
              <option value="Error en captura de dirección">Error en captura de dirección</option>
            </select>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setCancelModalService(null)}
                className="py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
              >
                Volver
              </button>
              <button
                onClick={() => {
                  cancelService(cancelModalService.id, cancelReason);
                  setCancelModalService(null);
                }}
                className="py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow"
              >
                Confirmar Cancelación
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
