import {AlertTriangle, Info} from 'lucide-react';

interface Mq2CalibrationNoticeProps {
  compact?: boolean;
}

export function Mq2CalibrationNotice({compact = false}: Mq2CalibrationNoticeProps) {
  if (compact) {
    return (
      <div className="flex items-start gap-2.5 rounded-xl border border-[#F2DFAA] bg-[#FFF8E1] px-4 py-3 text-[12px] leading-relaxed text-[#5C4E32]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#E66A00]" />
        <p>
          <strong className="font-semibold text-[#292929]">Note on readings:</strong>{' '}
          MQ-2 raw ADC readings are not calibrated gas concentrations in ppm. They
          indicate relative changes in sensor resistance across combustible gases and
          smoke.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#F2DFAA] bg-[#FFF8E1] p-5 sm:p-6">
      <div className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFC107] to-[#FF8C00] text-[#292929]">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="space-y-1.5">
          <h3 className="font-display text-[15px] font-bold text-[#292929]">
            Important: Raw ADC Readings Are Not Calibrated ppm
          </h3>
          <p className="text-[14px] leading-relaxed text-[#544A36]">
            The values reported on ThingSpeak <code className="rounded bg-[#FFEAB0] px-1.5 py-0.5 font-mono text-[12px] text-[#292929]">field1</code> are raw analog-to-digital converter (ADC) readings from the ESP32 connected to the MQ-2 gas sensor (typically <span className="font-mono tabular-nums font-medium">0–4095</span> for 12-bit ADC). They are <strong>not calibrated gas concentrations in ppm</strong>.
          </p>
          <p className="text-[13px] leading-relaxed text-[#665D4D]">
            Actual sensor output varies with clean-air baseline resistance (R0), heater warm-up time, load resistor value, ambient temperature, humidity, and cross-sensitivity across LPG, smoke, methane, propane, hydrogen, CO, and alcohol vapor. Always validate thresholds against your specific environment and never rely on an uncalibrated hobby sensor as a certified life-safety alarm.
          </p>
        </div>
      </div>
    </div>
  );
}
