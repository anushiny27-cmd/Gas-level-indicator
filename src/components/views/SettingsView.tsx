import {
  CheckCircle2,
  Eye,
  EyeOff,
  Radio,
  RotateCcw,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import {useState} from 'react';
import {
  buildMaskedApiKey,
  THINGSPEAK_CONFIG,
} from '../../config/thingspeak';
import {testThingSpeakConnection} from '../../services/thingspeakApi';
import type {ConnectionTestResult, MonitorSettings} from '../../types/gas';
import {formatFullDateTime} from '../../utils/formatters';
import {Mq2CalibrationNotice} from '../Mq2CalibrationNotice';

interface SettingsViewProps {
  settings: MonitorSettings;
  onUpdateSettings: (patch: Partial<MonitorSettings>) => void;
  onResetSettings: () => void;
}

const INTERVAL_OPTIONS = [15, 20, 30, 60];

export function SettingsView({
  settings,
  onUpdateSettings,
  onResetSettings,
}: SettingsViewProps) {
  const [showKey, setShowKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<ConnectionTestResult | null>(null);

  const handleRunTest = async () => {
    setIsTesting(true);
    try {
      const result = await testThingSpeakConnection();
      setTestResult(result);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Monitoring Preferences */}
      <section className="rounded-2xl border border-[#EFE2BE] bg-white p-5 sm:p-6">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-[17px] font-bold text-[#292929]">
              Monitoring Preferences
            </h2>
            <p className="mt-0.5 text-[13px] text-[#7A6F5B]">
              Saved locally in your browser
            </p>
          </div>

          <button
            type="button"
            onClick={onResetSettings}
            className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-[#EFE2BE] bg-[#FFF9E8] px-3.5 py-2 text-[12.5px] font-semibold text-[#292929] hover:bg-[#FFEDC0]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#E66A00]" />
            <span>Reset Defaults</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Threshold */}
          <div className="space-y-2">
            <label
              htmlFor="settings-threshold"
              className="block text-[13px] font-semibold text-[#292929]"
            >
              Warning Threshold (raw ADC)
            </label>
            <input
              id="settings-threshold"
              type="number"
              min={50}
              max={settings.adcMax}
              value={settings.warningThreshold}
              onChange={(e) => {
                const val = Math.round(Number(e.target.value));
                if (Number.isFinite(val) && val >= 50 && val <= settings.adcMax) {
                  onUpdateSettings({warningThreshold: val});
                }
              }}
              className="w-full rounded-xl border border-[#EBD8A7] bg-[#FFFBF0] px-3.5 py-2.5 font-mono text-[14px] font-semibold text-[#292929] tabular-nums focus:border-[#FF8C00] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFC107]/40"
            />
            <p className="text-[12px] text-[#7A6F5B]">
              Default: {THINGSPEAK_CONFIG.defaultWarningThreshold} raw ADC units.
            </p>
          </div>

          {/* Refresh Interval */}
          <div className="space-y-2">
            <span className="block text-[13px] font-semibold text-[#292929]">
              Auto-Refresh Interval
            </span>
            <div className="flex flex-wrap gap-2">
              {INTERVAL_OPTIONS.map((sec) => {
                const active = settings.refreshIntervalSeconds === sec;
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onUpdateSettings({refreshIntervalSeconds: sec})}
                    className={`rounded-xl px-4 py-2 font-mono text-[13px] font-semibold tabular-nums transition-colors ${
                      active
                        ? 'bg-gradient-to-r from-[#FFC107] to-[#FF8C00] text-[#292929] shadow-xs'
                        : 'border border-[#EFE2BE] bg-[#FFFBF0] text-[#5C5343] hover:bg-[#FFEDC0]'
                    }`}
                  >
                    {sec}s
                  </button>
                );
              })}
            </div>
            <p className="text-[12px] text-[#7A6F5B]">
              ThingSpeak free channels typically update every 15–20 seconds.
            </p>
          </div>

          {/* ADC Resolution Scale */}
          <div className="space-y-2">
            <span className="block text-[13px] font-semibold text-[#292929]">
              ADC Scale Maximum
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({adcMax: 4095})}
                className={`rounded-xl px-4 py-2 text-[13px] font-semibold transition-colors ${
                  settings.adcMax === 4095
                    ? 'bg-gradient-to-r from-[#FFC107] to-[#FF8C00] text-[#292929] shadow-xs'
                    : 'border border-[#EFE2BE] bg-[#FFFBF0] text-[#5C5343] hover:bg-[#FFEDC0]'
                }`}
              >
                ESP32 12-bit (4095)
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({adcMax: 1023})}
                className={`rounded-xl px-4 py-2 text-[13px] font-semibold transition-colors ${
                  settings.adcMax === 1023
                    ? 'bg-gradient-to-r from-[#FFC107] to-[#FF8C00] text-[#292929] shadow-xs'
                    : 'border border-[#EFE2BE] bg-[#FFFBF0] text-[#5C5343] hover:bg-[#FFEDC0]'
                }`}
              >
                10-bit (1023)
              </button>
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#EFE2BE] bg-[#FFFBF0] px-4 py-3">
              <div>
                <p className="text-[13px] font-semibold text-[#292929]">
                  Automatic Polling
                </p>
                <p className="text-[12px] text-[#7A6F5B]">
                  Fetch ThingSpeak updates every {settings.refreshIntervalSeconds}s
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.autoRefresh}
                onChange={(e) =>
                  onUpdateSettings({autoRefresh: e.target.checked})
                }
                className="h-5 w-5 accent-[#E66A00]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#EFE2BE] bg-[#FFFBF0] px-4 py-3">
              <div>
                <p className="text-[13px] font-semibold text-[#292929]">
                  Show Threshold Line on Charts
                </p>
                <p className="text-[12px] text-[#7A6F5B]">
                  Render dashed warning line on trend charts
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.showThresholdLine}
                onChange={(e) =>
                  onUpdateSettings({showThresholdLine: e.target.checked})
                }
                className="h-5 w-5 accent-[#E66A00]"
              />
            </label>
          </div>
        </div>
      </section>

      {/* ThingSpeak API Connection Details */}
      <section className="rounded-2xl border border-[#EFE2BE] bg-white p-5 sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-[17px] font-bold text-[#292929]">
              ThingSpeak API Configuration
            </h2>
            <p className="mt-0.5 text-[13px] text-[#7A6F5B]">
              Defined in a separate read-only config module (<code className="font-mono text-[12px]">src/config/thingspeak.ts</code>)
            </p>
          </div>

          <button
            type="button"
            onClick={handleRunTest}
            disabled={isTesting}
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF8C00] to-[#E66A00] px-4 py-2 text-[13px] font-semibold text-white whitespace-nowrap transition-opacity hover:opacity-90 disabled:opacity-65"
          >
            <Radio className={`h-4 w-4 ${isTesting ? 'animate-pulse' : ''}`} />
            <span>{isTesting ? 'Testing...' : 'Test Connection'}</span>
          </button>
        </div>

        <dl className="divide-y divide-[#F6ECCF] text-[13.5px]">
          <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
            <dt className="text-[#7A6F5B]">Channel ID</dt>
            <dd className="font-mono font-semibold text-[#292929] tabular-nums">
              {THINGSPEAK_CONFIG.channelId}
            </dd>
          </div>
          <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
            <dt className="text-[#7A6F5B]">Read API Key</dt>
            <dd className="flex items-center gap-2">
              <span className="font-mono font-medium text-[#292929]">
                {showKey
                  ? THINGSPEAK_CONFIG.readApiKey
                  : buildMaskedApiKey(THINGSPEAK_CONFIG.readApiKey)}
              </span>
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#EFE2BE] bg-[#FFFBF0] px-2.5 py-1 text-[11.5px] font-semibold text-[#5C5343] hover:bg-[#FFEDC0]"
                aria-label={showKey ? 'Hide Read API key' : 'Show Read API key'}
              >
                {showKey ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    <span>Reveal</span>
                  </>
                )}
              </button>
            </dd>
          </div>
          <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
            <dt className="text-[#7A6F5B]">Sensor Field</dt>
            <dd className="font-mono font-semibold text-[#E66A00]">
              {THINGSPEAK_CONFIG.sensorFieldKey} ({THINGSPEAK_CONFIG.sensorFieldLabel})
            </dd>
          </div>
          <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
            <dt className="text-[#7A6F5B]">Write API Key</dt>
            <dd className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              <span>Not stored or exposed in frontend</span>
            </dd>
          </div>
        </dl>

        {testResult && (
          <div
            className={`mt-4 flex items-start gap-3 rounded-xl border p-4 text-[13px] ${
              testResult.ok
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                : 'border-red-200 bg-red-50 text-red-900'
            }`}
          >
            {testResult.ok ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            ) : (
              <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            )}
            <div>
              <p className="font-semibold">
                {testResult.ok ? 'Connection Successful' : 'Connection Failed'} ·{' '}
                <span className="font-mono tabular-nums">
                  {testResult.latencyMs} ms
                </span>
                {testResult.statusCode ? ` · HTTP ${testResult.statusCode}` : ''}
              </p>
              <p className="mt-0.5">
                {testResult.message} (Tested {formatFullDateTime(testResult.testedAt)})
              </p>
            </div>
          </div>
        )}
      </section>

      <Mq2CalibrationNotice compact />
    </div>
  );
}
