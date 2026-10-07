import React, { useState } from 'react';
import { X, Camera, Check, Upload, Gauge, Fuel, Sparkles, AlertCircle } from 'lucide-react';
import { useTaxi } from '../../context/TaxiContext';

export const PwaCameraModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { currentDriver, submitSecurityReport } = useTaxi();
  const [photoTaken, setPhotoTaken] = useState<boolean>(false);
  const [odometer, setOdometer] = useState<string>('143,210 km');
  const [fuelLevel, setFuelLevel] = useState<string>('3/4 de tanque');
  const [cleanliness, setCleanliness] = useState<'Excelente' | 'Bueno' | 'Regular'>('Excelente');
  const [observations, setObservations] = useState<string>('Unidad en óptimas condiciones mecánicas y de limpieza.');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedSuccess, setSubmittedSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSimulateCapture = () => {
    setPhotoTaken(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentDriver) return;

    setIsSubmitting(true);
    setTimeout(() => {
      submitSecurityReport({
        driver_id: currentDriver.id,
        driver_name: currentDriver.full_name,
        eco_number: currentDriver.eco_number,
        image_url: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=400&q=80',
        odometer_km: odometer,
        fuel_level: fuelLevel,
        cleanliness,
        observations,
      });
      setIsSubmitting(false);
      setSubmittedSuccess(true);
      setTimeout(() => {
        setSubmittedSuccess(false);
        setPhotoTaken(false);
        onClose();
      }, 2000);
    }, 800);
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 animate-in fade-in duration-200">
      <div className="w-full max-w-[360px] max-h-[92%] rounded-3xl bg-slate-900 border border-slate-800 p-4 shadow-2xl flex flex-col text-slate-100 relative overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-400/10 text-purple-400">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">Reporte de Seguridad</h3>
              <p className="text-[11px] text-slate-400">Inspección fotográfica de unidad</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedSuccess ? (
          <div className="text-center py-12 space-y-3 animate-in zoom-in-95">
            <div className="w-16 h-16 bg-emerald-500/20 border-2 border-emerald-500 rounded-full flex items-center justify-center mx-auto text-emerald-400">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>
            <h4 className="text-lg font-black text-white">¡REPORTE ENVIADO!</h4>
            <p className="text-xs text-slate-300 max-w-xs mx-auto">
              La inspección fotográfica de la unidad Eco-{currentDriver?.eco_number} ha sido validada por la Central.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 py-3">
            {/* Camera Viewfinder Simulator */}
            <div className="relative aspect-video rounded-2xl bg-slate-950 border-2 border-dashed border-slate-700 overflow-hidden flex flex-col items-center justify-center group">
              {photoTaken ? (
                <>
                  <img
                    src="https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=400&q=80"
                    alt="Inspección de Unidad"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Check className="w-3 h-3" /> Foto Capturada
                  </div>
                  <button
                    type="button"
                    onClick={() => setPhotoTaken(false)}
                    className="absolute bottom-2 right-2 bg-slate-900/90 text-slate-200 text-xs font-bold px-2.5 py-1 rounded-lg border border-slate-700"
                  >
                    Tomar Otra
                  </button>
                </>
              ) : (
                <div className="text-center p-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto mb-2 text-amber-400">
                    <Camera className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-bold text-slate-300 mb-2">Enfocar frente de la unidad o tablero</p>
                  <button
                    type="button"
                    onClick={handleSimulateCapture}
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black uppercase tracking-wider transition active:scale-95 shadow"
                  >
                    📸 CAPTURAR FOTOGRAFÍA
                  </button>
                </div>
              )}
            </div>

            {/* Checklist Fields */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1 flex items-center gap-1">
                  <Gauge className="w-3 h-3 text-amber-400" />
                  Odómetro (KM)
                </label>
                <input
                  type="text"
                  value={odometer}
                  onChange={e => setOdometer(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1 flex items-center gap-1">
                  <Fuel className="w-3 h-3 text-amber-400" />
                  Nivel Gasolina
                </label>
                <select
                  value={fuelLevel}
                  onChange={e => setFuelLevel(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="Tanque Lleno">Tanque Lleno</option>
                  <option value="3/4 de tanque">3/4 de tanque</option>
                  <option value="1/2 tanque">1/2 tanque</option>
                  <option value="1/4 de tanque">1/4 de tanque</option>
                </select>
              </div>
            </div>

            {/* Cleanliness rating */}
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                Limpieza y Estado de Cabina
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Excelente', 'Bueno', 'Regular'] as const).map(level => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setCleanliness(level)}
                    className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition ${
                      cleanliness === level
                        ? 'bg-amber-400 text-slate-950 border-amber-300 font-black'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Observations */}
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                Observaciones del Conductor
              </label>
              <textarea
                value={observations}
                onChange={e => setObservations(e.target.value)}
                rows={2}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-amber-400 resize-none"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || !photoTaken}
              className={`w-full min-h-[48px] rounded-2xl font-black text-xs uppercase tracking-wider transition active:scale-95 shadow-lg flex items-center justify-center gap-2 ${
                photoTaken
                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-amber-400/20'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              {isSubmitting ? (
                <span>Transmitiendo reporte...</span>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>ENVIAR REPORTE A CENTRAL</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
