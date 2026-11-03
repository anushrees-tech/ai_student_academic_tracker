import { useState } from 'react';
import { GraduationCap, ChevronLeft, X, Menu, LogOut, Sun, Moon } from 'lucide-react';
import { navItems, type PageKey } from './nav-config';
import { useAuth } from '@/lib/auth';
import { useTheme } from '@/lib/theme';

interface SidebarProps {
  currentPage: PageKey;
  onNavigate: (page: PageKey) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({
  currentPage,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onMobileClose,
}: SidebarProps) {
  const { profile, signOut } = useAuth();
  const displayName = profile?.full_name || 'Student';
  const initials = displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const semLabel = profile ? `Sem ${profile.current_semester}` : '';
  const uniLabel = profile?.university || '';
  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-ink-950/40 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={`
          fixed lg:sticky top-0 left-0 z-50 h-screen bg-white dark:bg-ink-900 border-r border-ink-100 dark:border-ink-800
          flex flex-col transition-all duration-300 ease-out
          ${collapsed ? 'lg:w-[72px]' : 'lg:w-[260px]'}
          ${mobileOpen ? 'w-[280px] translate-x-0' : '-translate-x-full lg:translate-x-0 w-[280px]'}
        `}
      >
        {/* Logo header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-ink-100 dark:border-ink-800 shrink-0">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 text-white shrink-0 shadow-glow">
              <GraduationCap className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <h1 className="text-sm font-extrabold text-ink-800 dark:text-ink-100 leading-tight whitespace-nowrap">BCA Assistant</h1>
                <p className="text-[10px] text-ink-400 dark:text-ink-500 font-medium whitespace-nowrap">Smart Academic Helper</p>
              </div>
            )}
          </div>
          <button onClick={onMobileClose} className="lg:hidden text-ink-400 dark:text-ink-500 hover:text-ink-700 dark:hover:text-ink-200 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  onNavigate(item.key);
                  onMobileClose();
                }}
                className={`nav-link w-full ${active ? 'nav-link-active' : ''} ${collapsed ? 'lg:justify-center lg:px-2' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-brand-600' : ''}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
                {!collapsed && active && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-500" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Student profile mini */}
        <div className="border-t border-ink-100 dark:border-ink-800 p-3 shrink-0">
          <div className={`flex items-center gap-3 ${collapsed ? 'lg:justify-center' : ''}`}>
            <div className="flex items-center justify-center w-9 h-9 rounded-full bg-brand-100 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300 font-bold text-sm shrink-0">
              {initials}
            </div>
            {!collapsed && (
              <div className="overflow-hidden flex-1">
                <p className="text-xs font-bold text-ink-700 dark:text-ink-200 truncate">{displayName}</p>
                <p className="text-[10px] text-ink-400 dark:text-ink-500 truncate">{semLabel} · {uniLabel}</p>
              </div>
            )}
            {!collapsed && (
              <button onClick={signOut} className="text-ink-400 dark:text-ink-500 hover:text-danger-600 transition p-1" title="Sign out">
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Collapse toggle (desktop) */}
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex items-center justify-center h-10 border-t border-ink-100 dark:border-ink-800 text-ink-400 dark:text-ink-500 hover:text-ink-700 dark:hover:text-ink-200 dark:hover:bg-ink-800 transition"
        >
          <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
        </button>
      </aside>
    </>
  );
}

interface HeaderProps {
  onMobileMenuOpen: () => void;
  title: string;
  subtitle?: string;
}

export function Header({ onMobileMenuOpen, title, subtitle }: HeaderProps) {
  const { isDark, setMode } = useTheme();
  return (
    <header className="sticky top-0 z-30 glass h-16 flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMobileMenuOpen} className="lg:hidden text-ink-600 dark:text-ink-300 hover:text-ink-900 dark:hover:text-ink-100 p-1">
          <Menu className="w-6 h-6" />
        </button>
        <div>
          <h2 className="text-base font-extrabold text-ink-800 dark:text-ink-100 leading-tight">{title}</h2>
          {subtitle && <p className="text-xs text-ink-400 dark:text-ink-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <button
        onClick={() => setMode(isDark ? 'light' : 'dark')}
        className="flex items-center justify-center w-9 h-9 rounded-xl text-ink-500 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800 transition"
        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>
    </header>
  );
}

export function useSidebarState() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  return { collapsed, setCollapsed, mobileOpen, setMobileOpen };
}
