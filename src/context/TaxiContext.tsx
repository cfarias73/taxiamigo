import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  Driver, 
  Vehicle, 
  Operator, 
  Service, 
  FrequentAddress, 
  InternalMessage, 
  DriverBalanceLog, 
  EmergencyAlert,
  SecurityReport,
  DriverOperationalStatus,
  UserRole
} from '../types';
import { 
  INITIAL_DRIVERS, 
  INITIAL_VEHICLES, 
  INITIAL_OPERATORS, 
  INITIAL_SERVICES, 
  INITIAL_FREQUENT_ADDRESSES, 
  INITIAL_MESSAGES, 
  INITIAL_BALANCE_LOGS, 
  INITIAL_EMERGENCIES,
  INITIAL_SECURITY_REPORTS 
} from '../data/mockDatabase';
import { sounds } from '../services/soundEffects';
import { supabaseService } from '../services/supabaseService';
import { isSupabaseConfigured } from '../services/supabaseClient';

export type ActiveEnvironment = 'landing' | 'pwa-driver' | 'callcenter' | 'admin' | 'sos-monitor';

interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  driver_id?: string;
  operator_id?: string;
}

interface TaxiContextType {
  // Navigation & Environments
  environment: ActiveEnvironment;
  setEnvironment: (env: ActiveEnvironment) => void;
  isMobileSimulator: boolean;
  setIsMobileSimulator: (isSim: boolean) => void;
  
  // GPS & Live Geolocation
  userLocation: { lat: number; lng: number; accuracy?: number } | null;
  locationPermission: 'prompt' | 'granted' | 'denied' | 'requesting';
  locationError: string | null;
  requestUserLocation: () => Promise<{ lat: number; lng: number } | null>;

  // Auth & Cloud
  currentUser: AuthUser | null;
  setCustomUser: (user: AuthUser | null) => void;
  isSupabaseOnline: boolean;
  loginAsDriver: (ecoNumber: string, password?: string) => { success: boolean; message?: string };
  loginAsOperator: (operatorId?: string) => void;
  loginAsAdmin: () => void;
  logout: () => void;
  
  // Active Driver (when viewing PWA)
  currentDriver: Driver;
  updateDriverStatus: (status: DriverOperationalStatus) => boolean;
  
  // Database Entities
  drivers: Driver[];
  vehicles: Vehicle[];
  operators: Operator[];
  services: Service[];
  frequentAddresses: FrequentAddress[];
  messages: InternalMessage[];
  balanceLogs: DriverBalanceLog[];
  emergencies: EmergencyAlert[];
  securityReports: SecurityReport[];
  
  // Active PWA Trip Flow
  activeTrip: Service | null;
  incomingService: Service | null;
  incomingCountdown: number;
  acceptIncomingService: () => void;
  rejectIncomingService: () => void;
  advanceTripStatus: () => void;
  finishTrip: (fareFinal: number, paymentMethod: 'Efectivo' | 'Transferencia' | 'Tarjeta') => void;
  
  // Scheduled Services Actions
  claimScheduledService: (serviceId: string) => void;
  releaseScheduledService: (serviceId: string) => void;
  createScheduledService: (data: Partial<Service>) => Service;
  
  // Dispatch Actions
  createPhoneRequest: (data: {
    client_phone: string;
    client_name: string;
    origin_address: string;
    origin_between_streets: string;
    destination_address?: string;
    zone: string;
    fare_estimated: number;
    notes?: string;
    saveAsFrequent?: boolean;
    frequentLabel?: string;
  }) => Service;
  autoAssignService: (serviceId: string) => { success: boolean; message: string; driver?: Driver };
  manualAssignService: (serviceId: string, driverId: string) => { success: boolean; message: string };
  cancelService: (serviceId: string, reason: string) => void;
  
  // Balance Management
  rechargeDriverBalance: (driverId: string, daysToAdd: number, reason: string, amountPaid?: number) => void;
  toggleDriverLock: (driverId: string) => void;
  
  // SOS & Emergency
  triggerDriverSOS: (notes?: string) => void;
  resolveEmergency: (emergencyId: string, resolutionNotes: string) => void;
  activeSOSCount: number;
  
  // Messaging
  sendInternalMessage: (data: {
    recipient_type: 'all' | 'driver';
    recipient_id?: string;
    subject: string;
    message: string;
    is_urgent?: boolean;
  }) => void;
  markMessageAsRead: (messageId: string) => void;
  
  // Security Photo Reports
  submitSecurityReport: (report: Omit<SecurityReport, 'id' | 'timestamp' | 'status'>) => void;
  
  // Entity Management (Conductores, Vehículos, Operadores)
  createDriver: (data: Partial<Driver>) => Driver;
  updateDriver: (driverId: string, data: Partial<Driver>) => void;
  deleteDriver: (driverId: string) => void;
  createVehicle: (data: Partial<Vehicle>) => Vehicle;
  updateVehicle: (vehicleId: string, data: Partial<Vehicle>) => void;
  deleteVehicle: (vehicleId: string) => void;
  createOperator: (data: Partial<Operator>) => Operator;
  updateOperator: (operatorId: string, data: Partial<Operator>) => void;
  deleteOperator: (operatorId: string) => void;
  linkDriverAndVehicle: (driverId: string, vehicleId?: string) => void;

  // Address Management
  saveFrequentAddress: (address: Omit<FrequentAddress, 'id' | 'times_used'>) => void;
  deleteFrequentAddress: (id: string) => void;
  
  // Sound Settings
  soundEnabled: boolean;
  toggleSound: () => void;
  
  // Simulators for testing
  simulateIncomingTripForCurrentDriver: () => void;
  simulateNewCustomerCall: () => void;
}

const TaxiContext = createContext<TaxiContextType | undefined>(undefined);

export const TaxiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation & Shell
  const [environment, setEnvironment] = useState<ActiveEnvironment>('landing');
  const [isMobileSimulator, setIsMobileSimulator] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Live GPS Geolocation State
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number; accuracy?: number } | null>(null);
  const [locationPermission, setLocationPermission] = useState<'prompt' | 'granted' | 'denied' | 'requesting'>('prompt');
  const [locationError, setLocationError] = useState<string | null>(null);

  // Entities State
  const [drivers, setDrivers] = useState<Driver[]>(INITIAL_DRIVERS);
  const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_VEHICLES);
  const [operators, setOperators] = useState<Operator[]>(INITIAL_OPERATORS);
  const [services, setServices] = useState<Service[]>(INITIAL_SERVICES);
  const [frequentAddresses, setFrequentAddresses] = useState<FrequentAddress[]>(INITIAL_FREQUENT_ADDRESSES);
  const [messages, setMessages] = useState<InternalMessage[]>(INITIAL_MESSAGES);
  const [balanceLogs, setBalanceLogs] = useState<DriverBalanceLog[]>(INITIAL_BALANCE_LOGS);
  const [emergencies, setEmergencies] = useState<EmergencyAlert[]>(INITIAL_EMERGENCIES);
  const [securityReports, setSecurityReports] = useState<SecurityReport[]>(INITIAL_SECURITY_REPORTS);

  // Geolocation Request Function
  const requestUserLocation = useCallback((): Promise<{ lat: number; lng: number } | null> => {
    return new Promise((resolve) => {
      if (!('geolocation' in navigator)) {
        setLocationError('La geolocalización no es soportada por este navegador.');
        setLocationPermission('denied');
        resolve(null);
        return;
      }

      setLocationPermission('requesting');
      setLocationError(null);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const accuracy = position.coords.accuracy;

          const loc = { lat, lng, accuracy };
          setUserLocation(loc);
          setLocationPermission('granted');

          // Shift current driver position to real user GPS coordinates
          setDrivers(prevDrivers => {
            return prevDrivers.map((driver, index) => {
              if (index === 0) {
                // Main active driver (Roberto / Eco 14)
                return { ...driver, current_lat: lat, current_lng: lng };
              }
              // Scatter other fleet units in a realistic 1-3km radius around the user
              const angle = (index * (360 / (prevDrivers.length - 1)) * Math.PI) / 180;
              const radiusOffsetLat = Math.sin(angle) * 0.012;
              const radiusOffsetLng = Math.cos(angle) * 0.012;
              return {
                ...driver,
                current_lat: lat + radiusOffsetLat,
                current_lng: lng + radiusOffsetLng,
              };
            });
          });

          // Shift demo services origin/destination near user's location
          setServices(prevServices => {
            return prevServices.map((srv, index) => {
              const offsetLat = ((index % 3) - 1) * 0.008;
              const offsetLng = (((index + 1) % 3) - 1) * 0.008;
              return {
                ...srv,
                origin_coords: { lat: lat + offsetLat, lng: lng + offsetLng },
                destination_coords: srv.destination_coords
                  ? { lat: lat + offsetLat * 2, lng: lng + offsetLng * 2 }
                  : undefined,
              };
            });
          });

          resolve({ lat, lng });
        },
        (error) => {
          console.warn('Permiso de GPS o error de geolocalización:', error.message);
          setLocationPermission('denied');
          setLocationError(
            error.code === 1
              ? 'Permiso de ubicación denegado por el usuario.'
              : 'No se pudo obtener la posición GPS actual.'
          );
          resolve(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  }, []);

  // Request location automatically on mount
  useEffect(() => {
    requestUserLocation();
  }, [requestUserLocation]);

  const [currentUser, setCurrentUser] = useState<AuthUser>({
    id: 'prof-drv-01',
    name: 'Roberto Gómez Morales',
    role: 'driver',
    email: 'beto.morales@taxiamigo.com',
    driver_id: 'drv-01',
  });

  const [isSupabaseOnline, setIsSupabaseOnline] = useState<boolean>(isSupabaseConfigured());

  // Check Supabase session on startup
  useEffect(() => {
    supabaseService.getActiveSession().then(sessionUser => {
      if (sessionUser) {
        setCurrentUser(sessionUser);
        setIsSupabaseOnline(true);
      }
    });
  }, []);

  const setCustomUser = useCallback((user: AuthUser | null) => {
    if (user) {
      setCurrentUser(user);
      setIsSupabaseOnline(isSupabaseConfigured());
      // Adjust environment to user role
      if (user.role === 'admin') setEnvironment('admin');
      else if (user.role === 'operator') setEnvironment('callcenter');
      else setEnvironment('pwa-driver');
    } else {
      setCurrentUser({
        id: 'guest',
        name: 'Invitado',
        role: 'driver',
        email: '',
      });
    }
  }, []);

  // Current Driver reference
  const currentDriver = drivers.find(d => d.id === (currentUser?.driver_id || 'drv-01')) || drivers[0];

  // Active Trip & Incoming Assignment state
  const [activeTrip, setActiveTrip] = useState<Service | null>(null);
  const [incomingService, setIncomingService] = useState<Service | null>(null);
  const [incomingCountdown, setIncomingCountdown] = useState<number>(20);

  // Sync active trip with services list
  useEffect(() => {
    if (currentDriver) {
      const ongoing = services.find(
        s => s.driver_id === currentDriver.id && ['asignado', 'en_camino', 'a_bordo'].includes(s.status)
      );
      setActiveTrip(ongoing || null);
    }
  }, [services, currentDriver]);

  // Handle countdown for incoming trip assignment (20-second timer)
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (incomingService && incomingCountdown > 0) {
      timer = setInterval(() => {
        setIncomingCountdown(prev => {
          if (prev <= 1) {
            // Auto reject when timer expires
            setIncomingService(null);
            return 20;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [incomingService, incomingCountdown]);

  // Sound toggle
  const toggleSound = useCallback(() => {
    setSoundEnabled(prev => {
      const next = !prev;
      sounds.setSoundEnabled(next);
      return next;
    });
  }, []);

  // Driver Login with balance and PIN validation
  const loginAsDriver = useCallback((identifier: string, passwordOrPin?: string): { success: boolean; message?: string } => {
    const cleanId = identifier.trim().toLowerCase();
    const cleanEco = cleanId.replace(/^0+/, '');
    
    const driver = drivers.find(d => 
      d.eco_number.toLowerCase() === cleanId || 
      d.eco_number.replace(/^0+/, '') === cleanEco ||
      d.id.toLowerCase() === cleanId ||
      d.phone.replace(/[^0-9]/g, '') === cleanId.replace(/[^0-9]/g, '') ||
      (d.email && d.email.toLowerCase() === cleanId)
    );
    
    if (!driver) {
      return { success: false, message: `No se encontró ningún conductor registrado con el Eco o número "${identifier}".` };
    }

    // Validate PIN if driver has one configured and passwordOrPin is passed
    if (passwordOrPin && passwordOrPin.trim() !== '' && driver.pin && driver.pin.trim() !== '') {
      if (driver.pin.trim() !== passwordOrPin.trim()) {
        return { success: false, message: `PIN o contraseña incorrecta para la unidad Eco-${driver.eco_number}.` };
      }
    }
    
    // Strict business rule: Saldo = 0 locks access!
    if (driver.balance_days <= 0 || driver.is_locked) {
      return { 
        success: false, 
        message: `Acceso restringido: La unidad Eco-${driver.eco_number} tiene 0 días de saldo restante. Favor de acudir a Central para recargar servicio.` 
      };
    }

    setCurrentUser({
      id: driver.profile_id,
      name: driver.full_name,
      role: 'driver',
      email: driver.email || `unidad.${driver.eco_number}@taxiamigo.com`,
      driver_id: driver.id,
    });
    setEnvironment('pwa-driver');
    sounds.playSuccess();
    return { success: true };
  }, [drivers]);

  const loginAsOperator = useCallback((operatorId?: string) => {
    const op = operators.find(o => o.id === operatorId) || operators[0];
    setCurrentUser({
      id: op.profile_id,
      name: op.full_name,
      role: 'operator',
      email: 'despacho@taxiamigo.com',
      operator_id: op.id,
    });
    setEnvironment('callcenter');
    sounds.playTap();
  }, [operators]);

  const loginAsAdmin = useCallback(() => {
    setCurrentUser({
      id: 'prof-admin',
      name: 'Administrador General',
      role: 'admin',
      email: 'admin@taxiamigo.com',
    });
    setEnvironment('admin');
    sounds.playTap();
  }, []);

  const logout = useCallback(() => {
    supabaseService.signOut();
    setCurrentUser({
      id: 'guest',
      name: 'Invitado',
      role: 'driver',
      email: '',
    });
    setEnvironment('landing');
    sounds.playTap();
  }, []);

  // Update driver operational status
  const updateDriverStatus = useCallback((newStatus: DriverOperationalStatus): boolean => {
    if (!currentDriver) return false;

    // Strict rule: cannot go "libre" if balance is 0 or locked
    if (newStatus === 'libre' && (currentDriver.balance_days <= 0 || currentDriver.is_locked)) {
      alert(`⚠️ Bloqueo de Servicio: No puedes ponerte "Libre" con 0 días de saldo. Acude a la Central para recargar.`);
      return false;
    }

    setDrivers(prev => prev.map(d => {
      if (d.id === currentDriver.id) {
        return { ...d, current_status: newStatus };
      }
      return d;
    }));

    sounds.playStatusChange();
    return true;
  }, [currentDriver]);

  // Driver accepts incoming ride from modal
  const acceptIncomingService = useCallback(() => {
    if (!incomingService || !currentDriver) return;
    
    setServices(prev => prev.map(s => {
      if (s.id === incomingService.id) {
        return {
          ...s,
          status: 'en_camino',
          driver_id: currentDriver.id,
          driver_name: currentDriver.full_name,
          driver_eco: currentDriver.eco_number,
          vehicle_plates: currentDriver.vehicle_info?.split('•')[1]?.trim() || 'A-482-TX',
          assigned_at: new Date().toISOString(),
        };
      }
      return s;
    }));

    setDrivers(prev => prev.map(d => {
      if (d.id === currentDriver.id) {
        return { ...d, current_status: 'encamino' };
      }
      return d;
    }));

    setIncomingService(null);
    sounds.playSuccess();
  }, [incomingService, currentDriver]);

  // Driver rejects incoming ride
  const rejectIncomingService = useCallback(() => {
    if (!incomingService) return;
    setServices(prev => prev.map(s => {
      if (s.id === incomingService.id) {
        return { ...s, status: 'solicitado', driver_id: undefined };
      }
      return s;
    }));
    setIncomingService(null);
    sounds.playTap();
  }, [incomingService]);

  // Advance trip lifecycle in PWA
  const advanceTripStatus = useCallback(() => {
    if (!activeTrip || !currentDriver) return;

    if (activeTrip.status === 'en_camino') {
      // Llegó al origen -> Subir pasajero
      setServices(prev => prev.map(s => {
        if (s.id === activeTrip.id) {
          return {
            ...s,
            status: 'a_bordo',
            picked_up_at: new Date().toISOString(),
          };
        }
        return s;
      }));

      setDrivers(prev => prev.map(d => {
        if (d.id === currentDriver.id) {
          return { ...d, current_status: 'abordar' };
        }
        return d;
      }));

      sounds.playStatusChange();
    }
  }, [activeTrip, currentDriver]);

  // Finish active trip with collected fare
  const finishTrip = useCallback((fareFinal: number, paymentMethod: 'Efectivo' | 'Transferencia' | 'Tarjeta') => {
    if (!activeTrip || !currentDriver) return;

    setServices(prev => prev.map(s => {
      if (s.id === activeTrip.id) {
        return {
          ...s,
          status: 'completado',
          fare_final: fareFinal,
          payment_method: paymentMethod,
          completed_at: new Date().toISOString(),
        };
      }
      return s;
    }));

    setDrivers(prev => prev.map(d => {
      if (d.id === currentDriver.id) {
        return {
          ...d,
          current_status: 'libre',
          total_trips: d.total_trips + 1,
          today_earnings: d.today_earnings + fareFinal,
        };
      }
      return d;
    }));

    setActiveTrip(null);
    sounds.playSuccess();
  }, [activeTrip, currentDriver]);

  // Scheduled services claims & release
  const claimScheduledService = useCallback((serviceId: string) => {
    if (!currentDriver) return;
    setServices(prev => prev.map(s => {
      if (s.id === serviceId) {
        return {
          ...s,
          claimed_by_driver_id: currentDriver.id,
          driver_id: currentDriver.id,
          driver_name: currentDriver.full_name,
          driver_eco: currentDriver.eco_number,
        };
      }
      return s;
    }));
    sounds.playSuccess();
  }, [currentDriver]);

  const releaseScheduledService = useCallback((serviceId: string) => {
    setServices(prev => prev.map(s => {
      if (s.id === serviceId) {
        return {
          ...s,
          claimed_by_driver_id: undefined,
          driver_id: undefined,
          driver_name: undefined,
          driver_eco: undefined,
        };
      }
      return s;
    }));
    sounds.playTap();
  }, []);

  const createScheduledService = useCallback((data: Partial<Service>): Service => {
    const newService: Service = {
      id: `srv-sched-${Date.now()}`,
      folio: `AG-${Math.floor(1000 + Math.random() * 9000)}`,
      client_name: data.client_name || 'Cliente Programado',
      client_phone: data.client_phone || '5500000000',
      origin_address: data.origin_address || 'Dirección origen',
      origin_between_streets: data.origin_between_streets || 'Entre calles',
      origin_coords: data.origin_coords || { lat: 19.4326, lng: -99.1332 },
      destination_address: data.destination_address,
      destination_coords: data.destination_coords,
      zone: data.zone || 'Centro',
      status: 'agendado',
      is_scheduled: true,
      scheduled_time: data.scheduled_time || 'Hoy, 20:00 hrs',
      fare_estimated: data.fare_estimated || 120,
      payment_method: data.payment_method || 'Efectivo',
      notes: data.notes,
      created_at: new Date().toISOString(),
    };

    setServices(prev => [newService, ...prev]);
    sounds.playSuccess();
    return newService;
  }, []);

  // Call center phone capture
  const createPhoneRequest = useCallback((data: {
    client_phone: string;
    client_name: string;
    origin_address: string;
    origin_between_streets: string;
    destination_address?: string;
    zone: string;
    fare_estimated: number;
    notes?: string;
    saveAsFrequent?: boolean;
    frequentLabel?: string;
  }): Service => {
    const folioNum = Math.floor(4825 + Math.random() * 500);
    const newService: Service = {
      id: `srv-${Date.now()}`,
      folio: `AM-${folioNum}`,
      client_name: data.client_name,
      client_phone: data.client_phone,
      origin_address: data.origin_address,
      origin_between_streets: data.origin_between_streets,
      origin_coords: { lat: 19.4260 + (Math.random() - 0.5) * 0.05, lng: -99.1650 + (Math.random() - 0.5) * 0.05 },
      destination_address: data.destination_address,
      zone: data.zone,
      status: 'solicitado',
      fare_estimated: data.fare_estimated,
      payment_method: 'Efectivo',
      operator_id: currentUser?.operator_id || 'op-01',
      operator_name: currentUser?.name || 'Ana Silvia Ruiz',
      notes: data.notes,
      created_at: new Date().toISOString(),
    };

    setServices(prev => [newService, ...prev]);

    // Save as frequent address if requested
    if (data.saveAsFrequent) {
      setFrequentAddresses(prev => [
        {
          id: `freq-${Date.now()}`,
          client_phone: data.client_phone,
          client_name: data.client_name,
          label: data.frequentLabel || 'Frecuente',
          address: data.origin_address,
          between_streets: data.origin_between_streets,
          coords: newService.origin_coords,
          times_used: 1,
        },
        ...prev
      ]);
    }

    sounds.playSuccess();
    return newService;
  }, [currentUser]);

  // Auto assign closest free driver
  const autoAssignService = useCallback((serviceId: string): { success: boolean; message: string; driver?: Driver } => {
    const availableDrivers = drivers.filter(d => d.current_status === 'libre' && d.balance_days > 0 && !d.is_locked);
    if (availableDrivers.length === 0) {
      return { success: false, message: 'No hay unidades con estatus "Libre" y saldo vigente disponibles en este momento.' };
    }

    // Pick first available (simulating closest unit)
    const selectedDriver = availableDrivers[0];

    setServices(prev => prev.map(s => {
      if (s.id === serviceId) {
        return {
          ...s,
          status: 'asignado',
          driver_id: selectedDriver.id,
          driver_name: selectedDriver.full_name,
          driver_eco: selectedDriver.eco_number,
          vehicle_plates: selectedDriver.vehicle_info?.split('•')[1]?.trim() || 'A-482-TX',
          assigned_at: new Date().toISOString(),
        };
      }
      return s;
    }));

    // If assigned to currently viewed driver in PWA, pop the 20-second modal!
    if (currentDriver && selectedDriver.id === currentDriver.id) {
      const srv = services.find(s => s.id === serviceId);
      if (srv) {
        setIncomingService({
          ...srv,
          status: 'asignado',
          driver_id: selectedDriver.id,
          driver_name: selectedDriver.full_name,
          driver_eco: selectedDriver.eco_number,
        });
        setIncomingCountdown(20);
        sounds.playTripAlert();
      }
    }

    sounds.playSuccess();
    return {
      success: true,
      message: `Servicio asignado automáticamente a la unidad Eco-${selectedDriver.eco_number} (${selectedDriver.full_name}).`,
      driver: selectedDriver,
    };
  }, [drivers, currentDriver, services]);

  // Manual assign by unit eco
  const manualAssignService = useCallback((serviceId: string, driverId: string): { success: boolean; message: string } => {
    const targetDriver = drivers.find(d => d.id === driverId);
    if (!targetDriver) {
      return { success: false, message: 'Unidad no encontrada.' };
    }
    if (targetDriver.balance_days <= 0 || targetDriver.is_locked) {
      return { success: false, message: `La unidad Eco-${targetDriver.eco_number} se encuentra bloqueada por falta de saldo.` };
    }

    setServices(prev => prev.map(s => {
      if (s.id === serviceId) {
        return {
          ...s,
          status: 'asignado',
          driver_id: targetDriver.id,
          driver_name: targetDriver.full_name,
          driver_eco: targetDriver.eco_number,
          vehicle_plates: targetDriver.vehicle_info?.split('•')[1]?.trim() || 'A-482-TX',
          assigned_at: new Date().toISOString(),
        };
      }
      return s;
    }));

    if (currentDriver && targetDriver.id === currentDriver.id) {
      const srv = services.find(s => s.id === serviceId);
      if (srv) {
        setIncomingService({
          ...srv,
          status: 'asignado',
          driver_id: targetDriver.id,
          driver_name: targetDriver.full_name,
          driver_eco: targetDriver.eco_number,
        });
        setIncomingCountdown(20);
        sounds.playTripAlert();
      }
    }

    sounds.playSuccess();
    return {
      success: true,
      message: `Servicio despachado manualmente a la unidad Eco-${targetDriver.eco_number}.`,
    };
  }, [drivers, currentDriver, services]);

  const cancelService = useCallback((serviceId: string, reason: string) => {
    setServices(prev => prev.map(s => {
      if (s.id === serviceId) {
        return {
          ...s,
          status: 'cancelado',
          cancelled_reason: reason,
        };
      }
      return s;
    }));
    sounds.playTap();
  }, []);

  // Recharge driver balance days
  const rechargeDriverBalance = useCallback((driverId: string, daysToAdd: number, reason: string, amountPaid: number = 0) => {
    const targetDriver = drivers.find(d => d.id === driverId);
    if (!targetDriver) return;

    const previousBal = targetDriver.balance_days;
    const newBal = Math.max(0, previousBal + daysToAdd);

    // Calculate new expiry date (current date + newBal days)
    const newExpDate = new Date();
    newExpDate.setDate(newExpDate.getDate() + newBal);

    setDrivers(prev => prev.map(d => {
      if (d.id === driverId) {
        return {
          ...d,
          balance_days: newBal,
          balance_expiry_date: newExpDate.toISOString().split('T')[0],
          is_locked: newBal === 0,
        };
      }
      return d;
    }));

    // Register transaction log
    const newLog: DriverBalanceLog = {
      id: `bal-log-${Date.now()}`,
      driver_id: driverId,
      driver_eco: targetDriver.eco_number,
      driver_name: targetDriver.full_name,
      days_added: daysToAdd,
      previous_balance: previousBal,
      new_balance: newBal,
      reason: reason || 'Recarga de Saldo de Servicio',
      amount_paid: amountPaid,
      registered_by: currentUser?.name || 'Administrador General',
      created_at: new Date().toISOString(),
    };

    setBalanceLogs(prev => [newLog, ...prev]);
    sounds.playSuccess();
  }, [drivers, currentUser]);

  const toggleDriverLock = useCallback((driverId: string) => {
    setDrivers(prev => prev.map(d => {
      if (d.id === driverId) {
        const nextLock = !d.is_locked;
        return {
          ...d,
          is_locked: nextLock,
          current_status: nextLock ? 'fuera' : d.current_status,
        };
      }
      return d;
    }));
    sounds.playTap();
  }, []);

  // Driver SOS trigger
  const triggerDriverSOS = useCallback((notes?: string) => {
    if (!currentDriver) return;

    const newAlert: EmergencyAlert = {
      id: `sos-${Date.now()}`,
      driver_id: currentDriver.id,
      driver_name: currentDriver.full_name,
      eco_number: currentDriver.eco_number,
      driver_phone: currentDriver.phone,
      vehicle_info: currentDriver.vehicle_info || 'Taxi Amigo Oficial',
      lat: currentDriver.current_lat,
      lng: currentDriver.current_lng,
      location_address: 'Av. Insurgentes Sur esq. Paseo de la Reforma (GPS en Vivo)',
      timestamp: new Date().toISOString(),
      status: 'active',
      battery_level: 84,
      notes: notes || 'ALERTA DE PÁNICO SOS activada por conductor en cabina.',
    };

    setEmergencies(prev => [newAlert, ...prev]);
    sounds.playSOSSiren();
  }, [currentDriver]);

  const resolveEmergency = useCallback((emergencyId: string, resolutionNotes: string) => {
    setEmergencies(prev => prev.map(e => {
      if (e.id === emergencyId) {
        return {
          ...e,
          status: 'resolved',
          resolved_by: currentUser?.name || 'Operador Central',
          resolution_notes: resolutionNotes,
        };
      }
      return e;
    }));
    sounds.playTap();
  }, [currentUser]);

  // Messaging
  const sendInternalMessage = useCallback((data: {
    recipient_type: 'all' | 'driver';
    recipient_id?: string;
    subject: string;
    message: string;
    is_urgent?: boolean;
  }) => {
    let recName = 'Todas las unidades (Global)';
    if (data.recipient_type === 'driver' && data.recipient_id) {
      const d = drivers.find(drv => drv.id === data.recipient_id);
      if (d) recName = `Eco ${d.eco_number} - ${d.full_name}`;
    }

    const newMsg: InternalMessage = {
      id: `msg-${Date.now()}`,
      sender_type: currentUser?.role === 'driver' ? 'driver' : 'central',
      sender_id: currentUser?.id || 'admin',
      sender_name: currentUser?.name || 'Central Taxi Amigo',
      recipient_type: data.recipient_type,
      recipient_id: data.recipient_id,
      recipient_name: recName,
      subject: data.subject,
      message: data.message,
      is_urgent: !!data.is_urgent,
      is_read: false,
      created_at: new Date().toISOString(),
    };

    setMessages(prev => [newMsg, ...prev]);
    sounds.playSuccess();
  }, [currentUser, drivers]);

  const markMessageAsRead = useCallback((messageId: string) => {
    setMessages(prev => prev.map(m => m.id === messageId ? { ...m, is_read: true } : m));
  }, []);

  // Security Report
  const submitSecurityReport = useCallback((report: Omit<SecurityReport, 'id' | 'timestamp' | 'status'>) => {
    const newReport: SecurityReport = {
      ...report,
      id: `sec-${Date.now()}`,
      timestamp: new Date().toISOString(),
      status: 'approved',
    };
    setSecurityReports(prev => [newReport, ...prev]);
    sounds.playSuccess();
  }, []);

  // Frequent addresses
  const saveFrequentAddress = useCallback((address: Omit<FrequentAddress, 'id' | 'times_used'>) => {
    const newFreq: FrequentAddress = {
      ...address,
      id: `freq-${Date.now()}`,
      times_used: 1,
    };
    setFrequentAddresses(prev => [newFreq, ...prev]);
    sounds.playSuccess();
  }, []);

  const deleteFrequentAddress = useCallback((id: string) => {
    setFrequentAddresses(prev => prev.filter(f => f.id !== id));
    sounds.playTap();
  }, []);

  // Entity Management (Drivers, Vehicles, Operators, Linkage)
  const linkDriverAndVehicle = useCallback((driverId: string, vehicleId?: string) => {
    const targetDriver = drivers.find(d => d.id === driverId);
    if (!targetDriver) return;

    if (!vehicleId || vehicleId === 'none') {
      // Unlink driver
      setDrivers(prev => prev.map(d => {
        if (d.id === driverId) {
          return {
            ...d,
            vehicle_id: undefined,
            vehicle_info: 'Sin vehículo asignado',
          };
        }
        return d;
      }));
      // Unlink any vehicle assigned to this driver
      setVehicles(prev => prev.map(v => {
        if (v.assigned_driver_id === driverId) {
          return {
            ...v,
            assigned_driver_id: undefined,
            assigned_driver_name: undefined,
          };
        }
        return v;
      }));
      sounds.playTap();
      return;
    }

    const targetVehicle = vehicles.find(v => v.id === vehicleId);
    if (!targetVehicle) return;

    // Update Drivers
    setDrivers(prev => prev.map(d => {
      if (d.id === driverId) {
        return {
          ...d,
          eco_number: targetVehicle.eco_number,
          vehicle_id: targetVehicle.id,
          vehicle_info: `${targetVehicle.brand} ${targetVehicle.model} (${targetVehicle.year}) • Placas ${targetVehicle.plates}`,
        };
      }
      // If another driver was previously assigned to this vehicle, unlink them
      if (d.vehicle_id === vehicleId && d.id !== driverId) {
        return {
          ...d,
          vehicle_id: undefined,
          vehicle_info: 'Sin vehículo asignado',
        };
      }
      return d;
    }));

    // Update Vehicles
    setVehicles(prev => prev.map(v => {
      if (v.id === vehicleId) {
        return {
          ...v,
          assigned_driver_id: targetDriver.id,
          assigned_driver_name: targetDriver.full_name,
        };
      }
      // If this driver had another vehicle, clear old vehicle assignment
      if (v.assigned_driver_id === driverId && v.id !== vehicleId) {
        return {
          ...v,
          assigned_driver_id: undefined,
          assigned_driver_name: undefined,
        };
      }
      return v;
    }));

    sounds.playSuccess();
  }, [drivers, vehicles]);

  const createDriver = useCallback((data: Partial<Driver>): Driver => {
    const newId = `drv-${Date.now().toString().slice(-4)}`;
    const newProfileId = `prof-${newId}`;

    let vehInfo = 'Sin vehículo asignado';
    let ecoNum = data.eco_number || `${Math.floor(10 + Math.random() * 89)}`;
    
    if (data.vehicle_id && data.vehicle_id !== 'none') {
      const v = vehicles.find(veh => veh.id === data.vehicle_id);
      if (v) {
        vehInfo = `${v.brand} ${v.model} (${v.year}) • Placas ${v.plates}`;
        ecoNum = v.eco_number;
      }
    }

    const newDriver: Driver = {
      id: newId,
      profile_id: newProfileId,
      full_name: data.full_name || 'Nuevo Conductor',
      phone: data.phone || '55 0000 0000',
      email: data.email,
      pin: data.pin || '1234',
      eco_number: ecoNum,
      license_number: data.license_number || `LIC-TX-${Math.floor(10000 + Math.random() * 89999)}`,
      license_expiry: data.license_expiry || '2028-12-31',
      address: data.address || 'Ciudad de México',
      balance_days: data.balance_days ?? 15,
      balance_expiry_date: data.balance_expiry_date || new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
      current_status: (data.current_status as DriverOperationalStatus) || 'libre',
      current_lat: data.current_lat || (19.428 + (Math.random() - 0.5) * 0.04),
      current_lng: data.current_lng || (-99.14 + (Math.random() - 0.5) * 0.04),
      heading: 90,
      vehicle_id: data.vehicle_id && data.vehicle_id !== 'none' ? data.vehicle_id : undefined,
      vehicle_info: vehInfo,
      rating: 5.0,
      total_trips: 0,
      today_earnings: 0,
      is_locked: false,
      created_at: new Date().toISOString(),
    };

    setDrivers(prev => [newDriver, ...prev]);

    // If vehicle was selected, link vehicle too
    if (data.vehicle_id && data.vehicle_id !== 'none') {
      setVehicles(prev => prev.map(v => {
        if (v.id === data.vehicle_id) {
          return {
            ...v,
            assigned_driver_id: newDriver.id,
            assigned_driver_name: newDriver.full_name,
          };
        }
        return v;
      }));
    }

    sounds.playSuccess();
    return newDriver;
  }, [vehicles]);

  const updateDriver = useCallback((driverId: string, data: Partial<Driver>) => {
    setDrivers(prev => prev.map(d => {
      if (d.id === driverId) {
        let updatedVehInfo = d.vehicle_info;
        let updatedEco = data.eco_number || d.eco_number;
        if (data.vehicle_id && data.vehicle_id !== 'none') {
          const v = vehicles.find(veh => veh.id === data.vehicle_id);
          if (v) {
            updatedVehInfo = `${v.brand} ${v.model} (${v.year}) • Placas ${v.plates}`;
            updatedEco = v.eco_number;
          }
        } else if (data.vehicle_id === 'none') {
          updatedVehInfo = 'Sin vehículo asignado';
        }

        return {
          ...d,
          ...data,
          eco_number: updatedEco,
          vehicle_info: updatedVehInfo,
        };
      }
      return d;
    }));

    if (data.vehicle_id !== undefined) {
      linkDriverAndVehicle(driverId, data.vehicle_id);
    } else {
      sounds.playSuccess();
    }
  }, [vehicles, linkDriverAndVehicle]);

  const deleteDriver = useCallback((driverId: string) => {
    setDrivers(prev => prev.filter(d => d.id !== driverId));
    // Unassign in vehicle
    setVehicles(prev => prev.map(v => {
      if (v.assigned_driver_id === driverId) {
        return {
          ...v,
          assigned_driver_id: undefined,
          assigned_driver_name: undefined,
        };
      }
      return v;
    }));
    sounds.playTap();
  }, []);

  const createVehicle = useCallback((data: Partial<Vehicle>): Vehicle => {
    const newId = `veh-${Date.now().toString().slice(-4)}`;
    let assignedName = undefined;
    if (data.assigned_driver_id && data.assigned_driver_id !== 'none') {
      const d = drivers.find(drv => drv.id === data.assigned_driver_id);
      if (d) assignedName = d.full_name;
    }

    const newVehicle: Vehicle = {
      id: newId,
      eco_number: data.eco_number || `${Math.floor(10 + Math.random() * 89)}`,
      brand: data.brand || 'Nissan',
      model: data.model || 'Versa',
      year: data.year || 2024,
      plates: data.plates || 'A-100-TX',
      has_ac: data.has_ac ?? true,
      insurance_company: data.insurance_company || 'Qualitas Seguros',
      insurance_policy: data.insurance_policy || `POL-${Math.floor(10000 + Math.random() * 89999)}`,
      insurance_expiry: data.insurance_expiry || '2027-12-31',
      status: (data.status as 'active' | 'maintenance' | 'inactive') || 'active',
      assigned_driver_id: data.assigned_driver_id && data.assigned_driver_id !== 'none' ? data.assigned_driver_id : undefined,
      assigned_driver_name: assignedName,
    };

    setVehicles(prev => [newVehicle, ...prev]);

    // If driver assigned, update driver too
    if (newVehicle.assigned_driver_id) {
      const dId = newVehicle.assigned_driver_id;
      setDrivers(prev => prev.map(d => {
        if (d.id === dId) {
          return {
            ...d,
            eco_number: newVehicle.eco_number,
            vehicle_id: newVehicle.id,
            vehicle_info: `${newVehicle.brand} ${newVehicle.model} (${newVehicle.year}) • Placas ${newVehicle.plates}`,
          };
        }
        return d;
      }));
    }

    sounds.playSuccess();
    return newVehicle;
  }, [drivers]);

  const updateVehicle = useCallback((vehicleId: string, data: Partial<Vehicle>) => {
    let assignedName = undefined;
    if (data.assigned_driver_id && data.assigned_driver_id !== 'none') {
      const d = drivers.find(drv => drv.id === data.assigned_driver_id);
      if (d) assignedName = d.full_name;
    }

    setVehicles(prev => prev.map(v => {
      if (v.id === vehicleId) {
        return {
          ...v,
          ...data,
          assigned_driver_name: data.assigned_driver_id === 'none' ? undefined : (assignedName || v.assigned_driver_name),
          assigned_driver_id: data.assigned_driver_id === 'none' ? undefined : (data.assigned_driver_id || v.assigned_driver_id),
        };
      }
      return v;
    }));

    if (data.assigned_driver_id) {
      if (data.assigned_driver_id === 'none') {
        // clear driver
        setDrivers(prev => prev.map(d => {
          if (d.vehicle_id === vehicleId) {
            return { ...d, vehicle_id: undefined, vehicle_info: 'Sin vehículo asignado' };
          }
          return d;
        }));
      } else {
        linkDriverAndVehicle(data.assigned_driver_id, vehicleId);
      }
    } else {
      sounds.playSuccess();
    }
  }, [drivers, linkDriverAndVehicle]);

  const deleteVehicle = useCallback((vehicleId: string) => {
    setVehicles(prev => prev.filter(v => v.id !== vehicleId));
    setDrivers(prev => prev.map(d => {
      if (d.vehicle_id === vehicleId) {
        return {
          ...d,
          vehicle_id: undefined,
          vehicle_info: 'Sin vehículo asignado',
        };
      }
      return d;
    }));
    sounds.playTap();
  }, []);

  const createOperator = useCallback((data: Partial<Operator>): Operator => {
    const newId = `op-${Date.now().toString().slice(-4)}`;
    const newProfileId = `prof-${newId}`;

    const newOperator: Operator = {
      id: newId,
      profile_id: newProfileId,
      full_name: data.full_name || 'Nuevo Operador',
      phone: data.phone || '55 1111 2222',
      birth_date: data.birth_date || '1995-05-15',
      shift: (data.shift as 'Matutino' | 'Vespertino' | 'Nocturno') || 'Matutino',
      notes: data.notes || '',
      is_active: data.is_active ?? true,
      total_dispatches: 0,
    };

    setOperators(prev => [newOperator, ...prev]);
    sounds.playSuccess();
    return newOperator;
  }, []);

  const updateOperator = useCallback((operatorId: string, data: Partial<Operator>) => {
    setOperators(prev => prev.map(op => {
      if (op.id === operatorId) {
        return { ...op, ...data };
      }
      return op;
    }));
    sounds.playSuccess();
  }, []);

  const deleteOperator = useCallback((operatorId: string) => {
    setOperators(prev => prev.filter(op => op.id !== operatorId));
    sounds.playTap();
  }, []);

  // Testing Simulators
  const simulateIncomingTripForCurrentDriver = useCallback(() => {
    if (!currentDriver) return;
    const testService: Service = {
      id: `srv-sim-${Date.now()}`,
      folio: `AM-${Math.floor(5000 + Math.random() * 4000)}`,
      client_name: 'Guillermo Arreola',
      client_phone: '55 1290 8833',
      origin_address: 'Av. Paseo de la Reforma #505 (Torre Mayor)',
      origin_between_streets: 'Entre Río Ródano y Lieja',
      origin_coords: { lat: 19.4230, lng: -99.1750 },
      destination_address: 'Aeropuerto Internacional T1',
      zone: 'Reforma / Polanco',
      status: 'asignado',
      driver_id: currentDriver.id,
      driver_name: currentDriver.full_name,
      driver_eco: currentDriver.eco_number,
      fare_estimated: 165,
      payment_method: 'Efectivo',
      notes: 'Lleva portafolio ejecutivo. Espera en bahía vehicular.',
      created_at: new Date().toISOString(),
    };

    setServices(prev => [testService, ...prev]);
    setIncomingService(testService);
    setIncomingCountdown(20);
    sounds.playTripAlert();
  }, [currentDriver]);

  const simulateNewCustomerCall = useCallback(() => {
    const randomClients = [
      { name: 'Lic. Rodrigo Soto', phone: '55 4190 2211', addr: 'Calle Florencia #38, Col. Juárez', betw: 'Entre Londres y Liverpool', fare: 85, zone: 'Juárez' },
      { name: 'Mariana Castellanos', phone: '55 8821 4400', addr: 'Av. Cuauhtémoc #412, Roma Sur', betw: 'Entre Coahuila y Chiapas', fare: 95, zone: 'Roma Sur' },
      { name: 'Ing. Javier Lozano', phone: '55 3300 7799', addr: 'Calle Sonora #180, Condesa', betw: 'Entre Ámsterdam y Nuevo León', fare: 110, zone: 'Condesa' },
    ];
    const picked = randomClients[Math.floor(Math.random() * randomClients.length)];
    createPhoneRequest({
      client_name: picked.name,
      client_phone: picked.phone,
      origin_address: picked.addr,
      origin_between_streets: picked.betw,
      zone: picked.zone,
      fare_estimated: picked.fare,
      notes: 'Solicitud vía llamada telefónica rápida.',
    });
  }, [createPhoneRequest]);

  const activeSOSCount = emergencies.filter(e => e.status === 'active').length;

  return (
    <TaxiContext.Provider
      value={{
        environment,
        setEnvironment,
        isMobileSimulator,
        setIsMobileSimulator,
        userLocation,
        locationPermission,
        locationError,
        requestUserLocation,
        currentUser,
        setCustomUser,
        isSupabaseOnline,
        loginAsDriver,
        loginAsOperator,
        loginAsAdmin,
        logout,
        currentDriver,
        updateDriverStatus,
        drivers,
        vehicles,
        operators,
        services,
        frequentAddresses,
        messages,
        balanceLogs,
        emergencies,
        securityReports,
        activeTrip,
        incomingService,
        incomingCountdown,
        acceptIncomingService,
        rejectIncomingService,
        advanceTripStatus,
        finishTrip,
        claimScheduledService,
        releaseScheduledService,
        createScheduledService,
        createPhoneRequest,
        autoAssignService,
        manualAssignService,
        cancelService,
        rechargeDriverBalance,
        toggleDriverLock,
        triggerDriverSOS,
        resolveEmergency,
        activeSOSCount,
        sendInternalMessage,
        markMessageAsRead,
        submitSecurityReport,
        saveFrequentAddress,
        deleteFrequentAddress,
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
        soundEnabled,
        toggleSound,
        simulateIncomingTripForCurrentDriver,
        simulateNewCustomerCall,
      }}
    >
      {children}
    </TaxiContext.Provider>
  );
};

export const useTaxi = () => {
  const context = useContext(TaxiContext);
  if (!context) {
    throw new Error('useTaxi must be used within a TaxiProvider');
  }
  return context;
};
