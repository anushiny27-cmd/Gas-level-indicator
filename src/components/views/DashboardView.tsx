import {AlertTriangle, ArrowRight, CheckCircle2, Clock} from 'lucide-react';
import type {
  ConnectionState,
  GasReading,
  GasStatistics,
  GasStatusLevel,
  MonitorSettings,
  NavPage,
  ThingSpeakChannelInfo,
  TimeRangeKey,
} from '../../types/gas';
import {
  formatFullDateTime,
  formatSensorValue,
  formatSignedDelta,
} from '../../utils/formatters';
import {GasRadialGauge} from '../GasRadialGauge';
import {GasTrendChart} from '../GasTrendChart';
import {Mq2CalibrationNotice} from '../Mq2CalibrationNotice';
import {OverviewCards} from '../OverviewCards';
import {WarningBanner} from '../WarningBanner';

interface DashboardViewProps {
  latestReading: GasReading | null;
  recentReadings: GasReading[];
  historicalReadings: GasReading[];
  historyStats: GasStatistics;
  channelInfo: ThingSpeakChannelInfo | null;
  connectionState: ConnectionState;
  gasStatus: GasStatusLevel;
  errorMessage: string | null;
  historyError: string | null;
  isInitialLoading: boolean;
  isHistoryLoading: boolean;
  lastSuccessfulFetchAt: string | null;
  secondsUntilRefresh: number;
  nowMs: number;
  selectedRange: TimeRangeKey;
  onSelectRange: (range: TimeRangeKey) => void;
  settings: MonitorSettings;
  onRetry: () => void;
  onReloadHistory: () => void;
  onNavigate: (page: NavPage) => void;
}

export function DashboardView({
  latestReading,
  recentReadings,
  historicalReadings,
  historyStats,
  channelInfo,
  connectionState,
  gasStatus,
  errorMessage,
  historyError,
  isInitialLoading,
  isHistoryLoading,
  lastSuccessfulFetchAt,
  secondsUntilRefresh,
  nowMs,
  selectedRange,
  onSelectRange,
  settings,
  onRetry,
  onReloadHistory,
  onNavigate,
}: DashboardViewProps) {
  const previousReading =
    recentReadings.length >= 2 ? recentReadings[recentReadings.length - 2] : null;
  const latestFive = recentReadings.slice(-6).reverse();

  return (
    <div className="animate-fade-in space-y-6">
      <WarningBanner
        gasStatus={gasStatus}
        connectionState={connectionState}
        errorMessage={errorMessage}
        latestReading={latestReading}
        threshold={settings.warningThreshold}
        onRetry={onRetry}
        onOpenAlerts={() => onNavigate('alerts')}
      />

      <OverviewCards
        latestReading={latestReading}
        previousReading={previousReading}
        gasStatus={gasStatus}
        connectionState={connectionState}
        threshold={settings.warningThreshold}
        isInitialLoading={isInitialLoading}
        nowMs={nowMs}
        lastSuccessfulFetchAt={lastSuccessfulFetchAt}
        secondsUntilRefresh={secondsUntilRefresh}
        autoRefresh={settings.autoRefresh}
      />

      {/* Primary chart + Gauge split */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-stretch">
        <div className="xl:col-span-8">
          <GasTrendChart
            readings={historicalReadings}
            selectedRange={selectedRange}
            onSelectRange={onSelectRange}
            threshold={settings.warningThreshold}
            showThresholdLine={settings.showThresholdLine}
            isLoading={isHistoryLoading}
            error={historyError}
            onRetry={onReloadHistory}
            height={330}
          />
        </div>

        <aside className="flex flex-col justify-between rounded-2xl border border-[#EFE2BE] bg-white p-5 sm:p-6 xl:col-span-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-[17px] font-bold text-[#292929]">
                Sensor Level Gauge
              </h2>
              <span className="font-mono text-[11px] font-medium text-[#7A6F5B]">
                {channelInfo?.field1 || 'field1'}
              </span>
            </div>
            <p className="mt-1 text-[13px] text-[#7A6F5B]">
              Current MQ-2 raw reading vs warning threshold
            </p>
          </div>

          <div className="my-4 flex items-center justify-center">
            <GasRadialGauge
              value={latestReading?.value ?? null}
              threshold={settings.warningThreshold}
              adcMax={settings.adcMax}
              gasStatus={gasStatus}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-[#F4E9C9] pt-4 text-center">
            <div>
              <p className="text-[11px] font-medium text-[#7A6F5B]">Min</p>
              <p className="mt-0.5 font-mono text-[14px] font-semibold text-[#292929] tabular-nums">
                {formatSensorValue(historyStats.min)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#7A6F5B]">Average</p>
              <p className="mt-0.5 font-mono text-[14px] font-semibold text-[#E66A00] tabular-nums">
                {formatSensorValue(historyStats.mean)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#7A6F5B]">Peak</p>
              <p className="mt-0.5 font-mono text-[14px] font-semibold text-[#292929] tabular-nums">
                {formatSensorValue(historyStats.max)}
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Recent readings table */}
      <section className="rounded-2xl border border-[#EFE2BE] bg-white p-5 sm:p-6">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#E66A00]" />
              <h2 className="font-display text-[17px] font-bold text-[#292929]">
                Previous Sensor Readings
              </h2>
            </div>
            <p className="mt-1 text-[13px] text-[#7A6F5B]">
              Most recent entries fetched directly from ThingSpeak channel{' '}
              <span className="font-mono font-medium text-[#292929]">
                {channelInfo?.id ?? '3626939'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-[#E66A00] hover:text-[#292929] transition-colors whitespace-nowrap"
          >
            <span>View all history</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {latestFive.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#EBD8A7] bg-[#FFFBF0] px-4 py-8 text-center text-[13px] text-[#665D4D]">
            {isInitialLoading
              ? 'Fetching latest ThingSpeak readings...'
              : 'No sensor readings available right now.'}
          </div>
        ) : (
          <div className="warm-scroll overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#EFE2BE] text-[11.5px] font-semibold text-[#7A6F5B]">
                  <th className="py-2.5 pr-4">Entry ID</th>
                  <th className="py-2.5 pr-4">Timestamp</th>
                  <th className="py-2.5 pr-4 text-right">Reading (raw ADC)</th>
                  <th className="py-2.5 pr-4 text-right">Change</th>
                  <th className="py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6ECCF]">
                {latestFive.map((item, idx) => {
                  const prevItem = latestFive[idx + 1];
                  const delta =
                    item.value !== null &&
                    prevItem?.value !== null &&
                    prevItem?.value !== undefined
                      ? item.value - prevItem.value
                      : null;
                  const isOver =
                    item.value !== null && item.value > settings.warningThreshold;
                  return (
                    <tr
                      key={`${item.entryId}-${item.timestamp}`}
                      className="transition-colors hover:bg-[#FFFBF0]"
                    >
                      <td className="py-3 pr-4 font-mono font-medium text-[#292929] tabular-nums">
                        #{item.entryId}
                      </td>
                      <td className="py-3 pr-4 font-mono text-[12.5px] text-[#5C5343] tabular-nums">
                        {formatFullDateTime(item.timestamp)}
                      </td>
                      <td
                        className={`py-3 pr-4 text-right font-mono font-bold tabular-nums ${
                          isOver ? 'text-red-700' : 'text-[#292929]'
                        }`}
                      >
                        {formatSensorValue(item.value)}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-[12.5px] text-[#665D4D] tabular-nums">
                        {formatSignedDelta(delta)}
                      </td>
                      <td className="py-3 text-right">
                        {item.value === null ? (
                          <span className="text-[12px] font-medium text-[#8C7F66]">
                            Missing
                          </span>
                        ) : isOver ? (
                          <span className="inline-flex items-center justify-end gap-1 text-[12px] font-semibold text-red-700">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            <span>Warning</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-end gap-1 text-[12px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Normal</span>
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

      <Mq2CalibrationNotice compact />
    </div>
  );
}
