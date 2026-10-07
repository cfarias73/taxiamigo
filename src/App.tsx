/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { TaxiProvider, useTaxi } from './context/TaxiContext';
import { NavigationHeader } from './components/NavigationHeader';
import { OfflineIndicator } from './components/OfflineIndicator';
import { LandingPortal } from './pages/LandingPortal';
import { PwaRoot } from './pwa/PwaRoot';
import { CallCenterView } from './dashboard/callcenter/CallCenterView';
import { AdminView } from './dashboard/admin/AdminView';
import { SOSMonitorView } from './dashboard/sos/SOSMonitorView';

const MainAppContent: React.FC = () => {
  const { environment } = useTaxi();

  if (environment === 'landing') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased selection:bg-amber-400 selection:text-slate-950">
        <OfflineIndicator />
        <LandingPortal />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased selection:bg-amber-400 selection:text-slate-950">
      {/* Top Universal Environment Switcher Header */}
      <NavigationHeader />

      {/* Connectivity & Offline State Indicator */}
      <OfflineIndicator />

      {/* Main Dynamic Viewport Router */}
      <main className="flex-1 flex flex-col justify-start">
        {environment === 'pwa-driver' && <PwaRoot />}
        {environment === 'callcenter' && <CallCenterView />}
        {environment === 'admin' && <AdminView />}
        {environment === 'sos-monitor' && <SOSMonitorView />}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <TaxiProvider>
      <MainAppContent />
    </TaxiProvider>
  );
}
