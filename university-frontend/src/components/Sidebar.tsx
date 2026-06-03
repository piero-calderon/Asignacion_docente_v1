import { BarChart3, LayoutDashboard, LogOut } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const logoUrl = new URL('../assets/logo.png', import.meta.url).href;

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

const links = [
  {
    label: 'Dashboard',
    to: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Reportes',
    to: '/reports',
    icon: BarChart3,
  },
];

export function Sidebar({ isOpen, onClose, onLogout }: SidebarProps) {
  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-sm transition-opacity lg:hidden ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 transform flex-col border-r border-slate-900 bg-slate-950 text-white shadow-xl transition-transform lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center border-b border-white/10 px-5">
          <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-white p-1">
            <img src={logoUrl} alt="Logo institucional" className="max-h-10 object-contain" />
          </div>
          <div className="ml-3">
            <p className="text-sm font-semibold text-white">Gestión Académica</p>
            <p className="text-xs text-primary-100">Asignación docente</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5">
          {links.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-primary-600 text-white shadow-sm shadow-primary-950/20'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon size={18} />
                {link.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
            onClick={onLogout}
          >
            <LogOut size={18} />
            Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  );
}
