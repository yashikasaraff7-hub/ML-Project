import React, { useMemo, useState } from 'react';
import {
  MapPin,
  TrendingUp,
  TrendingDown,
  Maximize2,
  Calculator,
  Building2,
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
  Cell,
} from 'recharts';
import PageHeader from '../components/common/PageHeader';
import KpiCard from '../components/common/KpiCard';
import ChartCard from '../components/common/ChartCard';
import { getLocalityAnalytics } from '../data/mumbaiHousingData';
import { formatLakhsToDisplay, formatArea } from '../utils/formatters';

export default function LocalityInsightsPage({ onPredictInLocality, isDark }) {
  const [chartMetric, setChartMetric] = useState('avgPrice');
  const localityStats = useMemo(() => getLocalityAnalytics(), []);

  const sortedByPrice = useMemo(
    () => [...localityStats].sort((a, b) => b.avgPrice - a.avgPrice),
    [localityStats]
  );

  const highestLocality = sortedByPrice[0];
  const lowestLocality = sortedByPrice[sortedByPrice.length - 1];
  const largestAreaLocality = useMemo(
    () => [...localityStats].sort((a, b) => b.avgArea - a.avgArea)[0],
    [localityStats]
  );

  const axisColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mumbai Locality Insights"
        subtitle="Micro-market comparison across Andheri, Bandra, Borivali, Thane, Navi Mumbai, Dadar, and Powai using synthetic sample averages."
        badge="7 Micro-Markets"
        isDark={isDark}
      />

      {/* Highlight KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Highest-Price Locality"
          value={highestLocality.locality}
          subtext={`Avg ${formatLakhsToDisplay(highestLocality.avgPrice)} • ₹${highestLocality.avgPricePerSqFt.toLocaleString('en-IN')}/sq.ft.`}
          icon={TrendingUp}
          accent="violet"
          badgeText="Ultra-Prime"
          isDark={isDark}
        />
        <KpiCard
          title="Lowest-Price Locality"
          value={lowestLocality.locality}
          subtext={`Avg ${formatLakhsToDisplay(lowestLocality.avgPrice)} • ₹${lowestLocality.avgPricePerSqFt.toLocaleString('en-IN')}/sq.ft.`}
          icon={TrendingDown}
          accent="emerald"
          badgeText="Value Leader"
          isDark={isDark}
        />
        <KpiCard
          title="Largest Avg Carpet Area"
          value={largestAreaLocality.locality}
          subtext={`Mean ${formatArea(largestAreaLocality.avgArea)} across sample`}
          icon={Maximize2}
          accent="blue"
          badgeText="Space Benchmark"
          isDark={isDark}
        />
        <KpiCard
          title="Localities Analysed"
          value="7"
          subtext="30 synthetic properties per locality (210 total)"
          icon={MapPin}
          accent="cyan"
          badgeText="Balanced Sample"
          isDark={isDark}
        />
      </div>

      {/* Interactive Price & Area Comparison Chart */}
      <ChartCard
        title="Locality Valuation & Carpet Area Comparison"
        subtitle="Toggle between average property price, average carpet area, and price per square foot across all 7 localities."
        badge="Interactive Chart"
        isDark={isDark}
        action={
          <div
            className={`inline-flex rounded-xl border p-1 text-xs font-semibold ${
              isDark
                ? 'border-slate-700 bg-slate-950'
                : 'border-slate-200 bg-slate-100'
            }`}
          >
            {[
              { id: 'avgPrice', label: 'Avg Price (₹ L)' },
              { id: 'avgArea', label: 'Avg Area (sq.ft.)' },
              { id: 'avgPricePerSqFt', label: 'Rate (₹/sq.ft.)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setChartMetric(tab.id)}
                className={`rounded-lg px-3 py-1.5 transition ${
                  chartMetric === tab.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : isDark
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
      >
        <div className="h-[340px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={sortedByPrice}
              margin={{ top: 12, right: 20, left: 10, bottom: 26 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="locality"
                tick={{ fill: axisColor, fontSize: 12 }}
                label={{
                  value: 'Mumbai Locality',
                  position: 'insideBottom',
                  offset: -16,
                  fill: axisColor,
                  fontSize: 11,
                }}
              />
              <YAxis
                tick={{ fill: axisColor, fontSize: 11 }}
                label={{
                  value:
                    chartMetric === 'avgPrice'
                      ? 'Average Price (Lakhs)'
                      : chartMetric === 'avgArea'
                      ? 'Average Carpet Area (sq. ft.)'
                      : 'Rate (INR / sq. ft.)',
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
                formatter={(val) => {
                  if (chartMetric === 'avgPrice')
                    return [`₹${val} Lakhs`, 'Average Price'];
                  if (chartMetric === 'avgArea')
                    return [`${val} sq. ft.`, 'Average Carpet Area'];
                  return [`₹${Number(val).toLocaleString('en-IN')}/sq.ft.`, 'Avg Rate'];
                }}
              />
              <Legend verticalAlign="top" height={28} />
              <Bar
                name={
                  chartMetric === 'avgPrice'
                    ? 'Average Property Price (Lakhs)'
                    : chartMetric === 'avgArea'
                    ? 'Average Carpet Area (sq. ft.)'
                    : 'Average Rate per Sq. Ft. (INR)'
                }
                dataKey={chartMetric}
                radius={[8, 8, 0, 0]}
                maxBarSize={56}
              >
                {sortedByPrice.map((entry) => (
                  <Cell key={entry.locality} fill={entry.badgeColor} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      {/* 7 Locality Comparison Cards */}
      <div>
        <h2
          className={`mb-4 font-display text-lg font-bold ${
            isDark ? 'text-white' : 'text-slate-900'
          }`}
        >
          Locality Comparison Cards
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {sortedByPrice.map((loc, index) => (
            <div
              key={loc.locality}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition hover:-translate-y-0.5 ${
                isDark
                  ? 'border-slate-800 bg-slate-900/90 hover:border-blue-500/50'
                  : 'border-slate-200 bg-white shadow-sm hover:border-blue-300 hover:shadow-md'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-md"
                      style={{ backgroundColor: loc.badgeColor }}
                    >
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3
                          className={`font-display text-base font-bold ${
                            isDark ? 'text-white' : 'text-slate-900'
                          }`}
                        >
                          {loc.locality}
                        </h3>
                        <span className="font-mono-num text-[11px] font-bold text-slate-400">
                          #{index + 1}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{loc.zone}</p>
                    </div>
                  </div>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white"
                    style={{ backgroundColor: loc.badgeColor }}
                  >
                    {loc.tier}
                  </span>
                </div>

                <p
                  className={`mt-3 text-xs leading-relaxed ${
                    isDark ? 'text-slate-400' : 'text-slate-600'
                  }`}
                >
                  {loc.highlights}
                </p>

                <div
                  className={`mt-4 grid grid-cols-2 gap-2.5 rounded-xl p-3 text-xs ${
                    isDark ? 'bg-slate-950/70' : 'bg-slate-50'
                  }`}
                >
                  <div>
                    <span className="text-[11px] text-slate-400">Avg Price</span>
                    <p
                      className={`font-mono-num text-sm font-bold ${
                        isDark ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {formatLakhsToDisplay(loc.avgPrice)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400">Avg Carpet Area</span>
                    <p
                      className={`font-mono-num text-sm font-bold ${
                        isDark ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {formatArea(loc.avgArea)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400">Rate / sq.ft.</span>
                    <p className="font-mono-num text-xs font-semibold text-blue-500">
                      ₹{loc.avgPricePerSqFt.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400">Price Spread</span>
                    <p className="font-mono-num text-xs font-semibold text-slate-500">
                      ₹{loc.minPrice}L – ₹{loc.maxPrice}L
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onPredictInLocality(loc.locality)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white transition hover:brightness-110"
              >
                <Calculator className="h-3.5 w-3.5" />
                Estimate Price in {loc.locality}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
