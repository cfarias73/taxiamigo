import React, { useState } from 'react';
import { Download, Smartphone, X, Check } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'header' | 'drawer' | 'banner' }> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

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

  if (isInstallable) {
    return (
      <>
        <button
          onClick={install}
          className={`flex items-center justify-center gap-2 font-bold transition shadow-sm active:scale-95 ${
            variant === 'drawer'
              ? 'w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm'
              : 'px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs tracking-wide'
          }`}
        >
          <Download className="w-4 h-4" />
          <span>Instalar PWA Conductor</span>
        </button>
      </>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className={`flex items-center justify-center gap-2 font-medium transition ${
            variant === 'drawer'
              ? 'w-full py-2.5 px-4 rounded-xl border border-amber-400/40 text-amber-400 hover:bg-amber-400/10 text-xs'
              : 'px-2.5 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5 text-amber-400" />
          <span>Instalar en iPhone</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl text-slate-100 relative">
              <button
                onClick={() => setShowIOSGuide(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-12 h-12 rounded-2xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center mb-4">
                <Smartphone className="w-6 h-6 text-amber-400" />
              </div>

              <h3 className="text-lg font-bold text-white mb-2">Instalar Taxi Amigo en iOS</h3>
              <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                Para usar la aplicación en pantalla completa sin barra de navegación:
              </p>

              <ol className="space-y-3 text-xs text-slate-300 bg-slate-950/60 p-4 rounded-xl border border-slate-800 mb-6">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-amber-400">1.</span>
                  <span>Presiona el botón <strong>Compartir</strong> en la barra inferior de Safari.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-amber-400">2.</span>
                  <span>Desliza hacia abajo y selecciona <strong>"Agregar a Inicio"</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-amber-400">3.</span>
                  <span>Toca <strong>Agregar</strong> en la esquina superior derecha.</span>
                </li>
              </ol>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold transition"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
