import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import type {GasReading, GasStatistics, TimeRangeKey} from '../../types/gas';
import {
  exportReadingsToCsv,
  formatFullDateTime,
  formatSensorValue,
  TIME_RANGE_OPTIONS,
} from '../../utils/formatters';
import {GasTrendChart} from '../GasTrendChart';

interface HistoricalDataViewProps {
  historicalReadings: GasReading[];
  historyStats: GasStatistics;
  selectedRange: TimeRangeKey;
  onSelectRange: (range: TimeRangeKey) => void;
  threshold: number;
  showThresholdLine: boolean;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

type SortField = 'time' | 'value' | 'entry';
type StatusFilter = 'all' | 'normal' | 'warning';

const PAGE_SIZE = 15;

export function HistoricalDataView({
  historicalReadings,
  historyStats,
  selectedRange,
  onSelectRange,
  threshold,
  showThresholdLine,
  isLoading,
  error,
  onRetry,
}: HistoricalDataViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortField, setSortField] = useState<SortField>('time');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const filteredAndSorted = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = historicalReadings.filter((item) => {
      if (statusFilter === 'warning') {
        if (item.value === null || item.value <= threshold) return false;
      } else if (statusFilter === 'normal') {
        if (item.value === null || item.value > threshold) return false;
      }
      if (!q) return true;
      return (
        String(item.entryId).includes(q) ||
        (item.rawFieldValue ?? '').toLowerCase().includes(q) ||
        formatFullDateTime(item.timestamp).toLowerCase().includes(q)
      );
    });

    return filtered.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'time') cmp = a.epochMs - b.epochMs;
      else if (sortField === 'entry') cmp = a.entryId - b.entryId;
      else cmp = (a.value ?? -Infinity) - (b.value ?? -Infinity);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [historicalReadings, searchTerm, statusFilter, sortField, sortDir, threshold]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredAndSorted.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
    setPage(1);
  };

  const handleRangeChange = (range: TimeRangeKey) => {
    setPage(1);
    onSelectRange(range);
  };

  const activeRangeLabel =
    TIME_RANGE_OPTIONS.find((item) => item.key === selectedRange)?.shortLabel ?? '24 Hours';

  return (
    <div className="animate-fade-in space-y-6">
      <GasTrendChart
        readings={historicalReadings}
        selectedRange={selectedRange}
        onSelectRange={handleRangeChange}
        threshold={threshold}
        showThresholdLine={showThresholdLine}
        isLoading={isLoading}
        error={error}
        onRetry={onRetry}
        height={300}
        title="Historical Gas Sensor Timeline"
        subtitle="Full ThingSpeak time-series query"
      />

      {/* Summary strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#EFE2BE] bg-white px-5 py-4">
          <p className="text-[12px] font-medium text-[#7A6F5B]">Records Fetched</p>
          <p className="mt-1 font-mono text-[24px] font-bold text-[#292929] tabular-nums">
            {historyStats.count}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE2BE] bg-white px-5 py-4">
          <p className="text-[12px] font-medium text-[#7A6F5B]">Lowest Reading</p>
          <p className="mt-1 font-mono text-[24px] font-bold text-[#292929] tabular-nums">
            {formatSensorValue(historyStats.min)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE2BE] bg-white px-5 py-4">
          <p className="text-[12px] font-medium text-[#7A6F5B]">Highest Reading</p>
          <p className="mt-1 font-mono text-[24px] font-bold text-[#E66A00] tabular-nums">
            {formatSensorValue(historyStats.max)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE2BE] bg-white px-5 py-4">
          <p className="text-[12px] font-medium text-[#7A6F5B]">Warnings Logged</p>
          <p
            className={`mt-1 font-mono text-[24px] font-bold tabular-nums ${
              historyStats.exceedanceCount > 0 ? 'text-red-700' : 'text-emerald-700'
            }`}
          >
            {historyStats.exceedanceCount}
          </p>
        </div>
      </div>

      {/* Filter & Data Table */}
      <section className="rounded-2xl border border-[#EFE2BE] bg-white p-5 sm:p-6">
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7F66]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Search entry ID, value, or date..."
                className="w-full rounded-xl border border-[#EBD8A7] bg-[#FFFBF0] py-2 pl-9 pr-3 text-[13px] text-[#292929] placeholder:text-[#9A8E74] focus:border-[#FF8C00] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFC107]/40"
              />
            </div>

            <div className="inline-flex w-fit items-center gap-1 rounded-xl bg-[#FFF6DC] p-1">
              {(['all', 'normal', 'warning'] as StatusFilter[]).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => {
                    setStatusFilter(filter);
                    setPage(1);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold capitalize whitespace-nowrap transition-colors ${
                    statusFilter === filter
                      ? 'bg-white text-[#292929] shadow-xs'
                      : 'text-[#665D4D] hover:text-[#292929]'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={filteredAndSorted.length === 0}
            onClick={() =>
              exportReadingsToCsv(
                filteredAndSorted,
                threshold,
                `gas_sensor_${selectedRange}`
              )
            }
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#EFE2BE] bg-[#FFF9E8] px-4 py-2 text-[13px] font-semibold text-[#292929] whitespace-nowrap transition-colors hover:bg-[#FFEDC0] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4 text-[#E66A00]" />
            <span>Export CSV</span>
          </button>
        </div>

        {pageItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#EBD8A7] bg-[#FFFBF0] px-4 py-12 text-center text-[13px] text-[#665D4D]">
            {isLoading
              ? `Loading ${activeRangeLabel} records from ThingSpeak...`
              : 'No records match the current filter criteria.'}
          </div>
        ) : (
          <>
            <div className="warm-scroll overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#EFE2BE] text-[11.5px] font-semibold text-[#7A6F5B]">
                    <th className="py-2.5 pr-4">
                      <button
                        type="button"
                        onClick={() => toggleSort('entry')}
                        className="inline-flex items-center gap-1 hover:text-[#292929]"
                      >
                        <span>Entry ID</span>
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </button>
                    </th>
                    <th className="py-2.5 pr-4">
                      <button
                        type="button"
                        onClick={() => toggleSort('time')}
                        className="inline-flex items-center gap-1 hover:text-[#292929]"
                      >
                        <span>Timestamp</span>
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </button>
                    </th>
                    <th className="py-2.5 pr-4 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('value')}
                        className="inline-flex items-center justify-end gap-1 hover:text-[#292929]"
                      >
                        <span>Reading (raw ADC)</span>
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </button>
                    </th>
                    <th className="py-2.5 pr-4 text-right">vs Threshold</th>
                    <th className="py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F6ECCF]">
                  {pageItems.map((item) => {
                    const isOver = item.value !== null && item.value > threshold;
                    const diff = item.value !== null ? item.value - threshold : null;
                    return (
                      <tr
                        key={`${item.entryId}-${item.timestamp}`}
                        className="transition-colors hover:bg-[#FFFBF0]"
                      >
                        <td className="py-3 pr-4 font-mono font-medium text-[#292929] tabular-nums">
                          #{item.entryId}
                        </td>
                        <td className="py-3 pr-4 font-mono text-[12.5px] text-[#5C5343] tabular-nums">
                          {formatFullDateTime(item.timestamp)}
                        </td>
                        <td
                          className={`py-3 pr-4 text-right font-mono font-bold tabular-nums ${
                            isOver ? 'text-red-700' : 'text-[#292929]'
                          }`}
                        >
                          {formatSensorValue(item.value)}
                        </td>
                        <td
                          className={`py-3 pr-4 text-right font-mono text-[12.5px] tabular-nums ${
                            diff !== null && diff > 0
                              ? 'text-red-700 font-semibold'
                              : 'text-[#665D4D]'
                          }`}
                        >
                          {diff === null
                            ? '—'
                            : diff > 0
                              ? `+${formatSensorValue(diff)}`
                              : formatSensorValue(diff)}
                        </td>
                        <td className="py-3 text-right">
                          {item.value === null ? (
                            <span className="text-[12px] text-[#8C7F66]">Missing</span>
                          ) : isOver ? (
                            <span className="inline-flex items-center justify-end gap-1 text-[12px] font-semibold text-red-700">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              <span>Warning</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-end gap-1 text-[12px] font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Normal</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex flex-col gap-3 border-t border-[#F4E9C9] pt-4 text-[12.5px] text-[#665D4D] sm:flex-row sm:items-center sm:justify-between">
              <p className="tabular-nums">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredAndSorted.length)} of{' '}
                {filteredAndSorted.length} records
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#EFE2BE] bg-white px-3 py-1.5 font-medium text-[#292929] hover:bg-[#FFF6DC] disabled:opacity-45"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Prev</span>
                </button>
                <span className="font-mono text-[12px] tabular-nums">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#EFE2BE] bg-white px-3 py-1.5 font-medium text-[#292929] hover:bg-[#FFF6DC] disabled:opacity-45"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
