import React from 'react';
import { Menu, Wifi, Navigation2, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { useTaxi } from '../../context/TaxiContext';
import { DriverOperationalStatus } from '../../types';

export const PwaHeader: React.FC<{ onOpenDrawer: () => void }> = ({ onOpenDrawer }) => {
  const { currentDriver, updateDriverStatus, activeTrip, messages } = useTaxi();

  const unreadMessagesCount = messages.filter(m => !m.is_read).length;

  const getStatusConfig = (status: DriverOperationalStatus) => {
    switch (status) {
      case 'libre':
        return {
          label: 'LIBRE / DISPONIBLE',
          color: 'bg-emerald-500',
          textColor: 'text-emerald-400',
          borderColor: 'border-emerald-500/40',
          badgeBg: 'bg-emerald-950/80',
          dot: 'bg-emerald-400',
          nextStatus: 'fuera' as DriverOperationalStatus,
          nextLabel: 'Poner Fuera',
        };
      case 'asignado':
      case 'encamino':
        return {
          label: 'EN CAMINO AL ORIGEN',
          color: 'bg-amber-500',
          textColor: 'text-amber-400',
          borderColor: 'border-amber-500/40',
          badgeBg: 'bg-amber-950/80',
          dot: 'bg-amber-400',
          nextStatus: 'fuera' as DriverOperationalStatus,
          nextLabel: 'Ocupado',
        };
      case 'abordar':
        return {
          label: 'PASAJERO A BORDO',
          color: 'bg-purple-500',
          textColor: 'text-purple-300',
          borderColor: 'border-purple-500/40',
          badgeBg: 'bg-purple-950/80',
          dot: 'bg-purple-400',
          nextStatus: 'libre' as DriverOperationalStatus,
          nextLabel: 'En Viaje',
        };
      case 'fuera':
      default:
        return {
          label: 'FUERA DE SERVICIO',
          color: 'bg-slate-600',
          textColor: 'text-slate-400',
          borderColor: 'border-slate-700',
          badgeBg: 'bg-slate-900/90',
          dot: 'bg-slate-400',
          nextStatus: 'libre' as DriverOperationalStatus,
          nextLabel: 'Conectarse',
        };
    }
  };

  const currentStatusConfig = getStatusConfig(currentDriver?.current_status || 'fuera');

  const handleToggleStatus = () => {
    if (activeTrip) {
      alert('Tienes un servicio en curso. Finaliza el viaje para cambiar tu estatus.');
      return;
    }
    if (currentDriver.current_status === 'libre') {
      updateDriverStatus('fuera');
    } else {
      updateDriverStatus('libre');
    }
  };

  return (
    <div className="w-full bg-slate-950/95 border-b border-slate-800 text-slate-100 px-3 pt-3 pb-2.5 select-none">
      {/* Top Bar: Menu Button, Unit Eco Number & Live Signal */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <button
          onClick={onOpenDrawer}
          className="relative min-w-[48px] min-h-[48px] p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 flex items-center justify-center text-slate-200 active:scale-95 transition"
          aria-label="Abrir menú"
        >
          <Menu className="w-6 h-6 text-amber-400" />
          {unreadMessagesCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border border-slate-950">
              {unreadMessagesCount}
            </span>
          )}
        </button>

        {/* Central Unit ID Badge */}
        <div className="flex items-center gap-2 bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800 shadow-inner">
          <div className="w-7 h-7 rounded-lg bg-amber-400 text-slate-950 font-black flex items-center justify-center text-xs shadow-sm">
            {currentDriver?.eco_number || '00'}
          </div>
          <div className="text-left">
            <div className="text-[10px] font-bold text-slate-400 uppercase leading-none">Unidad</div>
            <div className="text-xs font-black text-white leading-tight">Eco-{currentDriver?.eco_number}</div>
          </div>
        </div>

        {/* Balance Warning / Days Left Chip */}
        <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold ${
          currentDriver?.balance_days > 5 
            ? 'bg-emerald-950/60 border-emerald-800 text-emerald-400'
            : currentDriver?.balance_days > 0
            ? 'bg-amber-950/60 border-amber-800 text-amber-400'
            : 'bg-red-950/80 border-red-800 text-red-400 animate-pulse'
        }`}>
          <Clock className="w-3.5 h-3.5" />
          <span>{currentDriver?.balance_days || 0}d saldo</span>
        </div>
      </div>

      {/* Main Status Bar & Fast Status Action Button */}
      <div className="flex items-center gap-2">
        {/* Status Indicator Pill */}
        <div className={`flex-1 flex items-center gap-2.5 px-3 py-2 rounded-xl border ${currentStatusConfig.badgeBg} ${currentStatusConfig.borderColor}`}>
          <div className="relative flex items-center justify-center">
            <span className={`w-3.5 h-3.5 rounded-full ${currentStatusConfig.dot}`} />
            {currentDriver?.current_status === 'libre' && (
              <span className={`absolute w-3.5 h-3.5 rounded-full ${currentStatusConfig.dot} animate-ping opacity-75`} />
            )}
          </div>
          <div className="flex-1 overflow-hidden">
            <span className={`text-xs font-extrabold tracking-wider block truncate ${currentStatusConfig.textColor}`}>
              {currentStatusConfig.label}
            </span>
          </div>
        </div>

        {/* Fast Big Status Toggle Button (Touch Target > 48px) */}
        <button
          onClick={handleToggleStatus}
          disabled={!!activeTrip}
          className={`min-h-[48px] px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition active:scale-95 flex items-center justify-center gap-1.5 shadow-md ${
            currentDriver?.current_status === 'libre'
              ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
              : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border border-emerald-400 shadow-emerald-500/20'
          } ${activeTrip ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {currentDriver?.current_status === 'libre' ? (
            <>
              <span>Desconectar</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 text-slate-950" />
              <span>PONERME LIBRE</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
