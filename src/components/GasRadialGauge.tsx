import type {GasStatusLevel} from '../types/gas';
import {formatSensorValue} from '../utils/formatters';

interface GasRadialGaugeProps {
  value: number | null;
  threshold: number;
  adcMax: number;
  gasStatus: GasStatusLevel;
  size?: 'md' | 'lg';
}

export function GasRadialGauge({
  value,
  threshold,
  adcMax,
  gasStatus,
  size = 'md',
}: GasRadialGaugeProps) {
  const safeMax = Math.max(adcMax, threshold * 1.1, value ?? 0, 100);
  const clampedValue = value !== null ? Math.min(Math.max(value, 0), safeMax) : 0;
  const clampedThreshold = Math.min(Math.max(threshold, 0), safeMax);

  const cx = 140;
  const cy = 132;
  const r = 98;
  const strokeWidth = 18;

  // Semicircle path from 180 deg (left) to 0 deg (right)
  const polarToCartesian = (angleDeg: number, radius: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy - radius * Math.sin(rad),
    };
  };

  const describeArc = (startDeg: number, endDeg: number, radius: number) => {
    const start = polarToCartesian(startDeg, radius);
    const end = polarToCartesian(endDeg, radius);
    const largeArc = Math.abs(startDeg - endDeg) > 180 ? 1 : 0;
    return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
  };

  const valuePct = value !== null ? clampedValue / safeMax : 0;
  const thresholdPct = clampedThreshold / safeMax;
  const valueAngle = 180 - valuePct * 180;
  const thresholdAngle = 180 - thresholdPct * 180;

  const trackPath = describeArc(180, 0, r);
  const activePath = valuePct > 0 ? describeArc(180, Math.max(0, valueAngle), r) : '';
  const thresholdInner = polarToCartesian(thresholdAngle, r - 16);
  const thresholdOuter = polarToCartesian(thresholdAngle, r + 16);
  const knobPos = polarToCartesian(valueAngle, r);

  const isWarning = gasStatus === 'warning';
  const pctDisplay = value !== null ? `${Math.round((value / adcMax) * 100)}%` : '—';

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 280 164"
        className={size === 'lg' ? 'w-full max-w-[360px]' : 'w-full max-w-[290px]'}
        role="img"
        aria-label={`MQ-2 gas sensor gauge reading ${formatSensorValue(value)} out of ${adcMax}`}
      >
        <defs>
          <linearGradient id="gasGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFC107" />
            <stop offset="65%" stopColor="#FF8C00" />
            <stop offset="100%" stopColor="#E66A00" />
          </linearGradient>
          <linearGradient id="gasGaugeWarnGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF8C00" />
            <stop offset="55%" stopColor="#E65100" />
            <stop offset="100%" stopColor="#DC2626" />
          </linearGradient>
        </defs>

        {/* Background arc track */}
        <path
          d={trackPath}
          fill="none"
          stroke="#F4E9C9"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Active value arc */}
        {value !== null && activePath && (
          <path
            d={activePath}
            fill="none"
            stroke={isWarning ? 'url(#gasGaugeWarnGrad)' : 'url(#gasGaugeGrad)'}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            style={{transition: 'all 0.55s cubic-bezier(0.16, 1, 0.3, 1)'}}
          />
        )}

        {/* Threshold marker tick */}
        <line
          x1={thresholdInner.x}
          y1={thresholdInner.y}
          x2={thresholdOuter.x}
          y2={thresholdOuter.y}
          stroke="#B91C1C"
          strokeWidth={3}
          strokeLinecap="round"
        />

        {/* Value indicator dot */}
        {value !== null && (
          <circle
            cx={knobPos.x}
            cy={knobPos.y}
            r={7}
            fill="#FFFFFF"
            stroke={isWarning ? '#DC2626' : '#E66A00'}
            strokeWidth={4}
          />
        )}

        {/* Center reading */}
        <text
          x={cx}
          y={cy - 18}
          textAnchor="middle"
          className="font-mono text-[38px] font-bold tabular-nums"
          fill={isWarning ? '#B91C1C' : '#292929'}
        >
          {formatSensorValue(value)}
        </text>
        <text
          x={cx}
          y={cy + 4}
          textAnchor="middle"
          className="text-[11px] font-medium"
          fill="#7A6F5B"
        >
          raw ADC · {pctDisplay} of {adcMax}
        </text>

        {/* Scale labels */}
        <text x={32} y={154} textAnchor="middle" className="font-mono text-[11px]" fill="#8C7F66">
          0
        </text>
        <text x={248} y={154} textAnchor="middle" className="font-mono text-[11px]" fill="#8C7F66">
          {Math.round(safeMax)}
        </text>
      </svg>

      <div className="mt-1 flex w-full max-w-[290px] items-center justify-between border-t border-[#F4E9C9] pt-3 text-[12px] text-[#665D4D]">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#DC2626]" aria-hidden="true" />
          <span>Warning threshold</span>
        </span>
        <span className="font-mono font-semibold text-[#292929] tabular-nums">
          {threshold} ADC
        </span>
      </div>
    </div>
  );
}
