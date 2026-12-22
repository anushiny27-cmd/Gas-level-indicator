import {AlertTriangle, Menu, RefreshCw} from 'lucide-react';
import type {ConnectionState, GasStatusLevel, NavPage} from '../types/gas';

interface TopBarProps {
  activePage: NavPage;
  onOpenMobileMenu: () => void;
  connectionState: ConnectionState;
  gasStatus: GasStatusLevel;
  isRefreshing: boolean;
  autoRefresh: boolean;
  secondsUntilRefresh: number;
  onRefresh: () => void;
  onNavigateAlerts: () => void;
}

const PAGE_TITLES: Record<NavPage, {title: string; subtitle: string}> = {
  dashboard: {
    title: 'Dashboard Overview',
    subtitle: 'Smart IoT Gas Monitoring System',
  },
  live: {
    title: 'Live Monitoring',
    subtitle: 'Real-time MQ-2 sensor feed from ThingSpeak',
  },
  history: {
    title: 'Historical Data',
    subtitle: 'Browse and export recorded ThingSpeak entries',
  },
  analytics: {
    title: 'Analytics',
    subtitle: 'Trend statistics, averages, and reading distribution',
  },
  alerts: {
    title: 'Alerts & Thresholds',
    subtitle: 'Warning configuration and threshold exceedances',
  },
  about: {
    title: 'About Project',
    subtitle: 'System architecture, hardware, and sensor notes',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Threshold, polling interval, and API connection details',
  },
};

export function TopBar({
  activePage,
  onOpenMobileMenu,
  connectionState,
  gasStatus,
  isRefreshing,
  autoRefresh,
  secondsUntilRefresh,
  onRefresh,
  onNavigateAlerts,
}: TopBarProps) {
  const meta = PAGE_TITLES[activePage];

  return (
    <header className="sticky top-0 z-30 flex h-[72px] shrink-0 items-center justify-between gap-4 border-b border-[#EFE2BE] bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EFE2BE] bg-[#FFF9E8] text-[#292929] hover:bg-[#FFF0C2] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate font-display text-[18px] font-bold tracking-tight text-[#292929] sm:text-[20px]">
            {meta.title}
          </h1>
          <p className="hidden truncate text-[12px] text-[#7A6F5B] sm:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {gasStatus === 'warning' && (
          <button
            type="button"
            onClick={onNavigateAlerts}
            className="hidden items-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 text-[12px] font-semibold text-white whitespace-nowrap transition-colors hover:bg-red-700 sm:inline-flex"
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>Warning Active</span>
          </button>
        )}

        <div className="hidden items-center gap-2 text-[12px] text-[#665D4D] md:flex whitespace-nowrap">
          <span
            className={`h-2 w-2 rounded-full ${
              connectionState === 'connected'
                ? 'bg-emerald-600'
                : connectionState === 'error'
                  ? 'bg-red-600'
                  : 'bg-[#FF8C00]'
            }`}
            aria-hidden="true"
          />
          <span className="font-mono tabular-nums">
            {autoRefresh ? `Next sync ${secondsUntilRefresh}s` : 'Auto-refresh paused'}
          </span>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF8C00] to-[#E66A00] px-4 py-2 text-[13px] font-semibold text-white whitespace-nowrap shadow-sm transition-all duration-150 hover:from-[#FF9D1C] hover:to-[#D45F00] disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00] focus-visible:ring-offset-2"
        >
          <RefreshCw
            className={`h-4 w-4 shrink-0 ${isRefreshing ? 'animate-spin' : ''}`}
          />
          <span>{isRefreshing ? 'Syncing' : 'Refresh'}</span>
        </button>
      </div>
    </header>
  );
}
