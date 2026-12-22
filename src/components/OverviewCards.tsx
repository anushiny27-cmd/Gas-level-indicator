import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Gauge,
  HelpCircle,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type {ConnectionState, GasReading, GasStatusLevel} from '../types/gas';
import {
  formatFullDateTime,
  formatRelativeTime,
  formatSensorValue,
  formatSignedDelta,
} from '../utils/formatters';

interface OverviewCardsProps {
  latestReading: GasReading | null;
  previousReading: GasReading | null;
  gasStatus: GasStatusLevel;
  connectionState: ConnectionState;
  threshold: number;
  isInitialLoading: boolean;
  nowMs: number;
  lastSuccessfulFetchAt: string | null;
  secondsUntilRefresh: number;
  autoRefresh: boolean;
}

export function OverviewCards({
  latestReading,
  previousReading,
  gasStatus,
  connectionState,
  threshold,
  isInitialLoading,
  nowMs,
  lastSuccessfulFetchAt,
  secondsUntilRefresh,
  autoRefresh,
}: OverviewCardsProps) {
  const delta =
    latestReading?.value !== null &&
    latestReading?.value !== undefined &&
    previousReading?.value !== null &&
    previousReading?.value !== undefined
      ? latestReading.value - previousReading.value
      : null;

  const isWarning = gasStatus === 'warning';
  const isNormal = gasStatus === 'normal';

  return (
    <section
      aria-label="Dashboard overview metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* 1. GAS SENSOR VALUE */}
      <article
        className={`relative overflow-hidden rounded-2xl border p-5 transition-all duration-200 ${
          isWarning
            ? 'border-red-300 bg-gradient-to-br from-red-50 via-white to-orange-50 shadow-sm'
            : 'border-[#EFE2BE] bg-white hover:border-[#FFC107]'
        }`}
      >
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-1 ${
            isWarning
              ? 'bg-gradient-to-r from-[#DC2626] to-[#FF8C00]'
              : 'bg-gradient-to-r from-[#FFC107] to-[#FF8C00]'
          }`}
        />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-semibold tracking-wide text-[#7A6F5B]">
              Gas Sensor Value
            </p>
            <div className="mt-2.5 flex items-baseline gap-2">
              {isInitialLoading ? (
                <div className="h-10 w-24 animate-pulse rounded-lg bg-[#F7EBCB]" />
              ) : (
                <>
                  <span
                    className={`font-mono text-[38px] font-bold leading-none tracking-tight tabular-nums ${
                      isWarning ? 'text-[#B91C1C]' : 'text-[#292929]'
                    }`}
                  >
                    {formatSensorValue(latestReading?.value)}
                  </span>
                  <span className="font-mono text-[12px] font-medium text-[#8C7F66]">
                    raw ADC
                  </span>
                </>
              )}
            </div>
          </div>

          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              isWarning
                ? 'bg-red-100 text-red-700'
                : 'bg-gradient-to-br from-[#FFC107]/25 to-[#FF8C00]/20 text-[#E66A00]'
            }`}
          >
            <Gauge className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 text-[12px] text-[#665D4D]">
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <span
              className={`h-2 w-2 rounded-full ${
                connectionState === 'connected' && latestReading?.value !== null
                  ? isWarning
                    ? 'bg-red-600'
                    : 'bg-emerald-600'
                  : 'bg-[#C4B596]'
              }`}
              aria-hidden="true"
            />
            <span>
              {connectionState === 'connected' && latestReading?.value !== null
                ? 'Live feed'
                : connectionState === 'error'
                  ? 'Offline'
                  : 'Waiting'}
            </span>
          </span>
          <span className="font-mono tabular-nums text-[#7A6F5B]">
            {delta !== null ? `Δ ${formatSignedDelta(delta)}` : 'Field 1'}
          </span>
        </div>
      </article>

      {/* 2. GAS STATUS */}
      <article
        className={`relative overflow-hidden rounded-2xl border p-5 transition-all duration-200 ${
          isWarning
            ? 'border-red-300 bg-red-50/70'
            : isNormal
              ? 'border-emerald-200 bg-white hover:border-emerald-300'
              : 'border-[#EFE2BE] bg-white'
        }`}
      >
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-1 ${
            isWarning
              ? 'bg-red-600'
              : isNormal
                ? 'bg-emerald-600'
                : 'bg-[#D9CBA3]'
          }`}
        />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-semibold tracking-wide text-[#7A6F5B]">
              Gas Status
            </p>
            <div className="mt-3">
              {isInitialLoading ? (
                <div className="h-9 w-28 animate-pulse rounded-lg bg-[#F7EBCB]" />
              ) : (
                <p
                  className={`font-display text-[28px] font-bold leading-none tracking-tight ${
                    isWarning
                      ? 'text-red-700'
                      : isNormal
                        ? 'text-emerald-700'
                        : 'text-[#7A6F5B]'
                  }`}
                >
                  {isWarning ? 'WARNING' : isNormal ? 'NORMAL' : 'NO DATA'}
                </p>
              )}
            </div>
          </div>

          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              isWarning
                ? 'bg-red-100 text-red-700'
                : isNormal
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-[#F5EBD0] text-[#7A6F5B]'
            }`}
          >
            {isWarning ? (
              <AlertTriangle className="h-5 w-5" />
            ) : isNormal ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <HelpCircle className="h-5 w-5" />
            )}
          </div>
        </div>

        <p className="mt-4 text-[12px] text-[#665D4D] tabular-nums">
          Threshold:{' '}
          <span className="font-mono font-semibold text-[#292929]">{threshold}</span>{' '}
          raw ADC
        </p>
      </article>

      {/* 3. LAST UPDATED */}
      <article className="relative overflow-hidden rounded-2xl border border-[#EFE2BE] bg-white p-5 transition-all duration-200 hover:border-[#FFC107]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#FF8C00] to-[#FFC107]" />
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[12px] font-semibold tracking-wide text-[#7A6F5B]">
              Last Updated
            </p>
            <div className="mt-2.5">
              {isInitialLoading ? (
                <div className="h-8 w-28 animate-pulse rounded-lg bg-[#F7EBCB]" />
              ) : (
                <p className="truncate font-display text-[24px] font-bold leading-tight text-[#292929] tabular-nums">
                  {latestReading
                    ? formatRelativeTime(latestReading.timestamp, nowMs)
                    : '—'}
                </p>
              )}
            </div>
          </div>

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFC107]/25 to-[#FF8C00]/20 text-[#E66A00]">
            <Clock className="h-5 w-5" />
          </div>
        </div>

        <p className="mt-4 truncate font-mono text-[11.5px] text-[#665D4D] tabular-nums">
          {latestReading
            ? `${formatFullDateTime(latestReading.timestamp)}`
            : 'No ThingSpeak entry yet'}
        </p>
      </article>

      {/* 4. INTERNET STATUS */}
      <article
        className={`relative overflow-hidden rounded-2xl border p-5 transition-all duration-200 ${
          connectionState === 'error'
            ? 'border-red-300 bg-red-50/60'
            : 'border-[#EFE2BE] bg-white hover:border-[#FFC107]'
        }`}
      >
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-1 ${
            connectionState === 'connected'
              ? 'bg-emerald-600'
              : connectionState === 'error'
                ? 'bg-red-600'
                : 'bg-[#FF8C00]'
          }`}
        />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-semibold tracking-wide text-[#7A6F5B]">
              Internet Status
            </p>
            <div className="mt-2.5">
              <p
                className={`font-display text-[24px] font-bold leading-tight ${
                  connectionState === 'connected'
                    ? 'text-emerald-700'
                    : connectionState === 'error'
                      ? 'text-red-700'
                      : 'text-[#E66A00]'
                }`}
              >
                {connectionState === 'connected'
                  ? 'Connected'
                  : connectionState === 'error'
                    ? 'Disconnected'
                    : 'Checking...'}
              </p>
            </div>
          </div>

          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              connectionState === 'connected'
                ? 'bg-emerald-100 text-emerald-700'
                : connectionState === 'error'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-[#FFF3D1] text-[#E66A00]'
            }`}
          >
            {connectionState === 'error' ? (
              <WifiOff className="h-5 w-5" />
            ) : (
              <Wifi className="h-5 w-5" />
            )}
          </div>
        </div>

        <p className="mt-4 truncate text-[12px] text-[#665D4D] tabular-nums">
          {connectionState === 'connected'
            ? autoRefresh
              ? `ThingSpeak OK · Sync in ${secondsUntilRefresh}s`
              : `Synced ${formatRelativeTime(lastSuccessfulFetchAt, nowMs)}`
            : connectionState === 'error'
              ? 'Cannot reach api.thingspeak.com'
              : 'Contacting ThingSpeak API'}
        </p>
      </article>
    </section>
  );
}
