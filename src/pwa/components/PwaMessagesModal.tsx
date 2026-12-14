import React from 'react';
import { X, Mail, AlertTriangle, CheckCircle, Clock, Send } from 'lucide-react';
import { useTaxi } from '../../context/TaxiContext';

export const PwaMessagesModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { messages, markMessageAsRead, currentDriver } = useTaxi();

  if (!isOpen) return null;

  // Filter messages intended for all or specifically for current driver
  const normalizedEco = (currentDriver?.eco_number || '').trim().toLowerCase().replace(/^0+/, '');
  const driverMessages = messages.filter(
    m =>
      m.recipient_type === 'all' ||
      m.recipient_id === currentDriver?.id ||
      (normalizedEco && (m.recipient_id || '').trim().toLowerCase().replace(/^0+/, '') === normalizedEco) ||
      Boolean(currentDriver && m.recipient_name?.toLowerCase().includes(`eco ${currentDriver.eco_number.toLowerCase()}`))
  );

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 animate-in fade-in duration-200">
      <div className="w-full max-w-[360px] max-h-[92%] rounded-3xl bg-slate-900 border border-slate-800 p-4 shadow-2xl flex flex-col text-slate-100 relative overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-400/10 text-blue-400">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">Buzón de Mensajes</h3>
              <p className="text-[11px] text-slate-400">Comunicaciones y avisos oficiales</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto space-y-3 py-3 pr-1">
          {driverMessages.length === 0 ? (
            <div className="text-center py-10 bg-slate-950/60 rounded-2xl border border-slate-800 p-6">
              <Mail className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-400">No tienes mensajes en tu buzón.</p>
            </div>
          ) : (
            driverMessages.map(msg => (
              <div
                key={msg.id}
                onClick={() => markMessageAsRead(msg.id)}
                className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                  msg.is_urgent
                    ? 'bg-red-950/20 border-red-500/50'
                    : msg.is_read
                    ? 'bg-slate-950/60 border-slate-800'
                    : 'bg-slate-950 border-blue-500/60 shadow-md'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className={`text-xs font-black flex items-center gap-1.5 ${
                    msg.is_urgent ? 'text-red-400' : 'text-white'
                  }`}>
                    {msg.is_urgent && <AlertTriangle className="w-3.5 h-3.5 text-red-400" />}
                    {msg.subject}
                  </span>
                  {!msg.is_read && (
                    <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
                  )}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed mb-2">
                  {msg.message}
                </p>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-800/60 font-mono">
                  <span>De: {msg.sender_name}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-slate-800">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
          >
            Cerrar Buzón
          </button>
        </div>
      </div>
    </div>
  );
};
