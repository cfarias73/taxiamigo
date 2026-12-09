import React, { useState } from 'react';
import { X, Lock, Key, Car, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useTaxi } from '../../context/TaxiContext';

export const PwaAuthModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { drivers, loginAsDriver, currentDriver } = useTaxi();
  const [selectedEco, setSelectedEco] = useState<string>(currentDriver?.eco_number || '14');
  const [password, setPassword] = useState<string>('1234');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isLockedAlert, setIsLockedAlert] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLockedAlert(false);

    const res = loginAsDriver(selectedEco, password);
    if (!res.success) {
      setErrorMessage(res.message || 'Error al iniciar sesión.');
      if (res.isLocked) {
        setIsLockedAlert(true);
      }
      return;
    }

    onClose();
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 animate-in fade-in duration-200">
      <div className="w-full max-w-[360px] max-h-[92%] overflow-y-auto rounded-3xl bg-slate-900 border-2 border-amber-400 p-4 shadow-2xl text-slate-100 relative">
        <div className="taxi-checker-band absolute top-0 inset-x-0" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 mt-2">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 font-black flex items-center justify-center text-sm shadow">
              🚖
            </div>
            <div>
              <h3 className="text-base font-black text-white">Ingreso a Unidad Conductor</h3>
              <p className="text-[10px] text-slate-400">PWA Móvil Taxi Amigo</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleLogin} className="space-y-3.5 py-4 text-left">
          {errorMessage && (
            <div className={`p-3 rounded-2xl border text-xs flex items-start gap-2 shadow-lg ${
              isLockedAlert
                ? 'bg-red-950 border-red-500 text-red-200 animate-pulse'
                : 'bg-red-950/80 border-red-500 text-red-200'
            }`}>
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-[11px] uppercase tracking-wider text-red-300">
                  {isLockedAlert ? '🛑 Unidad Bloqueada por Saldo Vencido' : 'Error de Autenticación'}
                </strong>
                <p>{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Direct Eco Input */}
          <div>
            <label className="text-[10px] font-bold text-slate-300 uppercase block mb-1">
              Número Económico (Eco):
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={selectedEco}
                onChange={e => {
                  setSelectedEco(e.target.value);
                  setErrorMessage('');
                  setIsLockedAlert(false);
                }}
                placeholder="Ej. 14, 07, 22..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-amber-300 font-mono font-bold focus:outline-none focus:border-amber-400"
              />
              <Car className="w-4 h-4 text-slate-500 absolute right-3 top-2.5" />
            </div>
          </div>

          {/* Quick Select of Preloaded Driver Units */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
              O seleccionar unidad registrada:
            </label>
            <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto p-1 bg-slate-950 rounded-xl border border-slate-800">
              {drivers.map(d => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setSelectedEco(d.eco_number);
                    setErrorMessage('');
                    setIsLockedAlert(false);
                  }}
                  className={`p-2 rounded-lg text-xs font-bold border transition text-left flex flex-col justify-between ${
                    selectedEco.replace(/^eco[-\s]?/i, '') === d.eco_number
                      ? 'bg-amber-400/20 border-amber-400 text-amber-300 shadow'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-black">Eco-{d.eco_number}</span>
                    <span className={`text-[9px] px-1 py-0.2 rounded font-mono font-bold ${
                      d.balance_days > 0 ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'
                    }`}>
                      {d.balance_days}d
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 truncate mt-0.5">{d.full_name.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-300 uppercase block mb-1">
              Contraseña / PIN de Conductor:
            </label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                placeholder="PIN (por defecto 1234)"
              />
              <Lock className="w-4 h-4 text-slate-500 absolute right-3 top-2.5" />
            </div>
            <span className="text-[9px] text-slate-500 block mt-0.5">PIN por defecto: 1234</span>
          </div>

          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 text-[10px] text-slate-400 space-y-1">
            <p className="flex items-center gap-1 font-bold text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              Regla de Control de Saldo Activa:
            </p>
            <p>Las unidades con 0 días de saldo (como Eco-07) tienen el acceso bloqueado automáticamente hasta recargar con Central.</p>
          </div>

          <button
            type="submit"
            className="w-full min-h-[50px] rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider transition active:scale-95 shadow-md flex items-center justify-center gap-2"
          >
            <Key className="w-4 h-4" />
            <span>INGRESAR A LA PWA</span>
          </button>
        </form>
      </div>
    </div>
  );
};
