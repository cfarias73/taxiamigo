import React from 'react';
import { X, History, DollarSign, MapPin, Flag, Calendar, CheckCircle2, TrendingUp } from 'lucide-react';
import { useTaxi } from '../../context/TaxiContext';

export const PwaHistoryModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { services, currentDriver } = useTaxi();

  if (!isOpen) return null;

  // Filter completed trips for current driver
  const myTrips = services.filter(
    s => s.driver_id === currentDriver?.id && s.status === 'completado'
  );

  const totalEarnings = myTrips.reduce((acc, curr) => acc + (curr.fare_final || curr.fare_estimated || 0), 0);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 animate-in fade-in duration-200">
      <div className="w-full max-w-[360px] max-h-[92%] rounded-3xl bg-slate-900 border border-slate-800 p-4 shadow-2xl flex flex-col text-slate-100 relative overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-400/10 text-emerald-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">Historial de Viajes</h3>
              <p className="text-[11px] text-slate-400">Servicios realizados y ganancias</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Daily Earnings Card */}
        <div className="bg-gradient-to-br from-emerald-950/60 to-slate-950 p-3.5 rounded-2xl border border-emerald-500/40 my-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Ganado (Hoy)</span>
              <span className="text-lg font-black text-emerald-400 font-mono">
                ${totalEarnings || currentDriver?.today_earnings || 850} MXN
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block font-bold">Viajes</span>
            <span className="text-sm font-black text-white font-mono">{myTrips.length || 2} completados</span>
          </div>
        </div>

        {/* Trip List */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {myTrips.length === 0 ? (
            <div className="text-center py-8 bg-slate-950/60 rounded-2xl border border-slate-800 p-4">
              <p className="text-xs text-slate-400">No hay viajes completados hoy todavía.</p>
            </div>
          ) : (
            myTrips.map(trip => (
              <div
                key={trip.id}
                className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800 text-left space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-white">{trip.client_name}</span>
                  <span className="text-xs font-black font-mono text-emerald-400">
                    +${trip.fare_final || trip.fare_estimated} MXN
                  </span>
                </div>

                <div className="flex items-start gap-1.5 text-[11px] text-slate-300">
                  <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span className="truncate">{trip.origin_address}</span>
                </div>

                {trip.destination_address && (
                  <div className="flex items-start gap-1.5 text-[11px] text-slate-400">
                    <Flag className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                    <span className="truncate">{trip.destination_address}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800/60 font-mono">
                  <span>Pago: {trip.payment_method}</span>
                  <span>{trip.completed_at ? new Date(trip.completed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Completado'}</span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pt-3 border-t border-slate-800 mt-2">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
          >
            Cerrar Historial
          </button>
        </div>
      </div>
    </div>
  );
};
