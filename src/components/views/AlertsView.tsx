import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {THINGSPEAK_CONFIG} from '../../config/thingspeak';
import type {GasReading, GasStatusLevel, MonitorSettings} from '../../types/gas';
import {formatFullDateTime, formatSensorValue} from '../../utils/formatters';
import {Mq2CalibrationNotice} from '../Mq2CalibrationNotice';

interface AlertsViewProps {
  latestReading: GasReading | null;
  alertReadings: GasReading[];
  gasStatus: GasStatusLevel;
  settings: MonitorSettings;
  onUpdateSettings: (patch: Partial<MonitorSettings>) => void;
}

export function AlertsView({
  latestReading,
  alertReadings,
  gasStatus,
  settings,
  onUpdateSettings,
}: AlertsViewProps) {
  const [draftThreshold, setDraftThreshold] = useState(
    String(settings.warningThreshold)
  );
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    setDraftThreshold(String(settings.warningThreshold));
  }, [settings.warningThreshold]);

  const applyThreshold = (rawValue: string) => {
    const num = Math.round(Number(rawValue));
    if (!Number.isFinite(num) || num < 50) return;
    const clamped = Math.min(num, settings.adcMax);
    onUpdateSettings({warningThreshold: clamped});
    setDraftThreshold(String(clamped));
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 1800);
  };

  const handleNotificationToggle = async () => {
    if (settings.browserNotifications) {
      onUpdateSettings({browserNotifications: false});
      return;
    }
    if (typeof Notification === 'undefined') {
      return;
    }
    try {
      if (Notification.permission === 'granted') {
        onUpdateSettings({browserNotifications: true});
      } else if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          onUpdateSettings({browserNotifications: true});
        }
      }
    } catch {
      // Ignore restricted Notification API errors
    }
  };

  const isWarning = gasStatus === 'warning';
  const isNormal = gasStatus === 'normal';
  const notificationsSupported = typeof Notification !== 'undefined';

  return (
    <div className="animate-fade-in space-y-6">
      {/* Live alert status panel */}
      <section
        className={`rounded-2xl border p-6 transition-all ${
          isWarning
            ? 'animate-alert-ring border-red-300 bg-gradient-to-r from-[#DC2626] via-[#E65100] to-[#FF8C00] text-white'
            : isNormal
              ? 'border-emerald-200 bg-white'
              : 'border-[#EFE2BE] bg-white'
        }`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                isWarning
                  ? 'bg-white/20 text-white'
                  : isNormal
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-[#FFF3D1] text-[#E66A00]'
              }`}
            >
              {isWarning ? (
                <AlertTriangle className="h-6 w-6" />
              ) : (
                <CheckCircle2 className="h-6 w-6" />
              )}
            </div>
            <div>
              <p
                className={`text-[12px] font-semibold ${
                  isWarning ? 'text-white/90' : 'text-[#7A6F5B]'
                }`}
              >
                Current Alert State
              </p>
              <h2
                className={`mt-1 font-display text-[26px] font-bold leading-tight ${
                  isWarning
                    ? 'text-white'
                    : isNormal
                      ? 'text-emerald-700'
                      : 'text-[#292929]'
                }`}
              >
                {isWarning
                  ? 'WARNING — Threshold Exceeded'
                  : isNormal
                    ? 'NORMAL — Within Configured Limit'
                    : 'WAITING — No Valid Reading'}
              </h2>
              <p
                className={`mt-1 text-[13.5px] ${
                  isWarning ? 'text-white/95' : 'text-[#665D4D]'
                }`}
              >
                {latestReading && latestReading.value !== null
                  ? `Latest MQ-2 reading: ${formatSensorValue(
                      latestReading.value
                    )} raw ADC vs threshold ${settings.warningThreshold} raw ADC.`
                  : 'Waiting for the next live reading from ThingSpeak.'}
              </p>
            </div>
          </div>

          <div
            className={`shrink-0 rounded-xl px-4 py-3 text-right ${
              isWarning ? 'bg-white/15' : 'bg-[#FFF9E8]'
            }`}
          >
            <p
              className={`text-[11px] font-medium ${
                isWarning ? 'text-white/85' : 'text-[#7A6F5B]'
              }`}
            >
              Latest Value
            </p>
            <p
              className={`font-mono text-[28px] font-bold leading-tight tabular-nums ${
                isWarning ? 'text-white' : 'text-[#292929]'
              }`}
            >
              {formatSensorValue(latestReading?.value)}
            </p>
          </div>
        </div>
      </section>

      {/* Threshold configuration */}
      <section className="rounded-2xl border border-[#EFE2BE] bg-white p-5 sm:p-6">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-[#E66A00]" />
            <h3 className="font-display text-[17px] font-bold text-[#292929]">
              Configure Warning Threshold
            </h3>
          </div>
          <button
            type="button"
            onClick={() => applyThreshold(String(THINGSPEAK_CONFIG.defaultWarningThreshold))}
            className="inline-flex w-fit items-center gap-1.5 text-[12.5px] font-semibold text-[#7A6F5B] hover:text-[#E66A00] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset default ({THINGSPEAK_CONFIG.defaultWarningThreshold})</span>
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <div className="mb-2.5 flex items-center justify-between text-[13px]">
              <span className="font-medium text-[#4F473A]">
                Trigger WARNING when reading exceeds
              </span>
              <span className="font-mono text-[18px] font-bold text-[#E66A00] tabular-nums">
                {settings.warningThreshold} raw ADC
              </span>
            </div>
            <input
              type="range"
              min={100}
              max={settings.adcMax}
              step={10}
              value={Math.min(settings.warningThreshold, settings.adcMax)}
              onChange={(e) => {
                const v = Number(e.target.value);
                onUpdateSettings({warningThreshold: v});
                setDraftThreshold(String(v));
              }}
              className="gas-slider w-full cursor-pointer"
              aria-label="Warning threshold slider"
            />
            <div className="mt-1.5 flex justify-between font-mono text-[11px] text-[#8C7F66] tabular-nums">
              <span>100</span>
              <span>{Math.round(settings.adcMax * 0.25)}</span>
              <span>{Math.round(settings.adcMax * 0.5)}</span>
              <span>{Math.round(settings.adcMax * 0.75)}</span>
              <span>{settings.adcMax}</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="max-w-[220px] flex-1">
              <label
                htmlFor="threshold-input"
                className="mb-1.5 block text-[12px] font-semibold text-[#665D4D]"
              >
                Exact Threshold (raw ADC)
              </label>
              <input
                id="threshold-input"
                type="number"
                min={50}
                max={settings.adcMax}
                value={draftThreshold}
                onChange={(e) => setDraftThreshold(e.target.value)}
                className="w-full rounded-xl border border-[#EBD8A7] bg-[#FFFBF0] px-3.5 py-2 font-mono text-[14px] font-semibold text-[#292929] tabular-nums focus:border-[#FF8C00] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFC107]/40"
              />
            </div>

            <button
              type="button"
              onClick={() => applyThreshold(draftThreshold)}
              className="inline-flex w-fit items-center justify-center rounded-xl bg-gradient-to-r from-[#FF8C00] to-[#E66A00] px-5 py-2.5 text-[13px] font-semibold text-white whitespace-nowrap transition-opacity hover:opacity-90"
            >
              {savedFeedback ? 'Threshold Saved' : 'Apply Threshold'}
            </button>

            {notificationsSupported && (
              <button
                type="button"
                onClick={handleNotificationToggle}
                className={`inline-flex w-fit items-center gap-2 rounded-xl border px-4 py-2.5 text-[13px] font-semibold whitespace-nowrap transition-colors sm:ml-auto ${
                  settings.browserNotifications
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-[#EFE2BE] bg-[#FFF9E8] text-[#292929] hover:bg-[#FFEDC0]'
                }`}
              >
                <Bell className="h-4 w-4" />
                <span>
                  {settings.browserNotifications
                    ? 'Browser Alerts On'
                    : 'Enable Browser Alerts'}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Required MQ-2 calibration explanation */}
      <Mq2CalibrationNotice />

      {/* Historical exceedance log */}
      <section className="rounded-2xl border border-[#EFE2BE] bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-[17px] font-bold text-[#292929]">
              Threshold Exceedance Log
            </h3>
            <p className="mt-0.5 text-[13px] text-[#7A6F5B]">
              Real ThingSpeak entries above {settings.warningThreshold} raw ADC in the
              active time range
            </p>
          </div>
          <span className="font-mono text-[13px] font-semibold text-[#E66A00] tabular-nums">
            {alertReadings.length} events
          </span>
        </div>

        {alertReadings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/40 px-5 py-10 text-center">
            <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-600" />
            <p className="mt-2 font-display text-[15px] font-semibold text-emerald-900">
              No threshold warnings recorded
            </p>
            <p className="mt-1 text-[13px] text-emerald-800/80">
              All real ThingSpeak readings in this window remained at or below{' '}
              <span className="font-mono font-semibold tabular-nums">
                {settings.warningThreshold}
              </span>{' '}
              raw ADC.
            </p>
          </div>
        ) : (
          <div className="warm-scroll max-h-[340px] overflow-auto">
            <table className="w-full min-w-[540px] text-left text-[13px]">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-[#EFE2BE] text-[11.5px] font-semibold text-[#7A6F5B]">
                  <th className="py-2.5 pr-4">Entry ID</th>
                  <th className="py-2.5 pr-4">Timestamp</th>
                  <th className="py-2.5 pr-4 text-right">Reading</th>
                  <th className="py-2.5 text-right">Over Limit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6ECCF]">
                {alertReadings.map((item) => (
                  <tr
                    key={`${item.entryId}-${item.timestamp}`}
                    className="hover:bg-red-50/40"
                  >
                    <td className="py-2.5 pr-4 font-mono font-semibold text-[#292929] tabular-nums">
                      #{item.entryId}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[12.5px] text-[#5C5343] tabular-nums">
                      {formatFullDateTime(item.timestamp)}
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono font-bold text-red-700 tabular-nums">
                      {formatSensorValue(item.value)}
                    </td>
                    <td className="py-2.5 text-right font-mono font-semibold text-red-600 tabular-nums">
                      +{formatSensorValue((item.value ?? 0) - settings.warningThreshold)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
