export type NavPage =
  | 'dashboard'
  | 'live'
  | 'history'
  | 'analytics'
  | 'alerts'
  | 'about'
  | 'settings';

export type TimeRangeKey = '1h' | '6h' | '24h' | '7d';

export type ConnectionState = 'checking' | 'connected' | 'error';

export type GasStatusLevel = 'normal' | 'warning' | 'unavailable';

export interface ThingSpeakRawFeed {
  created_at?: string;
  entry_id?: number;
  field1?: string | null;
}

export interface ThingSpeakChannelInfo {
  id: number;
  name?: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
  last_entry_id?: number;
  field1?: string;
}

export interface ThingSpeakFeedsResponse {
  channel?: ThingSpeakChannelInfo;
  feeds?: ThingSpeakRawFeed[];
}

export interface GasReading {
  entryId: number;
  timestamp: string;
  date: Date;
  epochMs: number;
  value: number | null;
  rawFieldValue: string | null;
}

export interface GasStatistics {
  count: number;
  validCount: number;
  missingCount: number;
  min: number | null;
  max: number | null;
  mean: number | null;
  median: number | null;
  stdDev: number | null;
  latestDelta: number | null;
  exceedanceCount: number;
  exceedanceRatio: number;
  firstTimestamp: string | null;
  lastTimestamp: string | null;
}

export interface MonitorSettings {
  warningThreshold: number;
  refreshIntervalSeconds: number;
  autoRefresh: boolean;
  adcMax: number;
  showThresholdLine: boolean;
  browserNotifications: boolean;
}

export interface ConnectionTestResult {
  ok: boolean;
  statusCode: number | null;
  latencyMs: number;
  message: string;
  testedAt: string;
  entryId: number | null;
}
