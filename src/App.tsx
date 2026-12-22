/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useState} from 'react';
import {Sidebar} from './components/Sidebar';
import {TopBar} from './components/TopBar';
import {AboutView} from './components/views/AboutView';
import {AlertsView} from './components/views/AlertsView';
import {AnalyticsView} from './components/views/AnalyticsView';
import {DashboardView} from './components/views/DashboardView';
import {HistoricalDataView} from './components/views/HistoricalDataView';
import {LiveMonitoringView} from './components/views/LiveMonitoringView';
import {SettingsView} from './components/views/SettingsView';
import {useGasMonitor} from './hooks/useGasMonitor';
import type {NavPage} from './types/gas';

export default function App() {
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const monitor = useGasMonitor();

  const handleManualRefresh = () => {
    void monitor.refreshLiveData({includeHistory: true, isManual: true});
  };

  return (
    <div className="flex min-h-screen bg-[#FFF9E8] text-[#292929]">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        gasStatus={monitor.gasStatus}
        alertCount={monitor.alertReadings.length}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activePage={activePage}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          connectionState={monitor.connectionState}
          gasStatus={monitor.gasStatus}
          isRefreshing={monitor.isRefreshing}
          autoRefresh={monitor.settings.autoRefresh}
          secondsUntilRefresh={monitor.secondsUntilRefresh}
          onRefresh={handleManualRefresh}
          onNavigateAlerts={() => setActivePage('alerts')}
        />

        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activePage === 'dashboard' && (
            <DashboardView
              latestReading={monitor.latestReading}
              recentReadings={monitor.recentReadings}
              historicalReadings={monitor.historicalReadings}
              historyStats={monitor.historyStats}
              channelInfo={monitor.channelInfo}
              connectionState={monitor.connectionState}
              gasStatus={monitor.gasStatus}
              errorMessage={monitor.errorMessage}
              historyError={monitor.historyError}
              isInitialLoading={monitor.isInitialLoading}
              isHistoryLoading={monitor.isHistoryLoading}
              lastSuccessfulFetchAt={monitor.lastSuccessfulFetchAt}
              secondsUntilRefresh={monitor.secondsUntilRefresh}
              nowMs={monitor.nowMs}
              selectedRange={monitor.selectedRange}
              onSelectRange={monitor.setSelectedRange}
              settings={monitor.settings}
              onRetry={handleManualRefresh}
              onReloadHistory={monitor.reloadHistory}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'live' && (
            <LiveMonitoringView
              latestReading={monitor.latestReading}
              recentReadings={monitor.recentReadings}
              connectionState={monitor.connectionState}
              gasStatus={monitor.gasStatus}
              errorMessage={monitor.errorMessage}
              isRefreshing={monitor.isRefreshing}
              isInitialLoading={monitor.isInitialLoading}
              secondsUntilRefresh={monitor.secondsUntilRefresh}
              nowMs={monitor.nowMs}
              settings={monitor.settings}
              onUpdateSettings={monitor.updateSettings}
              onRefresh={handleManualRefresh}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'history' && (
            <HistoricalDataView
              historicalReadings={monitor.historicalReadings}
              historyStats={monitor.historyStats}
              selectedRange={monitor.selectedRange}
              onSelectRange={monitor.setSelectedRange}
              threshold={monitor.settings.warningThreshold}
              showThresholdLine={monitor.settings.showThresholdLine}
              isLoading={monitor.isHistoryLoading}
              error={monitor.historyError}
              onRetry={monitor.reloadHistory}
            />
          )}

          {activePage === 'analytics' && (
            <AnalyticsView
              historicalReadings={monitor.historicalReadings}
              historyStats={monitor.historyStats}
              selectedRange={monitor.selectedRange}
              onSelectRange={monitor.setSelectedRange}
              threshold={monitor.settings.warningThreshold}
              isLoading={monitor.isHistoryLoading}
            />
          )}

          {activePage === 'alerts' && (
            <AlertsView
              latestReading={monitor.latestReading}
              alertReadings={monitor.alertReadings}
              gasStatus={monitor.gasStatus}
              settings={monitor.settings}
              onUpdateSettings={monitor.updateSettings}
            />
          )}

          {activePage === 'about' && <AboutView />}

          {activePage === 'settings' && (
            <SettingsView
              settings={monitor.settings}
              onUpdateSettings={monitor.updateSettings}
              onResetSettings={monitor.resetSettings}
            />
          )}
        </main>
      </div>
    </div>
  );
}
