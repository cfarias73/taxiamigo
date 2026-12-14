import React from 'react';
import { AlertTriangle, Check, MessageSquare, Clock } from 'lucide-react';
import { useTaxi } from '../../context/TaxiContext';

/**
 * Floating high-visibility banner over the Driver PWA Map for:
 *  - ALL unread direct messages sent specifically to the logged-in driver
 *  - ALL unread broadcast/general messages marked as urgent/priority
 * Dismissed with a large ergonomic "LEÍDO" button (also syncs is_read to Supabase and keeps the message in the Inbox).
 */
export const PwaUrgentMessageBanner: React.FC = () => {
  const { messages, currentDriver, markMessageAsRead, incomingService } = useTaxi();

  // Priority Ride Incoming Modal (20s countdown) always takes visual priority
  if (!currentDriver || incomingService) return null;

  const normalizedEco = (currentDriver.eco_number || '').trim().toLowerCase().replace(/^0+/, '');

  const unreadPopupMessages = messages.filter(m => {
    if (m.is_read) return false;

    const isDirectToMe =
      m.recipient_type === 'driver' &&
      (m.recipient_id === currentDriver.id ||
        (m.recipient_id || '').trim().toLowerCase().replace(/^0+/, '') === normalizedEco ||
        Boolean(m.recipient_name && m.recipient_name.toLowerCase().includes(`eco ${currentDriver.eco_number.toLowerCase()}`)));

    const isUrgentGeneral = m.recipient_type === 'all' && m.is_urgent;

    return isDirectToMe || isUrgentGeneral;
  });

  if (unreadPopupMessages.length === 0) return null;

  const activeMsg = unreadPopupMessages[0];
  const isUrgent = activeMsg.is_urgent;

  return (
    <div
      role="alertdialog"
      aria-live="assertive"
      aria-label="Mensaje de Central Taxi Amigo"
      className="absolute inset-x-3 bottom-24 z-40 flex justify-center pointer-events-none animate-in slide-in-from-bottom duration-200"
    >
      <div
        className={`pointer-events-auto w-full max-w-[356px] rounded-2xl p-4 shadow-2xl border backdrop-blur-md text-center ${
          isUrgent
            ? 'bg-red-950/95 border-red-400/80 shadow-red-950/70'
            : 'bg-sky-700/95 border-sky-300/70 shadow-sky-950/70'
        }`}
      >
        {/* Compact Header */}
        <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-white/15 text-[11px] font-bold">
          <span className="flex items-center gap-1.5 text-white truncate">
            {isUrgent ? (
              <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
            ) : (
              <MessageSquare className="w-4 h-4 text-sky-200 shrink-0" />
            )}
            <span className="truncate">
              {isUrgent ? 'Mensaje Prioritario de Central' : 'Mensaje Directo de Central'}
            </span>
          </span>

          <span className="flex items-center gap-1 text-white/80 font-mono tabular-nums shrink-0">
            <Clock className="w-3 h-3" />
            {new Date(activeMsg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            {unreadPopupMessages.length > 1 && (
              <span className="ml-1 text-amber-200">
                · 1/{unreadPopupMessages.length}
              </span>
            )}
          </span>
        </div>

        {/* High-contrast Message Body */}
        <p className="text-[15px] font-bold text-white leading-snug tracking-wide px-1 mb-1.5">
          {activeMsg.message}
        </p>

        <p className="text-[11px] text-white/75 mb-3">
          De: {activeMsg.sender_name}
        </p>

        {/* Ergonomic Touch Button (>= 48px height) */}
        <button
          type="button"
          onClick={() => markMessageAsRead(activeMsg.id)}
          className={`w-full min-h-[48px] rounded-xl font-black text-sm tracking-wider uppercase transition active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg cursor-pointer ${
            isUrgent
              ? 'bg-white hover:bg-amber-50 text-red-950 border-2 border-amber-300'
              : 'bg-white hover:bg-sky-50 text-slate-900 border-2 border-emerald-400'
          }`}
        >
          <Check className="w-5 h-5 stroke-[3] text-emerald-600" />
          <span>LEÍDO</span>
        </button>
      </div>
    </div>
  );
};
