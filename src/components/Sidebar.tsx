import {
  Activity,
  AlertTriangle,
  BarChart3,
  Clock,
  Flame,
  Info,
  LayoutDashboard,
  Settings,
  X,
} from 'lucide-react';
import type {ComponentType} from 'react';
import {THINGSPEAK_CONFIG} from '../config/thingspeak';
import type {GasStatusLevel, NavPage} from '../types/gas';

interface SidebarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  gasStatus: GasStatusLevel;
  alertCount: number;
}

const NAV_ITEMS: Array<{
  id: NavPage;
  label: string;
  icon: ComponentType<{className?: string}>;
}> = [
  {id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard},
  {id: 'live', label: 'Live Monitoring', icon: Activity},
  {id: 'history', label: 'Historical Data', icon: Clock},
  {id: 'analytics', label: 'Analytics', icon: BarChart3},
  {id: 'alerts', label: 'Alerts', icon: AlertTriangle},
  {id: 'about', label: 'About Project', icon: Info},
  {id: 'settings', label: 'Settings', icon: Settings},
];

export function Sidebar({
  activePage,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  gasStatus,
  alertCount,
}: SidebarProps) {
  const handleSelect = (page: NavPage) => {
    onNavigate(page);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#292929]/35 backdrop-blur-[2px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[#EFE2BE] bg-white transition-transform duration-200 ease-out lg:static lg:z-auto lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
        aria-label="Primary navigation"
      >
        {/* Brand header */}
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-[#F4E9C9] px-5">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00] rounded-lg"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFC107] via-[#FF8C00] to-[#E66A00] text-white shadow-sm">
              <Flame className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-[15px] font-bold leading-tight text-[#292929]">
                GasGuard IoT
              </p>
              <p className="truncate text-[11px] font-medium text-[#7A6F5B]">
                ESP32 · MQ-2 Monitor
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#665D4D] hover:bg-[#FFF3D1] hover:text-[#292929] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-2.5 px-3 text-[11px] font-semibold tracking-wider text-[#8C7F66]">
            Monitoring
          </p>
          <ul className="space-y-1">
            {NAV_ITEMS.slice(0, 5).map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              const isAlertHighlight = item.id === 'alerts' && gasStatus === 'warning';
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-[14px] font-medium whitespace-nowrap transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00] ${
                      isActive
                        ? 'bg-gradient-to-r from-[#FFC107] to-[#FF8C00] text-[#292929] shadow-sm font-semibold'
                        : isAlertHighlight
                          ? 'text-[#B91C1C] bg-red-50/80 hover:bg-red-100/80'
                          : 'text-[#4F473A] hover:bg-[#FFF4D6] hover:text-[#292929]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                          isActive
                            ? 'text-[#292929]'
                            : isAlertHighlight
                              ? 'text-[#DC2626]'
                              : 'text-[#8C7F66] group-hover:text-[#E66A00]'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.id === 'alerts' && (gasStatus === 'warning' || alertCount > 0) && (
                      <span
                        className={`font-mono text-[11px] font-semibold tabular-nums ${
                          isActive
                            ? 'text-[#292929]'
                            : gasStatus === 'warning'
                              ? 'text-[#DC2626]'
                              : 'text-[#E66A00]'
                        }`}
                      >
                        {gasStatus === 'warning' ? 'Active' : alertCount}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <p className="mb-2.5 mt-7 px-3 text-[11px] font-semibold tracking-wider text-[#8C7F66]">
            System
          </p>
          <ul className="space-y-1">
            {NAV_ITEMS.slice(5).map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-medium whitespace-nowrap transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00] ${
                      isActive
                        ? 'bg-gradient-to-r from-[#FFC107] to-[#FF8C00] text-[#292929] shadow-sm font-semibold'
                        : 'text-[#4F473A] hover:bg-[#FFF4D6] hover:text-[#292929]'
                    }`}
                  >
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                        isActive
                          ? 'text-[#292929]'
                          : 'text-[#8C7F66] group-hover:text-[#E66A00]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Subtle ThingSpeak source summary */}
        <div className="shrink-0 border-t border-[#F4E9C9] px-5 py-4">
          <p className="text-[11px] font-medium text-[#7A6F5B]">ThingSpeak Cloud</p>
          <p className="mt-0.5 font-mono text-[13px] font-semibold text-[#292929] tabular-nums">
            Channel {THINGSPEAK_CONFIG.channelId}
          </p>
          <p className="mt-1 text-[11px] text-[#8C7F66]">
            Field 1 · Read-only feed
          </p>
        </div>
      </aside>
    </>
  );
}
