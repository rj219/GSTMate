import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Users, Plus, LogOut,
  Menu, X, ChevronRight, Receipt, Settings, Bell
} from 'lucide-react';
import { cn } from '../../utils';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/invoices', label: 'Invoices', icon: FileText, end: false },
  { to: '/clients', label: 'Clients', icon: Users, end: false },
  { to: '/invoices/create', label: 'New Invoice', icon: Plus, end: false, accent: true },
];

const AppLayout: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="min-h-screen bg-void-950 font-body text-void-100 flex">

      {/* ── Mobile overlay ── */}
      {open && (
        <div className="fixed inset-0 z-40 bg-void-950/90 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />
      )}

      {/* ── Sidebar ── */}
      <aside className={cn(
        'fixed top-0 left-0 z-50 h-full w-64 flex flex-col',
        'bg-void-950 border-r border-void-800/60',
        'transform transition-transform duration-300 ease-in-out lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        {/* Logo */}
        <div className="px-6 py-6 border-b border-void-800/60">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center shadow-glow-gold">
                <Receipt className="w-5 h-5 text-void-950" />
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-void-950" />
            </div>
            <div>
              <p className="font-display text-lg font-bold text-white leading-none tracking-wide">GSTMate</p>
              <p className="text-[10px] text-void-500 font-semibold tracking-widest uppercase mt-0.5">Invoice Pro</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          <p className="text-[10px] font-bold text-void-600 uppercase tracking-widest px-3 mb-3">Main Menu</p>
          {NAV.map(({ to, label, icon: Icon, end, accent }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative',
                isActive
                  ? accent
                    ? 'bg-gold-500 text-void-950 shadow-glow-gold'
                    : 'bg-void-800/80 text-white border border-void-700/50'
                  : accent
                    ? 'border border-gold-500/30 text-gold-400 hover:bg-gold-500/10 hover:border-gold-500/50'
                    : 'text-void-400 hover:text-white hover:bg-void-800/50'
              )}
            >
              {({ isActive }) => (
                <>
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1">{label}</span>
                  {isActive && !accent && (
                    <ChevronRight className="w-3.5 h-3.5 text-void-500" />
                  )}
                  {/* active glow bar */}
                  {isActive && !accent && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-gold-400 rounded-r-full" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        <div className="px-4 pb-6 border-t border-void-800/60 pt-4">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-void-800/50 transition-colors cursor-pointer group" onClick={() => navigate('/settings')}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center text-void-950 text-xs font-bold flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user?.name || 'User'}</p>
              <p className="text-[10px] text-void-500 truncate">{user?.email || ''}</p>
            </div>
            <Settings className="w-3.5 h-3.5 text-void-500 group-hover:text-void-300 transition-colors" />
          </div>
          <button
            onClick={handleLogout}
            className="w-full mt-2 flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-void-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-200"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Mobile topbar */}
        <header className="sticky top-0 z-30 lg:hidden bg-void-950/95 backdrop-blur-md border-b border-void-800/60 px-4 py-3 flex items-center justify-between">
          <button onClick={() => setOpen(true)} className="p-2 rounded-xl hover:bg-void-800/60 text-void-400 hover:text-white transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gold-500 flex items-center justify-center">
              <Receipt className="w-4 h-4 text-void-950" />
            </div>
            <span className="font-display font-bold text-white">GSTMate</span>
          </div>
          <button className="p-2 rounded-xl hover:bg-void-800/60 text-void-400 hover:text-white transition-colors">
            <Bell className="w-4 h-4" />
          </button>
        </header>

        {/* Page */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1200px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
