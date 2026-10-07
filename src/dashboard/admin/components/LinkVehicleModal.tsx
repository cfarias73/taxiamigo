import React, { useState } from 'react';
import { X, Link2, Unlink, Car, User, AlertCircle, CheckCircle } from 'lucide-react';
import { Driver, Vehicle } from '../../../types';

interface LinkVehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  driver: Driver | null;
  vehicles: Vehicle[];
  onLink: (driverId: string, vehicleId?: string) => void;
}

export const LinkVehicleModal: React.FC<LinkVehicleModalProps> = ({
  isOpen,
  onClose,
  driver,
  vehicles,
  onLink,
}) => {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(driver?.vehicle_id || 'none');

  if (!isOpen || !driver) return null;

  const currentVehicle = vehicles.find(v => v.id === driver.vehicle_id);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onLink(driver.id, selectedVehicleId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-900 rounded-3xl border border-amber-400/50 p-6 shadow-2xl text-slate-100 relative">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black">
              <Link2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">Vincular Conductor y Vehículo</h3>
              <p className="text-xs text-slate-400">Asignación de unidad automotriz al chofer</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Info Box */}
        <div className="mt-4 p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold text-white">{driver.full_name}</span>
            <span className="text-[10px] font-mono text-amber-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
              Eco-{driver.eco_number}
            </span>
          </div>

          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Car className="w-3.5 h-3.5 text-blue-400" />
            <span>Vehículo actual: <strong className="text-slate-200">{driver.vehicle_info || 'Sin vehículo asignado'}</strong></span>
          </div>
        </div>

        {/* Form Selector */}
        <form onSubmit={handleSave} className="space-y-4 mt-4">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">
              Seleccione la Unidad Vehicular:
            </label>
            <select
              value={selectedVehicleId}
              onChange={e => setSelectedVehicleId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
            >
              <option value="none">❌ Desvincular (Dejar chofer sin vehículo asignado)</option>
              {vehicles.map(v => {
                const isCurrentlyMine = v.id === driver.vehicle_id;
                const isAssignedToOther = v.assigned_driver_id && v.assigned_driver_id !== driver.id;
                return (
                  <option key={v.id} value={v.id}>
                    Eco-{v.eco_number} • {v.brand} {v.model} ({v.year}) - {v.plates}
                    {isCurrentlyMine ? ' (Asignado actualmente a este chofer)' : ''}
                    {isAssignedToOther ? ` [Ocupado por: ${v.assigned_driver_name}]` : ' [Libre en patio]'}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="bg-amber-400/10 border border-amber-400/20 p-3 rounded-xl flex items-start gap-2 text-[11px] text-amber-300">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              Al vincular, el conductor heredará el <strong>Número Económico</strong> y placas del vehículo, sincronizándose con la App PWA y el mapa de Call Center en tiempo real.
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs hover:bg-slate-700 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-lg transition flex items-center justify-center gap-1.5"
            >
              {selectedVehicleId === 'none' ? <Unlink className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
              <span>{selectedVehicleId === 'none' ? 'Desvincular' : 'Confirmar Enlace'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
