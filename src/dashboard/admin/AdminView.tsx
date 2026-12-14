import React, { useState } from 'react';
import { 
  Users, 
  Car, 
  Headphones, 
  CreditCard, 
  History, 
  Plus, 
  Search, 
  Edit3, 
  Lock, 
  Unlock, 
  Trash2, 
  Link2, 
  Check, 
  X, 
  FileSpreadsheet,
  AlertCircle,
  UserPlus,
  Map,
  Navigation,
  Building2
} from 'lucide-react';
import { useTaxi } from '../../context/TaxiContext';
import { Driver, Vehicle, Operator, DriverBalanceLog, Service } from '../../types';
import { DriverModal } from './components/DriverModal';
import { VehicleModal } from './components/VehicleModal';
import { OperatorModal } from './components/OperatorModal';
import { LinkVehicleModal } from './components/LinkVehicleModal';
import { DriverVehicleInfoBanner } from './components/DriverVehicleInfoBanner';
import { ServiceRouteModal } from './components/ServiceRouteModal';

export const AdminView: React.FC = () => {
  const { 
    drivers, 
    vehicles, 
    operators, 
    services, 
    balanceLogs,
    rechargeDriverBalance,
    toggleDriverLock,
    createDriver,
    updateDriver,
    deleteDriver,
    createVehicle,
    updateVehicle,
    deleteVehicle,
    createOperator,
    updateOperator,
    deleteOperator,
    linkDriverAndVehicle,
    branches,
    activeBranchId,
    setActiveBranchId,
    activeBranch
  } = useTaxi();

  const [activeTab, setActiveTab] = useState<'conductores' | 'vehiculos' | 'operadores' | 'saldos' | 'historial'>('conductores');
  const [searchTerm, setSearchTerm] = useState('');

  // Modals state
  const [isDriverModalOpen, setIsDriverModalOpen] = useState(false);
  const [driverToEdit, setDriverToEdit] = useState<Driver | null>(null);

  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [vehicleToEdit, setVehicleToEdit] = useState<Vehicle | null>(null);

  const [isOperatorModalOpen, setIsOperatorModalOpen] = useState(false);
  const [operatorToEdit, setOperatorToEdit] = useState<Operator | null>(null);

  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [linkDriver, setLinkDriver] = useState<Driver | null>(null);

  // Route map modal state
  const [selectedRouteService, setSelectedRouteService] = useState<Service | null>(null);

  // Balance Recharge Modal State
  const [rechargeModalDriver, setRechargeModalDriver] = useState<Driver | null>(null);
  const [rechargeDays, setRechargeDays] = useState<number>(15);
  const [rechargeAmount, setRechargeAmount] = useState<number>(300);
  const [rechargeNotes, setRechargeNotes] = useState<string>('Pago semanal en efectivo');

  // Strict Branch filtered base lists (Master Profile / Perfil Maestro)
  const branchDrivers = drivers.filter(d => activeBranchId === 'all' || d.branch_id === activeBranchId);
  const branchVehicles = vehicles.filter(v => activeBranchId === 'all' || v.branch_id === activeBranchId);
  const branchOperators = operators.filter(op => activeBranchId === 'all' || op.branch_id === activeBranchId);
  const branchServices = services.filter(s => activeBranchId === 'all' || s.branch_id === activeBranchId);

  // Search filtered handlers
  const filteredDrivers = branchDrivers.filter(d => 
    d.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.eco_number.includes(searchTerm) ||
    d.phone.includes(searchTerm) ||
    (d.vehicle_info && d.vehicle_info.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredVehicles = branchVehicles.filter(v =>
    v.eco_number.includes(searchTerm) ||
    v.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.plates.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (v.assigned_driver_name && v.assigned_driver_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredOperators = branchOperators.filter(op =>
    op.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    op.phone.includes(searchTerm) ||
    op.shift.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredServices = branchServices.filter(s =>
    s.folio.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.driver_eco && s.driver_eco.includes(searchTerm))
  );

  // Driver CRUD Actions
  const handleOpenNewDriver = () => {
    setDriverToEdit(null);
    setIsDriverModalOpen(true);
  };

  const handleEditDriver = (driver: Driver) => {
    setDriverToEdit(driver);
    setIsDriverModalOpen(true);
  };

  const handleSaveDriver = (data: Partial<Driver>) => {
    if (driverToEdit) {
      updateDriver(driverToEdit.id, data);
    } else {
      createDriver(data);
    }
  };

  const handleDeleteDriver = (driver: Driver) => {
    if (window.confirm(`¿Confirmas eliminar al conductor "${driver.full_name}" (Eco-${driver.eco_number})?`)) {
      deleteDriver(driver.id);
    }
  };

  const handleOpenLinkModal = (driver: Driver) => {
    setLinkDriver(driver);
    setIsLinkModalOpen(true);
  };

  // Vehicle CRUD Actions
  const handleOpenNewVehicle = () => {
    setVehicleToEdit(null);
    setIsVehicleModalOpen(true);
  };

  const handleEditVehicle = (vehicle: Vehicle) => {
    setVehicleToEdit(vehicle);
    setIsVehicleModalOpen(true);
  };

  const handleSaveVehicle = (data: Partial<Vehicle>) => {
    if (vehicleToEdit) {
      updateVehicle(vehicleToEdit.id, data);
    } else {
      createVehicle(data);
    }
  };

  const handleDeleteVehicle = (vehicle: Vehicle) => {
    if (window.confirm(`¿Confirmas eliminar la unidad Eco-${vehicle.eco_number} (${vehicle.brand} ${vehicle.model})?`)) {
      deleteVehicle(vehicle.id);
    }
  };

  // Operator CRUD Actions
  const handleOpenNewOperator = () => {
    setOperatorToEdit(null);
    setIsOperatorModalOpen(true);
  };

  const handleEditOperator = (op: Operator) => {
    setOperatorToEdit(op);
    setIsOperatorModalOpen(true);
  };

  const handleSaveOperator = (data: Partial<Operator>) => {
    if (operatorToEdit) {
      updateOperator(operatorToEdit.id, data);
    } else {
      createOperator(data);
    }
  };

  const handleDeleteOperator = (op: Operator) => {
    if (window.confirm(`¿Confirmas dar de baja al operador "${op.full_name}"?`)) {
      deleteOperator(op.id);
    }
  };

  // Recharge Actions
  const handleOpenRecharge = (driver: Driver) => {
    setRechargeModalDriver(driver);
    setRechargeDays(15);
    setRechargeAmount(300);
  };

  const handleConfirmRecharge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rechargeModalDriver) return;

    rechargeDriverBalance(rechargeModalDriver.id, rechargeDays, rechargeNotes, rechargeAmount);
    setRechargeModalDriver(null);
  };

  const handleExportCSV = () => {
    const headers = 'Folio,Cliente,Telefono,Origen,Destino,Estatus,Conductor_Eco,Tarifa_MXN,Fecha\n';
    const rows = services.map(s => 
      `"${s.folio}","${s.client_name}","${s.client_phone}","${s.origin_address}","${s.destination_address || ''}","${s.status}","${s.driver_eco || 'N/A'}",${s.fare_final || s.fare_estimated},"${s.created_at}"`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `TaxiAmigo_Servicios_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 space-y-6">
      
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black text-xl shadow-md">
            🏢
          </div>
          <div>
            <h1 className="text-xl font-black text-white">PANEL DE ADMINISTRACIÓN GENERAL</h1>
            <p className="text-xs text-slate-400">
              Altas y bajas de catálogo, vinculación de unidades, control de saldo y despachos
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Branch Selector (Master Profile / Multi-Sucursal) */}
          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-2 rounded-xl border border-slate-800">
            <Building2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <select
              value={activeBranchId}
              onChange={e => setActiveBranchId(e.target.value)}
              className="bg-transparent text-xs text-amber-400 font-bold focus:outline-none cursor-pointer"
            >
              <option value="all" className="bg-slate-900 text-white">🌐 Perfil Maestro (Todas)</option>
              {branches.map(b => (
                <option key={b.id} value={b.id} className="bg-slate-900 text-white">
                  📍 {b.name} ({b.code})
                </option>
              ))}
            </select>
          </div>

          {/* Global Search Bar */}
          <div className="relative w-full md:w-64">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por Eco, nombre o placas..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          </div>
        </div>
      </div>

      {/* Driver-Vehicle Architecture Banner & Explanation */}
      <DriverVehicleInfoBanner />

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-800">
        <button
          onClick={() => setActiveTab('conductores')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black transition ${
            activeTab === 'conductores'
              ? 'bg-amber-400 text-slate-950 shadow-md'
              : 'bg-slate-900/60 text-slate-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Conductores ({drivers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('vehiculos')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black transition ${
            activeTab === 'vehiculos'
              ? 'bg-amber-400 text-slate-950 shadow-md'
              : 'bg-slate-900/60 text-slate-400 hover:text-white'
          }`}
        >
          <Car className="w-4 h-4" />
          <span>Vehículos ({vehicles.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('operadores')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black transition ${
            activeTab === 'operadores'
              ? 'bg-amber-400 text-slate-950 shadow-md'
              : 'bg-slate-900/60 text-slate-400 hover:text-white'
          }`}
        >
          <Headphones className="w-4 h-4" />
          <span>Operadores ({operators.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('saldos')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black transition ${
            activeTab === 'saldos'
              ? 'bg-amber-400 text-slate-950 shadow-md'
              : 'bg-slate-900/60 text-slate-400 hover:text-white'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Control de Saldo &amp; Recargas</span>
        </button>

        <button
          onClick={() => setActiveTab('historial')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black transition ${
            activeTab === 'historial'
              ? 'bg-amber-400 text-slate-950 shadow-md'
              : 'bg-slate-900/60 text-slate-400 hover:text-white'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Historial de Servicios ({services.length})</span>
        </button>
      </div>

      {/* TAB 1: CONDUCTORES */}
      {activeTab === 'conductores' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-800">
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-400" />
                <span>Catálogo de Conductores</span>
              </h3>
              <p className="text-xs text-slate-400">
                Choferes registrados, asignación vehicular, saldo de días y permisos de radio
              </p>
            </div>

            {/* BUTTON: DAR DE ALTA CONDUCTOR */}
            <button
              onClick={handleOpenNewDriver}
              className="px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg transition active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              <span>Dar de Alta Conductor</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-[10px] text-slate-400 uppercase font-mono">
                <tr>
                  <th className="p-3 rounded-l-xl">Eco</th>
                  <th className="p-3">Conductor</th>
                  <th className="p-3">Teléfono</th>
                  <th className="p-3">Vehículo Vinculado</th>
                  <th className="p-3">Licencia</th>
                  <th className="p-3">Saldo (Días)</th>
                  <th className="p-3">Estatus</th>
                  <th className="p-3 rounded-r-xl text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredDrivers.map(d => {
                  const linkedVeh = vehicles.find(v => v.id === d.vehicle_id);
                  return (
                    <tr key={d.id} className="hover:bg-slate-850">
                      <td className="p-3 font-mono font-black text-amber-400">
                        <span className="bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                          Eco-{d.eco_number}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-white">
                        <div>{d.full_name}</div>
                        <span className="text-[10px] text-slate-500 font-mono">Viajes: {d.total_trips} • ⭐ {d.rating}</span>
                      </td>
                      <td className="p-3 font-mono">{d.phone}</td>
                      <td className="p-3">
                        {linkedVeh ? (
                          <div className="flex items-center gap-1.5">
                            <span className="bg-blue-950/80 text-blue-300 border border-blue-800/80 px-2 py-0.5 rounded-lg text-[11px] font-mono">
                              {linkedVeh.brand} {linkedVeh.model} ({linkedVeh.plates})
                            </span>
                            <button
                              onClick={() => handleOpenLinkModal(d)}
                              className="p-1 rounded bg-slate-800 text-slate-400 hover:text-amber-400 transition"
                              title="Cambiar vehículo vinculado"
                            >
                              <Link2 className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleOpenLinkModal(d)}
                            className="text-amber-400 bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition"
                          >
                            <Link2 className="w-3 h-3" />
                            <span>Vincular Auto</span>
                          </button>
                        )}
                      </td>
                      <td className="p-3 font-mono">
                        <div>{d.license_number}</div>
                        <span className="text-[10px] text-slate-500">Vence: {d.license_expiry}</span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2.5 py-1 rounded-xl text-xs font-mono font-black ${
                          d.balance_days > 5
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            : d.balance_days > 0
                            ? 'bg-amber-950 text-amber-400 border border-amber-800'
                            : 'bg-red-950 text-red-400 border border-red-800 animate-pulse'
                        }`}>
                          {d.balance_days} Días
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          d.is_locked
                            ? 'bg-red-950 text-red-400 border border-red-800'
                            : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        }`}>
                          {d.is_locked ? 'Bloqueado' : 'Activo'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenRecharge(d)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] shadow transition"
                            title="Recargar Saldo"
                          >
                            + Saldo
                          </button>
                          <button
                            onClick={() => handleEditDriver(d)}
                            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 hover:text-amber-400 transition"
                            title="Editar Datos del Conductor"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => toggleDriverLock(d.id)}
                            className={`p-1.5 rounded-lg border transition ${
                              d.is_locked
                                ? 'bg-red-900 text-red-300 border-red-700'
                                : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                            }`}
                            title={d.is_locked ? 'Desbloquear acceso' : 'Bloquear acceso'}
                          >
                            {d.is_locked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => handleDeleteDriver(d)}
                            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-red-400 border border-slate-700 transition"
                            title="Eliminar Conductor"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: VEHICULOS */}
      {activeTab === 'vehiculos' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-800">
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Car className="w-5 h-5 text-amber-400" />
                <span>Inventario de Flota Vehicular</span>
              </h3>
              <p className="text-xs text-slate-400">
                Unidades mecánicas, placas, seguros, pólizas y conductor titular asignado
              </p>
            </div>

            {/* BUTTON: DAR DE ALTA VEHÍCULO */}
            <button
              onClick={handleOpenNewVehicle}
              className="px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg transition active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Dar de Alta Vehículo</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-[10px] text-slate-400 uppercase font-mono">
                <tr>
                  <th className="p-3 rounded-l-xl">Eco</th>
                  <th className="p-3">Marca y Modelo</th>
                  <th className="p-3">Año</th>
                  <th className="p-3">Placas</th>
                  <th className="p-3">Conductor Asignado</th>
                  <th className="p-3">Póliza Seguro</th>
                  <th className="p-3">Aire A/C</th>
                  <th className="p-3">Estatus</th>
                  <th className="p-3 rounded-r-xl text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredVehicles.map(v => (
                  <tr key={v.id} className="hover:bg-slate-850">
                    <td className="p-3 font-mono font-black text-amber-400">
                      <span className="bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                        Eco-{v.eco_number}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-white">
                      {v.brand} {v.model}
                    </td>
                    <td className="p-3 font-mono">{v.year}</td>
                    <td className="p-3 font-mono font-bold text-amber-300">{v.plates}</td>
                    <td className="p-3">
                      {v.assigned_driver_name ? (
                        <span className="text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/80 text-[11px]">
                          {v.assigned_driver_name}
                        </span>
                      ) : (
                        <span className="text-slate-500 italic text-[11px]">Sin asignar (En patio)</span>
                      )}
                    </td>
                    <td className="p-3 font-mono">
                      <div>{v.insurance_policy}</div>
                      <span className="text-[10px] text-slate-500">Vence: {v.insurance_expiry}</span>
                    </td>
                    <td className="p-3">
                      {v.has_ac ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> SÍ
                        </span>
                      ) : (
                        <span className="text-slate-500">No</span>
                      )}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded border font-mono text-[10px] font-bold ${
                        v.status === 'active' 
                          ? 'bg-emerald-950 text-emerald-400 border-emerald-800' 
                          : v.status === 'maintenance'
                          ? 'bg-amber-950 text-amber-400 border-amber-800'
                          : 'bg-red-950 text-red-400 border-red-800'
                      }`}>
                        {v.status === 'active' ? 'Activo' : v.status === 'maintenance' ? 'En Taller' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleEditVehicle(v)}
                          className="p-1.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 hover:text-amber-400 transition"
                          title="Editar Vehículo"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteVehicle(v)}
                          className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-red-400 border border-slate-700 transition"
                          title="Eliminar Vehículo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: OPERADORES */}
      {activeTab === 'operadores' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-800">
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Headphones className="w-5 h-5 text-blue-400" />
                <span>Operadores de Call Center y Radio Despacho</span>
              </h3>
              <p className="text-xs text-slate-400">
                Personal autorizado para recepción de llamadas, asignación GPS y monitoreo SOS
              </p>
            </div>

            {/* BUTTON: DAR DE ALTA OPERADOR */}
            <button
              onClick={handleOpenNewOperator}
              className="px-4 py-2.5 rounded-2xl bg-blue-500 hover:bg-blue-400 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg transition active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Dar de Alta Operador</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-[10px] text-slate-400 uppercase font-mono">
                <tr>
                  <th className="p-3 rounded-l-xl">Operador</th>
                  <th className="p-3">Turno</th>
                  <th className="p-3">Teléfono</th>
                  <th className="p-3">Notas</th>
                  <th className="p-3">Estatus</th>
                  <th className="p-3 text-right">Despachos Totales</th>
                  <th className="p-3 rounded-r-xl text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredOperators.map(op => (
                  <tr key={op.id} className="hover:bg-slate-850">
                    <td className="p-3 font-bold text-white">{op.full_name}</td>
                    <td className="p-3">
                      <span className="bg-blue-950 text-blue-400 px-2 py-0.5 rounded-full border border-blue-800 text-[10px] font-bold">
                        Turno {op.shift}
                      </span>
                      {op.shift === 'Personalizado' && op.shift_custom_hours && (
                        <span className="block text-[10px] font-mono text-slate-400 mt-0.5">
                          {op.shift_custom_hours}
                        </span>
                      )}
                    </td>
                    <td className="p-3 font-mono">{op.phone}</td>
                    <td className="p-3 text-slate-400 text-[11px] truncate max-w-[180px]">{op.notes || '—'}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        op.is_active 
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' 
                          : 'bg-red-950 text-red-400 border border-red-800'
                      }`}>
                        {op.is_active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-400">
                      {op.total_dispatches} servicios
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleEditOperator(op)}
                          className="p-1.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 hover:text-blue-400 transition"
                          title="Editar Operador"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteOperator(op)}
                          className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-red-400 border border-slate-700 transition"
                          title="Eliminar Operador"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: CONTROL DE SALDO & RECARGAS */}
      {activeTab === 'saldos' && (
        <div className="space-y-6">
          {/* Top Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-3xl">
              <span className="text-[10px] font-bold uppercase text-slate-400">Unidades con Saldo Activo</span>
              <div className="text-2xl font-black text-emerald-400 font-mono mt-1">
                {drivers.filter(d => d.balance_days > 0).length} Unidades
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-3xl">
              <span className="text-[10px] font-bold uppercase text-slate-400">Unidades Bloqueadas por Saldo (0d)</span>
              <div className="text-2xl font-black text-red-400 font-mono mt-1">
                {drivers.filter(d => d.balance_days <= 0).length} Unidades
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-3xl">
              <span className="text-[10px] font-bold uppercase text-slate-400">Total Recaudado por Cuotas</span>
              <div className="text-2xl font-black text-amber-400 font-mono mt-1">
                ${balanceLogs.reduce((a: number, c: DriverBalanceLog) => a + (c.amount_paid || 0), 0)} MXN
              </div>
            </div>
          </div>

          {/* Audit History Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
            <h3 className="text-base font-black text-white">Bitácora de Transacciones de Saldo</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-[10px] text-slate-400 uppercase font-mono">
                  <tr>
                    <th className="p-3 rounded-l-xl">Fecha</th>
                    <th className="p-3">Unidad Eco</th>
                    <th className="p-3">Días Añadidos</th>
                    <th className="p-3">Monto Pagado</th>
                    <th className="p-3">Nuevo Saldo</th>
                    <th className="p-3 rounded-r-xl">Motivo / Notas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {balanceLogs.map((t: DriverBalanceLog) => (
                    <tr key={t.id} className="hover:bg-slate-850">
                      <td className="p-3 font-mono text-slate-400">{t.created_at}</td>
                      <td className="p-3 font-bold text-amber-400">Eco-{t.driver_eco}</td>
                      <td className="p-3 font-mono font-bold text-emerald-400">+{t.days_added} días</td>
                      <td className="p-3 font-mono font-bold text-white">${t.amount_paid || 0} MXN</td>
                      <td className="p-3 font-mono text-slate-300">{t.new_balance} días</td>
                      <td className="p-3 text-slate-400">{t.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: HISTORIAL GENERAL DE SERVICIOS */}
      {activeTab === 'historial' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-base font-black text-white">Histórico General de Viajes</h3>
            <button
              onClick={handleExportCSV}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Exportar Reporte a Excel (CSV)</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-[10px] text-slate-400 uppercase font-mono">
                <tr>
                  <th className="p-3 rounded-l-xl">Folio</th>
                  <th className="p-3">Cliente</th>
                  <th className="p-3">Origen</th>
                  <th className="p-3">Destino</th>
                  <th className="p-3">Unidad</th>
                  <th className="p-3">Estatus</th>
                  <th className="p-3 text-right">Tarifa</th>
                  <th className="p-3 rounded-r-xl text-center">Ruta Satelital</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredServices.map(s => (
                  <tr key={s.id} className="hover:bg-slate-850">
                    <td className="p-3 font-mono font-bold text-amber-400">{s.folio}</td>
                    <td className="p-3 font-bold text-white">{s.client_name}</td>
                    <td className="p-3 truncate max-w-[160px]">{s.origin_address}</td>
                    <td className="p-3 truncate max-w-[160px]">{s.destination_address || 'Sin destino'}</td>
                    <td className="p-3 font-mono">{s.driver_eco ? `Eco-${s.driver_eco}` : 'Sin asignar'}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        s.status === 'completado' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                        s.status === 'cancelado' ? 'bg-red-950 text-red-400 border border-red-800' :
                        'bg-amber-950 text-amber-400 border border-amber-800'
                      }`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-400">
                      ${s.fare_final || s.fare_estimated} MXN
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => setSelectedRouteService(s)}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-400/10 hover:bg-amber-400/20 text-amber-400 border border-amber-400/30 text-xs font-bold transition flex items-center justify-center gap-1 mx-auto"
                        title="Ver trayecto recorrido en mapa"
                      >
                        <Map className="w-3.5 h-3.5" />
                        <span>Ver Ruta</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 0: VISUALIZADOR DE RUTA RECORRIDA */}
      <ServiceRouteModal
        isOpen={!!selectedRouteService}
        onClose={() => setSelectedRouteService(null)}
        service={selectedRouteService}
      />

      {/* MODAL 1: CONDUCTOR (CREAR / EDITAR) */}
      <DriverModal
        isOpen={isDriverModalOpen}
        onClose={() => setIsDriverModalOpen(false)}
        driverToEdit={driverToEdit}
        vehicles={branchVehicles}
        branches={branches}
        defaultBranchId={activeBranchId}
        onSave={handleSaveDriver}
      />

      {/* MODAL 2: VEHÍCULO (CREAR / EDITAR) */}
      <VehicleModal
        isOpen={isVehicleModalOpen}
        onClose={() => setIsVehicleModalOpen(false)}
        vehicleToEdit={vehicleToEdit}
        drivers={drivers}
        onSave={handleSaveVehicle}
      />

      {/* MODAL 3: OPERADOR (CREAR / EDITAR) */}
      <OperatorModal
        isOpen={isOperatorModalOpen}
        onClose={() => setIsOperatorModalOpen(false)}
        operatorToEdit={operatorToEdit}
        onSave={handleSaveOperator}
      />

      {/* MODAL 4: VINCULAR DIRECTO CONDUCTOR-VEHICULO */}
      <LinkVehicleModal
        isOpen={isLinkModalOpen}
        onClose={() => setIsLinkModalOpen(false)}
        driver={linkDriver}
        vehicles={vehicles}
        onLink={(dId, vId) => linkDriverAndVehicle(dId, vId)}
      />

      {/* MODAL 5: RECARGA DE SALDO */}
      {rechargeModalDriver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-sm bg-slate-900 rounded-3xl border border-emerald-500/50 p-5 shadow-2xl text-left">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-400" />
                <span>Recargar Saldo Conductor</span>
              </h3>
              <button
                onClick={() => setRechargeModalDriver(null)}
                className="p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 mb-3">
              <div className="text-xs font-bold text-white">{rechargeModalDriver.full_name}</div>
              <div className="text-[11px] text-amber-400 font-mono">Unidad Eco-{rechargeModalDriver.eco_number}</div>
              <div className="text-[11px] text-slate-400 mt-1">Saldo actual: {rechargeModalDriver.balance_days} días</div>
            </div>

            <form onSubmit={handleConfirmRecharge} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Días a Añadir:</label>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {[7, 15, 30].map(d => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        setRechargeDays(d);
                        setRechargeAmount(d === 7 ? 150 : d === 15 ? 300 : 550);
                      }}
                      className={`py-1.5 rounded-xl text-xs font-black border transition ${
                        rechargeDays === d ? 'bg-amber-400 text-slate-950 border-amber-300' : 'bg-slate-950 text-slate-300 border-slate-800'
                      }`}
                    >
                      +{d} Días
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  value={rechargeDays}
                  onChange={e => setRechargeDays(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Monto Pagado ($ MXN):</label>
                <input
                  type="number"
                  value={rechargeAmount}
                  onChange={e => setRechargeAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-emerald-400 font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Nota / Folio de Recibo:</label>
                <input
                  type="text"
                  value={rechargeNotes}
                  onChange={e => setRechargeNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRechargeModalDriver(null)}
                  className="py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow"
                >
                  Confirmar Recarga
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
