import React, { useState, useEffect } from 'react';
import { X, Car, Shield, Calendar, Users, Wrench, CheckCircle } from 'lucide-react';
import { Vehicle, Driver } from '../../../types';

interface VehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicleToEdit: Vehicle | null;
  drivers: Driver[];
  onSave: (data: Partial<Vehicle>) => void;
}

export const VehicleModal: React.FC<VehicleModalProps> = ({
  isOpen,
  onClose,
  vehicleToEdit,
  drivers,
  onSave,
}) => {
  const [ecoNumber, setEcoNumber] = useState('');
  const [brand, setBrand] = useState('Nissan');
  const [model, setModel] = useState('Versa');
  const [year, setYear] = useState<number>(2024);
  const [plates, setPlates] = useState('');
  const [hasAc, setHasAc] = useState<boolean>(true);
  const [insuranceCompany, setInsuranceCompany] = useState('Qualitas Seguros');
  const [insurancePolicy, setInsurancePolicy] = useState('');
  const [insuranceExpiry, setInsuranceExpiry] = useState('2027-12-31');
  const [status, setStatus] = useState<'active' | 'maintenance' | 'inactive'>('active');
  const [assignedDriverId, setAssignedDriverId] = useState<string>('none');

  useEffect(() => {
    if (vehicleToEdit) {
      setEcoNumber(vehicleToEdit.eco_number);
      setBrand(vehicleToEdit.brand);
      setModel(vehicleToEdit.model);
      setYear(vehicleToEdit.year);
      setPlates(vehicleToEdit.plates);
      setHasAc(vehicleToEdit.has_ac);
      setInsuranceCompany(vehicleToEdit.insurance_company || 'Qualitas Seguros');
      setInsurancePolicy(vehicleToEdit.insurance_policy || '');
      setInsuranceExpiry(vehicleToEdit.insurance_expiry || '2027-12-31');
      setStatus(vehicleToEdit.status || 'active');
      setAssignedDriverId(vehicleToEdit.assigned_driver_id || 'none');
    } else {
      setEcoNumber(`${Math.floor(10 + Math.random() * 89)}`);
      setBrand('Nissan');
      setModel('Versa Sense');
      setYear(2024);
      setPlates(`A-${Math.floor(100 + Math.random() * 899)}-TX`);
      setHasAc(true);
      setInsuranceCompany('Qualitas Seguros');
      setInsurancePolicy(`POL-QUAL-${Math.floor(10000 + Math.random() * 89999)}`);
      setInsuranceExpiry('2027-12-31');
      setStatus('active');
      setAssignedDriverId('none');
    }
  }, [vehicleToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ecoNumber.trim() || !plates.trim()) {
      alert('Por favor ingrese el número económico y las placas del vehículo.');
      return;
    }

    onSave({
      eco_number: ecoNumber.trim(),
      brand: brand.trim(),
      model: model.trim(),
      year: Number(year),
      plates: plates.trim().toUpperCase(),
      has_ac: hasAc,
      insurance_company: insuranceCompany.trim(),
      insurance_policy: insurancePolicy.trim(),
      insurance_expiry: insuranceExpiry,
      status,
      assigned_driver_id: assignedDriverId,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-slate-900 rounded-3xl border border-amber-400/40 p-6 shadow-2xl text-slate-100 relative max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                {vehicleToEdit ? `Editar Unidad Eco-${vehicleToEdit.eco_number}` : 'Dar de Alta Nuevo Vehículo'}
              </h3>
              <p className="text-xs text-slate-400">
                {vehicleToEdit ? 'Actualizar datos de vehículo y póliza de seguro' : 'Registrar nueva unidad en el inventario vehicular'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          
          {/* Eco Number, Year, Plates */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-amber-400 block mb-1">Eco (Número) *</label>
              <input
                type="text"
                required
                value={ecoNumber}
                onChange={e => setEcoNumber(e.target.value)}
                placeholder="Ej. 14"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono font-black text-amber-400 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Año Modelo</label>
              <input
                type="number"
                min="2015"
                max="2027"
                value={year}
                onChange={e => setYear(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Placas *</label>
              <input
                type="text"
                required
                value={plates}
                onChange={e => setPlates(e.target.value.toUpperCase())}
                placeholder="Ej. A-482-TX"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono font-bold text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Marca y Modelo */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Marca del Vehículo</label>
              <select
                value={brand}
                onChange={e => setBrand(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="Nissan">Nissan</option>
                <option value="Chevrolet">Chevrolet</option>
                <option value="Toyota">Toyota</option>
                <option value="Volkswagen">Volkswagen</option>
                <option value="Hyundai">Hyundai</option>
                <option value="Kia">Kia</option>
                <option value="Renault">Renault</option>
                <option value="Otro">Otro</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Modelo / Versión</label>
              <input
                type="text"
                required
                value={model}
                onChange={e => setModel(e.target.value)}
                placeholder="Ej. Versa Sense / Aveo"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Vinculación: Conductor Asignado */}
          <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-2">
            <label className="text-xs font-black text-amber-400 flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>Conductor Titular / Asignado</span>
            </label>
            <p className="text-[11px] text-slate-400">
              Al seleccionar un conductor, el auto se vinculará de inmediato a su perfil de radio despacho y app.
            </p>

            <select
              value={assignedDriverId}
              onChange={e => setAssignedDriverId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
            >
              <option value="none">-- Sin Conductor Asignado (Unidad en Bahía / Disponible) --</option>
              {drivers.map(d => (
                <option key={d.id} value={d.id}>
                  {d.full_name} (Eco actual: {d.eco_number} • Saldo: {d.balance_days} días • ⭐ {d.rating})
                </option>
              ))}
            </select>
          </div>

          {/* Seguro y Póliza */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1 flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-blue-400" />
                <span>Aseguradora y Póliza</span>
              </label>
              <input
                type="text"
                value={insurancePolicy}
                onChange={e => setInsurancePolicy(e.target.value)}
                placeholder="Ej. Qualitas - POL-88410"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white placeholder-slate-600 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Vencimiento de Póliza</span>
              </label>
              <input
                type="date"
                value={insuranceExpiry}
                onChange={e => setInsuranceExpiry(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Estatus y Aire Acondicionado */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1 flex items-center gap-1">
                <Wrench className="w-3.5 h-3.5 text-amber-400" />
                <span>Estatus Operativo</span>
              </label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="active">🟢 Activo para Servicio</option>
                <option value="maintenance">🟡 En Taller / Mantenimiento</option>
                <option value="inactive">🔴 Inactivo / Baja Temporal</option>
              </select>
            </div>

            <div className="flex flex-col justify-end">
              <button
                type="button"
                onClick={() => setHasAc(!hasAc)}
                className={`w-full py-2 px-3 rounded-xl border flex items-center justify-between text-xs font-bold transition ${
                  hasAc 
                    ? 'bg-emerald-950/60 border-emerald-700 text-emerald-400' 
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <span>❄️ Aire Acondicionado (A/C)</span>
                <span className="font-mono">{hasAc ? 'SÍ' : 'NO'}</span>
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-lg transition flex items-center justify-center gap-1.5"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{vehicleToEdit ? 'Guardar Cambios' : 'Registrar Vehículo'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
