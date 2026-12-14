import { getSupabase, isSupabaseConfigured } from './supabaseClient';
import { AuthUser, UserRole } from '../types';

export interface SupabaseAuthResponse {
  success: boolean;
  user?: AuthUser;
  error?: string;
}

export const supabaseService = {
  /**
   * Iniciar sesión con email y contraseña
   */
  async signInWithEmail(email: string, password: string): Promise<SupabaseAuthResponse> {
    const client = getSupabase();
    if (!client) {
      return { success: false, error: 'Supabase no está configurado.' };
    }

    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (!data.user) {
        return { success: false, error: 'Usuario no encontrado.' };
      }

      // Obtener datos del perfil desde public.profiles
      const { data: profile, error: profileError } = await client
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      const userRole = (profile?.role || data.user.user_metadata?.role || 'driver') as UserRole;
      const fullName = profile?.full_name || data.user.user_metadata?.full_name || email.split('@')[0];
      const ecoNumber = profile?.eco_number || data.user.user_metadata?.eco_number;

      const authUser: AuthUser = {
        id: data.user.id,
        email: data.user.email || email,
        name: fullName,
        role: userRole,
        eco_number: ecoNumber,
        token: data.session?.access_token,
      };

      return { success: true, user: authUser };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error inesperado al iniciar sesión' };
    }
  },

  /**
   * Registrar nuevo usuario con rol y perfil
   */
  async signUpWithEmail(
    email: string, 
    password: string, 
    fullName: string, 
    role: UserRole, 
    ecoNumber?: string,
    phone?: string
  ): Promise<SupabaseAuthResponse> {
    const client = getSupabase();
    if (!client) {
      return { success: false, error: 'Supabase no está configurado.' };
    }

    try {
      const { data, error } = await client.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName,
            role,
            eco_number: ecoNumber || '',
            phone: phone || '',
          },
        },
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (!data.user) {
        return { success: false, error: 'No se pudo crear la cuenta de usuario.' };
      }

      // Insertar o verificar en tabla public.profiles
      try {
        await client.from('profiles').upsert({
          id: data.user.id,
          email: email.trim(),
          role,
          full_name: fullName,
          eco_number: ecoNumber || null,
          phone: phone || null,
          status: 'activo',
        });
      } catch (profileErr) {
        console.warn('Trigger automático puede haber creado el perfil:', profileErr);
      }

      const authUser: AuthUser = {
        id: data.user.id,
        email: data.user.email || email,
        name: fullName,
        role,
        eco_number: ecoNumber,
        token: data.session?.access_token,
      };

      return { success: true, user: authUser };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error inesperado en registro' };
    }
  },

  /**
   * Cerrar sesión en Supabase
   */
  async signOut(): Promise<void> {
    const client = getSupabase();
    if (client) {
      try {
        await client.auth.signOut();
      } catch (e) {
        console.error('Error signing out of Supabase:', e);
      }
    }
  },

  /**
   * Obtener sesión activa de Supabase
   */
  async getActiveSession(): Promise<AuthUser | null> {
    const client = getSupabase();
    if (!client) return null;

    try {
      const { data: { session } } = await client.auth.getSession();
      if (!session?.user) return null;

      const user = session.user;
      const { data: profile } = await client
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      return {
        id: user.id,
        email: user.email || '',
        name: profile?.full_name || user.user_metadata?.full_name || (user.email ? user.email.split('@')[0] : 'Usuario'),
        role: (profile?.role || user.user_metadata?.role || 'driver') as UserRole,
        eco_number: profile?.eco_number || user.user_metadata?.eco_number,
        token: session.access_token,
      };
    } catch (e) {
      console.warn('Error fetching active Supabase session:', e);
      return null;
    }
  },

  /**
   * Testear conexión a Supabase
   */
  async testConnection(): Promise<{ ok: boolean; message: string }> {
    const client = getSupabase();
    if (!client) {
      return { ok: false, message: 'Falta configurar la URL y la Llave Anon.' };
    }

    try {
      const { data, error } = await client.from('profiles').select('count', { count: 'exact', head: true });
      if (error) {
        if (error.code === '42P01') {
          // Tabla aún no existe, pero la conexión autenticada a la API de Supabase es exitosa
          return { ok: true, message: '¡Conexión exitosa a Supabase! (Recuerda ejecutar el script SQL para crear las tablas).' };
        }
        return { ok: false, message: `Error de conexión: ${error.message}` };
      }
      return { ok: true, message: '¡Conexión y tablas de Supabase verificadas correctamente!' };
    } catch (e: any) {
      return { ok: false, message: e.message || 'No se pudo conectar a Supabase' };
    }
  },

  /**
   * ============================================================================
   * SINCRONIZACIÓN OPERATIVA EN LA NUBE (PC <-> CELULARES PWA EN TIEMPO REAL)
   * ============================================================================
   */

  mapRowToDriver(r: any) {
    return {
      id: r.id,
      profile_id: r.profile_id || `prof-${r.id}`,
      full_name: r.full_name || 'Conductor',
      phone: r.phone || '',
      email: r.email || undefined,
      pin: r.pin || '1234',
      eco_number: String(r.eco_number || '01'),
      branch_id: r.branch_id || 'suc-xalapa',
      license_number: r.license_number || 'LIC-TX-00000',
      license_expiry: r.license_expiry || '2028-12-31',
      address: r.address || 'Base Central',
      balance_days: typeof r.balance_days === 'number' ? r.balance_days : Number(r.balance_days ?? 15),
      balance_expiry_date: r.balance_expiry_date || '2028-12-31',
      current_status: (r.current_status || 'libre') as any,
      current_lat: Number(r.current_lat || 19.4326),
      current_lng: Number(r.current_lng || -99.1332),
      heading: Number(r.heading || 0),
      vehicle_id: r.vehicle_id || undefined,
      vehicle_info: r.vehicle_info || 'Taxi Amigo Oficial',
      rating: Number(r.rating || 5.0),
      total_trips: Number(r.total_trips || 0),
      today_earnings: Number(r.today_earnings || 0),
      is_locked: Boolean(r.is_locked),
      created_at: r.created_at || new Date().toISOString(),
    };
  },

  mapDriverToRow(d: any) {
    return {
      id: d.id,
      profile_id: d.profile_id || `prof-${d.id}`,
      eco_number: String(d.eco_number),
      branch_id: d.branch_id || 'suc-xalapa',
      full_name: d.full_name,
      phone: d.phone || '',
      email: d.email || null,
      pin: d.pin || '1234',
      license_number: d.license_number || 'LIC-TX-00000',
      license_expiry: d.license_expiry || '2028-12-31',
      address: d.address || 'Base Central',
      balance_days: Number(d.balance_days ?? 15),
      balance_expiry_date: d.balance_expiry_date || '2028-12-31',
      current_status: d.current_status || 'libre',
      current_lat: Number(d.current_lat || 19.5438),
      current_lng: Number(d.current_lng || -96.9102),
      heading: Number(d.heading || 0),
      vehicle_id: d.vehicle_id || null,
      vehicle_info: d.vehicle_info || 'Taxi Amigo Oficial',
      rating: Number(d.rating || 5.0),
      total_trips: Number(d.total_trips || 0),
      today_earnings: Number(d.today_earnings || 0),
      is_locked: Boolean(d.is_locked),
    };
  },

  mapRowToService(r: any) {
    return {
      id: r.id,
      folio: r.folio || 'AM-0000',
      branch_id: r.branch_id || 'suc-xalapa',
      client_name: r.client_name || 'Pasajero',
      client_phone: r.client_phone || '',
      origin_address: r.origin_address || '',
      origin_between_streets: r.origin_between_streets || '',
      origin_coords: {
        lat: Number(r.origin_lat || 19.5438),
        lng: Number(r.origin_lng || -96.9102),
      },
      destination_address: r.destination_address || undefined,
      destination_coords: r.destination_lat && r.destination_lng ? {
        lat: Number(r.destination_lat),
        lng: Number(r.destination_lng),
      } : undefined,
      zone: r.zone || 'Centro',
      status: (r.status || 'solicitado') as any,
      driver_id: r.driver_id || undefined,
      driver_name: r.driver_name || undefined,
      driver_eco: r.driver_eco || undefined,
      vehicle_plates: r.vehicle_plates || undefined,
      fare_estimated: Number(r.fare_estimated || 60),
      fare_final: r.fare_final ? Number(r.fare_final) : undefined,
      payment_method: (r.payment_method || 'Efectivo') as any,
      operator_id: r.operator_id || 'op-01',
      operator_name: r.operator_name || 'Central Taxi Amigo',
      notes: r.notes || undefined,
      scheduled_for: r.scheduled_datetime || undefined,
      route_breadcrumbs: Array.isArray(r.route_breadcrumbs) ? r.route_breadcrumbs : undefined,
      created_at: r.created_at || new Date().toISOString(),
      assigned_at: r.assigned_at || undefined,
      completed_at: r.completed_at || undefined,
      cancelled_reason: r.cancelled_reason || undefined,
    };
  },

  mapServiceToRow(s: any) {
    return {
      id: s.id,
      folio: s.folio,
      branch_id: s.branch_id || 'suc-xalapa',
      client_name: s.client_name,
      client_phone: s.client_phone || '',
      origin_address: s.origin_address,
      origin_between_streets: s.origin_between_streets || '',
      origin_lat: Number(s.origin_coords?.lat || 19.5438),
      origin_lng: Number(s.origin_coords?.lng || -96.9102),
      destination_address: s.destination_address || null,
      destination_lat: s.destination_coords?.lat ? Number(s.destination_coords.lat) : null,
      destination_lng: s.destination_coords?.lng ? Number(s.destination_coords.lng) : null,
      zone: s.zone || 'Centro',
      status: s.status || 'solicitado',
      driver_id: s.driver_id || null,
      driver_name: s.driver_name || null,
      driver_eco: s.driver_eco ? String(s.driver_eco) : null,
      vehicle_plates: s.vehicle_plates || null,
      fare_estimated: Number(s.fare_estimated || 60),
      fare_final: s.fare_final ? Number(s.fare_final) : null,
      payment_method: s.payment_method || 'Efectivo',
      operator_id: s.operator_id || 'op-01',
      operator_name: s.operator_name || 'Central Taxi Amigo',
      notes: s.notes || null,
      is_scheduled: Boolean(s.status === 'agendado' || s.scheduled_for),
      scheduled_datetime: s.scheduled_for || null,
      route_breadcrumbs: Array.isArray(s.route_breadcrumbs) ? s.route_breadcrumbs : null,
      assigned_at: s.assigned_at || null,
      completed_at: s.completed_at || null,
      cancelled_reason: s.cancelled_reason || null,
      created_at: s.created_at || new Date().toISOString(),
    };
  },

  mapRowToMessage(r: any) {
    const isDriverMsg = r.recipient && r.recipient !== 'all';
    return {
      id: r.id,
      sender_type: 'central' as const,
      sender_id: 'central',
      sender_name: r.sender_name || 'Central Taxi Amigo',
      recipient_type: (r.recipient_type || (isDriverMsg ? 'driver' : 'all')) as 'all' | 'driver',
      recipient_id: r.recipient_id || (isDriverMsg ? r.recipient : undefined),
      recipient_name: r.recipient_name || (isDriverMsg ? `Unidad ${r.recipient}` : 'Todas las unidades (Global)'),
      subject: r.subject || 'Aviso de Central',
      message: r.body || '',
      is_urgent: Boolean(r.is_urgent),
      is_read: Boolean(r.is_read),
      created_at: r.created_at || new Date().toISOString(),
    };
  },

  mapMessageToRow(m: any) {
    return {
      id: m.id,
      sender_name: m.sender_name || 'Central Taxi Amigo',
      recipient: m.recipient_type === 'driver' && m.recipient_id ? m.recipient_id : 'all',
      recipient_type: m.recipient_type || 'all',
      recipient_id: m.recipient_id || null,
      recipient_name: m.recipient_name || null,
      subject: m.subject || 'Aviso de Central',
      body: m.message || '',
      is_urgent: Boolean(m.is_urgent),
      is_read: Boolean(m.is_read),
      created_at: m.created_at || new Date().toISOString(),
    };
  },

  async fetchOperationalState() {
    const client = getSupabase();
    if (!client) return null;

    try {
      const [drvRes, srvRes, msgRes] = await Promise.all([
        client.from('drivers').select('*').order('created_at', { ascending: false }),
        client.from('services').select('*').order('created_at', { ascending: false }).limit(60),
        client.from('internal_messages').select('*').order('created_at', { ascending: false }).limit(40),
      ]);

      return {
        drivers: drvRes.data ? drvRes.data.map(r => this.mapRowToDriver(r)) : null,
        services: srvRes.data ? srvRes.data.map(r => this.mapRowToService(r)) : null,
        messages: msgRes.data ? msgRes.data.map(r => this.mapRowToMessage(r)) : null,
        error: drvRes.error || srvRes.error || msgRes.error || null,
      };
    } catch (err) {
      console.warn('Error fetching operational state from Supabase:', err);
      return null;
    }
  },

  async upsertDriverInCloud(driver: any) {
    const client = getSupabase();
    if (!client) return;
    try {
      const { error } = await client.from('drivers').upsert(this.mapDriverToRow(driver), { onConflict: 'id' });
      if (error) console.warn('Supabase upsertDriverInCloud error:', error.message);
    } catch (e) {
      console.warn('Supabase upsertDriverInCloud warning:', e);
    }
  },

  async seedDriversToCloud(drivers: any[]) {
    const client = getSupabase();
    if (!client || !drivers.length) return;
    try {
      const rows = drivers.map(d => this.mapDriverToRow(d));
      const { error } = await client.from('drivers').upsert(rows, { onConflict: 'id' });
      if (error) console.warn('Supabase seedDriversToCloud error:', error.message);
    } catch (e) {
      console.warn('Supabase seedDriversToCloud warning:', e);
    }
  },

  async deleteDriverFromCloud(driverId: string) {
    const client = getSupabase();
    if (!client) return;
    try {
      const { error } = await client.from('drivers').delete().eq('id', driverId);
      if (error) console.warn('Supabase deleteDriverFromCloud error:', error.message);
    } catch (e) {
      console.warn('Supabase deleteDriverFromCloud warning:', e);
    }
  },

  async upsertServiceInCloud(service: any): Promise<boolean> {
    const client = getSupabase();
    if (!client) return false;
    try {
      const { error } = await client.from('services').upsert(this.mapServiceToRow(service), { onConflict: 'id' });
      if (error) {
        console.warn('Supabase upsertServiceInCloud error:', error.message);
        return false;
      }
      return true;
    } catch (e) {
      console.warn('Supabase upsertServiceInCloud warning:', e);
      return false;
    }
  },

  async insertMessageInCloud(message: any) {
    const client = getSupabase();
    if (!client) return;
    try {
      const { error } = await client.from('internal_messages').upsert(this.mapMessageToRow(message), { onConflict: 'id' });
      if (error) console.warn('Supabase insertMessageInCloud error:', error.message);
    } catch (e) {
      console.warn('Supabase insertMessageInCloud warning:', e);
    }
  },

  async markMessageAsReadInCloud(messageId: string) {
    const client = getSupabase();
    if (!client) return;
    try {
      const { error } = await client
        .from('internal_messages')
        .update({ is_read: true })
        .eq('id', messageId);
      if (error) console.warn('Supabase markMessageAsReadInCloud error:', error.message);
    } catch (e) {
      console.warn('Supabase markMessageAsReadInCloud warning:', e);
    }
  },
};

