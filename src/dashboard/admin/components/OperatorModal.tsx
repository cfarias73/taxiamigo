import React, { useState, useEffect } from 'react';
import { X, Headphones, Clock, Phone, FileText, CheckCircle } from 'lucide-react';
import { Operator } from '../../../types';

interface OperatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  operatorToEdit: Operator | null;
  onSave: (data: Partial<Operator>) => void;
}

export const OperatorModal: React.FC<OperatorModalProps> = ({
  isOpen,
  onClose,
  operatorToEdit,
  onSave,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [shift, setShift] = useState<'Matutino' | 'Vespertino' | 'Nocturno' | 'Personalizado'>('Matutino');
  const [shiftCustomHours, setShiftCustomHours] = useState('08:00 - 18:00');
  const [birthDate, setBirthDate] = useState('1994-06-15');
  const [notes, setNotes] = useState('');
  const [isActive, setIsActive] = useState<boolean>(true);

  useEffect(() => {
    if (operatorToEdit) {
      setFullName(operatorToEdit.full_name);
      setPhone(operatorToEdit.phone);
      setShift(operatorToEdit.shift || 'Matutino');
      setShiftCustomHours(operatorToEdit.shift_custom_hours || '08:00 - 18:00');
      setBirthDate(operatorToEdit.birth_date || '1994-06-15');
      setNotes(operatorToEdit.notes || '');
      setIsActive(operatorToEdit.is_active);
    } else {
      setFullName('');
      setPhone('55 ');
      setShift('Matutino');
      setShiftCustomHours('08:00 - 18:00');
      setBirthDate('1995-05-15');
      setNotes('Operador de cabina de radio despacho');
      setIsActive(true);
    }
  }, [operatorToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      alert('Por favor ingrese el nombre del operador.');
      return;
    }

    onSave({
      full_name: fullName.trim(),
      phone: phone.trim(),
      shift,
      shift_custom_hours: shift === 'Personalizado' ? shiftCustomHours.trim() : undefined,
      birth_date: birthDate,
      notes: notes.trim(),
      is_active: isActive,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-900 rounded-3xl border border-blue-500/40 p-6 shadow-2xl text-slate-100 relative max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500 text-white flex items-center justify-center font-black">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                {operatorToEdit ? 'Editar Operador' : 'Dar de Alta Operador'}
              </h3>
              <p className="text-xs text-slate-400">
                Personal de cabina de recepción telefónica y radio despacho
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
          
          {/* Nombre */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Nombre Completo *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              placeholder="Ej. Carmen Salinas Peña"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-blue-400 focus:outline-none"
            />
          </div>

          {/* Teléfono & Turno */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-blue-400" />
                <span>Teléfono</span>
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="Ej. 55 4433 2211"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white placeholder-slate-600 focus:border-blue-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>Turno de Trabajo</span>
              </label>
              <select
                value={shift}
                onChange={e => setShift(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-blue-400 focus:outline-none"
              >
                <option value="Matutino">🌅 Matutino (06:00 - 14:00)</option>
                <option value="Vespertino">🌇 Vespertino (14:00 - 22:00)</option>
                <option value="Nocturno">🌙 Nocturno (22:00 - 06:00)</option>
                <option value="Personalizado">⏱️ Personalizado (Definir horario)</option>
              </select>
            </div>
          </div>

          {/* Horario Personalizado (Editable) */}
          {shift === 'Personalizado' && (
            <div className="p-3 bg-blue-950/30 border border-blue-500/30 rounded-2xl animate-in fade-in">
              <label className="text-xs font-bold text-blue-300 block mb-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                <span>Horario Específico de Turno *</span>
              </label>
              <input
                type="text"
                required
                value={shiftCustomHours}
                onChange={e => setShiftCustomHours(e.target.value)}
                placeholder="Ej. 08:00 - 18:00 o 24x24 hrs"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white placeholder-slate-600 focus:border-blue-400 focus:outline-none"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Define las horas de entrada y salida o guardias especiales para este operador.
              </span>
            </div>
          )}

          {/* Notas */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>Notas y Observaciones</span>
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Capacitado en geolocalización y atención de emergencias..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-blue-400 focus:outline-none resize-none"
            />
          </div>

          {/* Estatus */}
          <div className="flex items-center justify-between p-3 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <div className="text-xs font-bold text-white">Estatus del Operador</div>
              <div className="text-[10px] text-slate-400">Permitir acceso al módulo de Call Center y Despacho</div>
            </div>
            <button
              type="button"
              onClick={() => setIsActive(!isActive)}
              className={`px-3 py-1 rounded-xl text-xs font-bold border transition ${
                isActive 
                  ? 'bg-emerald-950 text-emerald-400 border-emerald-800' 
                  : 'bg-red-950 text-red-400 border-red-800'
              }`}
            >
              {isActive ? 'Activo' : 'Inactivo'}
            </button>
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
              className="py-2.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-white font-black text-xs shadow-lg transition flex items-center justify-center gap-1.5"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{operatorToEdit ? 'Guardar Cambios' : 'Registrar Operador'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
