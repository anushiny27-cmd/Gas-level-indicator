import {Cloud, Cpu, ShieldCheck, Wifi} from 'lucide-react';
import {PROJECT_METADATA, THINGSPEAK_CONFIG} from '../../config/thingspeak';
import {Mq2CalibrationNotice} from '../Mq2CalibrationNotice';

export function AboutView() {
  return (
    <div className="animate-fade-in space-y-6">
      {/* Main description hero */}
      <section className="relative overflow-hidden rounded-2xl border border-[#F0DC9F] bg-gradient-to-br from-[#FFF4D1] via-white to-[#FFECD1] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#FFC107]/20 blur-2xl" />
        <div className="relative max-w-3xl space-y-3">
          <p className="font-mono text-[12px] font-semibold text-[#E66A00]">
            Project Overview
          </p>
          <h2 className="font-display text-[26px] font-bold tracking-tight text-[#292929] sm:text-[32px]">
            {PROJECT_METADATA.name}
          </h2>
          <p className="text-[16px] leading-relaxed text-[#3D362B]">
            {PROJECT_METADATA.description}
          </p>
        </div>
      </section>

      {/* Architecture diagram */}
      <section className="rounded-2xl border border-[#EFE2BE] bg-white p-6">
        <h3 className="font-display text-[17px] font-bold text-[#292929]">
          End-to-End IoT Data Flow
        </h3>
        <p className="mt-1 text-[13px] text-[#7A6F5B]">
          How sensor readings travel from the MQ-2 module to this web dashboard
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="rounded-xl border border-[#EFE2BE] bg-[#FFFBF0] p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#FFC107] to-[#FF8C00] text-[#292929]">
              <Cpu className="h-5 w-5" />
            </div>
            <p className="mt-3 font-display text-[14px] font-bold text-[#292929]">
              1. MQ-2 &amp; ESP32
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#665D4D]">
              MQ-2 gas sensor analog voltage is sampled by the ESP32 12-bit ADC
              (0–4095 raw units).
            </p>
          </div>

          <div className="rounded-xl border border-[#EFE2BE] bg-[#FFFBF0] p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#FFC107] to-[#FF8C00] text-[#292929]">
              <Wifi className="h-5 w-5" />
            </div>
            <p className="mt-3 font-display text-[14px] font-bold text-[#292929]">
              2. Wi-Fi Upload
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#665D4D]">
              The microcontroller sends periodic HTTP updates over Wi-Fi to ThingSpeak
              <code className="mx-1 font-mono text-[11.5px]">field1</code>.
            </p>
          </div>

          <div className="rounded-xl border border-[#EFE2BE] bg-[#FFFBF0] p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF8C00] to-[#E66A00] text-white">
              <Cloud className="h-5 w-5" />
            </div>
            <p className="mt-3 font-display text-[14px] font-bold text-[#292929]">
              3. ThingSpeak Cloud
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#665D4D]">
              Channel{' '}
              <span className="font-mono font-semibold text-[#292929]">
                {THINGSPEAK_CONFIG.channelId}
              </span>{' '}
              stores timestamped entries and exposes read-only JSON feeds.
            </p>
          </div>

          <div className="rounded-xl border border-[#EFE2BE] bg-[#FFFBF0] p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF8C00] to-[#E66A00] text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <p className="mt-3 font-display text-[14px] font-bold text-[#292929]">
              4. Live Dashboard
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#665D4D]">
              Polls the Read API every 20 seconds to render live gauges, charts,
              analytics, and threshold warnings.
            </p>
          </div>
        </div>
      </section>

      {/* Hardware & Platform specs */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#EFE2BE] bg-white p-6">
          <h3 className="font-display text-[16px] font-bold text-[#292929]">
            Hardware &amp; Cloud Specifications
          </h3>
          <dl className="mt-4 divide-y divide-[#F6ECCF] text-[13.5px]">
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[#7A6F5B]">Microcontroller</dt>
              <dd className="font-medium text-[#292929]">ESP32 (Wi-Fi SoC)</dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[#7A6F5B]">Gas Sensor Module</dt>
              <dd className="font-medium text-[#292929]">MQ-2 Semiconductor Sensor</dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[#7A6F5B]">Cloud Platform</dt>
              <dd className="font-medium text-[#292929]">{PROJECT_METADATA.platform}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[#7A6F5B]">ThingSpeak Channel ID</dt>
              <dd className="font-mono font-semibold text-[#292929] tabular-nums">
                {THINGSPEAK_CONFIG.channelId}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[#7A6F5B]">Monitored Field</dt>
              <dd className="font-mono font-semibold text-[#E66A00]">
                {THINGSPEAK_CONFIG.sensorFieldKey}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[#7A6F5B]">Refresh Cadence</dt>
              <dd className="font-mono font-medium text-[#292929] tabular-nums">
                Every {THINGSPEAK_CONFIG.defaultRefreshIntervalSeconds}s
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-[#EFE2BE] bg-white p-6">
          <h3 className="font-display text-[16px] font-bold text-[#292929]">
            Target Gases &amp; Security Note
          </h3>
          <p className="mt-3 text-[13.5px] leading-relaxed text-[#544A36]">
            The MQ-2 sensing element responds to changes in concentration of combustible
            gases and smoke, including LPG, propane, methane, hydrogen, alcohol vapor,
            and smoke particles. Because a single analog output reflects all sensitive
            gases combined, it cannot identify which specific gas caused a spike.
          </p>
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-[13px] leading-relaxed text-emerald-900">
            <strong className="font-semibold">Read-Only Security:</strong> This web
            dashboard only uses the ThingSpeak Read API key to fetch data. No
            ThingSpeak Write API key is included or exposed in the frontend codebase.
          </div>
        </div>
      </section>

      <Mq2CalibrationNotice />
    </div>
  );
}
