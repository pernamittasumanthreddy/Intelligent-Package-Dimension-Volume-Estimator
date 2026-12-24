import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  Bookmark,
  Box,
  Calculator,
  Cpu,
  GitCompare,
  History,
  Images,
  Languages,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusSquare,
  Printer,
  Settings,
  Shield,
  Sliders,
  Tag,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { CommandPalette } from '../components/CommandPalette';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { UnitSwitcher } from '../components/UnitSwitcher';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { useLanguage } from '../i18n/LanguageContext';

export interface NavItem {
  label: string;
  to: string;
  icon: React.FC<{ className?: string }>;
  mobileShow?: boolean;
}

export const CUSTOMER_NAV: NavItem[] = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, mobileShow: true },
  { label: 'New Measurement', to: '/dashboard/new', icon: PlusSquare, mobileShow: true },
  { label: 'Batch Queue', to: '/dashboard/batch', icon: Layers },
  { label: 'My Measurements', to: '/dashboard/measurements', icon: Box, mobileShow: true },
  { label: 'Saved Packages', to: '/dashboard/saved', icon: Bookmark },
  { label: 'Image Gallery', to: '/dashboard/gallery', icon: Images },
  { label: 'Compare', to: '/dashboard/compare', icon: GitCompare },
  { label: 'History', to: '/dashboard/history', icon: History, mobileShow: true },
  { label: 'Shipping Categories', to: '/dashboard/categories', icon: Tag },
  { label: 'Carrier Weights', to: '/dashboard/carriers', icon: Calculator },
  { label: 'Unit Converter', to: '/dashboard/converter', icon: ArrowLeftRight },
  { label: 'Analytics', to: '/dashboard/analytics', icon: BarChart3 },
  { label: 'Label Generator', to: '/dashboard/labels', icon: Printer },
  { label: 'Label Translator', to: '/dashboard/translator', icon: Languages },
  { label: 'Notifications', to: '/dashboard/notifications', icon: Bell },
  { label: 'Profile', to: '/dashboard/profile', icon: UserIcon, mobileShow: true },
  { label: 'Settings', to: '/dashboard/settings', icon: Settings },
];

export const ADMIN_NAV: NavItem[] = [
  { label: 'Admin Overview', to: '/admin', icon: LayoutDashboard, mobileShow: true },
  { label: 'Users', to: '/admin/users', icon: Users, mobileShow: true },
  { label: 'Measurements', to: '/admin/measurements', icon: Box, mobileShow: true },
  { label: 'Shipping Rules', to: '/admin/rules', icon: Sliders },
  { label: 'Model Management', to: '/admin/models', icon: Cpu, mobileShow: true },
  { label: 'System Analytics', to: '/admin/analytics', icon: BarChart3, mobileShow: true },
  { label: 'Audit Logs', to: '/admin/audit-logs', icon: History },
  { label: 'System Settings', to: '/admin/settings', icon: Settings },
];

interface DashboardLayoutProps {
  children: React.ReactNode;
  variant?: 'customer' | 'admin';
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  variant = 'customer',
  title,
  subtitle,
  actions,
}) => {
  const { user, isAdmin, logout } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const labelKeyMap: Record<string, string> = {
    Overview: 'dash.overview',
    'New Measurement': 'dash.newMeasurement',
    'Batch Queue': 'dash.batchUpload',
    'My Measurements': 'dash.myMeasurements',
    History: 'dash.history',
    'Shipping Categories': 'dash.categories',
    'Carrier Weights': 'dash.carriers',
    'Label Generator': 'dash.labels',
    'Label Translator': 'dash.translator',
    Profile: 'dash.profile',
    Settings: 'dash.settings',
    'Admin Overview': 'dash.adminOverview',
    Users: 'dash.users',
    Measurements: 'dash.measurements',
    'Model Management': 'dash.models',
    'Shipping Rules': 'dash.shippingRules',
    'System Analytics': 'dash.analytics',
    'Audit Logs': 'dash.auditLogs',
  };
  const translateNav = (label: string) => t(labelKeyMap[label] || label, label);

  const navItems = variant === 'admin' ? ADMIN_NAV : CUSTOMER_NAV;

  const isActive = (path: string) => {
    if (path === '/dashboard' || path === '/admin') return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    await logout();
    toast('Signed out cleanly.', 'info');
    navigate('/signin');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-charcoal text-ivory">
      <div>
        <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
          <Link to="/" onClick={() => setDrawerOpen(false)}>
            <Logo theme="dark" />
          </Link>
          <button
            onClick={() => setDrawerOpen(false)}
            className="lg:hidden text-mutedgrey hover:text-ivory"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-3 pt-5 pb-2">
          <p className="num-mono px-3 text-[10px] uppercase tracking-[0.18em] text-mutedgrey mb-2">
            {variant === 'admin' ? 'Administration' : 'Workspace'}
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className={`relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    active
                      ? 'bg-industrial text-charcoal font-semibold shadow-industrial'
                      : 'text-ivory/75 hover:bg-white/6 hover:text-ivory'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{translateNav(item.label)}</span>
                </Link>
              );
            })}
          </nav>

          {isAdmin && (
            <div className="mt-6 pt-5 border-t border-white/10">
              <p className="num-mono px-3 text-[10px] uppercase tracking-[0.18em] text-mutedgrey mb-2">
                Switch Console
              </p>
              <Link
                to={variant === 'admin' ? '/dashboard' : '/admin'}
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-ivory/80 hover:bg-white/6 hover:text-industrial transition-colors"
              >
                {variant === 'admin' ? (
                  <>
                    <LayoutDashboard className="h-4 w-4 text-industrial" />
                    Customer Dashboard
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4 text-industrial" />
                    Admin Dashboard
                  </>
                )}
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Bottom User Card */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 rounded-2xl bg-charcoal-700/80 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-industrial/20 text-industrial font-bold text-sm">
            {user?.full_name?.slice(0, 1).toUpperCase() || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ivory">{user?.full_name}</p>
            <p className="truncate text-[11px] text-mutedgrey capitalize">{user?.role} · {user?.preferred_unit || 'cm'}</p>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-lg p-1.5 text-mutedgrey hover:bg-white/10 hover:text-red-400 transition-colors"
            title="Sign Out"
            aria-label="Sign Out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="dashboard-shell min-h-screen bg-ivory text-charcoal flex transition-colors">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 z-30 shadow-panel-dark">
        {SidebarContent}
      </aside>

      {/* Tablet/Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-charcoal/70 backdrop-blur-sm"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.25 }}
              className="relative w-64 max-w-[82vw] h-full shadow-panel-dark z-10"
            >
              {SidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 pb-20 lg:pb-8">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-ivory-300/80 bg-ivory/90 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden rounded-xl border border-ivory-300 bg-white p-2 text-charcoal hover:border-industrial"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              {title && <h1 className="truncate font-display text-lg sm:text-xl font-bold text-charcoal">{title}</h1>}
              {subtitle && <p className="hidden sm:block truncate text-xs text-mutedgrey-dark">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <CommandPalette isAdmin={isAdmin} />
            <UnitSwitcher />
            <ThemeToggle />
            <LanguageSwitcher theme="light" />
            {actions}
            {!actions && variant === 'customer' && (
              <Link
                to="/dashboard/new"
                className="inline-flex items-center gap-1.5 rounded-xl bg-charcoal px-3.5 py-2 text-xs sm:text-sm font-semibold text-ivory hover:bg-industrial hover:text-charcoal transition-all"
              >
                <PlusSquare className="h-4 w-4" />
                <span className="hidden sm:inline">{t('dash.measurePackage')}</span>
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-ivory-300 bg-white/95 backdrop-blur-md px-2 py-1.5 flex items-center justify-around">
        {navItems
          .filter((item) => item.mobileShow)
          .slice(0, 5)
          .map((item) => {
            const Icon = item.icon;
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                  active ? 'text-industrial' : 'text-mutedgrey-dark'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="truncate max-w-[60px]">{item.label.split(' ')[0]}</span>
              </Link>
            );
          })}
      </nav>
    </div>
  );
};
