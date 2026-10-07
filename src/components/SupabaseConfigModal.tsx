import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Key, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  Check, 
  ExternalLink, 
  ShieldCheck, 
  X, 
  LogIn, 
  UserPlus, 
  RefreshCw,
  Server
} from 'lucide-react';
import { 
  getStoredSupabaseConfig, 
  saveSupabaseConfig, 
  clearSupabaseConfig, 
  isSupabaseConfigured 
} from '../services/supabaseClient';
import { supabaseService } from '../services/supabaseService';
import { SUPABASE_SQL_SCHEMA } from '../services/supabaseSchema';
import { useTaxi } from '../context/TaxiContext';
import { UserRole } from '../types';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, setCustomUser } = useTaxi();
  const [activeTab, setActiveTab] = useState<'config' | 'auth' | 'sql'>('config');

  // Config fields
  const [url, setUrl] = useState<string>('');
  const [anonKey, setAnonKey] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [copiedSql, setCopiedSql] = useState<boolean>(false);

  // Auth fields
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authEmail, setAuthEmail] = useState<string>('');
  const [authPassword, setAuthPassword] = useState<string>('');
  const [authFullName, setAuthFullName] = useState<string>('');
  const [authRole, setAuthRole] = useState<UserRole>('driver');
  const [authEco, setAuthEco] = useState<string>('14');
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const config = getStoredSupabaseConfig();
      setUrl(config.url || '');
      setAnonKey(config.anonKey || '');
      setTestResult(null);
      setAuthError(null);
      setAuthSuccess(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTestResult(null);

    const success = saveSupabaseConfig(url, anonKey);
    if (!success) {
      setTestResult({ ok: false, message: 'No se pudieron guardar las credenciales.' });
      setIsSaving(false);
      return;
    }

    const test = await supabaseService.testConnection();
    setTestResult(test);
    setIsSaving(false);
  };

  const handleClearConfig = () => {
    if (confirm('¿Deseas desvincular Supabase y volver al modo simulado?')) {
      clearSupabaseConfig();
      setUrl('');
      setAnonKey('');
      setTestResult(null);
    }
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 3000);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    setAuthSuccess(null);

    if (authMode === 'login') {
      const res = await supabaseService.signInWithEmail(authEmail, authPassword);
      if (res.success && res.user) {
        setCustomUser(res.user);
        setAuthSuccess(`¡Bienvenido ${res.user.name}! Sesión iniciada con Supabase.`);
        setTimeout(() => onClose(), 1500);
      } else {
        setAuthError(res.error || 'Credenciales incorrectas');
      }
    } else {
      const res = await supabaseService.signUpWithEmail(
        authEmail,
        authPassword,
        authFullName,
        authRole,
        authRole === 'driver' ? authEco : undefined
      );
      if (res.success && res.user) {
        setCustomUser(res.user);
        setAuthSuccess(`¡Usuario registrado y perfil creado con éxito!`);
        setTimeout(() => onClose(), 1500);
      } else {
        setAuthError(res.error || 'Error al registrar usuario');
      }
    }
    setAuthLoading(false);
  };

  const configured = isSupabaseConfigured();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-white">Integración Supabase</h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  configured 
                    ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800' 
                    : 'bg-amber-950/80 text-amber-400 border-amber-800'
                }`}>
                  {configured ? '● Conectado' : '○ Pendiente'}
                </span>
              </div>
              <p className="text-xs text-slate-400">Autenticación de usuarios, roles y perfiles en la nube</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 px-4 pt-2 gap-2">
          <button
            onClick={() => setActiveTab('config')}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition border-b-2 flex items-center gap-2 ${
              activeTab === 'config'
                ? 'border-emerald-400 text-emerald-400 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>Credenciales API</span>
          </button>
          <button
            onClick={() => setActiveTab('auth')}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition border-b-2 flex items-center gap-2 ${
              activeTab === 'auth'
                ? 'border-emerald-400 text-emerald-400 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Login / Registro Auth</span>
          </button>
          <button
            onClick={() => setActiveTab('sql')}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition border-b-2 flex items-center gap-2 ${
              activeTab === 'sql'
                ? 'border-emerald-400 text-emerald-400 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Script SQL Tablas</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {/* TAB 1: CONFIGURATION */}
          {activeTab === 'config' && (
            <form onSubmit={handleSaveConfig} className="space-y-4">
              <div className="bg-slate-950/50 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300">
                <p className="font-semibold text-white mb-1">🔑 Ingresa tus llaves de proyecto Supabase:</p>
                <p>Las encuentras en tu panel de Supabase en <b>Project Settings → API</b>.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Project URL (API URL):
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://xyzcompany.supabase.co"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Anon / Public Key:
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono resize-none"
                />
              </div>

              {testResult && (
                <div className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs ${
                  testResult.ok 
                    ? 'bg-emerald-950/60 border-emerald-800 text-emerald-300' 
                    : 'bg-rose-950/60 border-rose-800 text-rose-300'
                }`}>
                  {testResult.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                  <span>{testResult.message}</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                {configured ? (
                  <button
                    type="button"
                    onClick={handleClearConfig}
                    className="text-xs text-rose-400 hover:text-rose-300 font-bold underline"
                  >
                    Desvincular credenciales
                  </button>
                ) : <div />}

                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-5 py-2.5 rounded-xl text-xs shadow-lg transition active:scale-95 disabled:opacity-50"
                >
                  {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                  <span>{isSaving ? 'Verificando...' : 'Guardar y Probar Conexión'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: AUTH LOGIN / SIGNUP */}
          {activeTab === 'auth' && (
            <div className="space-y-4">
              {!configured && (
                <div className="p-3 bg-amber-950/50 border border-amber-800/80 rounded-xl text-xs text-amber-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Primero debes guardar la URL y Anon Key en la pestaña "Credenciales API".</span>
                </div>
              )}

              <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition ${
                    authMode === 'login' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Iniciar Sesión
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition ${
                    authMode === 'signup' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Crear Cuenta y Perfil
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-3">
                {authMode === 'signup' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Nombre Completo:</label>
                      <input
                        type="text"
                        required
                        placeholder="Ej. Juan Pérez Martínez"
                        value={authFullName}
                        onChange={(e) => setAuthFullName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">Rol en Sistema:</label>
                        <select
                          value={authRole}
                          onChange={(e) => setAuthRole(e.target.value as UserRole)}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                        >
                          <option value="driver">🚕 Conductor (PWA)</option>
                          <option value="operator">🎧 Operador (Call Center)</option>
                          <option value="admin">🛡️ Administrador General</option>
                        </select>
                      </div>

                      {authRole === 'driver' && (
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">Número Económico (Eco):</label>
                          <input
                            type="text"
                            required
                            placeholder="Ej. 14, 02..."
                            value={authEco}
                            onChange={(e) => setAuthEco(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Correo Electrónico:</label>
                  <input
                    type="email"
                    required
                    placeholder="usuario@taxiamigo.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Contraseña:</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none font-mono"
                  />
                </div>

                {authError && (
                  <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                {authSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{authSuccess}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading || !configured}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-2.5 rounded-xl text-xs shadow-lg transition active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 mt-3"
                >
                  {authLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                  <span>{authMode === 'login' ? 'Iniciar Sesión en Supabase' : 'Crear Cuenta y Registrar Perfil'}</span>
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: SQL TABLES & MIGRATION */}
          {activeTab === 'sql' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">Estructura SQL de Tablas (Profiles, Drivers, Trips, SOS)</h4>
                  <p className="text-[11px] text-slate-400">Copia y pega este script en el <b>SQL Editor</b> de tu panel de Supabase.</p>
                </div>
                <button
                  onClick={handleCopySql}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-700 transition"
                >
                  {copiedSql ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedSql ? '¡Copiado!' : 'Copiar SQL'}</span>
                </button>
              </div>

              <div className="relative">
                <pre className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] text-emerald-400/90 font-mono overflow-x-auto max-h-[260px] leading-relaxed select-all">
                  {SUPABASE_SQL_SCHEMA}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5 text-slate-500" />
            <span>Usuario actual: <b className="text-white">{currentUser?.name || 'Invitado'}</b> ({currentUser?.role})</span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
