import {BarChart3, TrendingUp} from 'lucide-react';
import {useMemo} from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {GasReading, GasStatistics, TimeRangeKey} from '../../types/gas';
import {
  formatAxisTime,
  formatSensorValue,
  TIME_RANGE_OPTIONS,
} from '../../utils/formatters';
import {Mq2CalibrationNotice} from '../Mq2CalibrationNotice';

interface AnalyticsViewProps {
  historicalReadings: GasReading[];
  historyStats: GasStatistics;
  selectedRange: TimeRangeKey;
  onSelectRange: (range: TimeRangeKey) => void;
  threshold: number;
  isLoading: boolean;
}

export function AnalyticsView({
  historicalReadings,
  historyStats,
  selectedRange,
  onSelectRange,
  threshold,
  isLoading,
}: AnalyticsViewProps) {
  const validReadings = useMemo(
    () =>
      historicalReadings.filter(
        (r): r is GasReading & {value: number} =>
          r.value !== null && Number.isFinite(r.value)
      ),
    [historicalReadings]
  );

  // Raw reading vs 5-point moving average
  const movingAverageData = useMemo(() => {
    const windowSize = 5;
    return validReadings.map((r, idx) => {
      const start = Math.max(0, idx - windowSize + 1);
      const slice = validReadings.slice(start, idx + 1);
      const avg = slice.reduce((acc, item) => acc + item.value, 0) / slice.length;
      return {
        label: formatAxisTime(r.epochMs, selectedRange),
        value: r.value,
        movingAvg: Number(avg.toFixed(1)),
      };
    });
  }, [validReadings, selectedRange]);

  // Distribution histogram
  const histogramData = useMemo(() => {
    if (validReadings.length === 0) return [];
    let min = validReadings[0].value;
    let max = validReadings[0].value;
    for (const r of validReadings) {
      if (r.value < min) min = r.value;
      if (r.value > max) max = r.value;
    }
    if (min === max) {
      return [
        {
          bucket: String(min),
          count: validReadings.length,
        },
      ];
    }
    const bins = 6;
    const step = (max - min) / bins;
    const counts = new Array<number>(bins).fill(0);
    for (const r of validReadings) {
      const idx = Math.min(bins - 1, Math.floor((r.value - min) / step));
      counts[idx] += 1;
    }
    return counts.map((count, idx) => {
      const low = Math.round(min + idx * step);
      const high = Math.round(min + (idx + 1) * step);
      return {
        bucket: `${low}–${high}`,
        count,
      };
    });
  }, [validReadings]);

  // Hourly average breakdown
  const hourlyData = useMemo(() => {
    const buckets = new Map<string, {sum: number; count: number; order: number}>();
    for (const r of validReadings) {
      const d = r.date;
      const key = `${String(d.getHours()).padStart(2, '0')}:00`;
      const prev = buckets.get(key) ?? {sum: 0, count: 0, order: d.getHours()};
      buckets.set(key, {
        sum: prev.sum + r.value,
        count: prev.count + 1,
        order: prev.order,
      });
    }
    return Array.from(buckets.entries())
      .map(([hour, data]) => ({
        hour,
        average: Number((data.sum / data.count).toFixed(1)),
        count: data.count,
        order: data.order,
      }))
      .sort((a, b) => a.order - b.order);
  }, [validReadings]);

  const activeRangeLabel =
    TIME_RANGE_OPTIONS.find((item) => item.key === selectedRange)?.label ?? 'Last 24 Hours';

  return (
    <div className="animate-fade-in space-y-6">
      {/* Range selector header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#EFE2BE] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-[17px] font-bold text-[#292929]">
            Statistical Summary
          </h2>
          <p className="mt-0.5 text-[13px] text-[#7A6F5B]">
            Computed from {historyStats.validCount} real ThingSpeak readings in{' '}
            {activeRangeLabel}
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-1 rounded-xl bg-[#FFF6DC] p-1">
          {TIME_RANGE_OPTIONS.map((option) => {
            const isActive = selectedRange === option.key;
            return (
              <button
                key={option.key}
                type="button"
                onClick={() => onSelectRange(option.key)}
                className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-gradient-to-r from-[#FFC107] to-[#FF8C00] text-[#292929] shadow-xs'
                    : 'text-[#665D4D] hover:text-[#292929]'
                }`}
              >
                {option.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stat metrics */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <div className="rounded-2xl border border-[#EFE2BE] bg-white p-4">
          <p className="text-[11.5px] font-medium text-[#7A6F5B]">Mean</p>
          <p className="mt-1.5 font-mono text-[22px] font-bold text-[#E66A00] tabular-nums">
            {formatSensorValue(historyStats.mean)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE2BE] bg-white p-4">
          <p className="text-[11.5px] font-medium text-[#7A6F5B]">Median</p>
          <p className="mt-1.5 font-mono text-[22px] font-bold text-[#292929] tabular-nums">
            {formatSensorValue(historyStats.median)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE2BE] bg-white p-4">
          <p className="text-[11.5px] font-medium text-[#7A6F5B]">Min</p>
          <p className="mt-1.5 font-mono text-[22px] font-bold text-[#292929] tabular-nums">
            {formatSensorValue(historyStats.min)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE2BE] bg-white p-4">
          <p className="text-[11.5px] font-medium text-[#7A6F5B]">Max</p>
          <p className="mt-1.5 font-mono text-[22px] font-bold text-[#292929] tabular-nums">
            {formatSensorValue(historyStats.max)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE2BE] bg-white p-4">
          <p className="text-[11.5px] font-medium text-[#7A6F5B]">Std Dev</p>
          <p className="mt-1.5 font-mono text-[22px] font-bold text-[#292929] tabular-nums">
            {historyStats.stdDev !== null ? historyStats.stdDev.toFixed(1) : '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE2BE] bg-white p-4">
          <p className="text-[11.5px] font-medium text-[#7A6F5B]">Above Limit</p>
          <p
            className={`mt-1.5 font-mono text-[22px] font-bold tabular-nums ${
              historyStats.exceedanceCount > 0 ? 'text-red-700' : 'text-emerald-700'
            }`}
          >
            {historyStats.validCount > 0
              ? `${historyStats.exceedanceRatio.toFixed(1)}%`
              : '—'}
          </p>
        </div>
      </div>

      {/* Moving average comparison */}
      <section className="rounded-2xl border border-[#EFE2BE] bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-[#E66A00]" />
          <h3 className="font-display text-[16px] font-bold text-[#292929]">
            Raw Reading vs 5-Sample Moving Average
          </h3>
        </div>
        {validReadings.length === 0 ? (
          <div className="flex h-[270px] items-center justify-center rounded-xl border border-dashed border-[#EBD8A7] bg-[#FFFBF0] text-[13px] text-[#665D4D]">
            {isLoading
              ? 'Loading analytics...'
              : 'No data available in this range for moving average analysis.'}
          </div>
        ) : (
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={movingAverageData}
                margin={{top: 10, right: 16, left: 0, bottom: 4}}
              >
                <CartesianGrid stroke="#F2E6C5" strokeDasharray="4 4" vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke="#B5A483"
                  tick={{fill: '#665D4D', fontSize: 11, fontFamily: 'JetBrains Mono'}}
                  tickLine={false}
                  minTickGap={30}
                />
                <YAxis
                  stroke="#B5A483"
                  tick={{fill: '#665D4D', fontSize: 11, fontFamily: 'JetBrains Mono'}}
                  tickLine={false}
                  axisLine={false}
                  width={52}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#EFE2BE',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '12px',
                  }}
                />
                <ReferenceLine
                  y={threshold}
                  stroke="#DC2626"
                  strokeDasharray="5 4"
                  label={{
                    value: `Limit ${threshold}`,
                    position: 'insideTopRight',
                    fill: '#B91C1C',
                    fontSize: 11,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  name="Raw ADC"
                  stroke="#FFC107"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="movingAvg"
                  name="Moving Avg (5)"
                  stroke="#E66A00"
                  strokeWidth={2.75}
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Distribution + Hourly breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#EFE2BE] bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#E66A00]" />
            <h3 className="font-display text-[16px] font-bold text-[#292929]">
              Reading Distribution
            </h3>
          </div>
          {histogramData.length === 0 ? (
            <div className="flex h-[240px] items-center justify-center rounded-xl border border-dashed border-[#EBD8A7] bg-[#FFFBF0] text-[13px] text-[#665D4D]">
              No readings to bin in this range.
            </div>
          ) : (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={histogramData} margin={{top: 8, right: 12, left: 0, bottom: 4}}>
                  <defs>
                    <linearGradient id="histBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF8C00" />
                      <stop offset="100%" stopColor="#FFC107" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#F2E6C5" strokeDasharray="4 4" vertical={false} />
                  <XAxis
                    dataKey="bucket"
                    tick={{fill: '#665D4D', fontSize: 11, fontFamily: 'JetBrains Mono'}}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{fill: '#665D4D', fontSize: 11, fontFamily: 'JetBrains Mono'}}
                    tickLine={false}
                    axisLine={false}
                    width={36}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      borderColor: '#EFE2BE',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" name="Entries" fill="url(#histBarGrad)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#EFE2BE] bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#E66A00]" />
            <h3 className="font-display text-[16px] font-bold text-[#292929]">
              Average by Hour of Day
            </h3>
          </div>
          {hourlyData.length === 0 ? (
            <div className="flex h-[240px] items-center justify-center rounded-xl border border-dashed border-[#EBD8A7] bg-[#FFFBF0] text-[13px] text-[#665D4D]">
              No hourly data available yet.
            </div>
          ) : (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourlyData} margin={{top: 8, right: 12, left: 0, bottom: 4}}>
                  <defs>
                    <linearGradient id="hourBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#E66A00" />
                      <stop offset="100%" stopColor="#FFC107" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#F2E6C5" strokeDasharray="4 4" vertical={false} />
                  <XAxis
                    dataKey="hour"
                    tick={{fill: '#665D4D', fontSize: 11, fontFamily: 'JetBrains Mono'}}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{fill: '#665D4D', fontSize: 11, fontFamily: 'JetBrains Mono'}}
                    tickLine={false}
                    axisLine={false}
                    width={46}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      borderColor: '#EFE2BE',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="average"
                    name="Avg raw ADC"
                    fill="url(#hourBarGrad)"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      <Mq2CalibrationNotice compact />
    </div>
  );
}
