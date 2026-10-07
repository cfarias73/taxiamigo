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
};
