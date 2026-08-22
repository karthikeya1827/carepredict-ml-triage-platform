import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  AlertTriangle,
  BarChart3,
  UserCog,
  Settings,
  LogOut,
  Activity,
  X,
  Stethoscope,
} from 'lucide-react';
import clsx from 'clsx';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, logout, hasRole } = useAuth();

  const navigation = [
    { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'DOCTOR', 'STAFF'] },
    { name: 'Patients', to: '/patients', icon: Users, roles: ['ADMIN', 'DOCTOR', 'STAFF'] },
    { name: 'Assessments', to: '/assessments', icon: ClipboardList, roles: ['ADMIN', 'DOCTOR', 'STAFF'] },
    { name: 'Risk Monitoring', to: '/risk-monitoring', icon: AlertTriangle, roles: ['ADMIN', 'DOCTOR', 'STAFF'] },
    { name: 'Analytics', to: '/analytics', icon: BarChart3, roles: ['ADMIN', 'DOCTOR'] },
    { name: 'Users', to: '/users', icon: UserCog, roles: ['ADMIN'] },
    { name: 'Settings', to: '/settings', icon: Settings, roles: ['ADMIN', 'DOCTOR', 'STAFF'] },
  ];

  const filteredNav = navigation.filter((item) => hasRole(item.roles as any));

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={clsx(
          'fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto border-r border-slate-800',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between h-16 px-6 bg-slate-950/60 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-sky-500/20">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-white tracking-tight text-base">CarePredict</span>
              <span className="block text-[10px] text-sky-400 font-semibold tracking-wider uppercase">Triage Platform</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Clinical Disclaimer Tag */}
        <div className="mx-4 mt-4 p-2.5 rounded-lg bg-sky-950/40 border border-sky-800/30 text-[11px] text-sky-300/90 leading-tight flex items-start gap-2">
          <Stethoscope className="w-4 h-4 text-sky-400 flex-shrink-0 mt-0.5" />
          <span>Decision-Support System</span>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {filteredNav.map((item) => (
            <NavLink
              key={item.name}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all group',
                  isActive
                    ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                )
              }
            >
              <item.icon className="w-4 h-4 transition-transform group-hover:scale-110" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        {/* User Footer Profile */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 text-sky-400 font-bold flex items-center justify-center text-xs flex-shrink-0">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <div className="truncate">
                <span className="block text-xs font-bold text-white truncate">{user?.full_name}</span>
                <span className="inline-block text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
                  {user?.role}
                </span>
              </div>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
