import {AlertCircle, TrendingUp} from 'lucide-react';
import {useMemo} from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {GasReading, TimeRangeKey} from '../types/gas';
import {
  formatAxisTime,
  formatFullDateTime,
  formatSensorValue,
  TIME_RANGE_OPTIONS,
} from '../utils/formatters';

interface GasTrendChartProps {
  readings: GasReading[];
  selectedRange: TimeRangeKey;
  onSelectRange: (range: TimeRangeKey) => void;
  threshold: number;
  showThresholdLine: boolean;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  height?: number;
  title?: string;
  subtitle?: string;
  hideRangeSelector?: boolean;
  rangeOverrideLabel?: string;
}

interface ChartPoint {
  epochMs: number;
  timestamp: string;
  entryId: number;
  value: number;
  label: string;
}

export function GasTrendChart({
  readings,
  selectedRange,
  onSelectRange,
  threshold,
  showThresholdLine,
  isLoading,
  error,
  onRetry,
  height = 330,
  title = 'Gas Sensor Trend',
  subtitle = 'Historical MQ-2 raw ADC readings from ThingSpeak field1',
  hideRangeSelector = false,
  rangeOverrideLabel,
}: GasTrendChartProps) {
  const chartData = useMemo<ChartPoint[]>(() => {
    return readings
      .filter((r): r is GasReading & {value: number} => r.value !== null && Number.isFinite(r.value))
      .map((r) => ({
        epochMs: r.epochMs,
        timestamp: r.timestamp,
        entryId: r.entryId,
        value: r.value,
        label: formatAxisTime(r.epochMs, selectedRange),
      }));
  }, [readings, selectedRange]);

  const yDomain = useMemo<[number, number]>(() => {
    if (chartData.length === 0) return [0, 3000];
    let min = chartData[0].value;
    let max = chartData[0].value;
    for (const pt of chartData) {
      if (pt.value < min) min = pt.value;
      if (pt.value > max) max = pt.value;
    }
    if (showThresholdLine) {
      max = Math.max(max, threshold);
    }
    const span = max - min;
    const pad = span === 0 ? Math.max(200, Math.round(max * 0.2)) : Math.round(span * 0.16);
    const low = Math.max(0, Math.floor((min - pad) / 50) * 50);
    const high = Math.ceil((max + pad) / 50) * 50;
    return [low, Math.max(high, low + 100)];
  }, [chartData, showThresholdLine, threshold]);

  const hasWarningPoints = useMemo(
    () => chartData.some((pt) => pt.value > threshold),
    [chartData, threshold]
  );

  const activeRangeLabel =
    rangeOverrideLabel ??
    TIME_RANGE_OPTIONS.find((item) => item.key === selectedRange)?.label ??
    'Last 24 Hours';

  return (
    <section className="rounded-2xl border border-[#EFE2BE] bg-white p-5 sm:p-6">
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#E66A00]" />
            <h2 className="font-display text-[17px] font-bold text-[#292929]">
              {title}
            </h2>
          </div>
          <p className="mt-1 text-[13px] text-[#7A6F5B]">
            {subtitle} · {activeRangeLabel} ({chartData.length} readings)
          </p>
        </div>

        {!hideRangeSelector && (
          <div
            className="inline-flex w-fit items-center gap-1 rounded-xl bg-[#FFF6DC] p-1"
            role="group"
            aria-label="Chart time range"
          >
            {TIME_RANGE_OPTIONS.map((option) => {
              const isActive = selectedRange === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => onSelectRange(option.key)}
                  className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00] ${
                    isActive
                      ? 'bg-gradient-to-r from-[#FFC107] to-[#FF8C00] text-[#292929] shadow-sm'
                      : 'text-[#665D4D] hover:bg-[#FFEDC0] hover:text-[#292929]'
                  }`}
                >
                  {option.shortLabel}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Chart body */}
      {isLoading && chartData.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#EBD8A7] bg-[#FFFBF0]"
          style={{height}}
        >
          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#FFE194] border-t-[#FF8C00]" />
          <p className="mt-3 text-[13px] font-medium text-[#665D4D]">
            Loading historical data from ThingSpeak...
          </p>
        </div>
      ) : error ? (
        <div
          className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/70 px-6 text-center"
          style={{height}}
        >
          <AlertCircle className="h-8 w-8 text-red-600" />
          <p className="mt-2.5 font-display text-[15px] font-semibold text-red-900">
            Could not load chart data
          </p>
          <p className="mt-1 max-w-md text-[13px] text-red-800/85">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      ) : chartData.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#EBD8A7] bg-[#FFFBF0] px-6 text-center"
          style={{height}}
        >
          <TrendingUp className="h-8 w-8 text-[#D69E2E]" />
          <p className="mt-2.5 font-display text-[15px] font-semibold text-[#292929]">
            No readings found in {activeRangeLabel}
          </p>
          <p className="mt-1 max-w-md text-[13px] text-[#7A6F5B]">
            ThingSpeak returned zero entries for this time window. Select a wider range
            or wait for your ESP32 device to upload new MQ-2 readings.
          </p>
        </div>
      ) : (
        <div style={{width: '100%', height}} className="relative">
          {isLoading && (
            <span className="absolute right-3 top-1 z-10 text-[11px] font-medium text-[#E66A00]">
              Updating...
            </span>
          )}
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{top: 14, right: 18, left: 0, bottom: 6}}
            >
              <defs>
                <linearGradient id="gasAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF8C00" stopOpacity={0.34} />
                  <stop offset="55%" stopColor="#FFC107" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#FFC107" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="#F2E6C5"
                strokeDasharray="4 4"
                vertical={false}
              />

              <XAxis
                dataKey="label"
                stroke="#B5A483"
                tick={{fill: '#665D4D', fontSize: 11, fontFamily: 'JetBrains Mono'}}
                tickLine={false}
                axisLine={{stroke: '#EBD8A7'}}
                minTickGap={32}
              />

              <YAxis
                domain={yDomain}
                stroke="#B5A483"
                tick={{fill: '#665D4D', fontSize: 11, fontFamily: 'JetBrains Mono'}}
                tickLine={false}
                axisLine={false}
                width={52}
              />

              <Tooltip
                cursor={{stroke: '#E66A00', strokeWidth: 1, strokeDasharray: '4 4'}}
                content={({active, payload}) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const point = payload[0].payload as ChartPoint;
                  const isOver = point.value > threshold;
                  return (
                    <div className="rounded-xl border border-[#EFE2BE] bg-white px-4 py-3 shadow-lg">
                      <p className="font-mono text-[11px] text-[#7A6F5B]">
                        Entry #{point.entryId} · {formatFullDateTime(point.timestamp)}
                      </p>
                      <div className="mt-1.5 flex items-baseline gap-2">
                        <span
                          className={`font-mono text-[20px] font-bold tabular-nums ${
                            isOver ? 'text-red-700' : 'text-[#E66A00]'
                          }`}
                        >
                          {formatSensorValue(point.value)}
                        </span>
                        <span className="text-[11px] font-medium text-[#7A6F5B]">
                          raw ADC
                        </span>
                      </div>
                      <p
                        className={`mt-1 text-[11.5px] font-semibold ${
                          isOver ? 'text-red-600' : 'text-emerald-700'
                        }`}
                      >
                        {isOver
                          ? `Above threshold (${threshold})`
                          : `Normal (below ${threshold})`}
                      </p>
                    </div>
                  );
                }}
              />

              {showThresholdLine && (
                <ReferenceLine
                  y={threshold}
                  stroke="#DC2626"
                  strokeWidth={1.75}
                  strokeDasharray="6 4"
                  label={{
                    value: `Threshold ${threshold}`,
                    position: 'insideTopRight',
                    fill: '#B91C1C',
                    fontSize: 11,
                    fontFamily: 'JetBrains Mono',
                    fontWeight: 600,
                  }}
                />
              )}

              <Area
                type="monotone"
                dataKey="value"
                stroke={hasWarningPoints ? '#E65100' : '#FF8C00'}
                strokeWidth={2.75}
                fill="url(#gasAreaFill)"
                isAnimationActive={true}
                animationDuration={550}
                dot={
                  chartData.length <= 40
                    ? {
                        r: 3,
                        fill: '#FFC107',
                        stroke: '#E66A00',
                        strokeWidth: 1.5,
                      }
                    : false
                }
                activeDot={{
                  r: 6,
                  fill: '#FFC107',
                  stroke: '#E66A00',
                  strokeWidth: 2.5,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
