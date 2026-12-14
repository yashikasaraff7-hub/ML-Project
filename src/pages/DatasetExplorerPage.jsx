import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Filter,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Database,
  Check,
  X as XIcon,
  GitCompare,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import ChartCard from '../components/common/ChartCard';
import { SYNTHETIC_PROPERTIES } from '../data/mumbaiHousingData';
import { LOCALITIES } from '../services/predictionService';
import { formatLakhsToDisplay, formatArea } from '../utils/formatters';

export default function DatasetExplorerPage({
  initialLocalityFilter = 'All',
  onClearInitialLocality,
  onAddToComparison,
  comparisonIds = [],
  isDark,
}) {
  const [search, setSearch] = useState('');
  const [localityFilter, setLocalityFilter] = useState(initialLocalityFilter);
  const [priceFilter, setPriceFilter] = useState('All');
  const [bedroomsFilter, setBedroomsFilter] = useState('All');
  const [areaFilter, setAreaFilter] = useState('All');
  const [sortBy, setSortBy] = useState('price');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  useEffect(() => {
    if (initialLocalityFilter && initialLocalityFilter !== 'All') {
      setLocalityFilter(initialLocalityFilter);
      setPage(1);
    }
  }, [initialLocalityFilter]);

  function resetFilters() {
    setSearch('');
    setLocalityFilter('All');
    setPriceFilter('All');
    setBedroomsFilter('All');
    setAreaFilter('All');
    setSortBy('price');
    setSortDir('desc');
    setPage(1);
    if (onClearInitialLocality) onClearInitialLocality();
  }

  function handleSort(column) {
    if (sortBy === column) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortDir('desc');
    }
    setPage(1);
  }

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = SYNTHETIC_PROPERTIES.filter((item) => {
      if (localityFilter !== 'All' && item.locality !== localityFilter) {
        return false;
      }

      if (bedroomsFilter !== 'All' && item.bedrooms !== Number(bedroomsFilter)) {
        return false;
      }

      if (priceFilter === 'under150' && item.price >= 150) return false;
      if (priceFilter === '150to300' && (item.price < 150 || item.price > 300))
        return false;
      if (priceFilter === '300to500' && (item.price <= 300 || item.price > 500))
        return false;
      if (priceFilter === 'over500' && item.price <= 500) return false;

      if (areaFilter === 'under750' && item.carpetArea >= 750) return false;
      if (
        areaFilter === '750to1200' &&
        (item.carpetArea < 750 || item.carpetArea > 1200)
      )
        return false;
      if (areaFilter === 'over1200' && item.carpetArea <= 1200) return false;

      if (q) {
        const text =
          `${item.id} ${item.locality} ${item.bedrooms}bhk ${item.bedrooms} bhk ${item.price} ${item.carpetArea}`.toLowerCase();
        if (!text.includes(q)) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      const diff = a[sortBy] - b[sortBy];
      return sortDir === 'asc' ? diff : -diff;
    });
  }, [
    search,
    localityFilter,
    priceFilter,
    bedroomsFilter,
    areaFilter,
    sortBy,
    sortDir,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRecords = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, safePage, pageSize]);

  const hasActiveFilter =
    search.trim() !== '' ||
    localityFilter !== 'All' ||
    priceFilter !== 'All' ||
    bedroomsFilter !== 'All' ||
    areaFilter !== 'All';

  const SortIcon = ({ col }) => {
    if (sortBy !== col) return <ArrowUpDown className="h-3.5 w-3.5 opacity-50" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-blue-500" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-blue-500" />
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dataset Explorer"
        subtitle="Inspect synthetic sample Mumbai real estate records used for Multiple Linear Regression exploration, filtering, and model benchmarking."
        badge="Synthetic Sample Records"
        isDark={isDark}
        rightContent={
          <div
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
              isDark
                ? 'border-blue-500/30 bg-blue-500/10 text-blue-300'
                : 'border-blue-200 bg-blue-50 text-blue-700'
            }`}
          >
            <Database className="h-4 w-4" />
            <span>
              Showing{' '}
              <strong className="font-mono-num">
                {filteredAndSorted.length}
              </strong>{' '}
              of{' '}
              <strong className="font-mono-num">
                {SYNTHETIC_PROPERTIES.length}
              </strong>{' '}
              Synthetic Records
            </span>
          </div>
        }
      />

      {/* Search & Multi-Filter Control Panel */}
      <ChartCard
        title="Search & Filter Controls"
        subtitle="Filter properties by locality, price bracket, BHK configuration, carpet area, or sort order."
        isDark={isDark}
        action={
          hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {/* Search */}
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Search Records
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search locality, BHK, ID (e.g. Bandra, 3 BHK)..."
                className={`w-full rounded-xl border py-2 pl-9 pr-3 text-xs font-medium focus:border-blue-500 focus:outline-none ${
                  isDark
                    ? 'border-slate-700 bg-slate-950 text-white placeholder-slate-500'
                    : 'border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-400'
                }`}
              />
            </div>
          </div>

          {/* Locality Filter */}
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Locality
            </label>
            <select
              value={localityFilter}
              onChange={(e) => {
                setLocalityFilter(e.target.value);
                setPage(1);
              }}
              className={`w-full rounded-xl border px-3 py-2 text-xs font-medium focus:border-blue-500 focus:outline-none ${
                isDark
                  ? 'border-slate-700 bg-slate-950 text-white'
                  : 'border-slate-300 bg-slate-50 text-slate-900'
              }`}
            >
              <option value="All">All Localities (7)</option>
              {LOCALITIES.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Price Filter */}
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Price Range
            </label>
            <select
              value={priceFilter}
              onChange={(e) => {
                setPriceFilter(e.target.value);
                setPage(1);
              }}
              className={`w-full rounded-xl border px-3 py-2 text-xs font-medium focus:border-blue-500 focus:outline-none ${
                isDark
                  ? 'border-slate-700 bg-slate-950 text-white'
                  : 'border-slate-300 bg-slate-50 text-slate-900'
              }`}
            >
              <option value="All">All Prices</option>
              <option value="under150">Under ₹1.5 Cr (150 L)</option>
              <option value="150to300">₹1.5 Cr – ₹3.0 Cr</option>
              <option value="300to500">₹3.0 Cr – ₹5.0 Cr</option>
              <option value="over500">Above ₹5.0 Cr</option>
            </select>
          </div>

          {/* Bedrooms Filter */}
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Bedrooms
            </label>
            <select
              value={bedroomsFilter}
              onChange={(e) => {
                setBedroomsFilter(e.target.value);
                setPage(1);
              }}
              className={`w-full rounded-xl border px-3 py-2 text-xs font-medium focus:border-blue-500 focus:outline-none ${
                isDark
                  ? 'border-slate-700 bg-slate-950 text-white'
                  : 'border-slate-300 bg-slate-50 text-slate-900'
              }`}
            >
              <option value="All">Any BHK</option>
              <option value="1">1 BHK</option>
              <option value="2">2 BHK</option>
              <option value="3">3 BHK</option>
              <option value="4">4 BHK</option>
            </select>
          </div>

          {/* Carpet Area Filter */}
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Carpet Area
            </label>
            <select
              value={areaFilter}
              onChange={(e) => {
                setAreaFilter(e.target.value);
                setPage(1);
              }}
              className={`w-full rounded-xl border px-3 py-2 text-xs font-medium focus:border-blue-500 focus:outline-none ${
                isDark
                  ? 'border-slate-700 bg-slate-950 text-white'
                  : 'border-slate-300 bg-slate-50 text-slate-900'
              }`}
            >
              <option value="All">All Areas</option>
              <option value="under750">Under 750 sq. ft.</option>
              <option value="750to1200">750 – 1,200 sq. ft.</option>
              <option value="over1200">Above 1,200 sq. ft.</option>
            </select>
          </div>
        </div>

        {/* Quick Sort Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/60 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="flex items-center gap-1 font-semibold text-slate-400">
              <Filter className="h-3.5 w-3.5" />
              Sort by:
            </span>
            <button
              type="button"
              onClick={() => handleSort('price')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold transition ${
                sortBy === 'price'
                  ? 'bg-blue-600 text-white'
                  : isDark
                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Price {sortBy === 'price' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
            </button>
            <button
              type="button"
              onClick={() => handleSort('carpetArea')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold transition ${
                sortBy === 'carpetArea'
                  ? 'bg-blue-600 text-white'
                  : isDark
                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Carpet Area{' '}
              {sortBy === 'carpetArea' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className={`rounded-lg border px-2 py-1 text-xs font-semibold ${
                isDark
                  ? 'border-slate-700 bg-slate-950 text-white'
                  : 'border-slate-300 bg-white text-slate-800'
              }`}
            >
              <option value={10}>10</option>
              <option value={12}>12</option>
              <option value={20}>20</option>
              <option value={30}>30</option>
            </select>
          </div>
        </div>
      </ChartCard>

      {/* Dataset Preview Table */}
      <div
        className={`overflow-hidden rounded-2xl border transition-colors ${
          isDark
            ? 'border-slate-800 bg-slate-900/90 shadow-xl shadow-black/20'
            : 'border-slate-200/90 bg-white shadow-sm'
        }`}
      >
        {paginatedRecords.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Database className="h-12 w-12 text-slate-400" />
            <h3
              className={`mt-4 font-display text-lg font-bold ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              No Synthetic Properties Match Your Filters
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              Try broadening your price range, carpet area bracket, or locality filter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr
                    className={`border-b text-[11px] font-bold uppercase tracking-wider ${
                      isDark
                        ? 'border-slate-800 bg-slate-950/70 text-slate-400'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    <th className="px-4 py-3.5">Locality</th>
                    <th className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleSort('carpetArea')}
                        className="inline-flex items-center gap-1 font-bold uppercase hover:text-blue-500"
                      >
                        Carpet Area
                        <SortIcon col="carpetArea" />
                      </button>
                    </th>
                    <th className="px-4 py-3.5">Building Age</th>
                    <th className="px-4 py-3.5">Floor</th>
                    <th className="px-4 py-3.5">Bedrooms</th>
                    <th className="px-4 py-3.5">Bathrooms</th>
                    <th className="px-4 py-3.5 text-center">Parking</th>
                    <th className="px-4 py-3.5 text-center">Lift</th>
                    <th className="px-4 py-3.5 text-center">Gym</th>
                    <th className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleSort('price')}
                        className="inline-flex items-center gap-1 font-bold uppercase hover:text-blue-500"
                      >
                        Price
                        <SortIcon col="price" />
                      </button>
                    </th>
                    <th className="px-4 py-3.5 text-right">Compare</th>
                  </tr>
                </thead>
                <tbody
                  className={`divide-y ${
                    isDark ? 'divide-slate-800/80' : 'divide-slate-100'
                  }`}
                >
                  {paginatedRecords.map((row) => {
                    const isCompared = comparisonIds.includes(row.id);
                    const BoolBadge = ({ val }) =>
                      val ? (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      ) : (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-500/10 text-slate-400">
                          <XIcon className="h-3.5 w-3.5" />
                        </span>
                      );

                    return (
                      <tr
                        key={row.id}
                        className={`transition ${
                          isDark
                            ? 'hover:bg-slate-800/50'
                            : 'hover:bg-blue-50/40'
                        }`}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-semibold ${
                                isDark ? 'text-white' : 'text-slate-900'
                              }`}
                            >
                              {row.locality}
                            </span>
                            <span className="font-mono-num text-[10px] text-slate-400">
                              {row.id}
                            </span>
                          </div>
                        </td>
                        <td
                          className={`px-4 py-3 font-mono-num font-semibold ${
                            isDark ? 'text-slate-200' : 'text-slate-800'
                          }`}
                        >
                          {formatArea(row.carpetArea)}
                        </td>
                        <td className="px-4 py-3 font-mono-num text-slate-500">
                          {row.buildingAge} yrs
                        </td>
                        <td className="px-4 py-3 font-mono-num text-slate-500">
                          Floor {row.floor}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-md px-2 py-0.5 font-mono-num font-semibold ${
                              isDark
                                ? 'bg-blue-500/15 text-blue-300'
                                : 'bg-blue-50 text-blue-700'
                            }`}
                          >
                            {row.bedrooms} BHK
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono-num text-slate-500">
                          {row.bathrooms}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <BoolBadge val={row.parking} />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <BoolBadge val={row.lift} />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <BoolBadge val={row.gym} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-mono-num font-bold text-blue-500">
                            {formatLakhsToDisplay(row.price)}
                          </div>
                          <div className="font-mono-num text-[10px] text-slate-400">
                            ₹{row.price} L (Synthetic)
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              onAddToComparison && onAddToComparison(row)
                            }
                            disabled={isCompared || comparisonIds.length >= 3}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                              isCompared
                                ? 'bg-emerald-500/15 text-emerald-500'
                                : comparisonIds.length >= 3
                                ? 'cursor-not-allowed bg-slate-500/10 text-slate-400'
                                : isDark
                                ? 'bg-slate-800 text-slate-200 hover:bg-blue-600 hover:text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-blue-600 hover:text-white'
                            }`}
                          >
                            <GitCompare className="h-3 w-3" />
                            {isCompared ? 'Added' : 'Compare'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div
              className={`flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3.5 text-xs ${
                isDark
                  ? 'border-slate-800 bg-slate-950/50 text-slate-400'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              <div>
                Page <strong className="font-mono-num">{safePage}</strong> of{' '}
                <strong className="font-mono-num">{totalPages}</strong> •
                Synthetic sample dataset
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-semibold transition disabled:opacity-40 ${
                    isDark
                      ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>

                {Array.from({ length: Math.min(5, totalPages) }, (_, idx) => {
                  let pageNum;
                  if (totalPages <= 5) pageNum = idx + 1;
                  else if (safePage <= 3) pageNum = idx + 1;
                  else if (safePage >= totalPages - 2)
                    pageNum = totalPages - 4 + idx;
                  else pageNum = safePage - 2 + idx;

                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setPage(pageNum)}
                      className={`h-8 w-8 rounded-lg font-mono-num font-bold transition ${
                        safePage === pageNum
                          ? 'bg-blue-600 text-white'
                          : isDark
                          ? 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-semibold transition disabled:opacity-40 ${
                    isDark
                      ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
