import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Pause,
  Play,
  RefreshCw,
} from 'lucide-react';
import type {
  ConnectionState,
  GasReading,
  GasStatusLevel,
  MonitorSettings,
  NavPage,
} from '../../types/gas';
import {
  formatFullDateTime,
  formatRelativeTime,
  formatSensorValue,
  formatSignedDelta,
} from '../../utils/formatters';
import {GasRadialGauge} from '../GasRadialGauge';
import {GasTrendChart} from '../GasTrendChart';
import {WarningBanner} from '../WarningBanner';

interface LiveMonitoringViewProps {
  latestReading: GasReading | null;
  recentReadings: GasReading[];
  connectionState: ConnectionState;
  gasStatus: GasStatusLevel;
  errorMessage: string | null;
  isRefreshing: boolean;
  isInitialLoading: boolean;
  secondsUntilRefresh: number;
  nowMs: number;
  settings: MonitorSettings;
  onUpdateSettings: (patch: Partial<MonitorSettings>) => void;
  onRefresh: () => void;
  onNavigate: (page: NavPage) => void;
}

export function LiveMonitoringView({
  latestReading,
  recentReadings,
  connectionState,
  gasStatus,
  errorMessage,
  isRefreshing,
  isInitialLoading,
  secondsUntilRefresh,
  nowMs,
  settings,
  onUpdateSettings,
  onRefresh,
  onNavigate,
}: LiveMonitoringViewProps) {
  const isWarning = gasStatus === 'warning';
  const previousReading =
    recentReadings.length >= 2 ? recentReadings[recentReadings.length - 2] : null;
  const delta =
    latestReading?.value !== null &&
    latestReading?.value !== undefined &&
    previousReading?.value !== null &&
    previousReading?.value !== undefined
      ? latestReading.value - previousReading.value
      : null;

  const reversedRecent = recentReadings.slice().reverse();

  return (
    <div className="animate-fade-in space-y-6">
      <WarningBanner
        gasStatus={gasStatus}
        connectionState={connectionState}
        errorMessage={errorMessage}
        latestReading={latestReading}
        threshold={settings.warningThreshold}
        onRetry={onRefresh}
        onOpenAlerts={() => onNavigate('alerts')}
      />

      {/* Hero live readout & gauge */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <section
          className={`flex flex-col justify-between rounded-2xl border p-6 lg:col-span-7 ${
            isWarning
              ? 'border-red-300 bg-gradient-to-br from-red-50 via-white to-orange-50'
              : 'border-[#EFE2BE] bg-white'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  connectionState === 'connected'
                    ? settings.autoRefresh
                      ? 'bg-emerald-600'
                      : 'bg-[#FF8C00]'
                    : 'bg-red-600'
                }`}
                aria-hidden="true"
              />
              <span className="text-[13px] font-semibold text-[#292929]">
                {connectionState === 'connected'
                  ? settings.autoRefresh
                    ? `Live Polling · Every ${settings.refreshIntervalSeconds}s`
                    : 'Polling Paused'
                  : connectionState === 'error'
                    ? 'Connection Error'
                    : 'Connecting to ThingSpeak...'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({autoRefresh: !settings.autoRefresh})
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#EFE2BE] bg-[#FFF9E8] px-3 py-1.5 text-[12px] font-semibold text-[#292929] transition-colors hover:bg-[#FFEDC0] whitespace-nowrap"
              >
                {settings.autoRefresh ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-[#E66A00]" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-emerald-700" />
                    <span>Resume</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onRefresh}
                disabled={isRefreshing}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FFC107] to-[#FF8C00] px-3 py-1.5 text-[12px] font-semibold text-[#292929] transition-opacity hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
                />
                <span>Fetch Now</span>
              </button>
            </div>
          </div>

          <div className="my-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[12px] font-semibold text-[#7A6F5B]">
                Latest MQ-2 Gas Sensor Reading (field1)
              </p>
              <div className="mt-2 flex items-baseline gap-3">
                <span
                  className={`font-mono text-[60px] font-bold leading-none tracking-tight tabular-nums sm:text-[72px] ${
                    isWarning ? 'text-red-700' : 'text-[#292929]'
                  }`}
                >
                  {isInitialLoading
                    ? '—'
                    : formatSensorValue(latestReading?.value)}
                </span>
                <span className="font-mono text-[15px] font-medium text-[#7A6F5B]">
                  raw ADC
                </span>
              </div>
            </div>

            <div className="flex flex-col items-start gap-1 sm:items-end">
              {gasStatus === 'warning' ? (
                <span className="inline-flex items-center gap-1.5 text-[15px] font-bold text-red-700">
                  <AlertTriangle className="h-5 w-5" />
                  <span>WARNING</span>
                </span>
              ) : gasStatus === 'normal' ? (
                <span className="inline-flex items-center gap-1.5 text-[15px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-5 w-5" />
                  <span>NORMAL</span>
                </span>
              ) : (
                <span className="text-[15px] font-semibold text-[#7A6F5B]">
                  NO DATA
                </span>
              )}
              <span className="font-mono text-[12px] text-[#665D4D] tabular-nums">
                Step change: {formatSignedDelta(delta)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-[#F4E9C9] pt-4 sm:grid-cols-4">
            <div>
              <p className="text-[11px] font-medium text-[#7A6F5B]">Entry ID</p>
              <p className="mt-0.5 font-mono text-[14px] font-semibold text-[#292929] tabular-nums">
                {latestReading ? `#${latestReading.entryId}` : '—'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#7A6F5B]">Sensor Age</p>
              <p className="mt-0.5 text-[13px] font-semibold text-[#292929] tabular-nums">
                {latestReading
                  ? formatRelativeTime(latestReading.timestamp, nowMs)
                  : '—'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#7A6F5B]">Threshold</p>
              <p className="mt-0.5 font-mono text-[14px] font-semibold text-[#E66A00] tabular-nums">
                {settings.warningThreshold} ADC
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#7A6F5B]">Next Poll</p>
              <p className="mt-0.5 font-mono text-[14px] font-semibold text-[#292929] tabular-nums">
                {settings.autoRefresh ? `${secondsUntilRefresh}s` : 'Paused'}
              </p>
            </div>
          </div>
        </section>

        <section className="flex flex-col items-center justify-center rounded-2xl border border-[#EFE2BE] bg-white p-6 lg:col-span-5">
          <div className="mb-3 flex w-full items-center justify-between">
            <h2 className="font-display text-[16px] font-bold text-[#292929]">
              Live Analog Gauge
            </h2>
            <span className="font-mono text-[11px] text-[#7A6F5B]">
              0–{settings.adcMax} scale
            </span>
          </div>
          <GasRadialGauge
            value={latestReading?.value ?? null}
            threshold={settings.warningThreshold}
            adcMax={settings.adcMax}
            gasStatus={gasStatus}
            size="lg"
          />
        </section>
      </div>

      {/* Live stream rolling chart */}
      <GasTrendChart
        readings={recentReadings}
        selectedRange="1h"
        onSelectRange={() => {}}
        threshold={settings.warningThreshold}
        showThresholdLine={settings.showThresholdLine}
        isLoading={isInitialLoading}
        error={errorMessage}
        onRetry={onRefresh}
        height={290}
        title="Recent Stream Window"
        subtitle="Latest 30 consecutive ThingSpeak entries"
        hideRangeSelector={true}
        rangeOverrideLabel="Live Window"
      />

      {/* Live stream table */}
      <section className="rounded-2xl border border-[#EFE2BE] bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#E66A00]" />
          <h2 className="font-display text-[17px] font-bold text-[#292929]">
            Live Feed Log
          </h2>
        </div>

        {reversedRecent.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#EBD8A7] bg-[#FFFBF0] px-4 py-10 text-center text-[13px] text-[#665D4D]">
            {isInitialLoading
              ? 'Connecting to ThingSpeak feed...'
              : 'No entries available from ThingSpeak.'}
          </div>
        ) : (
          <div className="warm-scroll max-h-[380px] overflow-auto">
            <table className="w-full min-w-[600px] text-left text-[13px]">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-[#EFE2BE] text-[11.5px] font-semibold text-[#7A6F5B]">
                  <th className="py-2.5 pr-4">Entry</th>
                  <th className="py-2.5 pr-4">Recorded At</th>
                  <th className="py-2.5 pr-4 text-right">Age</th>
                  <th className="py-2.5 pr-4 text-right">MQ-2 Value</th>
                  <th className="py-2.5 pr-4 text-right">Delta</th>
                  <th className="py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6ECCF]">
                {reversedRecent.map((item, idx) => {
                  const prev = reversedRecent[idx + 1];
                  const itemDelta =
                    item.value !== null &&
                    prev?.value !== null &&
                    prev?.value !== undefined
                      ? item.value - prev.value
                      : null;
                  const isOver =
                    item.value !== null && item.value > settings.warningThreshold;
                  return (
                    <tr
                      key={`${item.entryId}-${item.timestamp}`}
                      className={`transition-colors hover:bg-[#FFFBF0] ${
                        idx === 0 ? 'bg-[#FFF9E8]/70' : ''
                      }`}
                    >
                      <td className="py-2.5 pr-4 font-mono font-semibold text-[#292929] tabular-nums">
                        #{item.entryId}
                      </td>
                      <td className="py-2.5 pr-4 font-mono text-[12px] text-[#5C5343] tabular-nums">
                        {formatFullDateTime(item.timestamp)}
                      </td>
                      <td className="py-2.5 pr-4 text-right text-[12px] text-[#7A6F5B] tabular-nums">
                        {formatRelativeTime(item.timestamp, nowMs)}
                      </td>
                      <td
                        className={`py-2.5 pr-4 text-right font-mono font-bold tabular-nums ${
                          isOver ? 'text-red-700' : 'text-[#292929]'
                        }`}
                      >
                        {formatSensorValue(item.value)}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono text-[12px] text-[#665D4D] tabular-nums">
                        {formatSignedDelta(itemDelta)}
                      </td>
                      <td className="py-2.5 text-right">
                        {item.value === null ? (
                          <span className="text-[12px] text-[#8C7F66]">Missing</span>
                        ) : isOver ? (
                          <span className="text-[12px] font-semibold text-red-700">
                            Warning
                          </span>
                        ) : (
                          <span className="text-[12px] font-semibold text-emerald-700">
                            Normal
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
