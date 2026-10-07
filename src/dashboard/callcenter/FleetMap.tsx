import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { 
  Car, 
  Layers, 
  MapPin, 
  Search, 
  Compass, 
  Plus, 
  Minus, 
  X, 
  Phone, 
  Sparkles,
  ExternalLink,
  Radio,
  Navigation,
  LocateFixed
} from 'lucide-react';
import { useTaxi } from '../../context/TaxiContext';
import { Driver, DriverOperationalStatus } from '../../types';
import { MAP_TILE_PROVIDERS, searchAddressOSM, GeocodingResult } from '../../services/osmGeocoding';

export const FleetMap: React.FC<{
  onSelectDriver?: (driver: Driver) => void;
  selectedDriverId?: string | null;
}> = ({ onSelectDriver, selectedDriverId }) => {
  const { drivers, services, userLocation, locationPermission, requestUserLocation } = useTaxi();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routesLayerRef = useRef<L.LayerGroup | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  const [tileMode, setTileMode] = useState<'dark' | 'osm' | 'hot'>('dark');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [activeUnitDetail, setActiveUnitDetail] = useState<Driver | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchMarker, setSearchMarker] = useState<L.Marker | null>(null);

  // Status helper colors
  const getStatusColor = (status: DriverOperationalStatus) => {
    switch (status) {
      case 'libre': return '#10B981'; // Green
      case 'encamino':
      case 'asignado': return '#F59E0B'; // Amber
      case 'abordar': return '#8B5CF6'; // Purple
      case 'fuera':
      default: return '#64748B'; // Slate
    }
  };

  const getStatusLabel = (status: DriverOperationalStatus) => {
    switch (status) {
      case 'libre': return 'Libre / Disponible';
      case 'encamino': return 'En Camino al Pasajero';
      case 'asignado': return 'Asignado';
      case 'abordar': return 'Pasajero a Bordo';
      default: return 'Fuera de Servicio';
    }
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Use real user GPS if available, fallback to CDMX
    const centerLat = userLocation?.lat || (drivers[0] ? drivers[0].current_lat : 19.4326);
    const centerLng = userLocation?.lng || (drivers[0] ? drivers[0].current_lng : -99.145);
    const defaultCenter: L.LatLngExpression = [centerLat, centerLng];
    
    const map = L.map(mapContainerRef.current, {
      center: defaultCenter,
      zoom: 14,
      zoomControl: false,
    });

    const initialProvider = MAP_TILE_PROVIDERS[tileMode];
    const tileLayer = L.tileLayer(initialProvider.url, {
      attribution: initialProvider.attribution,
      maxZoom: initialProvider.maxZoom,
      subdomains: initialProvider.subdomains,
    }).addTo(map);

    tileLayerRef.current = tileLayer;

    if (tileMode === 'dark') {
      map.getPanes().tilePane.classList.add('dark-osm-tiles');
    }

    const markersLayer = L.layerGroup().addTo(map);
    const routesLayer = L.layerGroup().addTo(map);

    markersLayerRef.current = markersLayer;
    routesLayerRef.current = routesLayer;
    mapInstanceRef.current = map;

    // Invalidate size after mount to prevent grey tiles
    setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Fly to user GPS position when location arrives
  useEffect(() => {
    if (userLocation && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([userLocation.lat, userLocation.lng], 14, { duration: 1.2 });
    }
  }, [userLocation]);

  // Update Tile Layer when tileMode changes
  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    const provider = MAP_TILE_PROVIDERS[tileMode];
    tileLayerRef.current.setUrl(provider.url);

    const tilePane = mapInstanceRef.current.getPanes().tilePane;
    if (tileMode === 'dark') {
      tilePane.classList.add('dark-osm-tiles');
    } else {
      tilePane.classList.remove('dark-osm-tiles');
    }
  }, [tileMode]);

  // Update Drivers & Routes on Map
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current || !routesLayerRef.current) return;

    const markersLayer = markersLayerRef.current;
    const routesLayer = routesLayerRef.current;

    markersLayer.clearLayers();
    routesLayer.clearLayers();

    const filteredDrivers = drivers.filter(d => {
      if (filterStatus === 'all') return true;
      if (filterStatus === 'libre') return d.current_status === 'libre';
      if (filterStatus === 'ocupado') return ['encamino', 'asignado', 'abordar'].includes(d.current_status);
      if (filterStatus === 'fuera') return d.current_status === 'fuera';
      return true;
    });

    // Add Driver Markers
    filteredDrivers.forEach(driver => {
      const isSelected = selectedDriverId === driver.id || activeUnitDetail?.id === driver.id;
      const statusColor = getStatusColor(driver.current_status);

      // Custom HTML Marker Pin with Eco Number and dynamic ring
      const customHtml = `
        <div class="relative group cursor-pointer" style="transform: translate(-50%, -50%);">
          ${
            driver.current_status === 'libre'
              ? `<div class="absolute -inset-2 rounded-full bg-emerald-500/30 animate-ping pointer-events-none"></div>`
              : ''
          }
          ${
            isSelected
              ? `<div class="absolute -inset-3 rounded-full border-2 border-amber-400 border-dashed animate-spin pointer-events-none"></div>`
              : ''
          }
          <div class="relative flex items-center justify-center w-9 h-9 rounded-full bg-slate-950 border-2 shadow-2xl transition-transform hover:scale-110" style="border-color: ${statusColor};">
            <span class="text-[10px] font-black tracking-tight text-amber-400 font-mono">
              ${driver.eco_number}
            </span>
          </div>
          <div class="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-950 flex items-center justify-center" style="background-color: ${statusColor};">
          </div>
        </div>
      `;

      const driverIcon = L.divIcon({
        className: 'custom-taxi-marker',
        html: customHtml,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const marker = L.marker([driver.current_lat, driver.current_lng], { icon: driverIcon });

      // Popup Content
      const popupHtml = `
        <div class="text-slate-900 font-sans p-1 text-xs min-w-[180px]">
          <div class="flex items-center justify-between font-black border-b pb-1 mb-1">
            <span class="text-amber-600 font-bold">Unidad Eco-${driver.eco_number}</span>
            <span class="text-[10px] px-1.5 py-0.5 rounded font-mono font-bold" style="background-color: ${statusColor}20; color: ${statusColor};">
              ${driver.current_status.toUpperCase()}
            </span>
          </div>
          <div class="font-bold text-slate-800">${driver.full_name}</div>
          <div class="text-[11px] text-slate-500 mt-0.5">${driver.vehicle_info || 'Vehículo Taxi'}</div>
          <div class="text-[11px] text-slate-600 font-mono mt-1">Saldo: <b>${driver.balance_days} días</b></div>
          <div class="text-[10px] text-slate-400 mt-1">📞 ${driver.phone}</div>
        </div>
      `;

      marker.bindPopup(popupHtml, { closeButton: false, offset: [0, -10] });

      marker.on('click', () => {
        setActiveUnitDetail(driver);
        if (onSelectDriver) onSelectDriver(driver);
      });

      marker.addTo(markersLayer);

      // If driver is currently active with a service, draw dynamic polyline route
      const activeService = services.find(
        s => s.driver_id === driver.id && ['en_camino', 'a_bordo'].includes(s.status)
      );

      if (activeService) {
        const destCoords = activeService.status === 'en_camino'
          ? [activeService.origin_coords.lat, activeService.origin_coords.lng]
          : activeService.destination_coords
          ? [activeService.destination_coords.lat, activeService.destination_coords.lng]
          : null;

        if (destCoords) {
          const latlngs: L.LatLngExpression[] = [
            [driver.current_lat, driver.current_lng],
            destCoords as [number, number],
          ];

          L.polyline(latlngs, {
            color: statusColor,
            weight: 3,
            dashArray: '6, 6',
            opacity: 0.8,
          }).addTo(routesLayer);

          // Add target marker
          const targetHtml = `
            <div class="w-6 h-6 rounded-full bg-amber-500 border-2 border-white flex items-center justify-center shadow-lg animate-pulse" style="transform: translate(-50%, -50%);">
              <span class="text-[8px] font-black text-slate-950 font-mono">📍</span>
            </div>
          `;
          const targetIcon = L.divIcon({
            className: 'service-target-marker',
            html: targetHtml,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });
          L.marker(destCoords as [number, number], { icon: targetIcon }).addTo(routesLayer);
        }
      }
    });
  }, [drivers, services, filterStatus, selectedDriverId, activeUnitDetail, onSelectDriver]);

  // Handle address geocoding search
  const handleSearchAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    const results = await searchAddressOSM(searchQuery);
    setSearchResults(results);
    setIsSearching(false);

    if (results.length > 0 && mapInstanceRef.current) {
      const top = results[0];
      const lat = parseFloat(top.lat);
      const lng = parseFloat(top.lon);
      mapInstanceRef.current.flyTo([lat, lng], 16, { duration: 1.2 });

      if (searchMarker && mapInstanceRef.current) {
        mapInstanceRef.current.removeLayer(searchMarker);
      }

      const searchPin = L.marker([lat, lng])
        .addTo(mapInstanceRef.current)
        .bindPopup(`<b>📍 ${top.display_name}</b>`)
        .openPopup();

      setSearchMarker(searchPin);
    }
  };

  const handleSelectSearchResult = (res: GeocodingResult) => {
    if (!mapInstanceRef.current) return;
    const lat = parseFloat(res.lat);
    const lng = parseFloat(res.lon);
    mapInstanceRef.current.flyTo([lat, lng], 16, { duration: 1.2 });

    if (searchMarker) {
      mapInstanceRef.current.removeLayer(searchMarker);
    }

    const searchPin = L.marker([lat, lng])
      .addTo(mapInstanceRef.current)
      .bindPopup(`<b>📍 ${res.display_name}</b>`)
      .openPopup();

    setSearchMarker(searchPin);
    setSearchResults([]);
  };

  const handleRecenter = async () => {
    if (!userLocation) {
      const loc = await requestUserLocation();
      if (loc && mapInstanceRef.current) {
        mapInstanceRef.current.flyTo([loc.lat, loc.lng], 15, { duration: 1 });
        return;
      }
    }
    if (mapInstanceRef.current) {
      const targetLat = userLocation?.lat || 19.4326;
      const targetLng = userLocation?.lng || -99.145;
      mapInstanceRef.current.flyTo([targetLat, targetLng], 14, { duration: 1 });
    }
  };

  const handleZoomIn = () => mapInstanceRef.current?.zoomIn();
  const handleZoomOut = () => mapInstanceRef.current?.zoomOut();

  return (
    <div className="relative w-full h-full min-h-[460px] bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden select-none flex flex-col">
      {/* Top Search & Filter Bar */}
      <div className="absolute top-3 left-3 right-3 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Filter Buttons */}
        <div className="flex items-center gap-1 bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-800 text-xs shadow-xl pointer-events-auto">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-2.5 py-1 rounded-lg font-bold transition ${
              filterStatus === 'all' ? 'bg-amber-400 text-slate-950 shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            Todas ({drivers.length})
          </button>
          <button
            onClick={() => setFilterStatus('libre')}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition ${
              filterStatus === 'libre' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Libres ({drivers.filter(d => d.current_status === 'libre').length})
          </button>
          <button
            onClick={() => setFilterStatus('ocupado')}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition ${
              filterStatus === 'ocupado' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            En Servicio ({drivers.filter(d => ['encamino', 'asignado', 'abordar'].includes(d.current_status)).length})
          </button>
          <button
            onClick={() => setFilterStatus('fuera')}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition ${
              filterStatus === 'fuera' ? 'bg-slate-700 text-white shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-slate-500" />
            Fuera ({drivers.filter(d => d.current_status === 'fuera').length})
          </button>
        </div>

        {/* Live OpenStreetMap Geocoding Search */}
        <div className="relative pointer-events-auto">
          <form onSubmit={handleSearchAddress} className="flex items-center">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar colonia, calle o lugar (OSM)..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-56 sm:w-72 bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-400 shadow-xl"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            </div>
            <button
              type="submit"
              disabled={isSearching}
              className="ml-1.5 px-2.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow transition"
            >
              {isSearching ? '...' : 'Ir'}
            </button>
          </form>

          {/* Autocomplete results dropdown */}
          {searchResults.length > 0 && (
            <div className="absolute top-full right-0 mt-1 w-80 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-1 z-40 max-h-60 overflow-y-auto">
              <div className="px-2 py-1 text-[10px] uppercase font-black text-slate-400 border-b border-slate-800">
                Resultados OpenStreetMap
              </div>
              {searchResults.map(res => (
                <button
                  key={res.place_id}
                  onClick={() => handleSelectSearchResult(res)}
                  className="w-full text-left p-2 hover:bg-slate-800 rounded-lg text-xs text-slate-200 truncate transition block"
                >
                  <MapPin className="w-3 h-3 text-amber-400 inline mr-1" />
                  {res.display_name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating Map Controls on the Right */}
      <div className="absolute top-16 right-3 z-30 flex flex-col gap-1.5 pointer-events-auto">
        {/* Tile Layer Switcher */}
        <div className="flex flex-col bg-slate-900/95 backdrop-blur-md p-1 rounded-xl border border-slate-800 shadow-xl">
          <button
            onClick={() => setTileMode(tileMode === 'dark' ? 'osm' : tileMode === 'osm' ? 'hot' : 'dark')}
            className="p-2 rounded-lg text-amber-400 hover:bg-slate-800 transition flex items-center justify-center"
            title={`Capa actual: ${MAP_TILE_PROVIDERS[tileMode].name} (Clic para cambiar)`}
          >
            <Layers className="w-4 h-4" />
          </button>
        </div>

        {/* Zoom & Recenter Controls */}
        <div className="flex flex-col bg-slate-900/95 backdrop-blur-md p-1 rounded-xl border border-slate-800 shadow-xl">
          <button
            onClick={handleRecenter}
            className={`p-2 rounded-lg transition ${
              userLocation ? 'text-amber-400 bg-slate-800' : 'text-slate-200 hover:bg-slate-800'
            }`}
            title="Centrar en mi ubicación GPS real (o solicitar permiso)"
          >
            <LocateFixed className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomIn}
            className="p-2 rounded-lg text-slate-200 hover:bg-slate-800 transition"
            title="Acercar mapa"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-2 rounded-lg text-slate-200 hover:bg-slate-800 transition"
            title="Alejar mapa"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Real Leaflet Map Container */}
      <div ref={mapContainerRef} className="w-full h-full min-h-[460px] z-10" />

      {/* Live Badge Watermark */}
      <div className="absolute bottom-2 left-3 z-20 pointer-events-none flex items-center gap-2 bg-slate-950/80 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-slate-800/80 text-[10px] text-slate-400">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="font-bold text-slate-200">OpenStreetMap Live Fleet</span>
        <span>• Leaflet</span>
      </div>

      {/* Selected Unit Details Bottom Drawer */}
      {activeUnitDetail && (
        <div className="absolute bottom-3 inset-x-3 bg-slate-900/95 backdrop-blur-md rounded-2xl border-2 border-amber-400 p-4 shadow-2xl z-30 animate-in slide-in-from-bottom duration-200 text-left">
          <button
            onClick={() => setActiveUnitDetail(null)}
            className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Unit ID & Driver */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 font-black text-lg flex items-center justify-center shadow-md font-mono">
                {activeUnitDetail.eco_number}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-black text-white">{activeUnitDetail.full_name}</h4>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    activeUnitDetail.current_status === 'libre'
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                      : activeUnitDetail.current_status === 'fuera'
                      ? 'bg-slate-800 text-slate-400'
                      : 'bg-amber-950 text-amber-400 border border-amber-800'
                  }`}>
                    {getStatusLabel(activeUnitDetail.current_status)}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-400 mt-1 font-mono">
                  <span>🚗 {activeUnitDetail.vehicle_info || 'Nissan Versa'}</span>
                  <span>📞 {activeUnitDetail.phone}</span>
                </div>
              </div>
            </div>

            {/* Metrics & Saldo */}
            <div className="flex items-center gap-3">
              <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Saldo de Servicio</span>
                <span className={`text-xs font-black font-mono ${
                  activeUnitDetail.balance_days > 0 ? 'text-emerald-400' : 'text-red-400'
                }`}>
                  {activeUnitDetail.balance_days} Días
                </span>
              </div>

              <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Calificación</span>
                <span className="text-xs font-black text-amber-400 font-mono">
                  ⭐ {activeUnitDetail.rating}
                </span>
              </div>

              <button
                onClick={() => {
                  if (mapInstanceRef.current) {
                    mapInstanceRef.current.flyTo([activeUnitDetail.current_lat, activeUnitDetail.current_lng], 16, { duration: 0.8 });
                  }
                }}
                className="px-3 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow flex items-center gap-1.5 transition"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Enfocar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
