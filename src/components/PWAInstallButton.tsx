import React, { useState } from 'react';
import { Download, Smartphone, X, Check, MoreVertical } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'header' | 'drawer' | 'banner' }> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    if (variant === 'drawer') {
      return (
        <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-800/60 rounded-xl">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>App Instalada (Modo PWA Activo)</span>
        </div>
      );
    }
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuideModal(true);
    }
  };

  return (
    <>
      <button
        onClick={handleInstallClick}
        className={`flex items-center justify-center gap-1.5 font-bold transition shadow-sm active:scale-95 ${
          variant === 'drawer'
            ? 'w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm'
            : 'px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs tracking-wide'
        }`}
        title="Crear icono directo de Taxi Amigo en tu pantalla principal"
      >
        <Download className="w-3.5 h-3.5" />
        <span>{isIOS ? 'Instalar en iPhone' : '📲 Instalar App'}</span>
      </button>

      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-amber-400/40 p-6 shadow-2xl text-slate-100 relative text-left">
            <button
              onClick={() => setShowGuideModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black text-xl shadow-md">
                🚖
              </div>
              <div>
                <h3 className="text-base font-black text-white">Crear Icono en Pantalla Principal</h3>
                <p className="text-xs text-amber-400 font-semibold">
                  Guía para Android (Motorola / Samsung) y iPhone
                </p>
              </div>
            </div>

            {/* Android / Android Go Guide (e.g. Moto e20) */}
            <div className="bg-slate-950/90 p-4 rounded-2xl border border-slate-800 mb-3">
              <div className="flex items-center gap-2 text-xs font-black text-emerald-400 uppercase tracking-wider mb-2">
                <Smartphone className="w-4 h-4" />
                <span>En Android / Android 11 Go (Ej. Moto e20)</span>
              </div>
              <p className="text-[11px] text-slate-400 mb-2.5 leading-relaxed">
                En equipos con Android Go (2 GB RAM), Chrome utiliza el acceso directo nativo del menú para ahorrar memoria:
              </p>
              <ol className="space-y-2 text-xs text-slate-200">
                <li className="flex items-start gap-2">
                  <span className="font-black text-amber-400">1.</span>
                  <span>
                    Toca el icono de <strong>3 puntos</strong> (<MoreVertical className="w-3.5 h-3.5 inline text-amber-400" />) en la esquina superior derecha de Chrome.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-black text-amber-400">2.</span>
                  <span>
                    Selecciona <strong>"Agregar a la pantalla principal"</strong> (o <em>"Instalar aplicación"</em>).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-black text-amber-400">3.</span>
                  <span>
                    Confirma tocando <strong>"Agregar"</strong>. El icono oficial <strong>Taxi Amigo</strong> quedará fijo en tu pantalla de inicio.
                  </span>
                </li>
              </ol>
            </div>

            {/* iOS Guide */}
            <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80 mb-5">
              <div className="text-xs font-bold text-amber-400 mb-1.5">
                🍎 En iPhone / iPad (Safari):
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Toca el botón <strong>Compartir</strong> en la barra inferior de Safari y elige <strong>"Agregar a Inicio"</strong>.
              </p>
            </div>

            <button
              onClick={() => setShowGuideModal(false)}
              className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black uppercase tracking-wider transition shadow-lg"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};

