import React, { useState } from 'react';
import { X, Calendar, Clock, MapPin, Flag, User, Check, Trash2, AlertCircle, BookmarkPlus } from 'lucide-react';
import { useTaxi } from '../../context/TaxiContext';
import { Service } from '../../types';

export const PwaScheduledServices: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { services, currentDriver, claimScheduledService, releaseScheduledService } = useTaxi();
  const [filter, setFilter] = useState<'all' | 'mine'>('all');

  if (!isOpen) return null;

  const scheduledServices = services.filter(s => s.status === 'agendado');
  const displayedServices = filter === 'mine' 
    ? scheduledServices.filter(s => s.claimed_by_driver_id === currentDriver?.id)
    : scheduledServices;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 animate-in fade-in duration-200">
      <div className="w-full max-w-[360px] max-h-[92%] rounded-3xl bg-slate-900 border border-slate-800 p-4 shadow-2xl flex flex-col text-slate-100 relative overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-400/10 text-amber-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">Servicios Agendados</h3>
              <p className="text-[11px] text-slate-400">Apartar viajes programados con anticipación</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 my-3">
          <button
            onClick={() => setFilter('all')}
            className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition ${
              filter === 'all'
                ? 'bg-amber-400 text-slate-950 font-black shadow'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Todos Disponibles ({scheduledServices.length})
          </button>
          <button
            onClick={() => setFilter('mine')}
            className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition ${
              filter === 'mine'
                ? 'bg-amber-400 text-slate-950 font-black shadow'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Mis Apartados ({scheduledServices.filter(s => s.claimed_by_driver_id === currentDriver?.id).length})
          </button>
        </div>

        {/* Services List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {displayedServices.length === 0 ? (
            <div className="text-center py-10 bg-slate-950/60 rounded-2xl border border-slate-800 p-6">
              <AlertCircle className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-400">No hay servicios programados en esta sección.</p>
              <p className="text-[10px] text-slate-500 mt-1">Nuevos viajes programados por Call Center aparecerán aquí.</p>
            </div>
          ) : (
            displayedServices.map(service => {
              const isClaimedByMe = service.claimed_by_driver_id === currentDriver?.id;
              const isClaimedByOther = service.claimed_by_driver_id && !isClaimedByMe;

              return (
                <div
                  key={service.id}
                  className={`p-4 rounded-2xl border transition text-left ${
                    isClaimedByMe 
                      ? 'bg-emerald-950/30 border-emerald-500/60 shadow-md'
                      : isClaimedByOther
                      ? 'bg-slate-950/40 border-slate-800 opacity-60'
                      : 'bg-slate-950/80 border-slate-800 hover:border-amber-400/40'
                  }`}
                >
                  {/* Top Header: Schedule Date/Time & Folio */}
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 mb-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-black text-amber-400">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{service.scheduled_time || 'Hoy'}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 font-bold bg-slate-900 px-2 py-0.5 rounded">
                      {service.folio}
                    </span>
                  </div>

                  {/* Client & Price */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>{service.client_name}</span>
                    </div>
                    <span className="text-xs font-black font-mono text-emerald-400">
                      ${service.fare_estimated} MXN
                    </span>
                  </div>

                  {/* Origin */}
                  <div className="flex items-start gap-2 text-xs mb-1.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-200">{service.origin_address}</div>
                      <div className="text-[10px] text-slate-400">Entre: {service.origin_between_streets}</div>
                    </div>
                  </div>

                  {/* Destination */}
                  {service.destination_address && (
                    <div className="flex items-start gap-2 text-xs mb-2">
                      <Flag className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                      <div className="font-bold text-slate-300 truncate">{service.destination_address}</div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="pt-2 border-t border-slate-800/60 mt-2">
                    {isClaimedByMe ? (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          <span>Apartado por ti</span>
                        </span>
                        <button
                          onClick={() => releaseScheduledService(service.id)}
                          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-red-950/60 hover:bg-red-900 text-red-300 border border-red-800 text-xs font-bold transition flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Liberar Servicio</span>
                        </button>
                      </div>
                    ) : isClaimedByOther ? (
                      <span className="text-[11px] text-slate-500 font-bold block text-center py-1">
                        Apartado por otra unidad ({service.driver_name || 'Conductor'})
                      </span>
                    ) : (
                      <button
                        onClick={() => claimScheduledService(service.id)}
                        className="w-full min-h-[44px] py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-1.5 active:scale-95 shadow-md"
                      >
                        <BookmarkPlus className="w-4 h-4" />
                        <span>APARTAR ESTE SERVICIO</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
