import { NavLink } from 'react-router-dom';
import { Building2, KanbanSquare, LayoutDashboard, Mail, Settings, Users2 } from 'lucide-react';
import { cn } from '../../lib/cn';

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/prospects', label: 'Prospects', icon: Users2 },
  { to: '/companies', label: 'Companies', icon: Building2 },
  { to: '/pipeline', label: 'Pipeline', icon: KanbanSquare },
  { to: '/campaigns', label: 'Campaigns', icon: Mail },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="hidden h-full w-60 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
      <div className="flex h-14 items-center gap-2 border-b border-slate-200 px-5">
        <span className="flex size-7 items-center justify-center rounded-md bg-brand-700 text-sm font-bold text-white">
          K
        </span>
        <span className="text-sm font-semibold tracking-tight text-slate-900">Kelonaleads</span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                )
              }
            >
              <Icon strokeWidth={1.5} className="size-4" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 px-5 py-4">
        <p className="text-xs text-slate-400">Kelonaleads CRM</p>
      </div>
    </aside>
  );
}
