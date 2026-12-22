import {AlertTriangle, ArrowRight, WifiOff} from 'lucide-react';
import type {ConnectionState, GasReading, GasStatusLevel} from '../types/gas';
import {formatFullDateTime, formatSensorValue} from '../utils/formatters';

interface WarningBannerProps {
  gasStatus: GasStatusLevel;
  connectionState: ConnectionState;
  errorMessage: string | null;
  latestReading: GasReading | null;
  threshold: number;
  onRetry: () => void;
  onOpenAlerts: () => void;
}

export function WarningBanner({
  gasStatus,
  connectionState,
  errorMessage,
  latestReading,
  threshold,
  onRetry,
  onOpenAlerts,
}: WarningBannerProps) {
  if (connectionState === 'error') {
    return (
      <div
        role="alert"
        className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">
            <WifiOff className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-[14px] font-bold text-red-900">
              Unable to retrieve live data from ThingSpeak
            </p>
            <p className="mt-0.5 text-[13px] text-red-800/90">
              {errorMessage || 'Check your internet connection and ThingSpeak channel status.'}{' '}
              No sample or dummy readings are displayed.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center justify-center rounded-xl bg-red-600 px-4 py-2 text-[13px] font-semibold text-white whitespace-nowrap transition-colors hover:bg-red-700"
        >
          Retry Now
        </button>
      </div>
    );
  }

  if (gasStatus === 'warning' && latestReading && latestReading.value !== null) {
    const excess = latestReading.value - threshold;
    return (
      <div
        role="alert"
        className="animate-alert-ring flex flex-col gap-4 rounded-2xl border border-red-300 bg-gradient-to-r from-[#DC2626] via-[#E65100] to-[#FF8C00] p-5 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20 backdrop-blur-xs">
            <AlertTriangle className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="font-display text-[16px] font-bold tracking-tight">
              WARNING: Elevated MQ-2 Gas Sensor Reading
            </p>
            <p className="mt-1 text-[13px] text-white/95">
              Latest reading{' '}
              <span className="font-mono font-bold tabular-nums">
                {formatSensorValue(latestReading.value)}
              </span>{' '}
              exceeds the configured threshold of{' '}
              <span className="font-mono font-semibold tabular-nums">
                {threshold}
              </span>{' '}
              by{' '}
              <span className="font-mono font-semibold tabular-nums">
                +{formatSensorValue(excess)}
              </span>{' '}
              raw ADC units · Updated {formatFullDateTime(latestReading.timestamp)}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenAlerts}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-[13px] font-semibold text-[#B91C1C] whitespace-nowrap transition-colors hover:bg-[#FFF9E8]"
        >
          <span>Manage Alert</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return null;
}
