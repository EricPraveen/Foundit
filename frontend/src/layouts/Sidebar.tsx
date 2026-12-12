import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PackageSearch,
  FileQuestion,
  Search,
  Sparkles,
  ClipboardCheck,
  Bell,
  User,
  Shield,
  ShieldAlert,
  Users,
  Settings,
  ScrollText,
  Award,
  Layers,
  MapPin,
  PackageCheck,
  Archive,
  X,
  Building2,
} from 'lucide-react';
import { useAuth } from '@/features/auth';
import { useWorkflowMode } from '@/features/workflow';
import { InstallAppButton } from '@/features/pwa';
import { ROUTES } from '@/routes/paths';
import { cn } from '@/lib/utils/cn';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  end?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const { isMode2 } = useWorkflowMode();
  const role = user?.role;

  const studentItems: NavItem[] = [
    { label: 'Dashboard', to: ROUTES.APP.DASHBOARD, icon: <LayoutDashboard className="h-4 w-4" />, end: true },
    { label: 'Found Items', to: ROUTES.APP.MY_FOUND_REPORTS, icon: <PackageSearch className="h-4 w-4" /> },
    { label: 'Lost Items', to: ROUTES.APP.LOST_REPORTS, icon: <FileQuestion className="h-4 w-4" /> },
    { label: 'Browse Lost Items', to: ROUTES.APP.BROWSE_LOST_ITEMS, icon: <Search className="h-4 w-4" />, end: true },
    { label: 'Browse Found Items', to: ROUTES.APP.BROWSE_FOUND_ITEMS, icon: <PackageCheck className="h-4 w-4" />, end: true },
    { label: 'Potential Matches', to: ROUTES.APP.MATCHES, icon: <Sparkles className="h-4 w-4" /> },
    { label: 'My Claims', to: ROUTES.APP.CLAIMS, icon: <ClipboardCheck className="h-4 w-4" /> },
    { label: 'Notifications', to: ROUTES.APP.NOTIFICATIONS, icon: <Bell className="h-4 w-4" /> },
    { label: 'Profile', to: ROUTES.APP.PROFILE, icon: <User className="h-4 w-4" /> },
  ];

  const officerItems: NavItem[] = [
    { label: 'Officer Dashboard', to: ROUTES.OFFICER.DASHBOARD, icon: <Shield className="h-4 w-4" /> },
    { label: 'Pending Handovers', to: ROUTES.OFFICER.HANDOVERS, icon: <ShieldAlert className="h-4 w-4" /> },
    { label: 'Found Items', to: ROUTES.OFFICER.FOUND_ITEMS, icon: <Layers className="h-4 w-4" /> },
    { label: 'Lost Reports', to: ROUTES.OFFICER.LOST_REPORTS, icon: <FileQuestion className="h-4 w-4" /> },
    { label: 'Claims Review', to: ROUTES.OFFICER.CLAIMS, icon: <ClipboardCheck className="h-4 w-4" /> },
    { label: 'Pending Collections', to: ROUTES.OFFICER.COLLECTIONS, icon: <PackageCheck className="h-4 w-4" /> },
    { label: 'Returned Items', to: ROUTES.OFFICER.RETURNED_ITEMS, icon: <Archive className="h-4 w-4" /> },
  ];

  const adminItems: NavItem[] = [
    { label: 'Admin Dashboard', to: ROUTES.ADMIN.DASHBOARD, icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: 'User Governance', to: ROUTES.ADMIN.USERS, icon: <Users className="h-4 w-4" /> },
    { label: 'Security Officers', to: ROUTES.ADMIN.OFFICERS, icon: <Shield className="h-4 w-4" /> },
    { label: 'Categories', to: ROUTES.ADMIN.CATEGORIES, icon: <Layers className="h-4 w-4" /> },
    { label: 'Campus Locations', to: ROUTES.ADMIN.LOCATIONS, icon: <MapPin className="h-4 w-4" /> },
    { label: 'Reputation Rules', to: ROUTES.ADMIN.REPUTATION_RULES, icon: <Award className="h-4 w-4" /> },
    { label: 'Unclaimed Item Policy', to: ROUTES.ADMIN.UNCLAIMED_POLICY, icon: <Settings className="h-4 w-4" /> },
    { label: 'System Audit Logs', to: ROUTES.ADMIN.AUDIT_LOGS, icon: <ScrollText className="h-4 w-4" /> },
    { label: 'System Configuration', to: ROUTES.ADMIN.SYSTEM_CONFIG, icon: <Settings className="h-4 w-4" /> },
  ];

  const accountItems: NavItem[] = [
    { label: 'Notifications', to: ROUTES.APP.NOTIFICATIONS, icon: <Bell className="h-4 w-4" /> },
    { label: 'Profile', to: ROUTES.APP.PROFILE, icon: <User className="h-4 w-4" /> },
  ];

  const renderNavGroup = (title: string, items: NavItem[]) => (
    <div className="py-2">
      <div className="px-3.5 mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--text-secondary)]">
        {title}
      </div>
      <div className="space-y-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-[var(--bg-dark)] text-[#FFFCF7] dark:bg-[var(--accent-orange)] dark:text-white'
                  : 'text-[var(--text-primary)]/80 hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
              )
            }
          >
            <span className="shrink-0 transition-transform group-hover:scale-110">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] lg:w-64 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-elevated)] transition-transform duration-200 ease-in-out lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Editorial Brand Rail Header */}
        <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-5">
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--bg-dark)] text-[#FFFCF7]">
              <Search className="h-4 w-4" />
              <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[var(--accent-orange)]" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight text-[var(--text-primary)] leading-none">
                CampusFind
              </span>
              <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)] mt-0.5">
                University Portal
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Content */}
        <div className="flex-1 overflow-y-auto px-3 py-5 space-y-4 custom-scrollbar">
          {role === 'SECURITY_OFFICER' ? (
            <>
              {renderNavGroup('Security Office', officerItems)}
              {renderNavGroup('Account', accountItems)}
            </>
          ) : role === 'SUPER_ADMIN' ? (
            <>
              {renderNavGroup('System Admin', adminItems)}
              {renderNavGroup('Account', accountItems)}
            </>
          ) : (
            renderNavGroup('Student Portal', studentItems)
          )}
        </div>

        {/* Office & System Status Badge in Footer */}
        <div className="p-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 space-y-2.5">
          <InstallAppButton variant="outline" size="sm" className="w-full justify-center bg-[var(--bg-elevated)]" />
          <div className="flex items-center gap-2.5 rounded-2xl bg-[var(--bg-elevated)] p-3 border border-[var(--border-subtle)]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-dark)] text-[#FFFCF7]">
              <Building2 className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                {isMode2 ? 'Security Office (Offline)' : 'Central Security Office'}
              </div>
              <div className="text-[10px] text-[var(--accent-orange)] flex items-center gap-1.5 font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-orange)]" />
                {isMode2 ? 'Student-Reported Mode' : 'Custody Active'}
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
