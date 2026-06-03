import { FormEvent, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, LogIn, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const logoUrl = new URL('../assets/logo.png', import.meta.url).href;

export function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuthStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Ingresa usuario y contraseña para continuar.');
      return;
    }

    setIsSubmitting(true);

    const success = await login({ username: username.trim().toLowerCase(), password });

    setIsSubmitting(false);

    if (!success) {
      setError('Usuario o contraseña inválidos.');
      return;
    }

    navigate('/dashboard', { replace: true });
  };

  return (
    <section className="animate-soft-pop rounded-lg border border-slate-200 bg-white p-6 shadow-xl shadow-slate-950/10">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-5 flex h-20 w-48 items-center justify-center rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
          <img src={logoUrl} alt="Logo institucional" className="max-h-14 object-contain" />
        </div>
        <h1 className="text-2xl font-semibold text-slate-950">
          Sistema de Gestión Académica
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Acceso institucional para gestión de cursos, docentes y aulas.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="username">
            Usuario
          </label>
          <input
            id="username"
            className="input-base"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            placeholder="amache o nicho"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="password">
            Contraseña
          </label>
          <input
            id="password"
            className="input-base"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        {error ? (
          <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-100">
            <AlertCircle size={16} />
            {error}
          </p>
        ) : null}

        <button
          className="btn-primary flex w-full items-center justify-center gap-2"
          type="submit"
          disabled={isSubmitting}
        >
          <LogIn size={18} />
          {isSubmitting ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>

      <div className="mt-6 rounded-lg border border-primary-100 bg-primary-50/70 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-primary-800">
          <ShieldCheck size={17} />
          Usuarios Demo
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <span className="rounded-lg bg-white px-3 py-2 text-center font-medium text-slate-800 shadow-sm">
            Amache
          </span>
          <span className="rounded-lg bg-white px-3 py-2 text-center font-medium text-slate-800 shadow-sm">
            Nicho
          </span>
        </div>
      </div>
    </section>
  );
}
