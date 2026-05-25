'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';

export default function LoginPage() {
  // Alternar entre inicio de sesión y registro
  const [isRegistering, setIsRegistering] = useState(false);

  // Estados de los campos
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('dr.estrada@dentfile.com');
  const [password, setPassword] = useState('password123');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Estados de UI específicos de login
  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    auth?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);

  const login = useAppStore((state) => state.login);
  const register = useAppStore((state) => state.register);
  const isLocked = Boolean(lockoutUntil && lockoutUntil > Date.now());

  // Cambiar de modo limpia los errores y campos adicionales
  const handleModeToggle = () => {
    setIsRegistering(!isRegistering);
    setErrors({});
    setFullName('');
    setConfirmPassword('');
    setFailedAttempts(0);
    setLockoutUntil(null);

    // Si pasa a login, restablecemos las credenciales demo prellenadas
    if (isRegistering) {
      setEmail('dr.estrada@dentfile.com');
      setPassword('password123');
    } else {
      setEmail('');
      setPassword('');
    }
  };

  useEffect(() => {
    if (!lockoutUntil) return;

    const timeout = window.setTimeout(() => {
      setLockoutUntil(null);
      setFailedAttempts(0);
      setErrors((prev) => ({ ...prev, auth: undefined }));
    }, Math.max(lockoutUntil - Date.now(), 0));

    return () => window.clearTimeout(timeout);
  }, [lockoutUntil]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (lockoutUntil && lockoutUntil > Date.now()) {
      setErrors({ auth: 'Too many invalid attempts. Please wait a moment and try again.' });
      return;
    }

    setErrors({});
    const newErrors: typeof errors = {};

    // --- 1. VALIDACIONES COMUNES ---
    if (!email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (isRegistering && password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long';
    }

    // --- 2. VALIDACIONES EXCLUSIVAS DE REGISTRO ---
    if (isRegistering) {
      if (!fullName.trim()) {
        newErrors.fullName = 'Full name is required';
      }
      if (password !== confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    // Si hay errores de cliente, detenemos el flujo
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    if (isRegistering) {
      try {
        await register(fullName.trim(), email.trim().toLowerCase(), password);
      } catch (error) {
        setErrors({ auth: 'Unable to create account. Please try again.' });
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const result = await login(email.trim(), password);
    setIsSubmitting(false);

    if (!result.success) {
      const nextAttempts = result.code === 'INVALID_CREDENTIALS' ? failedAttempts + 1 : failedAttempts;
      setFailedAttempts(nextAttempts);

      if (nextAttempts >= 5) {
        setLockoutUntil(Date.now() + 30000);
        setErrors({ auth: 'Too many invalid login attempts. Please wait 30 seconds.' });
      } else {
        setErrors({ auth: result.message });
      }

      return;
    }

    setErrors({});
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="bg-white border border-slate-200 shadow-xl rounded-[28px] p-10 w-full max-w-md transition-all duration-300">
        
        {/* Encabezado Principal / Logo */}
        <div className="flex items-center gap-4 mb-8">
          <div className="h-14 w-14 rounded-2xl bg-teal-600 flex items-center justify-center text-white text-2xl">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </div>
          <div>
            <div className="text-2xl font-semibold text-slate-900">DentFile</div>
            <div className="text-xs uppercase tracking-[0.22em] text-slate-400">Clinical Records System</div>
          </div>
        </div>

        {/* Títulos dinámicos según el modo */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-slate-900">
            {isRegistering ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {isRegistering 
              ? 'Get started by setting up your clinical profile' 
              : 'Sign in to access your clinical dashboard'}
          </p>
        </div>

        {/* Alerta de Error de Autenticación */}
        {errors.auth && (
          <div className="mb-5 flex items-center gap-2 rounded-2xl bg-red-50 p-4 text-xs font-medium text-red-700 border border-red-100">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{errors.auth}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* CAMPO ADICIONAL: Nombre Completo (Solo Registro) */}
          {isRegistering && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">Full Name</label>
              <input
                value={fullName}
                onChange={(event) => {
                  setFullName(event.target.value);
                  if (errors.fullName) setErrors(prev => ({ ...prev, fullName: undefined }));
                }}
                type="text"
                className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:ring-2 ${
                  errors.fullName 
                    ? 'border-red-300 focus:border-red-400 focus:ring-red-100' 
                    : 'border-slate-200 focus:border-teal-400 focus:ring-teal-200'
                }`}
                placeholder="Dr. Steven Estrada"
              />
              {errors.fullName && (
                <p className="mt-1.5 text-xs font-medium text-red-500 pl-1">{errors.fullName}</p>
              )}
            </div>
          )}

          {/* Campo: Correo Electrónico */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">Email address</label>
            <input
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (errors.email || errors.auth) setErrors(prev => ({ ...prev, email: undefined, auth: undefined }));
              }}
              type="text"
              className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:ring-2 ${
                errors.email 
                  ? 'border-red-300 focus:border-red-400 focus:ring-red-100' 
                  : 'border-slate-200 focus:border-teal-400 focus:ring-teal-200'
                }`}
              placeholder="doctor@clinic.com"
              autoComplete="email"
            />
            {errors.email && (
              <p className="mt-1.5 text-xs font-medium text-red-500 pl-1">{errors.email}</p>
            )}
          </div>

          {/* Campo: Contraseña */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">Password</label>
            <input
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (errors.password || errors.auth) setErrors(prev => ({ ...prev, password: undefined, auth: undefined }));
              }}
              type="password"
              className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:ring-2 ${
                errors.password 
                  ? 'border-red-300 focus:border-red-400 focus:ring-red-100' 
                  : 'border-slate-200 focus:border-teal-400 focus:ring-teal-200'
              }`}
              placeholder="••••••••"
              autoComplete={isRegistering ? 'new-password' : 'current-password'}
            />
            {errors.password && (
              <p className="mt-1.5 text-xs font-medium text-red-500 pl-1">{errors.password}</p>
            )}
          </div>

          {/* CAMPO ADICIONAL: Confirmar Contraseña (Solo Registro) */}
          {isRegistering && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">Confirm Password</label>
              <input
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  if (errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: undefined }));
                }}
                type="password"
                className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:ring-2 ${
                  errors.confirmPassword 
                    ? 'border-red-300 focus:border-red-400 focus:ring-red-100' 
                    : 'border-slate-200 focus:border-teal-400 focus:ring-teal-200'
                }`}
                placeholder="••••••••"
                autoComplete="new-password"
              />
              {errors.confirmPassword && (
                <p className="mt-1.5 text-xs font-medium text-red-500 pl-1">{errors.confirmPassword}</p>
              )}
            </div>
          )}

          {/* Botón Principal Accionable */}
          <button
            type="submit"
            disabled={isSubmitting || isLocked}
            className={`w-full rounded-2xl px-4 py-3 text-sm font-semibold text-white transition shadow-sm mt-2 ${
              isSubmitting || isLocked
                ? 'bg-slate-400 cursor-not-allowed'
                : 'bg-teal-600 hover:bg-teal-700'
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              {isSubmitting && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              {isRegistering ? 'Sign Up' : 'Sign In'}
            </span>
          </button>
        </form>

        {/* Link Enlace Inferior para Alternar Modos */}
        <div className="mt-6 text-center text-sm text-slate-500 border-t border-slate-100 pt-4">
          {isRegistering ? (
            <p>
              Already have an account?{' '}
              <button onClick={handleModeToggle} className="font-semibold text-teal-600 hover:text-teal-700 underline transition">
                Sign In
              </button>
            </p>
          ) : (
            <p>
              Don't have an account?{' '}
              <button onClick={handleModeToggle} className="font-semibold text-teal-600 hover:text-teal-700 underline transition">
                Sign Up
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}