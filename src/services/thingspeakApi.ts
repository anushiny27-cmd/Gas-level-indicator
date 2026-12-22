import {
  buildFeedsUrl,
  buildLastFeedUrl,
  THINGSPEAK_CONFIG,
} from '../config/thingspeak';
import type {
  ConnectionTestResult,
  GasReading,
  ThingSpeakChannelInfo,
  ThingSpeakFeedsResponse,
  ThingSpeakRawFeed,
  TimeRangeKey,
} from '../types/gas';
import {formatThingSpeakUtcStart, TIME_RANGE_OPTIONS} from '../utils/formatters';

function parseRawFeed(raw: ThingSpeakRawFeed | null | undefined): GasReading | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const timestamp = raw.created_at;
  const entryId = typeof raw.entry_id === 'number' ? raw.entry_id : 0;
  if (!timestamp) {
    return null;
  }
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const rawStr =
    raw.field1 !== undefined && raw.field1 !== null ? String(raw.field1).trim() : null;
  let value: number | null = null;
  if (rawStr !== null && rawStr !== '') {
    const parsed = Number(rawStr);
    if (Number.isFinite(parsed)) {
      value = parsed;
    }
  }

  return {
    entryId,
    timestamp,
    date,
    epochMs: date.getTime(),
    value,
    rawFieldValue: rawStr,
  };
}

async function fetchJsonWithTimeout<T>(url: string): Promise<{data: T; status: number}> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(
    () => controller.abort(),
    THINGSPEAK_CONFIG.requestTimeoutMs
  );
  try {
    const response = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`ThingSpeak API returned HTTP ${response.status}`);
    }
    const text = await response.text();
    if (!text || text.trim() === '-1' || text.trim() === '0') {
      throw new Error('ThingSpeak returned an empty or unauthorized response (-1)');
    }
    const data = JSON.parse(text) as T;
    return {data, status: response.status};
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Connection timed out while contacting ThingSpeak.');
    }
    throw err instanceof Error
      ? err
      : new Error('Unable to reach ThingSpeak IoT Cloud.');
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function fetchLastGasReading(): Promise<GasReading | null> {
  const url = buildLastFeedUrl();
  const {data} = await fetchJsonWithTimeout<ThingSpeakRawFeed | number>(url);
  if (typeof data === 'number' || !data) {
    return null;
  }
  return parseRawFeed(data);
}

export async function fetchRecentGasReadings(
  count: number = THINGSPEAK_CONFIG.recentResultsCount
): Promise<{channel: ThingSpeakChannelInfo | null; readings: GasReading[]}> {
  const url = buildFeedsUrl({results: count});
  const {data} = await fetchJsonWithTimeout<ThingSpeakFeedsResponse>(url);
  const rawFeeds = Array.isArray(data.feeds) ? data.feeds : [];
  const readings = rawFeeds
    .map(parseRawFeed)
    .filter((item): item is GasReading => item !== null)
    .sort((a, b) => a.epochMs - b.epochMs);

  return {
    channel: data.channel ?? null,
    readings,
  };
}

export async function fetchHistoricalGasReadings(
  range: TimeRangeKey
): Promise<{channel: ThingSpeakChannelInfo | null; readings: GasReading[]}> {
  const option = TIME_RANGE_OPTIONS.find((item) => item.key === range);
  const hours = option ? option.hours : 24;
  const startIso = formatThingSpeakUtcStart(hours);
  const url = buildFeedsUrl({
    startIso,
    results: THINGSPEAK_CONFIG.maxHistoryResults,
  });
  const {data} = await fetchJsonWithTimeout<ThingSpeakFeedsResponse>(url);
  const rawFeeds = Array.isArray(data.feeds) ? data.feeds : [];
  const readings = rawFeeds
    .map(parseRawFeed)
    .filter((item): item is GasReading => item !== null)
    .sort((a, b) => a.epochMs - b.epochMs);

  return {
    channel: data.channel ?? null,
    readings,
  };
}

export async function testThingSpeakConnection(): Promise<ConnectionTestResult> {
  const start = performance.now();
  const testedAt = new Date().toISOString();
  try {
    const {data, status} = await fetchJsonWithTimeout<ThingSpeakRawFeed | number>(
      buildLastFeedUrl()
    );
    const latencyMs = Math.round(performance.now() - start);
    if (typeof data === 'number' || !data) {
      return {
        ok: true,
        statusCode: status,
        latencyMs,
        message: 'Connected to ThingSpeak, but no feed entry is currently available.',
        testedAt,
        entryId: null,
      };
    }
    const parsed = parseRawFeed(data);
    return {
      ok: true,
      statusCode: status,
      latencyMs,
      message: `Retrieved entry #${parsed?.entryId ?? '—'} successfully.`,
      testedAt,
      entryId: parsed?.entryId ?? null,
    };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - start);
    return {
      ok: false,
      statusCode: null,
      latencyMs,
      message:
        err instanceof Error ? err.message : 'Unable to connect to ThingSpeak API.',
      testedAt,
      entryId: null,
    };
  }
}
