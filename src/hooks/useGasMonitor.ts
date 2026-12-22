import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {THINGSPEAK_CONFIG} from '../config/thingspeak';
import {
  fetchHistoricalGasReadings,
  fetchLastGasReading,
  fetchRecentGasReadings,
} from '../services/thingspeakApi';
import type {
  ConnectionState,
  GasReading,
  GasStatusLevel,
  MonitorSettings,
  ThingSpeakChannelInfo,
  TimeRangeKey,
} from '../types/gas';
import {computeStatistics} from '../utils/formatters';

const SETTINGS_STORAGE_KEY = 'smart_iot_gas_monitor_settings_v1';

export const DEFAULT_SETTINGS: MonitorSettings = {
  warningThreshold: THINGSPEAK_CONFIG.defaultWarningThreshold,
  refreshIntervalSeconds: THINGSPEAK_CONFIG.defaultRefreshIntervalSeconds,
  autoRefresh: true,
  adcMax: THINGSPEAK_CONFIG.defaultAdcMax,
  showThresholdLine: true,
  browserNotifications: false,
};

function loadSavedSettings(): MonitorSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<MonitorSettings>;
    return {
      warningThreshold:
        typeof parsed.warningThreshold === 'number' &&
        Number.isFinite(parsed.warningThreshold) &&
        parsed.warningThreshold > 0
          ? Math.round(parsed.warningThreshold)
          : DEFAULT_SETTINGS.warningThreshold,
      refreshIntervalSeconds:
        typeof parsed.refreshIntervalSeconds === 'number' &&
        parsed.refreshIntervalSeconds >= 10 &&
        parsed.refreshIntervalSeconds <= 300
          ? Math.round(parsed.refreshIntervalSeconds)
          : DEFAULT_SETTINGS.refreshIntervalSeconds,
      autoRefresh:
        typeof parsed.autoRefresh === 'boolean'
          ? parsed.autoRefresh
          : DEFAULT_SETTINGS.autoRefresh,
      adcMax:
        parsed.adcMax === 1023 || parsed.adcMax === 4095
          ? parsed.adcMax
          : DEFAULT_SETTINGS.adcMax,
      showThresholdLine:
        typeof parsed.showThresholdLine === 'boolean'
          ? parsed.showThresholdLine
          : DEFAULT_SETTINGS.showThresholdLine,
      browserNotifications:
        typeof parsed.browserNotifications === 'boolean'
          ? parsed.browserNotifications
          : DEFAULT_SETTINGS.browserNotifications,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function useGasMonitor() {
  const [settings, setSettings] = useState<MonitorSettings>(() => loadSavedSettings());
  const [selectedRange, setSelectedRange] = useState<TimeRangeKey>('24h');

  const [latestReading, setLatestReading] = useState<GasReading | null>(null);
  const [recentReadings, setRecentReadings] = useState<GasReading[]>([]);
  const [historicalReadings, setHistoricalReadings] = useState<GasReading[]>([]);
  const [channelInfo, setChannelInfo] = useState<ThingSpeakChannelInfo | null>(null);

  const [connectionState, setConnectionState] = useState<ConnectionState>('checking');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState<boolean>(true);
  const [lastSuccessfulFetchAt, setLastSuccessfulFetchAt] = useState<string | null>(null);
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState<number>(
    settings.refreshIntervalSeconds
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const prevStatusRef = useRef<GasStatusLevel>('unavailable');
  const mountedRef = useRef<boolean>(true);
  const selectedRangeRef = useRef<TimeRangeKey>(selectedRange);
  selectedRangeRef.current = selectedRange;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota / privacy mode errors cleanly
    }
  }, [settings]);

  // Keep relative timestamps & countdown fresh every second
  useEffect(() => {
    const tick = window.setInterval(() => {
      setNowMs(Date.now());
      setSecondsUntilRefresh((prev) => {
        if (!settings.autoRefresh) return settings.refreshIntervalSeconds;
        return prev > 0 ? prev - 1 : 0;
      });
    }, 1000);
    return () => window.clearInterval(tick);
  }, [settings.autoRefresh, settings.refreshIntervalSeconds]);

  const loadHistory = useCallback(async (range: TimeRangeKey) => {
    if (!mountedRef.current) return;
    setIsHistoryLoading(true);
    setHistoryError(null);
    try {
      const {channel, readings} = await fetchHistoricalGasReadings(range);
      if (!mountedRef.current) return;
      if (channel) setChannelInfo(channel);
      if (selectedRangeRef.current === range) {
        setHistoricalReadings(readings);
      }
    } catch (err) {
      if (!mountedRef.current) return;
      setHistoryError(
        err instanceof Error
          ? err.message
          : 'Failed to retrieve historical ThingSpeak data.'
      );
      setHistoricalReadings([]);
    } finally {
      if (mountedRef.current) {
        setIsHistoryLoading(false);
      }
    }
  }, []);

  const refreshLiveData = useCallback(
    async (options?: {includeHistory?: boolean; isManual?: boolean}) => {
      if (!mountedRef.current) return;
      if (options?.isManual) {
        setIsRefreshing(true);
      } else {
        setIsRefreshing(true);
      }

      try {
        const [lastResult, recentResult] = await Promise.all([
          fetchLastGasReading(),
          fetchRecentGasReadings(THINGSPEAK_CONFIG.recentResultsCount),
        ]);
        if (!mountedRef.current) return;

        if (recentResult.channel) {
          setChannelInfo(recentResult.channel);
        }
        setRecentReadings(recentResult.readings);

        if (lastResult) {
          setLatestReading(lastResult);
        } else if (recentResult.readings.length > 0) {
          setLatestReading(recentResult.readings[recentResult.readings.length - 1]);
        } else {
          setLatestReading(null);
        }

        setConnectionState('connected');
        setErrorMessage(null);
        setLastSuccessfulFetchAt(new Date().toISOString());

        if (options?.includeHistory) {
          await loadHistory(selectedRangeRef.current);
        }
      } catch (err) {
        if (!mountedRef.current) return;
        setConnectionState('error');
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to retrieve live readings from ThingSpeak.'
        );
      } finally {
        if (mountedRef.current) {
          setIsInitialLoading(false);
          setIsRefreshing(false);
          setSecondsUntilRefresh(settings.refreshIntervalSeconds);
        }
      }
    },
    [loadHistory, settings.refreshIntervalSeconds]
  );

  // Initial load
  useEffect(() => {
    void refreshLiveData({includeHistory: true});
    // Only run once on mount; range changes and polling have dedicated effects
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-fetch historical data when time range changes (skip first render handled above)
  const firstRangeRenderRef = useRef(true);
  useEffect(() => {
    if (firstRangeRenderRef.current) {
      firstRangeRenderRef.current = false;
      return;
    }
    void loadHistory(selectedRange);
  }, [selectedRange, loadHistory]);

  // Automatic polling every N seconds (default 20s)
  useEffect(() => {
    if (!settings.autoRefresh) return;
    setSecondsUntilRefresh(settings.refreshIntervalSeconds);
    const intervalId = window.setInterval(() => {
      void refreshLiveData({includeHistory: true});
    }, settings.refreshIntervalSeconds * 1000);
    return () => window.clearInterval(intervalId);
  }, [settings.autoRefresh, settings.refreshIntervalSeconds, refreshLiveData]);

  const gasStatus: GasStatusLevel = useMemo(() => {
    if (
      connectionState === 'error' ||
      !latestReading ||
      latestReading.value === null ||
      !Number.isFinite(latestReading.value)
    ) {
      return 'unavailable';
    }
    return latestReading.value > settings.warningThreshold ? 'warning' : 'normal';
  }, [connectionState, latestReading, settings.warningThreshold]);

  // Optional browser notification when status transitions to WARNING
  useEffect(() => {
    const previous = prevStatusRef.current;
    prevStatusRef.current = gasStatus;
    if (
      settings.browserNotifications &&
      previous !== 'warning' &&
      gasStatus === 'warning' &&
      latestReading &&
      latestReading.value !== null &&
      typeof Notification !== 'undefined' &&
      Notification.permission === 'granted'
    ) {
      try {
        new Notification('Gas Sensor Warning', {
          body: `MQ-2 reading (${latestReading.value}) exceeded threshold (${settings.warningThreshold}).`,
        });
      } catch {
        // Silently ignore notification errors in restricted iframes
      }
    }
  }, [gasStatus, latestReading, settings.browserNotifications, settings.warningThreshold]);

  const historyStats = useMemo(
    () => computeStatistics(historicalReadings, settings.warningThreshold),
    [historicalReadings, settings.warningThreshold]
  );

  const recentStats = useMemo(
    () => computeStatistics(recentReadings, settings.warningThreshold),
    [recentReadings, settings.warningThreshold]
  );

  const alertReadings = useMemo(
    () =>
      historicalReadings
        .filter((r) => r.value !== null && r.value > settings.warningThreshold)
        .slice()
        .reverse(),
    [historicalReadings, settings.warningThreshold]
  );

  const updateSettings = useCallback((patch: Partial<MonitorSettings>) => {
    setSettings((prev) => ({...prev, ...patch}));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return {
    settings,
    updateSettings,
    resetSettings,
    selectedRange,
    setSelectedRange,
    latestReading,
    recentReadings,
    historicalReadings,
    channelInfo,
    connectionState,
    errorMessage,
    historyError,
    isInitialLoading,
    isRefreshing,
    isHistoryLoading,
    lastSuccessfulFetchAt,
    secondsUntilRefresh,
    nowMs,
    gasStatus,
    historyStats,
    recentStats,
    alertReadings,
    refreshLiveData,
    reloadHistory: () => loadHistory(selectedRange),
  };
}
