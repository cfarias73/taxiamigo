import React, { useState } from 'react';
import { AlertTriangle, Camera, ShieldAlert, X } from 'lucide-react';
import { useTaxi } from '../../context/TaxiContext';

export const PwaFloatingActions: React.FC<{ onOpenCamera: () => void }> = ({ onOpenCamera }) => {
  const { triggerDriverSOS, currentDriver } = useTaxi();
  const [showSOSConfirm, setShowSOSConfirm] = useState(false);
  const [sosSentSuccess, setSosSentSuccess] = useState(false);

  const handleConfirmSOS = () => {
    triggerDriverSOS('ALERTA SOS Conductor - Emergencia en unidad activa');
    setSosSentSuccess(true);
    setTimeout(() => {
      setSosSentSuccess(false);
      setShowSOSConfirm(false);
    }, 2500);
  };

  return (
    <>
      {/* Floating Action Bar */}
      <div className="absolute bottom-24 right-3 flex flex-col gap-3 z-20 pointer-events-auto">
        {/* Camera Periodic Safety Report Button */}
        <button
          onClick={onOpenCamera}
          className="min-w-[52px] min-h-[52px] w-13 h-13 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-amber-400 border border-amber-400/30 shadow-xl flex flex-col items-center justify-center active:scale-90 transition group"
          title="Reporte fotográfico de seguridad"
          aria-label="Abrir cámara de seguridad"
        >
          <Camera className="w-6 h-6 group-hover:scale-110 transition-transform" />
          <span className="text-[8px] font-black text-slate-300 uppercase tracking-tighter">Foto</span>
        </button>

        {/* SOS Emergency Panic Button (Priority Alert) */}
        <button
          onClick={() => setShowSOSConfirm(true)}
          className="min-w-[56px] min-h-[56px] w-14 h-14 rounded-2xl bg-gradient-to-br from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white border-2 border-red-400 shadow-sos-glow flex flex-col items-center justify-center active:scale-95 transition animate-pulse"
          title="Botón de Pánico SOS"
          aria-label="Botón de Pánico SOS"
        >
          <AlertTriangle className="w-6 h-6 text-white animate-bounce" />
          <span className="text-[9px] font-black tracking-widest text-white uppercase">SOS</span>
        </button>
      </div>

      {/* SOS Confirmation Dialog */}
      {showSOSConfirm && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 animate-in fade-in duration-200">
          <div className="w-full max-w-[360px] max-h-[92%] overflow-y-auto rounded-3xl bg-slate-900 border-2 border-red-500/80 p-5 shadow-2xl text-center relative">
            {/* Top Red Alert Stripe */}
            <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-red-600 via-amber-500 to-red-600 animate-pulse" />

            {!sosSentSuccess ? (
              <>
                <div className="w-16 h-16 rounded-3xl bg-red-500/20 border-2 border-red-500 flex items-center justify-center mx-auto mb-4 shadow-sos-glow">
                  <ShieldAlert className="w-9 h-9 text-red-500 animate-pulse" />
                </div>

                <h3 className="text-xl font-black text-white uppercase tracking-wider mb-2">
                  ¿ACTIVAR ALERTA SOS?
                </h3>
                
                <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                  Se transmitirá inmediatamente tu ubicación GPS en tiempo real a la Central de Despacho y se activará el protocolo de seguridad para la unidad <strong className="text-amber-400">Eco-{currentDriver?.eco_number}</strong>.
                </p>

                <div className="space-y-3">
                  <button
                    onClick={handleConfirmSOS}
                    className="w-full min-h-[52px] rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base uppercase tracking-wider shadow-lg shadow-red-600/40 active:scale-95 transition flex items-center justify-center gap-2"
                  >
                    <AlertTriangle className="w-5 h-5 text-white" />
                    <span>SÍ, ENVIAR SOS AHORA</span>
                  </button>

                  <button
                    onClick={() => setShowSOSConfirm(false)}
                    className="w-full min-h-[48px] rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm transition"
                  >
                    Cancelar
                  </button>
                </div>
              </>
            ) : (
              <div className="py-6">
                <div className="w-16 h-16 rounded-full bg-red-600 text-white flex items-center justify-center mx-auto mb-4 animate-bounce">
                  <AlertTriangle className="w-9 h-9" />
                </div>
                <h3 className="text-lg font-black text-red-400 uppercase">¡ALERTA TRANSMITIDA!</h3>
                <p className="text-xs text-slate-200 mt-2">
                  La Central ha recibido tu señal de auxilio y coordenadas GPS. Mantén la calma, la unidad de apoyo está en camino.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
