import React from 'react';
import { MapPin, Navigation, User, DollarSign, Clock, Check, X, BellRing, Route } from 'lucide-react';
import { useTaxi } from '../../context/TaxiContext';

export const PwaTripIncomingModal: React.FC = () => {
  const { 
    incomingService, 
    incomingCountdown, 
    acceptIncomingService, 
    rejectIncomingService,
    currentDriver
  } = useTaxi();

  if (!incomingService) return null;

  // Calculate percentage of 20-second countdown
  const progressPercent = (incomingCountdown / 20) * 100;
  const strokeDashoffset = 100 - progressPercent;

  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/85 backdrop-blur-md p-3 animate-in fade-in duration-200">
      <div className="w-full max-w-[390px] rounded-3xl bg-slate-900 border-2 border-amber-400 p-4 shadow-2xl text-slate-100 relative overflow-hidden animate-in slide-in-from-bottom duration-300">
        
        {/* Animated Brand Stripe */}
        <div className="taxi-checker-band absolute top-0 inset-x-0" />

        {/* Priority Header with 20s Countdown */}
        <div className="flex items-center justify-between mb-4 mt-2">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/20 border border-amber-400 flex items-center justify-center text-amber-400 animate-pulse">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                ¡NUEVO SERVICIO ASIGNADO!
              </span>
              <h2 className="text-base font-extrabold text-white">
                Folio {incomingService.folio}
              </h2>
            </div>
          </div>

          {/* Circular 20-second countdown timer */}
          <div className="relative w-13 h-13 flex items-center justify-center">
            <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-800"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className={incomingCountdown <= 5 ? 'text-red-500' : 'text-amber-400'}
                strokeDasharray="100, 100"
                strokeDashoffset={strokeDashoffset}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className={`absolute text-sm font-black font-mono ${
              incomingCountdown <= 5 ? 'text-red-400 animate-ping-slow' : 'text-amber-400'
            }`}>
              {incomingCountdown}s
            </span>
          </div>
        </div>

        {/* Trip Card Information */}
        <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-3 mb-5">
          {/* Passenger & Fare Row */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-slate-800 text-amber-400">
                <User className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase">Pasajero</div>
                <div className="text-sm font-black text-white">{incomingService.client_name}</div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Tarifa Est.</div>
              <div className="text-base font-black text-emerald-400 font-mono">
                ${incomingService.fare_estimated} MXN
              </div>
            </div>
          </div>

          {/* Origin Address */}
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-amber-400/20 text-amber-400 shrink-0 mt-0.5">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="overflow-hidden">
              <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">
                Dirección de Origen
              </div>
              <div className="text-sm font-extrabold text-white leading-tight">
                {incomingService.origin_address}
              </div>
              <div className="text-xs text-slate-300 mt-0.5">
                <span className="font-semibold text-slate-400">Entre:</span> {incomingService.origin_between_streets}
              </div>
            </div>
          </div>

          {/* Destination (if available) */}
          {incomingService.destination_address && (
            <div className="flex items-start gap-2.5 pt-2 border-t border-slate-800/60">
              <div className="p-1.5 rounded-lg bg-purple-400/20 text-purple-400 shrink-0 mt-0.5">
                <Route className="w-4 h-4" />
              </div>
              <div className="overflow-hidden">
                <div className="text-[10px] text-purple-400 font-bold uppercase tracking-wider">
                  Destino Sugerido
                </div>
                <div className="text-xs font-bold text-slate-200 truncate">
                  {incomingService.destination_address}
                </div>
              </div>
            </div>
          )}

          {/* Notes or instructions */}
          {incomingService.notes && (
            <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-[11px] text-slate-300">
              <strong className="text-amber-400">Nota de Despacho:</strong> {incomingService.notes}
            </div>
          )}

          {/* Distance / Zone Badge */}
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 pt-1">
            <span>Zona: <strong className="text-white">{incomingService.zone}</strong></span>
            <span className="text-amber-400 font-mono">Aprox. 1.5 km • 3 min</span>
          </div>
        </div>

        {/* Action Buttons (Touch Target > 48px) */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={rejectIncomingService}
            className="min-h-[52px] rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm transition active:scale-95 flex items-center justify-center gap-2 border border-slate-700"
          >
            <X className="w-5 h-5 text-slate-400" />
            <span>Rechazar</span>
          </button>

          <button
            onClick={acceptIncomingService}
            className="min-h-[52px] rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm uppercase tracking-wider shadow-lg shadow-emerald-500/30 transition active:scale-95 flex items-center justify-center gap-2 border border-emerald-400"
          >
            <Check className="w-5 h-5 text-slate-950 stroke-[3]" />
            <span>ACEPTAR ({incomingCountdown}s)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
