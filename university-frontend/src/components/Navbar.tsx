import { Menu, University } from 'lucide-react';
import type { User } from '../types';

interface NavbarProps {
  user: User | null;
  onMenuClick: () => void;
}

export function Navbar({ user, onMenuClick }: NavbarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 shadow-sm backdrop-blur lg:px-6">
      <button
        type="button"
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition hover:border-primary-200 hover:bg-primary-50 lg:hidden"
        onClick={onMenuClick}
        aria-label="Abrir menú"
        title="Abrir menú"
      >
        <Menu size={20} />
      </button>

      <div className="hidden lg:block">
        <div className="flex items-center gap-2">
          <University size={18} className="text-primary-600" />
          <p className="text-sm font-semibold text-slate-900">Panel académico institucional</p>
        </div>
        <p className="mt-0.5 text-xs text-slate-500">Cursos, docentes, aulas y reportes</p>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <div className="text-right">
          <p className="text-sm font-semibold text-slate-950">{user?.fullName ?? 'Usuario'}</p>
          <p className="text-xs text-slate-500">{user?.email ?? 'Sin correo'}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-sm font-semibold text-primary-700 ring-1 ring-primary-100">
          {user?.fullName?.charAt(0) ?? 'U'}
        </div>
      </div>
    </header>
  );
}
