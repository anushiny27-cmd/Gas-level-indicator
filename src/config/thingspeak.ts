/**
 * Read-only ThingSpeak IoT Cloud configuration.
 * Note: Only the Channel ID and Read API key are included here.
 * Never store or expose a ThingSpeak Write API key in frontend code.
 */
export const THINGSPEAK_CONFIG = {
  channelId: '3626939',
  readApiKey: '481GU10LQFPI232M',
  baseUrl: 'https://api.thingspeak.com',
  sensorFieldKey: 'field1' as const,
  sensorFieldLabel: 'MQ-2 Gas Sensor Value',
  defaultRefreshIntervalSeconds: 20,
  defaultWarningThreshold: 2000,
  defaultAdcMax: 4095,
  requestTimeoutMs: 12000,
  recentResultsCount: 30,
  maxHistoryResults: 8000,
} as const;

export const PROJECT_METADATA = {
  name: 'Smart IoT Gas Monitoring System',
  platform: 'ThingSpeak IoT Cloud',
  hardware: 'ESP32 + MQ-2 Gas Sensor',
  description:
    'The Smart IoT Gas Monitoring System uses an ESP32 microcontroller and MQ-2 gas sensor to monitor changes in gas and smoke levels. Sensor data is uploaded to ThingSpeak IoT Cloud and displayed on a real-time web dashboard for remote monitoring.',
} as const;

export function buildLastFeedUrl(): string {
  const params = new URLSearchParams({
    api_key: THINGSPEAK_CONFIG.readApiKey,
  });
  return `${THINGSPEAK_CONFIG.baseUrl}/channels/${THINGSPEAK_CONFIG.channelId}/feeds/last.json?${params.toString()}`;
}

export function buildFeedsUrl(options: {
  results?: number;
  startIso?: string;
}): string {
  const params = new URLSearchParams({
    api_key: THINGSPEAK_CONFIG.readApiKey,
  });
  if (typeof options.results === 'number') {
    params.set('results', String(options.results));
  }
  if (options.startIso) {
    params.set('start', options.startIso);
  }
  return `${THINGSPEAK_CONFIG.baseUrl}/channels/${THINGSPEAK_CONFIG.channelId}/feeds.json?${params.toString()}`;
}

export function buildMaskedApiKey(key: string): string {
  if (key.length <= 6) {
    return '••••••';
  }
  return `${key.slice(0, 4)}${'•'.repeat(Math.max(4, key.length - 8))}${key.slice(-4)}`;
}
