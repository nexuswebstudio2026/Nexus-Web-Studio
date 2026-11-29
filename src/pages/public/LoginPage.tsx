import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  shown: boolean;
  onToggle: () => void;
  placeholder?: string;
  minLength?: number;
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  shown,
  onToggle,
  placeholder,
  minLength,
}: PasswordFieldProps) {
  const toggleLabel = shown ? `Ocultar ${label.toLowerCase()}` : `Mostrar ${label.toLowerCase()}`;

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          autoComplete={autoComplete}
          required
          minLength={minLength}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="input pr-12"
        />
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={shown}
          aria-label={toggleLabel}
          title={toggleLabel}
          className="btn btn-ghost btn-sm absolute right-1 top-1/2 w-10 p-0 -translate-y-1/2"
        >
          {shown ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { session, loading, login, setupInitialAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const fromState = (location.state as { from?: { pathname?: string; search?: string } } | null)?.from;
  const redirectTarget =
    fromState?.pathname && fromState.pathname.startsWith('/dashboard')
      ? `${fromState.pathname}${fromState.search ?? ''}`
      : '/dashboard';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authStep, setAuthStep] = useState<'username' | 'login' | 'register'>('username');
  const [notice, setNotice] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [error, setError] = useState<string | null>(() =>
    searchParams.get('motivo') === 'sesion'
      ? 'Tu sesión administrativa expiró o no pudo validarse. Inicia sesión nuevamente para ingresar al panel.'
      : null
  );

  const isSetupMode = !loading && session.needsInitialSetup;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim()) {
      setError('Escribe tu usuario.');
      return;
    }

    if (!isSetupMode && authStep === 'username') {
      setSubmitting(true);
      try {
        const response = await fetch('/api/auth/user-status', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: username.trim() }),
        });
        const data = await response.json() as { exists?: boolean; error?: string };
        if (!response.ok || typeof data.exists !== 'boolean') {
          setError(data.error || 'No fue posible consultar la hoja de usuarios.');
          return;
        }
        setPassword('');
        setConfirmPassword('');
        setAuthStep(data.exists ? 'login' : 'register');
        setNotice(data.exists
          ? null
          : 'Este usuario no está en la hoja usuarios. Puedes crear la cuenta con una contraseña nueva.');
      } catch {
        setError('No se pudo conectar con el servidor para consultar el usuario.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password) {
      setError('Escribe tu contraseña.');
      return;
    }

    const creatingAccount = isSetupMode || authStep === 'register';
    if (creatingAccount) {
      if (password.length < 8) {
        setError('La contraseña debe tener al menos 8 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Las contraseñas no coinciden.');
        return;
      }
    }

    setSubmitting(true);
    try {
      let res: { ok: boolean; error?: string };
      if (isSetupMode) {
        res = await setupInitialAdmin(username.trim(), password);
      } else if (authStep === 'register') {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: username.trim(), password, confirmPassword }),
        });
        const data = await response.json() as { error?: string };
        if (!response.ok) {
          setError(data.error || 'No se pudo crear la cuenta.');
          return;
        }
        res = await login(username.trim(), password);
      } else {
        res = await login(username.trim(), password);
      }

      if (!res.ok) {
        setError(res.error || 'No fue posible autenticar.');
        return;
      }
      navigate(redirectTarget, { replace: true });
    } catch {
      setError('No se pudo completar la solicitud. Inténtalo de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  const beginRecovery = async () => {
    setError(null);
    setNotice(null);
    if (!username.trim()) {
      setError('Escribe primero tu usuario para restablecer la contraseña.');
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch('/api/auth/recovery/request', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim() }),
      });
      const data = await response.json() as { code?: string; username?: string; error?: string };
      if (!response.ok || !data.code) {
        setError(data.error || 'No fue posible iniciar la recuperación local.');
        return;
      }
      setRecoveryCode(data.code);
      setUsername(data.username || '');
      setRecoveryMode(true);
    } catch {
      setError('No se pudo conectar con el servidor local.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 8) {
      setError('La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch('/api/auth/recovery/reset', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), code: recoveryCode, newPassword, confirmNewPassword }),
      });
      const data = await response.json() as { username?: string; error?: string };
      if (!response.ok || !data.username) {
        setError(data.error || 'No se pudo restablecer la contraseña.');
        setSubmitting(false);
        return;
      }
      const loginResult = await login(data.username, newPassword);
      if (loginResult.ok) {
        navigate(redirectTarget, { replace: true });
        return;
      }
      setRecoveryMode(false);
      setPassword('');
      setError('La contraseña se restableció. Inicia sesión con la nueva clave.');
    } catch {
      setError('No se pudo conectar con el servidor local.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container section-pad">
        <section role="status" className="surface card-pad mx-auto max-w-xl space-y-4">
          <p className="eyebrow">Panel privado</p>
          <h1 className="section-title">Verificando estado de sesión...</h1>
        </section>
      </div>
    );
  }

  if (session.authenticated) {
    return (
      <div className="page-container section-pad">
        <section className="surface card-pad mx-auto max-w-2xl space-y-6">
          <p className="eyebrow">Sesión activa</p>
          <h1 className="section-title">Bienvenido, {session.username}</h1>
          <p className="lead">
            Tu sesión administrativa está activa mediante cookie segura HttpOnly. Puedes ingresar al panel privado o cerrar sesión.
          </p>
          <div className="rule-gold" aria-hidden="true" />
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/dashboard" className="btn btn-primary">Ir al panel privado</Link>
            <button type="button" onClick={() => void logout()} className="btn btn-secondary">
              Cerrar sesión
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page-container section-pad">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-stretch">
        <aside className="surface-soft card-pad flex flex-col justify-between gap-12" aria-labelledby="acceso-titulo">
          <div className="space-y-5">
            <p className="eyebrow">
              {isSetupMode ? 'Configuración inicial' : authStep === 'register' ? 'Nuevo acceso' : 'Panel privado'}
            </p>
            <h1 id="acceso-titulo" className="section-title">
              {isSetupMode
                ? 'Crear acceso de administrador'
                : authStep === 'username'
                  ? 'Acceder al panel'
                  : authStep === 'register'
                    ? 'Crear cuenta'
                    : 'Iniciar sesión'}
            </h1>
            <p className="lead">
              {isSetupMode
                ? 'Define el usuario y contraseña iniciales para administrar el panel.'
                : authStep === 'username'
                  ? 'Escribe tu usuario para comprobar si ya está registrado.'
                  : authStep === 'register'
                    ? 'Elige una contraseña y confírmala para guardar tu acceso en Google Sheets.'
                    : 'Escribe la contraseña asociada a este usuario para ingresar al panel.'}
            </p>
            <div className="rule-gold" aria-hidden="true" />
          </div>
          <p className="font-mono-tabular text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
            Nexus Web Studio · Desarrollo web fullstack y webapps
          </p>
        </aside>

        <section className="surface card-pad" aria-label="Formulario de acceso">
          {notice && (
            <div role="status" className="notice mb-6">{notice}</div>
          )}

          {error && (
            <div role="alert" className="notice notice-error mb-6">{error}</div>
          )}

          {recoveryMode ? (
            <div className="space-y-6">
              <div className="surface-soft card-pad space-y-3">
                <p className="field-label">Código temporal de recuperación</p>
                <p className="body-copy text-sm">
                  Usuario: <span className="font-semibold text-[var(--text-ink)]">{username}</span>
                </p>
                <code className="font-mono-tabular block select-all break-all rounded-lg bg-[var(--bg-canvas)] p-3 text-xs text-[var(--accent-gold)]">
                  {recoveryCode}
                </code>
                <p className="body-copy text-xs">
                  Vence en 10 minutos y solo se puede usar desde este equipo local. No lo compartas.
                </p>
              </div>

              <form onSubmit={handleRecoverySubmit} className="space-y-5" noValidate>
                <PasswordField
                  id="recovery-new-password"
                  label="Nueva contraseña"
                  value={newPassword}
                  onChange={setNewPassword}
                  autoComplete="new-password"
                  shown={showNewPassword}
                  onToggle={() => setShowNewPassword((shown) => !shown)}
                  minLength={8}
                />
                <PasswordField
                  id="recovery-confirm-password"
                  label="Confirmar nueva contraseña"
                  value={confirmNewPassword}
                  onChange={setConfirmNewPassword}
                  autoComplete="new-password"
                  shown={showConfirmNewPassword}
                  onToggle={() => setShowConfirmNewPassword((shown) => !shown)}
                  minLength={8}
                />
                <button type="submit" disabled={submitting} className="btn btn-primary w-full">
                  {submitting ? 'Restableciendo...' : 'Restablecer contraseña y entrar'}
                </button>
                <button
                  type="button"
                  onClick={() => { setRecoveryMode(false); setError(null); }}
                  className="btn btn-ghost w-full"
                >
                  Volver al inicio de sesión
                </button>
              </form>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="space-y-2">
                <label htmlFor="login-username" className="field-label">Usuario administrador</label>
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={!isSetupMode && authStep !== 'username'}
                  placeholder="Usuario"
                  className="input"
                />
              </div>

              {!isSetupMode && authStep !== 'username' && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthStep('username');
                    setPassword('');
                    setConfirmPassword('');
                    setNotice(null);
                    setError(null);
                  }}
                  className="text-link cursor-pointer bg-transparent p-0"
                >
                  Cambiar usuario
                </button>
              )}

              {(isSetupMode || authStep !== 'username') && (
                <PasswordField
                  id="login-password"
                  label={authStep === 'register' ? 'Crear contraseña' : 'Contraseña'}
                  value={password}
                  onChange={setPassword}
                  autoComplete={isSetupMode || authStep === 'register' ? 'new-password' : 'current-password'}
                  shown={showPassword}
                  onToggle={() => setShowPassword((shown) => !shown)}
                  placeholder="Contraseña"
                />
              )}

              {(isSetupMode || authStep === 'register') && (
                <PasswordField
                  id="login-confirm-password"
                  label="Confirmar contraseña"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  autoComplete="new-password"
                  shown={showConfirmPassword}
                  onToggle={() => setShowConfirmPassword((shown) => !shown)}
                />
              )}

              <button type="submit" disabled={submitting} className="btn btn-primary w-full">
                {submitting
                  ? authStep === 'username' ? 'Consultando usuario...' : authStep === 'register' ? 'Creando cuenta...' : 'Verificando...'
                  : isSetupMode
                    ? 'Registrar y entrar al panel'
                    : authStep === 'username'
                      ? 'Continuar'
                      : authStep === 'register'
                        ? 'Crear cuenta e ingresar'
                        : 'Ingresar al panel'}
              </button>

              {!isSetupMode && authStep === 'login' && (
                <button
                  type="button"
                  onClick={() => void beginRecovery()}
                  disabled={submitting}
                  className="btn btn-ghost w-full"
                >
                  {submitting ? 'Preparando recuperación...' : '¿Olvidaste tu contraseña? Restablecerla'}
                </button>
              )}
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
