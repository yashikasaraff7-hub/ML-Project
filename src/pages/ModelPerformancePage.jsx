import React, { useMemo } from 'react';
import {
  Target,
  Activity,
  TrendingUp,
  Sigma,
  AlertCircle,
  Split,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  ScatterChart,
  Scatter,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import PageHeader from '../components/common/PageHeader';
import KpiCard from '../components/common/KpiCard';
import ChartCard from '../components/common/ChartCard';
import {
  TEST_PROPERTIES,
  TRAIN_PROPERTIES,
  DEMO_MODEL_METRICS,
  buildErrorDistribution,
} from '../data/mumbaiHousingData';
import { MLR_WEIGHTS } from '../services/predictionService';

export default function ModelPerformancePage({ isDark }) {
  const errorDistribution = useMemo(
    () => buildErrorDistribution(TEST_PROPERTIES),
    []
  );

  const splitData = [
    {
      name: 'Training Set (80%)',
      count: TRAIN_PROPERTIES.length,
      pct: 80,
      color: '#3b82f6',
    },
    {
      name: 'Testing Set (20%)',
      count: TEST_PROPERTIES.length,
      pct: 20,
      color: '#8b5cf6',
    },
  ];

  const actualVsPredLine = useMemo(() => {
    const maxVal = Math.max(
      ...TEST_PROPERTIES.map((r) => Math.max(r.price, r.predictedPrice))
    );
    const minVal = Math.min(
      ...TEST_PROPERTIES.map((r) => Math.min(r.price, r.predictedPrice))
    );
    const lo = Math.max(0, Math.floor(minVal / 20) * 20);
    const hi = Math.ceil(maxVal / 50) * 50;
    return [
      { price: lo, ideal: lo },
      { price: hi, ideal: hi },
    ];
  }, []);

  const axisColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const tooltipStyle = {
    backgroundColor: '#0f172a',
    borderColor: '#334155',
    borderRadius: '12px',
    color: '#f8fafc',
    fontSize: '12px',
  };

  const coefficientRows = [
    { feature: 'Bedrooms (BHK)', weight: `+₹${MLR_WEIGHTS.bedrooms} L / room`, impact: 'Positive' },
    { feature: 'Bathrooms', weight: `+₹${MLR_WEIGHTS.bathrooms} L / bath`, impact: 'Positive' },
    { feature: 'Floor Number', weight: `+₹${MLR_WEIGHTS.floor} L / floor`, impact: 'Positive' },
    { feature: 'Parking Availability', weight: `+₹${MLR_WEIGHTS.parking} L`, impact: 'Positive' },
    { feature: 'Lift Availability', weight: `+₹${MLR_WEIGHTS.lift} L`, impact: 'Positive' },
    { feature: 'Gym Availability', weight: `+₹${MLR_WEIGHTS.gym} L`, impact: 'Positive' },
    {
      feature: 'Building Age',
      weight: `-₹${MLR_WEIGHTS.buildingAgePenalty} L / year`,
      impact: 'Depreciation',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Model Performance Dashboard"
        subtitle="Evaluation metrics, error diagnostics, residual spread, and 80:20 dataset split analysis for the Multiple Linear Regression model."
        badge="Illustrative Demo Metrics"
        isDark={isDark}
      />

      {/* Explicit Demo vs Live ML Distinction */}
      <div
        className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-start ${
          isDark
            ? 'border-blue-500/30 bg-blue-500/10 text-blue-100'
            : 'border-blue-200 bg-blue-50 text-slate-800'
        }`}
      >
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-blue-500" />
        <div className="text-xs leading-relaxed sm:text-sm">
          <p className="font-bold">
            Demo Simulation Metrics vs. Production Scikit-learn Evaluation
          </p>
          <p className={isDark ? 'text-slate-300' : 'text-slate-600'}>
            The metrics below (MAE, MSE, RMSE, R²) are computed client-side on the{' '}
            <strong>42-record synthetic test split (20%)</strong> to illustrate how a trained Multiple Linear Regression pipeline is benchmarked. When connected to your Python Scikit-learn + Joblib backend, this dashboard will display live cross-validated test metrics from real Mumbai transaction data.
          </p>
        </div>
      </div>

      {/* 4 Required Evaluation Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="MAE (Mean Absolute Error)"
          value={`₹${DEMO_MODEL_METRICS.mae} L`}
          subtext="Average absolute price deviation (Demo)"
          icon={Activity}
          accent="blue"
          badgeText="Demo Test Split"
          isDark={isDark}
        />
        <KpiCard
          title="MSE (Mean Squared Error)"
          value={`${DEMO_MODEL_METRICS.mse} L²`}
          subtext="Squared error penalizing large outliers (Demo)"
          icon={Sigma}
          accent="violet"
          badgeText="Demo Test Split"
          isDark={isDark}
        />
        <KpiCard
          title="RMSE (Root Mean Squared Error)"
          value={`₹${DEMO_MODEL_METRICS.rmse} L`}
          subtext="Standard error magnitude in Lakhs (Demo)"
          icon={TrendingUp}
          accent="cyan"
          badgeText="Demo Test Split"
          isDark={isDark}
        />
        <KpiCard
          title="R² Score (Coefficient of Determination)"
          value={DEMO_MODEL_METRICS.r2.toFixed(3)}
          subtext={`${(DEMO_MODEL_METRICS.r2 * 100).toFixed(1)}% variance explained (Demo)`}
          icon={Target}
          accent="emerald"
          badgeText="Demo Test Split"
          isDark={isDark}
        />
      </div>

      {/* Model Performance Summary + 80:20 Train-Test Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ChartCard
            title="Model Performance Summary & Feature Weights"
            subtitle="Interpreting Multiple Linear Regression accuracy and illustrative feature coefficients."
            badge="OLS Summary"
            isDark={isDark}
          >
            <p
              className={`mb-4 text-xs leading-relaxed sm:text-sm ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              On the illustrative 20% hold-out test split ({TEST_PROPERTIES.length}{' '}
              synthetic Mumbai properties), the simulated Multiple Linear Regression estimator achieves an{' '}
              <strong className="text-emerald-500">
                R² of {DEMO_MODEL_METRICS.r2.toFixed(3)}
              </strong>{' '}
              with an average absolute deviation (MAE) of{' '}
              <strong className="text-blue-500">
                ₹{DEMO_MODEL_METRICS.mae} Lakhs
              </strong>
              . Carpet area and locality micro-market rates dominate price variance, while building age applies a steady linear depreciation factor.
            </p>

            <div className="overflow-hidden rounded-xl border border-slate-200/70 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead
                  className={
                    isDark
                      ? 'bg-slate-950/70 text-slate-400'
                      : 'bg-slate-50 text-slate-600'
                  }
                >
                  <tr>
                    <th className="px-3.5 py-2.5 font-bold uppercase">Feature</th>
                    <th className="px-3.5 py-2.5 font-bold uppercase">
                      Demo Weight (β)
                    </th>
                    <th className="px-3.5 py-2.5 font-bold uppercase">Effect</th>
                  </tr>
                </thead>
                <tbody
                  className={`divide-y ${
                    isDark ? 'divide-slate-800' : 'divide-slate-100'
                  }`}
                >
                  {coefficientRows.map((row) => (
                    <tr key={row.feature}>
                      <td
                        className={`px-3.5 py-2 font-semibold ${
                          isDark ? 'text-slate-200' : 'text-slate-800'
                        }`}
                      >
                        {row.feature}
                      </td>
                      <td className="px-3.5 py-2 font-mono-num font-bold text-blue-500">
                        {row.weight}
                      </td>
                      <td className="px-3.5 py-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            row.impact === 'Positive'
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : 'bg-rose-500/15 text-rose-500'
                          }`}
                        >
                          {row.impact}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ChartCard>
        </div>

        {/* 80:20 Train-Test Split Visualization */}
        <div className="lg:col-span-5">
          <ChartCard
            title="Training & Testing Dataset Split (80:20)"
            subtitle="Partitioning 210 synthetic records into Train (168) and unseen Test (42) folds."
            badge="80:20 Split"
            isDark={isDark}
          >
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={splitData}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={88}
                    paddingAngle={4}
                  >
                    {splitData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(val, name) => [`${val} Records`, name]}
                  />
                  <Legend verticalAlign="bottom" height={32} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <div
                className={`rounded-xl border p-3 ${
                  isDark
                    ? 'border-slate-800 bg-slate-950/60'
                    : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-blue-500">
                  <Split className="h-3.5 w-3.5" />
                  Training (80%)
                </div>
                <p
                  className={`mt-1 font-mono-num text-xl font-extrabold ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {TRAIN_PROPERTIES.length}
                </p>
                <p className="text-[11px] text-slate-400">Used to fit β slopes</p>
              </div>
              <div
                className={`rounded-xl border p-3 ${
                  isDark
                    ? 'border-slate-800 bg-slate-950/60'
                    : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-violet-500">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Testing (20%)
                </div>
                <p
                  className={`mt-1 font-mono-num text-xl font-extrabold ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {TEST_PROPERTIES.length}
                </p>
                <p className="text-[11px] text-slate-400">Held out for evaluation</p>
              </div>
            </div>
          </ChartCard>
        </div>
      </div>

      {/* Actual vs Predicted & Residual Plot (on Test Set) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Actual vs Predicted Price (Test Split)"
          subtitle="Evaluation on the 20% unseen test records against the y = x reference line."
          badge="42 Test Points"
          isDark={isDark}
        >
          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart margin={{ top: 10, right: 16, left: 6, bottom: 26 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                  type="number"
                  dataKey="price"
                  domain={[actualVsPredLine[0].price, actualVsPredLine[1].price]}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  label={{
                    value: 'Actual Test Price (Lakhs)',
                    position: 'insideBottom',
                    offset: -16,
                    fill: axisColor,
                    fontSize: 11,
                  }}
                />
                <YAxis
                  type="number"
                  domain={[actualVsPredLine[0].price, actualVsPredLine[1].price]}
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
                  name="Test Set Predictions"
                  data={TEST_PROPERTIES}
                  dataKey="predictedPrice"
                  fill="#3b82f6"
                />
                <Line
                  name="Ideal Fit (y = x)"
                  data={actualVsPredLine}
                  dataKey="ideal"
                  stroke="#10b981"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Residual Plot (Test Split)"
          subtitle="Prediction residuals (Actual − Predicted) centered around zero error line."
          badge="Zero-Line Check"
          isDark={isDark}
        >
          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 16, left: 6, bottom: 26 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                  type="number"
                  dataKey="predictedPrice"
                  name="Predicted Price"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  label={{
                    value: 'Predicted Test Price (Lakhs)',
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
                <ZAxis range={[45, 45]} />
                <ReferenceLine
                  y={0}
                  stroke="#f43f5e"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(val, name) => [`₹${val} Lakhs`, name]}
                />
                <Legend verticalAlign="top" height={28} />
                <Scatter
                  name="Test Residuals"
                  data={TEST_PROPERTIES}
                  fill="#8b5cf6"
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Error Distribution + Linear Regression Explanation Card */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ChartCard
            title="Error Distribution Chart"
            subtitle="Histogram of residual prediction errors on the test split (centered near zero)."
            badge="Normality Check"
            isDark={isDark}
          >
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={errorDistribution}
                  margin={{ top: 10, right: 16, left: 6, bottom: 26 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="range"
                    tick={{ fill: axisColor, fontSize: 10 }}
                    label={{
                      value: 'Residual Error Bucket (Lakhs)',
                      position: 'insideBottom',
                      offset: -16,
                      fill: axisColor,
                      fontSize: 11,
                    }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: axisColor, fontSize: 11 }}
                    label={{
                      value: 'Test Properties',
                      angle: -90,
                      position: 'insideLeft',
                      fill: axisColor,
                      fontSize: 11,
                    }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(val) => [`${val} Properties`, 'Frequency']}
                  />
                  <Legend verticalAlign="top" height={28} />
                  <Bar
                    name="Test Error Frequency"
                    dataKey="count"
                    fill="#0ea5e9"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <div className="lg:col-span-6">
          <ChartCard
            title="Multiple Linear Regression Explainer"
            subtitle="Mathematical foundation & Scikit-learn model intuition."
            badge="ML Theory"
            isDark={isDark}
          >
            <div className="space-y-4">
              <div
                className={`rounded-xl border p-4 ${
                  isDark
                    ? 'border-slate-800 bg-slate-950/70'
                    : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-500">
                  <BookOpen className="h-4 w-4" />
                  Regression Equation
                </div>
                <p
                  className={`mt-2 font-mono-num text-xs leading-relaxed sm:text-sm ${
                    isDark ? 'text-slate-200' : 'text-slate-800'
                  }`}
                >
                  ŷ = β₀ + β₁(Area) + β₂(BHK) + β₃(Bath) + β₄(Floor) + β₅(Amenities) − β₆(Age) + Σγᵢ(Localityᵢ)
                </p>
              </div>

              <div
                className={`space-y-2.5 text-xs leading-relaxed sm:text-sm ${
                  isDark ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                <p>
                  <strong className={isDark ? 'text-white' : 'text-slate-900'}>
                    How it works:
                  </strong>{' '}
                  Multiple Linear Regression fits an optimal hyperplane by minimizing the Residual Sum of Squares (OLS) between actual market prices and linear feature combinations.
                </p>
                <p>
                  <strong className={isDark ? 'text-white' : 'text-slate-900'}>
                    Why it fits this problem:
                  </strong>{' '}
                  Real estate pricing is highly interpretable—each additional square foot, floor elevation, or amenity contributes an explainable rupee premium, making coefficients transparent to buyers and analysts.
                </p>
              </div>
            </div>
          </ChartCard>
        </div>
      </div>
    </div>
  );
}
