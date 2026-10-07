import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Link, Car, User, Smartphone, Radio, CheckCircle2 } from 'lucide-react';

export const DriverVehicleInfoBanner: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/30 border border-amber-400/30 rounded-3xl p-4 shadow-lg">
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between cursor-pointer select-none"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-amber-400/10 text-amber-400 flex items-center justify-center font-bold">
            <HelpCircle className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black text-amber-300 uppercase tracking-wide">
              ¿Cómo se liga un Conductor con un Vehículo en Taxi Amigo?
            </h4>
            <p className="text-[11px] text-slate-400">
              Conoce la arquitectura de relación de flota, número económico y relevos de turno
            </p>
          </div>
        </div>

        <button 
          className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white transition text-xs font-bold flex items-center gap-1"
        >
          <span>{isOpen ? 'Ocultar Guía' : 'Ver Explicación'}</span>
          {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {isOpen && (
        <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-3 text-xs text-slate-300 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            
            {/* Box 1 */}
            <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-amber-400 font-bold">
                <Car className="w-4 h-4" />
                <span>1. El Vehículo (Unidad Física)</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Tiene <strong>Marca, Modelo, Año, Placas, Póliza de Seguro</strong> y se le asigna un <strong>Número Económico (Eco)</strong> único (ej. Eco-14).
              </p>
            </div>

            {/* Box 2 */}
            <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-blue-400 font-bold">
                <User className="w-4 h-4" />
                <span>2. El Conductor (Persona)</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Tiene <strong>Nombre, Licencia de Conducir, Teléfono</strong> y una cuenta para ingresar a la <strong>App PWA</strong> móvil.
              </p>
            </div>

            {/* Box 3 */}
            <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <Link className="w-4 h-4" />
                <span>3. El Enlace / Vinculación</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Al vincularlos en el panel, el chofer pasa a operar ese <strong>Eco</strong>. Cuando el chofer inicia sesión en la PWA, el radio despacho y el mapa GPS reconocen automáticamente su vehículo y placas.
              </p>
            </div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800 flex items-start gap-2.5 text-[11px] text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white">Flexibilidad de Turnos y Relevos:</strong> Puedes cambiar el vehículo asignado a un chofer en cualquier momento pulsando el botón <strong>"Vincular"</strong> o <strong>"Editar"</strong> en la tabla. Si dos choferes comparten un mismo auto (turno matutino y nocturno), simplemente se reasigna el vehículo sin perder el historial de viajes ni el saldo de ninguno.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
