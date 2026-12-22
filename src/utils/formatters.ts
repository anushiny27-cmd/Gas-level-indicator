import type {GasReading, GasStatistics, TimeRangeKey} from '../types/gas';

export const TIME_RANGE_OPTIONS: Array<{
  key: TimeRangeKey;
  label: string;
  shortLabel: string;
  hours: number;
}> = [
  {key: '1h', label: 'Last 1 Hour', shortLabel: '1 Hour', hours: 1},
  {key: '6h', label: 'Last 6 Hours', shortLabel: '6 Hours', hours: 6},
  {key: '24h', label: 'Last 24 Hours', shortLabel: '24 Hours', hours: 24},
  {key: '7d', label: 'Last 7 Days', shortLabel: '7 Days', hours: 168},
];

export function formatThingSpeakUtcStart(hoursAgo: number): string {
  const start = new Date(Date.now() - hoursAgo * 3600 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${start.getUTCFullYear()}-${pad(start.getUTCMonth() + 1)}-${pad(
    start.getUTCDate()
  )} ${pad(start.getUTCHours())}:${pad(start.getUTCMinutes())}:${pad(
    start.getUTCSeconds()
  )}`;
}

export function formatFullDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatTimeOnly(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatAxisTime(epochMs: number, range: TimeRangeKey): string {
  const d = new Date(epochMs);
  if (Number.isNaN(d.getTime())) return '';
  if (range === '7d') {
    return d.toLocaleDateString(undefined, {month: 'short', day: 'numeric'});
  }
  if (range === '24h') {
    return d.toLocaleTimeString(undefined, {hour: '2-digit', minute: '2-digit'});
  }
  return d.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatRelativeTime(iso: string | null | undefined, nowMs: number): string {
  if (!iso) return 'No timestamp';
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return 'Invalid timestamp';
  const diffSec = Math.max(0, Math.round((nowMs - ts) / 1000));
  if (diffSec < 5) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ${diffSec % 60}s ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ${diffMin % 60}m ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ${diffHours % 24}h ago`;
}

export function formatSensorValue(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return '—';
  }
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function formatSignedDelta(delta: number | null): string {
  if (delta === null || !Number.isFinite(delta)) return '—';
  if (delta === 0) return '0';
  const formatted = Number.isInteger(delta) ? String(delta) : delta.toFixed(1);
  return delta > 0 ? `+${formatted}` : formatted;
}

export function computeStatistics(
  readings: GasReading[],
  threshold: number
): GasStatistics {
  const validValues = readings
    .map((r) => r.value)
    .filter((v): v is number => v !== null && Number.isFinite(v));

  if (validValues.length === 0) {
    return {
      count: readings.length,
      validCount: 0,
      missingCount: readings.length,
      min: null,
      max: null,
      mean: null,
      median: null,
      stdDev: null,
      latestDelta: null,
      exceedanceCount: 0,
      exceedanceRatio: 0,
      firstTimestamp: readings[0]?.timestamp ?? null,
      lastTimestamp: readings[readings.length - 1]?.timestamp ?? null,
    };
  }

  let min = validValues[0];
  let max = validValues[0];
  let sum = 0;
  let exceedanceCount = 0;

  for (const v of validValues) {
    if (v < min) min = v;
    if (v > max) max = v;
    sum += v;
    if (v > threshold) exceedanceCount += 1;
  }

  const mean = sum / validValues.length;
  const sorted = [...validValues].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];

  const variance =
    validValues.reduce((acc, v) => acc + (v - mean) ** 2, 0) / validValues.length;
  const stdDev = Math.sqrt(variance);

  const latestDelta =
    validValues.length >= 2
      ? validValues[validValues.length - 1] - validValues[validValues.length - 2]
      : null;

  return {
    count: readings.length,
    validCount: validValues.length,
    missingCount: readings.length - validValues.length,
    min,
    max,
    mean,
    median,
    stdDev,
    latestDelta,
    exceedanceCount,
    exceedanceRatio: (exceedanceCount / validValues.length) * 100,
    firstTimestamp: readings[0]?.timestamp ?? null,
    lastTimestamp: readings[readings.length - 1]?.timestamp ?? null,
  };
}

export function exportReadingsToCsv(
  readings: GasReading[],
  threshold: number,
  filenamePrefix: string
): void {
  const header = 'Entry ID,Timestamp (ISO),Local Time,MQ-2 Raw Reading (field1),Threshold,Status\n';
  const rows = readings.map((r) => {
    const status =
      r.value === null ? 'MISSING' : r.value > threshold ? 'WARNING' : 'NORMAL';
    const localTime = formatFullDateTime(r.timestamp).replaceAll(',', ' ');
    const val = r.value === null ? '' : String(r.value);
    return `${r.entryId},"${r.timestamp}","${localTime}",${val},${threshold},${status}`;
  });
  const blob = new Blob([header + rows.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filenamePrefix}_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
