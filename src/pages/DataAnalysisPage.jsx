import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  Cell,
} from 'recharts';
import { Filter, RotateCcw } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import ChartCard from '../components/common/ChartCard';
import {
  SYNTHETIC_PROPERTIES,
  getLocalityAnalytics,
  computeCorrelationMatrix,
  buildPriceDistribution,
} from '../data/mumbaiHousingData';
import { LOCALITIES } from '../services/predictionService';

function getHeatmapColor(val, isDark) {
  if (val >= 0.75) return 'bg-blue-600 text-white';
  if (val >= 0.45) return 'bg-blue-500/80 text-white';
  if (val >= 0.2)
    return isDark ? 'bg-blue-500/35 text-blue-100' : 'bg-blue-200 text-blue-950';
  if (val > -0.2)
    return isDark
      ? 'bg-slate-800/80 text-slate-300'
      : 'bg-slate-100 text-slate-700';
  if (val > -0.45)
    return isDark
      ? 'bg-violet-500/35 text-violet-100'
      : 'bg-violet-200 text-violet-950';
  return 'bg-violet-600 text-white';
}

export default function DataAnalysisPage({ isDark }) {
  const [selectedLocality, setSelectedLocality] = useState('All');
  const [selectedBhk, setSelectedBhk] = useState('All');
  const [hoveredCell, setHoveredCell] = useState(null);

  const filteredRecords = useMemo(() => {
    return SYNTHETIC_PROPERTIES.filter((item) => {
      if (selectedLocality !== 'All' && item.locality !== selectedLocality) {
        return false;
      }
      if (selectedBhk !== 'All' && item.bedrooms !== Number(selectedBhk)) {
        return false;
      }
      return true;
    });
  }, [selectedLocality, selectedBhk]);

  // Graph 1: Price Distribution Histogram
  const priceDistribution = useMemo(
    () => buildPriceDistribution(filteredRecords),
    [filteredRecords]
  );

  // Graph 3: Average Price by Locality (responds to BHK filter, highlights selected locality)
  const localityComparison = useMemo(() => {
    const bhkFiltered =
      selectedBhk === 'All'
        ? SYNTHETIC_PROPERTIES
        : SYNTHETIC_PROPERTIES.filter((r) => r.bedrooms === Number(selectedBhk));
    return getLocalityAnalytics(bhkFiltered);
  }, [selectedBhk]);

  // Graph 5: Bedroom-wise Price Comparison (responds to Locality filter)
  const bedroomComparison = useMemo(() => {
    const locFiltered =
      selectedLocality === 'All'
        ? SYNTHETIC_PROPERTIES
        : SYNTHETIC_PROPERTIES.filter((r) => r.locality === selectedLocality);

    return [1, 2, 3, 4].map((bhk) => {
      const items = locFiltered.filter((r) => r.bedrooms === bhk);
      const avgPrice = items.length
        ? Number(
            (items.reduce((s, r) => s + r.price, 0) / items.length).toFixed(1)
          )
        : 0;
      return {
        label: `${bhk} BHK`,
        avgPrice,
        count: items.length,
      };
    });
  }, [selectedLocality]);

  // Graph 6: Correlation Matrix
  const correlationMatrix = useMemo(
    () => computeCorrelationMatrix(filteredRecords),
    [filteredRecords]
  );

  // Graph 7: Diagonal reference points for Actual vs Predicted
  const actualVsPredictedBounds = useMemo(() => {
    if (!filteredRecords.length) {
      return [
        { actual: 50, ideal: 50 },
        { actual: 600, ideal: 600 },
      ];
    }
    const maxVal = Math.max(
      ...filteredRecords.map((r) => Math.max(r.price, r.predictedPrice))
    );
    const minVal = Math.min(
      ...filteredRecords.map((r) => Math.min(r.price, r.predictedPrice))
    );
    const lo = Math.max(0, Math.floor(minVal / 20) * 20);
    const hi = Math.ceil(maxVal / 50) * 50;
    return [
      { price: lo, ideal: lo },
      { price: hi, ideal: hi },
    ];
  }, [filteredRecords]);

  const axisColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const tooltipStyle = {
    backgroundColor: '#0f172a',
    borderColor: '#334155',
    borderRadius: '12px',
    color: '#f8fafc',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exploratory Data Analysis & ML Graphs"
        subtitle="8 interactive Recharts visualizations exploring synthetic Mumbai housing distributions, feature relationships, correlation structure, and linear regression diagnostics."
        badge="Interactive EDA • 8 ML Charts"
        isDark={isDark}
      />

      {/* Interactive Chart Filter Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 ${
          isDark
            ? 'border-slate-800 bg-slate-900/90'
            : 'border-slate-200 bg-white shadow-sm'
        }`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-500">
            <Filter className="h-4 w-4" />
            <span>Slice Analysis:</span>
          </div>

          <select
            value={selectedLocality}
            onChange={(e) => setSelectedLocality(e.target.value)}
            aria-label="Filter charts by locality"
            className={`rounded-xl border px-3 py-2 text-xs font-semibold focus:border-blue-500 focus:outline-none ${
              isDark
                ? 'border-slate-700 bg-slate-950 text-white'
                : 'border-slate-300 bg-slate-50 text-slate-900'
            }`}
          >
            <option value="All">All Mumbai Localities (7)</option>
            {LOCALITIES.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            value={selectedBhk}
            onChange={(e) => setSelectedBhk(e.target.value)}
            aria-label="Filter charts by bedrooms"
            className={`rounded-xl border px-3 py-2 text-xs font-semibold focus:border-blue-500 focus:outline-none ${
              isDark
                ? 'border-slate-700 bg-slate-950 text-white'
                : 'border-slate-300 bg-slate-50 text-slate-900'
            }`}
          >
            <option value="All">All Configurations (1–4 BHK)</option>
            <option value="1">1 BHK</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
            <option value="4">4 BHK</option>
          </select>

          {(selectedLocality !== 'All' || selectedBhk !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSelectedLocality('All');
                setSelectedBhk('All');
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>

        <span
          className={`font-mono-num text-xs font-semibold ${
            isDark ? 'text-slate-400' : 'text-slate-600'
          }`}
        >
          Active Sample: {filteredRecords.length} synthetic properties
        </span>
      </div>

      {/* Row 1: Graph 1 & Graph 2 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* GRAPH 1: House Price Distribution */}
        <ChartCard
          title="1. House Price Distribution"
          subtitle="Frequency histogram of property prices across Mumbai price brackets."
          badge="Histogram"
          isDark={isDark}
        >
          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={priceDistribution}
                margin={{ top: 10, right: 16, left: 6, bottom: 26 }}
                barCategoryGap="4%"
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="range"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  label={{
                    value: 'Price Range (INR Lakhs)',
                    position: 'insideBottom',
                    offset: -16,
                    fill: axisColor,
                    fontSize: 11,
                  }}
                />
                <YAxis
                  tick={{ fill: axisColor, fontSize: 11 }}
                  label={{
                    value: 'Number of Properties',
                    angle: -90,
                    position: 'insideLeft',
                    fill: axisColor,
                    fontSize: 11,
                  }}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(val) => [`${val} Properties`, 'Count']}
                />
                <Legend verticalAlign="top" height={28} />
                <Bar
                  name="Property Count"
                  dataKey="count"
                  fill="#3b82f6"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* GRAPH 2: Carpet Area vs House Price */}
        <ChartCard
          title="2. Carpet Area vs House Price"
          subtitle="Linear positive relationship between living space (sq. ft.) and valuation."
          badge="Scatter Plot"
          isDark={isDark}
        >
          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 16, left: 6, bottom: 26 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                  type="number"
                  dataKey="carpetArea"
                  name="Carpet Area"
                  unit=" sq.ft."
                  tick={{ fill: axisColor, fontSize: 11 }}
                  label={{
                    value: 'Carpet Area (sq. ft.)',
                    position: 'insideBottom',
                    offset: -16,
                    fill: axisColor,
                    fontSize: 11,
                  }}
                />
                <YAxis
                  type="number"
                  dataKey="price"
                  name="House Price"
                  unit=" L"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  label={{
                    value: 'House Price (Lakhs)',
                    angle: -90,
                    position: 'insideLeft',
                    fill: axisColor,
                    fontSize: 11,
                  }}
                />
                <ZAxis range={[38, 38]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={tooltipStyle}
                  formatter={(value, name) => [
                    name === 'House Price' ? `₹${value} Lakhs` : `${value} sq. ft.`,
                    name,
                  ]}
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload
                      ? `${payload[0].payload.locality} (${payload[0].payload.bedrooms} BHK)`
                      : ''
                  }
                />
                <Legend verticalAlign="top" height={28} />
                <Scatter
                  name="Properties (Area vs Price)"
                  data={filteredRecords}
                  fill="#8b5cf6"
                  fillOpacity={0.75}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Row 2: Graph 3 & Graph 4 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* GRAPH 3: Average Price by Locality */}
        <ChartCard
          title="3. Average Price by Locality"
          subtitle="Comparing synthetic average property prices across all 7 Mumbai localities."
          badge="Bar Chart"
          isDark={isDark}
        >
          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={localityComparison}
                margin={{ top: 10, right: 16, left: 6, bottom: 26 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="locality"
                  tick={{ fill: axisColor, fontSize: 11 }}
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
                    value: 'Average Price (Lakhs)',
                    angle: -90,
                    position: 'insideLeft',
                    fill: axisColor,
                    fontSize: 11,
                  }}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(val) => [`₹${val} Lakhs`, 'Average Price']}
                />
                <Legend verticalAlign="top" height={28} />
                <Bar
                  name="Mean Property Price (Lakhs)"
                  dataKey="avgPrice"
                  radius={[6, 6, 0, 0]}
                >
                  {localityComparison.map((entry) => (
                    <Cell
                      key={entry.locality}
                      fill={entry.badgeColor}
                      fillOpacity={
                        selectedLocality === 'All' ||
                        selectedLocality === entry.locality
                          ? 1
                          : 0.25
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* GRAPH 4: Building Age vs House Price */}
        <ChartCard
          title="4. Building Age vs House Price"
          subtitle="Scatter view illustrating depreciation effect as building age increases."
          badge="Scatter Plot"
          isDark={isDark}
        >
          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 16, left: 6, bottom: 26 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                  type="number"
                  dataKey="buildingAge"
                  name="Building Age"
                  unit=" yrs"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  label={{
                    value: 'Building Age (Years)',
                    position: 'insideBottom',
                    offset: -16,
                    fill: axisColor,
                    fontSize: 11,
                  }}
                />
                <YAxis
                  type="number"
                  dataKey="price"
                  name="House Price"
                  unit=" L"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  label={{
                    value: 'House Price (Lakhs)',
                    angle: -90,
                    position: 'insideLeft',
                    fill: axisColor,
                    fontSize: 11,
                  }}
                />
                <ZAxis range={[38, 38]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={tooltipStyle}
                  formatter={(val, name) => [
                    name === 'House Price' ? `₹${val} Lakhs` : `${val} Years`,
                    name,
                  ]}
                />
                <Legend verticalAlign="top" height={28} />
                <Scatter
                  name="Properties (Age vs Price)"
                  data={filteredRecords}
                  fill="#0ea5e9"
                  fillOpacity={0.75}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Row 3: Graph 5 & Graph 6 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* GRAPH 5: Bedroom-wise Price Comparison */}
        <div className="lg:col-span-5">
          <ChartCard
            title="5. Bedroom-wise Price Comparison"
            subtitle="Average price scaling from 1 BHK to 4 BHK configurations."
            badge="Bar Chart"
            isDark={isDark}
          >
            <div className="h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={bedroomComparison}
                  margin={{ top: 10, right: 16, left: 6, bottom: 26 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: axisColor, fontSize: 11 }}
                    label={{
                      value: 'Apartment Configuration',
                      position: 'insideBottom',
                      offset: -16,
                      fill: axisColor,
                      fontSize: 11,
                    }}
                  />
                  <YAxis
                    tick={{ fill: axisColor, fontSize: 11 }}
                    label={{
                      value: 'Average Price (Lakhs)',
                      angle: -90,
                      position: 'insideLeft',
                      fill: axisColor,
                      fontSize: 11,
                    }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(val) => [`₹${val} Lakhs`, 'Average Price']}
                  />
                  <Legend verticalAlign="top" height={28} />
                  <Bar
                    name="Avg Price by BHK (Lakhs)"
                    dataKey="avgPrice"
                    fill="#6366f1"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={54}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        {/* GRAPH 6: Feature Correlation Heatmap */}
        <div className="lg:col-span-7">
          <ChartCard
            title="6. Feature Correlation Heatmap"
            subtitle="Pearson correlation coefficients (r) across numeric features and target Price."
            badge="Correlation Matrix"
            isDark={isDark}
            action={
              hoveredCell && (
                <span className="rounded-lg bg-blue-500/15 px-2.5 py-1 font-mono-num text-[11px] font-semibold text-blue-500">
                  {hoveredCell.row} × {hoveredCell.col}: r = {hoveredCell.value}
                </span>
              )
            }
          >
            <div className="overflow-x-auto">
              <div className="min-w-[540px]">
                {/* Column Headers */}
                <div className="mb-1.5 grid grid-cols-9 gap-1 text-center text-[10px] font-bold text-slate-400">
                  <div />
                  {correlationMatrix.map((col) => (
                    <div key={col.key} className="truncate px-0.5">
                      {col.feature}
                    </div>
                  ))}
                </div>

                {/* Rows */}
                <div className="space-y-1">
                  {correlationMatrix.map((row) => (
                    <div key={row.key} className="grid grid-cols-9 items-center gap-1">
                      <div
                        className={`truncate pr-2 text-right text-[10px] font-bold ${
                          isDark ? 'text-slate-300' : 'text-slate-700'
                        }`}
                      >
                        {row.feature}
                      </div>
                      {row.values.map((cell) => (
                        <div
                          key={cell.colKey}
                          onMouseEnter={() =>
                            setHoveredCell({
                              row: row.feature,
                              col: cell.colLabel,
                              value: cell.value.toFixed(2),
                            })
                          }
                          onMouseLeave={() => setHoveredCell(null)}
                          title={`${row.feature} vs ${cell.colLabel}: r = ${cell.value.toFixed(2)}`}
                          className={`flex h-9 cursor-default items-center justify-center rounded-md font-mono-num text-[11px] font-bold transition-transform hover:scale-105 ${getHeatmapColor(
                            cell.value,
                            isDark
                          )}`}
                        >
                          {cell.value.toFixed(2)}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                {/* Color Legend */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>Negative Correlation (-1.0)</span>
                  <div className="flex items-center gap-1">
                    <span className="h-3 w-6 rounded bg-violet-600" />
                    <span className="h-3 w-6 rounded bg-violet-300" />
                    <span className="h-3 w-6 rounded bg-slate-200 dark:bg-slate-800" />
                    <span className="h-3 w-6 rounded bg-blue-300" />
                    <span className="h-3 w-6 rounded bg-blue-600" />
                  </div>
                  <span>Strong Positive (+1.0)</span>
                </div>
              </div>
            </div>
          </ChartCard>
        </div>
      </div>

      {/* Row 4: Graph 7 & Graph 8 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* GRAPH 7: Actual vs Predicted Price with diagonal reference line */}
        <ChartCard
          title="7. Actual vs Predicted Price"
          subtitle="Comparing synthetic ground-truth values against simulated MLR predictions along the y = x identity line."
          badge="Regression Fit"
          isDark={isDark}
        >
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                margin={{ top: 10, right: 16, left: 6, bottom: 26 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                  type="number"
                  dataKey="price"
                  name="Actual Price"
                  domain={[
                    actualVsPredictedBounds[0].price,
                    actualVsPredictedBounds[1].price,
                  ]}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  label={{
                    value: 'Actual Price (Lakhs)',
                    position: 'insideBottom',
                    offset: -16,
                    fill: axisColor,
                    fontSize: 11,
                  }}
                />
                <YAxis
                  type="number"
                  domain={[
                    actualVsPredictedBounds[0].price,
                    actualVsPredictedBounds[1].price,
                  ]}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  label={{
                    value: 'Predicted Price (Lakhs)',
                    angle: -90,
                    position: 'insideLeft',
                    fill: axisColor,
                    fontSize: 11,
                  }}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(val, name) => [`₹${val} Lakhs`, name]}
                />
                <Legend verticalAlign="top" height={28} />
                <Scatter
                  name="Actual vs Predicted"
                  data={filteredRecords}
                  dataKey="predictedPrice"
                  fill="#3b82f6"
                  fillOpacity={0.72}
                />
                <Line
                  name="Ideal Prediction (y = x)"
                  data={actualVsPredictedBounds}
                  dataKey="ideal"
                  stroke="#10b981"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                  activeDot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* GRAPH 8: Residual Analysis with horizontal zero-reference line */}
        <ChartCard
          title="8. Residual Analysis"
          subtitle="Residuals (Actual − Predicted) plotted against predicted prices to inspect homoscedasticity around y = 0."
          badge="Residual Plot"
          isDark={isDark}
        >
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 16, left: 6, bottom: 26 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                  type="number"
                  dataKey="predictedPrice"
                  name="Predicted Price"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  label={{
                    value: 'Predicted Price (Lakhs)',
                    position: 'insideBottom',
                    offset: -16,
                    fill: axisColor,
                    fontSize: 11,
                  }}
                />
                <YAxis
                  type="number"
                  dataKey="residual"
                  name="Residual"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  label={{
                    value: 'Residual Error (Lakhs)',
                    angle: -90,
                    position: 'insideLeft',
                    fill: axisColor,
                    fontSize: 11,
                  }}
                />
                <ZAxis range={[36, 36]} />
                <ReferenceLine
                  y={0}
                  stroke="#f43f5e"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  label={{
                    value: 'Zero Error (y = 0)',
                    position: 'insideTopRight',
                    fill: '#f43f5e',
                    fontSize: 11,
                  }}
                />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={tooltipStyle}
                  formatter={(val, name) => [`₹${val} Lakhs`, name]}
                />
                <Legend verticalAlign="top" height={28} />
                <Scatter
                  name="Prediction Residuals"
                  data={filteredRecords}
                  fill="#8b5cf6"
                  fillOpacity={0.75}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
