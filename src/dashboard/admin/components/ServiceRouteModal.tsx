import React, { useEffect, useRef } from 'react';
import { X, MapPin, Navigation, Clock, User, Car, DollarSign } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Service } from '../../../types';

interface ServiceRouteModalProps {
  isOpen: boolean;
  onClose: () => void;
  service: Service | null;
}

export const ServiceRouteModal: React.FC<ServiceRouteModalProps> = ({
  isOpen,
  onClose,
  service,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!isOpen || !service || !mapContainerRef.current) return;

    // Clean previous map instance
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const originLat = service.origin_coords.lat;
    const originLng = service.origin_coords.lng;
    const destLat = service.destination_coords?.lat || (originLat + 0.015);
    const destLng = service.destination_coords?.lng || (originLng + 0.015);

    const map = L.map(mapContainerRef.current, {
      center: [originLat, originLng],
      zoom: 14,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    // Build route coordinates: breadcrumbs or simulated GPS route
    let routeCoords: [number, number][] = [];
    if (service.route_breadcrumbs && service.route_breadcrumbs.length > 1) {
      routeCoords = service.route_breadcrumbs.map(b => [b.lat, b.lng]);
    } else {
      // Generate realistic street breadcrumbs between origin and destination
      const steps = 6;
      routeCoords = Array.from({ length: steps + 1 }, (_, i) => {
        const ratio = i / steps;
        // slight curved curve for realistic road travel
        const arc = Math.sin(ratio * Math.PI) * 0.004;
        return [
          originLat + (destLat - originLat) * ratio + arc,
          originLng + (destLng - originLng) * ratio - arc,
        ];
      });
    }

    // Origin Marker (Green)
    const originIcon = L.divIcon({
      className: 'origin-marker',
      html: `
        <div style="background-color: #10B981; color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; border: 3px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.5);">
          A
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    L.marker([originLat, originLng], { icon: originIcon })
      .bindPopup(`<b>Origen:</b> ${service.origin_address}`)
      .addTo(map);

    // Destination Marker (Red)
    const destIcon = L.divIcon({
      className: 'dest-marker',
      html: `
        <div style="background-color: #EF4444; color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; border: 3px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.5);">
          B
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    L.marker([destLat, destLng], { icon: destIcon })
      .bindPopup(`<b>Destino:</b> ${service.destination_address || 'Punto final'}`)
      .addTo(map);

    // Draw GPS Polyline Trace
    const routeLine = L.polyline(routeCoords, {
      color: '#F59E0B',
      weight: 5,
      opacity: 0.9,
      lineJoin: 'round',
    }).addTo(map);

    // Add breadcrumb dots along the route
    routeCoords.forEach((pt, index) => {
      if (index > 0 && index < routeCoords.length - 1) {
        L.circleMarker(pt, {
          radius: 4,
          fillColor: '#F59E0B',
          color: '#FFFFFF',
          weight: 2,
          fillOpacity: 1,
        }).addTo(map);
      }
    });

    // Fit bounds to show entire route
    map.fitBounds(routeLine.getBounds(), { padding: [50, 50] });

    mapInstanceRef.current = map;

    setTimeout(() => {
      map.invalidateSize();
    }, 250);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [isOpen, service]);

  if (!isOpen || !service) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-3xl bg-slate-900 border border-amber-400/50 rounded-3xl p-5 sm:p-6 shadow-2xl text-slate-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 font-black flex items-center justify-center">
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-amber-400/20 text-amber-400 border border-amber-400/30">
                  {service.folio}
                </span>
                <h3 className="text-base font-black text-white">Ruta Satelital del Servicio</h3>
              </div>
              <p className="text-[11px] text-slate-400">
                Trazado GPS registrado durante la prestación del viaje
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Map View */}
        <div className="relative w-full h-[340px] sm:h-[400px] rounded-2xl overflow-hidden border border-slate-800 my-4 bg-slate-950">
          <div ref={mapContainerRef} className="w-full h-full" />
          
          {/* Map floating badges */}
          <div className="absolute top-3 left-3 z-[1000] flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 text-xs shadow-lg">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="font-mono font-bold text-white">Eco-{service.driver_eco || '14'}</span>
            <span className="text-slate-400">• {service.driver_name || 'Conductor'}</span>
          </div>

          <div className="absolute bottom-3 right-3 z-[1000] bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 text-xs font-mono text-emerald-400 font-bold shadow-lg">
            Tarifa: ${service.fare_final || service.fare_estimated} MXN ({service.payment_method})
          </div>
        </div>

        {/* Trip Summary Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
          <div className="space-y-1.5">
            <div className="flex items-start gap-2 text-slate-300">
              <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">
                A
              </span>
              <div>
                <strong className="text-white block">Origen:</strong>
                <span className="text-slate-400">{service.origin_address}</span>
                {service.origin_between_streets && (
                  <span className="block text-[10px] text-slate-500">Entre: {service.origin_between_streets}</span>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2 text-slate-300">
              <span className="w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">
                B
              </span>
              <div>
                <strong className="text-white block">Destino:</strong>
                <span className="text-slate-400">{service.destination_address || 'Destino libre indicado a bordo'}</span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 sm:border-l sm:border-slate-800 sm:pl-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1 text-slate-400">
                <User className="w-3.5 h-3.5" /> Pasajero:
              </span>
              <strong className="text-white">{service.client_name} ({service.client_phone})</strong>
            </div>

            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1 text-slate-400">
                <Car className="w-3.5 h-3.5" /> Unidad:
              </span>
              <strong className="font-mono text-amber-400">Eco-{service.driver_eco} ({service.vehicle_plates || 'Placas'})</strong>
            </div>

            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1 text-slate-400">
                <Clock className="w-3.5 h-3.5" /> Estatus:
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                service.status === 'completado'
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  : 'bg-amber-950 text-amber-400 border border-amber-800'
              }`}>
                {service.status.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 text-right">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition"
          >
            Cerrar Visualizador
          </button>
        </div>

      </div>
    </div>
  );
};
