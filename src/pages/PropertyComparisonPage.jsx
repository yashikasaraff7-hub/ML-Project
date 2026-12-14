import React, { useState, useMemo } from 'react';
import {
  GitCompare,
  Plus,
  Trash2,
  Award,
  Check,
  X as XIcon,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import PageHeader from '../components/common/PageHeader';
import ChartCard from '../components/common/ChartCard';
import { SYNTHETIC_PROPERTIES } from '../data/mumbaiHousingData';
import { formatLakhsToDisplay, formatArea } from '../utils/formatters';

export default function PropertyComparisonPage({
  selectedProperties,
  onAddProperty,
  onRemoveProperty,
  onClearAll,
  isDark,
}) {
  const [pickerId, setPickerId] = useState(SYNTHETIC_PROPERTIES[0]?.id || '');
  const [warning, setWarning] = useState('');

  const availableOptions = useMemo(() => {
    const selectedIds = new Set(selectedProperties.map((p) => p.id));
    return SYNTHETIC_PROPERTIES.filter((p) => !selectedIds.has(p.id));
  }, [selectedProperties]);

  function handleAddFromPicker() {
    setWarning('');
    if (selectedProperties.length >= 3) {
      setWarning('You can compare up to 3 properties at once. Remove one to add another.');
      return;
    }
    const found = SYNTHETIC_PROPERTIES.find((p) => p.id === pickerId);
    if (!found) {
      setWarning('Please select a valid property from the list.');
      return;
    }
    if (selectedProperties.some((p) => p.id === found.id)) {
      setWarning('This property is already in your comparison list.');
      return;
    }
    onAddProperty(found);
    // Advance picker to next available option
    const nextAvail = availableOptions.find((p) => p.id !== found.id);
    if (nextAvail) setPickerId(nextAvail.id);
  }

  const chartData = useMemo(() => {
    return selectedProperties.map((p, idx) => ({
      name: `${p.locality} (${p.bedrooms} BHK #${idx + 1})`,
      priceLakhs: Number(p.price),
      carpetAreaHundreds: Number((p.carpetArea / 10).toFixed(1)), // scaled for visual co-display or separate chart
      carpetArea: p.carpetArea,
      pricePerSqFtThousands: Number(((p.pricePerSqFt || 0) / 1000).toFixed(1)),
    }));
  }, [selectedProperties]);

  const lowestPriceId = useMemo(() => {
    if (!selectedProperties.length) return null;
    return [...selectedProperties].sort((a, b) => a.price - b.price)[0].id;
  }, [selectedProperties]);

  const largestAreaId = useMemo(() => {
    if (!selectedProperties.length) return null;
    return [...selectedProperties].sort((a, b) => b.carpetArea - a.carpetArea)[0]
      .id;
  }, [selectedProperties]);

  const axisColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Property Comparison"
        subtitle="Select and benchmark up to 3 Mumbai properties side-by-side across locality, carpet area, configuration, amenities, and estimated valuation."
        badge={`${selectedProperties.length} / 3 Selected`}
        isDark={isDark}
        rightContent={
          selectedProperties.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Comparison
            </button>
          )
        }
      />

      {/* Property Selector Bar */}
      <ChartCard
        title="Select Properties to Compare (Max 3)"
        subtitle="Pick synthetic records from the dataset or add your custom predicted properties from the Price Predictor."
        isDark={isDark}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            value={pickerId}
            onChange={(e) => setPickerId(e.target.value)}
            aria-label="Choose a property to compare"
            className={`flex-1 rounded-xl border px-3.5 py-2.5 text-xs font-medium focus:border-blue-500 focus:outline-none sm:text-sm ${
              isDark
                ? 'border-slate-700 bg-slate-950 text-white'
                : 'border-slate-300 bg-slate-50 text-slate-900'
            }`}
          >
            {availableOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} — {p.locality} | {p.bedrooms} BHK | {p.carpetArea} sq.ft. |{' '}
                {formatLakhsToDisplay(p.price)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleAddFromPicker}
            disabled={selectedProperties.length >= 3}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Add to Compare ({selectedProperties.length}/3)
          </button>
        </div>

        {warning && (
          <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-amber-500">
            <AlertCircle className="h-4 w-4" />
            {warning}
          </p>
        )}
      </ChartCard>

      {selectedProperties.length === 0 ? (
        <div
          className={`flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-16 text-center ${
            isDark
              ? 'border-slate-700 bg-slate-900/50'
              : 'border-slate-300 bg-white'
          }`}
        >
          <GitCompare className="h-12 w-12 text-blue-500" />
          <h3
            className={`mt-4 font-display text-lg font-bold ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            No Properties Selected for Comparison
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-slate-500">
            Choose up to 3 properties using the selector above, or click "Compare" on any row in the Dataset Explorer or Price Prediction page.
          </p>
        </div>
      ) : (
        <>
          {/* Side-by-Side Comparison Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {selectedProperties.map((prop) => {
              const isBestPrice =
                selectedProperties.length > 1 && prop.id === lowestPriceId;
              const isLargestArea =
                selectedProperties.length > 1 && prop.id === largestAreaId;

              return (
                <div
                  key={prop.id}
                  className={`relative flex flex-col justify-between rounded-2xl border p-5 transition ${
                    isDark
                      ? 'border-slate-800 bg-slate-900/90 shadow-lg'
                      : 'border-slate-200 bg-white shadow-sm'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            prop.isCustomPrediction
                              ? 'bg-violet-500/15 text-violet-400'
                              : 'bg-blue-500/15 text-blue-500'
                          }`}
                        >
                          {prop.isCustomPrediction
                            ? 'Custom Prediction'
                            : `Synthetic • ${prop.id}`}
                        </span>
                        <h3
                          className={`mt-2 font-display text-lg font-bold ${
                            isDark ? 'text-white' : 'text-slate-900'
                          }`}
                        >
                          {prop.locality}
                        </h3>
                        <p className="text-xs text-slate-400">
                          {prop.bedrooms} BHK • Floor {prop.floor}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveProperty(prop.id)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-500"
                        title="Remove from comparison"
                        aria-label={`Remove ${prop.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Badges for highlights */}
                    {(isBestPrice || isLargestArea) && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {isBestPrice && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-500">
                            <Award className="h-3 w-3" />
                            Lowest Price
                          </span>
                        )}
                        {isLargestArea && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[10px] font-bold text-blue-500">
                            <Award className="h-3 w-3" />
                            Largest Area
                          </span>
                        )}
                      </div>
                    )}

                    {/* Estimated Price Highlight */}
                    <div
                      className={`mt-4 rounded-xl p-3.5 ${
                        isDark ? 'bg-slate-950/80' : 'bg-slate-50'
                      }`}
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Estimated Price
                      </span>
                      <p className="mt-0.5 font-mono-num text-2xl font-extrabold text-blue-500">
                        {formatLakhsToDisplay(prop.price)}
                      </p>
                      <p className="font-mono-num text-[11px] text-slate-400">
                        ₹{prop.price} Lakhs • ₹
                        {(
                          prop.pricePerSqFt ||
                          Math.round((prop.price * 100000) / prop.carpetArea)
                        ).toLocaleString('en-IN')}
                        /sq.ft.
                      </p>
                    </div>

                    {/* Comparison Spec Table */}
                    <dl className="mt-4 divide-y divide-slate-200/60 text-xs dark:divide-slate-800">
                      {[
                        ['Locality', prop.locality],
                        ['Carpet Area', formatArea(prop.carpetArea)],
                        ['Bedrooms', `${prop.bedrooms} BHK`],
                        ['Bathrooms', `${prop.bathrooms}`],
                        ['Building Age', `${prop.buildingAge} Years`],
                        ['Parking', prop.parking ? 'Yes' : 'No', prop.parking],
                      ].map(([label, val, boolFlag]) => (
                        <div
                          key={label}
                          className={`flex items-center justify-between py-2.5 ${
                            isDark ? 'border-slate-800' : 'border-slate-100'
                          }`}
                        >
                          <dt className="text-slate-400">{label}</dt>
                          <dd
                            className={`flex items-center gap-1 font-mono-num font-semibold ${
                              isDark ? 'text-slate-100' : 'text-slate-800'
                            }`}
                          >
                            {typeof boolFlag === 'boolean' &&
                              (boolFlag ? (
                                <Check className="h-3.5 w-3.5 text-emerald-500" />
                              ) : (
                                <XIcon className="h-3.5 w-3.5 text-slate-400" />
                              ))}
                            {val}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Visual Comparison Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ChartCard
              title="Price Comparison Chart (Lakhs)"
              subtitle="Side-by-side estimated property valuation across selected residences."
              badge="Visual Comparison"
              isDark={isDark}
            >
              <div className="h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 10, right: 16, left: 6, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: axisColor, fontSize: 11 }}
                    />
                    <YAxis
                      tick={{ fill: axisColor, fontSize: 11 }}
                      label={{
                        value: 'Price (Lakhs)',
                        angle: -90,
                        position: 'insideLeft',
                        fill: axisColor,
                        fontSize: 11,
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                      formatter={(val) => [`₹${val} Lakhs`, 'Estimated Price']}
                    />
                    <Legend verticalAlign="top" height={28} />
                    <Bar
                      name="Estimated Price (Lakhs)"
                      dataKey="priceLakhs"
                      fill="#3b82f6"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={64}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard
              title="Carpet Area Comparison (sq. ft.)"
              subtitle="Comparing living space footprint across selected properties."
              badge="Space Comparison"
              isDark={isDark}
            >
              <div className="h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 10, right: 16, left: 6, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: axisColor, fontSize: 11 }}
                    />
                    <YAxis
                      tick={{ fill: axisColor, fontSize: 11 }}
                      label={{
                        value: 'Carpet Area (sq. ft.)',
                        angle: -90,
                        position: 'insideLeft',
                        fill: axisColor,
                        fontSize: 11,
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                      formatter={(val) => [`${val} sq. ft.`, 'Carpet Area']}
                    />
                    <Legend verticalAlign="top" height={28} />
                    <Bar
                      name="Carpet Area (sq. ft.)"
                      dataKey="carpetArea"
                      fill="#8b5cf6"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={64}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>
        </>
      )}
    </div>
  );
}
