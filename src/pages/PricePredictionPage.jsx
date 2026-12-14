import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calculator,
  Sparkles,
  MapPin,
  Maximize2,
  Calendar,
  Layers,
  BedDouble,
  Bath,
  Car,
  ArrowUpDown,
  Dumbbell,
  AlertTriangle,
  CheckCircle2,
  GitCompare,
  RotateCcw,
  Loader2,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  ReferenceLine,
} from 'recharts';
import PageHeader from '../components/common/PageHeader';
import ChartCard from '../components/common/ChartCard';
import {
  LOCALITIES,
  LOCALITY_PROFILES,
  predictHousePrice,
} from '../services/predictionService';
import {
  formatLakhsToDisplay,
  formatLakhsExact,
  formatINRFull,
  formatArea,
} from '../utils/formatters';

const DEFAULT_FORM = {
  locality: 'Andheri',
  carpetArea: 950,
  buildingAge: 5,
  floor: 8,
  bedrooms: 2,
  bathrooms: 2,
  parking: true,
  lift: true,
  gym: false,
};

export default function PricePredictionPage({
  initialInput,
  onAddPredictedToComparison,
  isDark,
}) {
  const [form, setForm] = useState(initialInput || DEFAULT_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [addedToCompare, setAddedToCompare] = useState(false);

  useEffect(() => {
    if (initialInput) {
      setForm(initialInput);
      runPrediction(initialInput);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialInput]);

  function validate(values) {
    const nextErrors = {};
    const area = Number(values.carpetArea);
    const age = Number(values.buildingAge);
    const floor = Number(values.floor);
    const beds = Number(values.bedrooms);
    const baths = Number(values.bathrooms);

    if (!values.locality) nextErrors.locality = 'Please select a Mumbai locality.';
    if (!values.carpetArea || Number.isNaN(area) || area < 250 || area > 5000) {
      nextErrors.carpetArea = 'Enter a valid carpet area between 250 and 5,000 sq. ft.';
    }
    if (
      values.buildingAge === '' ||
      Number.isNaN(age) ||
      age < 0 ||
      age > 60
    ) {
      nextErrors.buildingAge = 'Building age must be between 0 and 60 years.';
    }
    if (values.floor === '' || Number.isNaN(floor) || floor < 0 || floor > 70) {
      nextErrors.floor = 'Floor number must be between 0 (Ground) and 70.';
    }
    if (Number.isNaN(beds) || beds < 1 || beds > 5) {
      nextErrors.bedrooms = 'Select between 1 and 5 bedrooms.';
    }
    if (Number.isNaN(baths) || baths < 1 || baths > 6) {
      nextErrors.bathrooms = 'Select between 1 and 6 bathrooms.';
    }
    return nextErrors;
  }

  async function runPrediction(payload) {
    const validationErrors = validate(payload);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);
    setAddedToCompare(false);
    try {
      const prediction = await predictHousePrice(payload);
      setResult(prediction);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    runPrediction(form);
  }

  function handleReset() {
    setForm(DEFAULT_FORM);
    setErrors({});
    setResult(null);
    setAddedToCompare(false);
  }

  function handleSendToCompare() {
    if (!result || !onAddPredictedToComparison) return;
    const customProperty = {
      id: `PRED-${Date.now().toString().slice(-4)}`,
      title: `Predicted ${result.inputSnapshot.bedrooms} BHK in ${result.inputSnapshot.locality}`,
      locality: result.inputSnapshot.locality,
      carpetArea: Number(result.inputSnapshot.carpetArea),
      buildingAge: Number(result.inputSnapshot.buildingAge),
      floor: Number(result.inputSnapshot.floor),
      bedrooms: Number(result.inputSnapshot.bedrooms),
      bathrooms: Number(result.inputSnapshot.bathrooms),
      parking: Boolean(result.inputSnapshot.parking),
      lift: Boolean(result.inputSnapshot.lift),
      gym: Boolean(result.inputSnapshot.gym),
      price: result.estimatedPriceLakhs,
      predictedPrice: result.estimatedPriceLakhs,
      pricePerSqFt: result.pricePerSqFt,
      isCustomPrediction: true,
    };
    onAddPredictedToComparison(customProperty);
    setAddedToCompare(true);
  }

  const localityInfo = LOCALITY_PROFILES[form.locality] || LOCALITY_PROFILES.Andheri;

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI House Price Predictor"
        subtitle="Configure property attributes below to simulate an illustrative Multiple Linear Regression price valuation for Mumbai real estate."
        badge="Simulated Demo Prediction • Not Live ML"
        isDark={isDark}
      />

      {/* Explicit Demo Notice Banner */}
      <div
        className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-xs sm:text-sm ${
          isDark
            ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
            : 'border-amber-200 bg-amber-50 text-amber-900'
        }`}
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
        <p>
          <span className="font-bold">Illustrative Simulation Notice:</span>{' '}
          Predictions are computed client-side using simulated Multiple Linear Regression weights for demonstration only—not a live Python Scikit-learn/Joblib backend output.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Prediction Input Form */}
        <div className="xl:col-span-5">
          <ChartCard
            title="Property Configuration"
            subtitle="Enter Mumbai apartment specifications and building amenities."
            isDark={isDark}
            action={
              <button
                type="button"
                onClick={handleReset}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  isDark
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            }
          >
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Locality Dropdown */}
              <div>
                <label
                  htmlFor="locality"
                  className={`mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wider ${
                    isDark ? 'text-slate-300' : 'text-slate-700'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-blue-500" />
                    Locality
                  </span>
                  <span className="font-normal normal-case text-blue-500">
                    {localityInfo.tier}
                  </span>
                </label>
                <select
                  id="locality"
                  value={form.locality}
                  onChange={(e) => setForm({ ...form, locality: e.target.value })}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-medium transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                    isDark
                      ? 'border-slate-700 bg-slate-950 text-white'
                      : 'border-slate-300 bg-slate-50 text-slate-900'
                  }`}
                >
                  {LOCALITIES.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc} ({LOCALITY_PROFILES[loc].zone})
                    </option>
                  ))}
                </select>
                {errors.locality && (
                  <p className="mt-1 text-xs text-rose-500">{errors.locality}</p>
                )}
              </div>

              {/* Carpet Area */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="carpetArea"
                    className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
                      isDark ? 'text-slate-300' : 'text-slate-700'
                    }`}
                  >
                    <Maximize2 className="h-3.5 w-3.5 text-violet-500" />
                    Carpet Area (sq. ft.)
                  </label>
                  <span className="font-mono-num text-xs font-semibold text-blue-500">
                    {form.carpetArea || 0} sq. ft.
                  </span>
                </div>
                <input
                  id="carpetArea"
                  type="number"
                  min={250}
                  max={5000}
                  value={form.carpetArea}
                  onChange={(e) =>
                    setForm({ ...form, carpetArea: e.target.value })
                  }
                  className={`w-full rounded-xl border px-3.5 py-2.5 font-mono-num text-sm font-medium transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                    errors.carpetArea
                      ? 'border-rose-500'
                      : isDark
                      ? 'border-slate-700 bg-slate-950 text-white'
                      : 'border-slate-300 bg-slate-50 text-slate-900'
                  }`}
                  placeholder="e.g. 950"
                />
                <input
                  type="range"
                  min={300}
                  max={3000}
                  step={25}
                  value={Math.min(3000, Math.max(300, Number(form.carpetArea) || 300))}
                  onChange={(e) =>
                    setForm({ ...form, carpetArea: Number(e.target.value) })
                  }
                  className="mt-2 h-1.5 w-full cursor-pointer accent-blue-600"
                />
                {errors.carpetArea && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-rose-500">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {errors.carpetArea}
                  </p>
                )}
              </div>

              {/* Building Age & Floor Number */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="buildingAge"
                    className={`mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
                      isDark ? 'text-slate-300' : 'text-slate-700'
                    }`}
                  >
                    <Calendar className="h-3.5 w-3.5 text-cyan-500" />
                    Building Age (yrs)
                  </label>
                  <input
                    id="buildingAge"
                    type="number"
                    min={0}
                    max={60}
                    value={form.buildingAge}
                    onChange={(e) =>
                      setForm({ ...form, buildingAge: e.target.value })
                    }
                    className={`w-full rounded-xl border px-3.5 py-2.5 font-mono-num text-sm font-medium transition focus:border-blue-500 focus:outline-none ${
                      errors.buildingAge
                        ? 'border-rose-500'
                        : isDark
                        ? 'border-slate-700 bg-slate-950 text-white'
                        : 'border-slate-300 bg-slate-50 text-slate-900'
                    }`}
                  />
                  {errors.buildingAge && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.buildingAge}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="floor"
                    className={`mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
                      isDark ? 'text-slate-300' : 'text-slate-700'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5 text-emerald-500" />
                    Floor Number
                  </label>
                  <input
                    id="floor"
                    type="number"
                    min={0}
                    max={70}
                    value={form.floor}
                    onChange={(e) => setForm({ ...form, floor: e.target.value })}
                    className={`w-full rounded-xl border px-3.5 py-2.5 font-mono-num text-sm font-medium transition focus:border-blue-500 focus:outline-none ${
                      errors.floor
                        ? 'border-rose-500'
                        : isDark
                        ? 'border-slate-700 bg-slate-950 text-white'
                        : 'border-slate-300 bg-slate-50 text-slate-900'
                    }`}
                  />
                  {errors.floor && (
                    <p className="mt-1 text-xs text-rose-500">{errors.floor}</p>
                  )}
                </div>
              </div>

              {/* Bedrooms & Bathrooms */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    className={`mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
                      isDark ? 'text-slate-300' : 'text-slate-700'
                    }`}
                  >
                    <BedDouble className="h-3.5 w-3.5 text-blue-500" />
                    Bedrooms (BHK)
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setForm({ ...form, bedrooms: num })}
                        className={`rounded-xl py-2 font-mono-num text-xs font-bold transition ${
                          Number(form.bedrooms) === num
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                            : isDark
                            ? 'border border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600'
                            : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    className={`mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
                      isDark ? 'text-slate-300' : 'text-slate-700'
                    }`}
                  >
                    <Bath className="h-3.5 w-3.5 text-violet-500" />
                    Bathrooms
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setForm({ ...form, bathrooms: num })}
                        className={`rounded-xl py-2 font-mono-num text-xs font-bold transition ${
                          Number(form.bathrooms) === num
                            ? 'bg-violet-600 text-white shadow-md shadow-violet-600/25'
                            : isDark
                            ? 'border border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600'
                            : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Amenities Toggles: Parking, Lift, Gym */}
              <div>
                <p
                  className={`mb-2 text-xs font-semibold uppercase tracking-wider ${
                    isDark ? 'text-slate-300' : 'text-slate-700'
                  }`}
                >
                  Building Amenities
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { key: 'parking', label: 'Parking', icon: Car },
                    { key: 'lift', label: 'Lift', icon: ArrowUpDown },
                    { key: 'gym', label: 'Gym', icon: Dumbbell },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = Boolean(form[item.key]);
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() =>
                          setForm({ ...form, [item.key]: !form[item.key] })
                        }
                        className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-xs font-semibold transition ${
                          active
                            ? isDark
                              ? 'border-blue-500/60 bg-blue-500/15 text-blue-300'
                              : 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm'
                            : isDark
                            ? 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
                            : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                        <span className="text-[10px] opacity-80">
                          {active ? 'Included' : 'No'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 py-4 text-sm font-extrabold tracking-wide text-white shadow-xl shadow-blue-600/30 transition hover:brightness-110 disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    RUNNING DEMO MLR INFERENCE...
                  </>
                ) : (
                  <>
                    <Calculator className="h-5 w-5" />
                    PREDICT HOUSE PRICE
                  </>
                )}
              </button>
            </form>
          </ChartCard>
        </div>

        {/* Right: Prediction Result Panel */}
        <div className="xl:col-span-7">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`flex min-h-[540px] flex-col items-center justify-center rounded-2xl border p-8 text-center ${
                  isDark
                    ? 'border-slate-800 bg-slate-900/90'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-lg shadow-blue-500/30">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
                <h3
                  className={`mt-5 font-display text-lg font-bold ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  Simulating Linear Regression Estimate...
                </h3>
                <p
                  className={`mt-1.5 max-w-sm text-sm ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Evaluating locality intercept, carpet area slope, floor factor, and age depreciation.
                </p>
              </motion.div>
            ) : result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                {/* Hero Valuation Card */}
                <div className="glass-navy relative overflow-hidden rounded-3xl p-6 text-white shadow-xl sm:p-7">
                  <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-blue-500/25 blur-3xl" />
                  <div className="relative flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/35 bg-violet-500/20 px-3 py-1 text-[11px] font-semibold text-violet-200">
                        <Sparkles className="h-3.5 w-3.5" />
                        Demo Prediction (Simulated MLR — Not Live ML Output)
                      </span>
                      <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-slate-400">
                        Estimated Property Price
                      </p>
                      <div className="mt-1 flex flex-wrap items-baseline gap-3">
                        <span className="font-mono-num text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                          {formatLakhsToDisplay(result.estimatedPriceLakhs)}
                        </span>
                        <span className="font-mono-num text-lg font-semibold text-blue-300">
                          ({formatLakhsExact(result.estimatedPriceLakhs)})
                        </span>
                      </div>
                      <p className="mt-1 font-mono-num text-xs text-slate-400">
                        Exact Rupee Equivalent: {formatINRFull(result.estimatedPriceLakhs)} •{' '}
                        ₹{result.pricePerSqFt.toLocaleString('en-IN')}/sq.ft.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleSendToCompare}
                      disabled={addedToCompare}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                        addedToCompare
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-white/10 text-white border border-white/20 hover:bg-white/20'
                      }`}
                    >
                      {addedToCompare ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          Added to Comparison
                        </>
                      ) : (
                        <>
                          <GitCompare className="h-4 w-4" />
                          Compare Property
                        </>
                      )}
                    </button>
                  </div>

                  {/* Illustrative Price Range */}
                  <div className="relative mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-blue-300">
                        Estimated Price Range (Illustrative ±7.5% Band)
                      </span>
                      <span className="font-mono-num font-bold text-white">
                        {formatLakhsToDisplay(result.minRangeLakhs)} —{' '}
                        {formatLakhsToDisplay(result.maxRangeLakhs)}
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div className="mx-auto h-full w-3/4 rounded-full bg-gradient-to-r from-blue-500 via-indigo-400 to-violet-500" />
                    </div>
                  </div>
                </div>

                {/* Selected Property Details + Price Breakdown */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <ChartCard
                      title="Selected Property Details"
                      subtitle="Input feature snapshot"
                      isDark={isDark}
                    >
                      <dl className="divide-y divide-slate-200/70 text-xs dark:divide-slate-800">
                        {[
                          ['Locality', result.inputSnapshot.locality],
                          ['Carpet Area', formatArea(result.inputSnapshot.carpetArea)],
                          ['Configuration', `${result.inputSnapshot.bedrooms} BHK, ${result.inputSnapshot.bathrooms} Bath`],
                          ['Floor Number', `Floor ${result.inputSnapshot.floor}`],
                          ['Building Age', `${result.inputSnapshot.buildingAge} Years`],
                          ['Parking', result.inputSnapshot.parking ? 'Available' : 'Not Included'],
                          ['Lift', result.inputSnapshot.lift ? 'Available' : 'Not Included'],
                          ['Gym', result.inputSnapshot.gym ? 'Available' : 'Not Included'],
                        ].map(([k, v]) => (
                          <div
                            key={k}
                            className={`flex items-center justify-between py-2.5 ${
                              isDark ? 'border-slate-800' : 'border-slate-100'
                            }`}
                          >
                            <dt className={isDark ? 'text-slate-400' : 'text-slate-500'}>
                              {k}
                            </dt>
                            <dd
                              className={`font-semibold ${
                                isDark ? 'text-white' : 'text-slate-900'
                              }`}
                            >
                              {v}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </ChartCard>
                  </div>

                  <div className="lg:col-span-7">
                    <ChartCard
                      title="Price Breakdown (Lakhs)"
                      subtitle="Feature-level contribution in the simulated linear model"
                      isDark={isDark}
                    >
                      <div className="h-[220px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={result.breakdown}
                            layout="vertical"
                            margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                          >
                            <XAxis
                              type="number"
                              tick={{
                                fill: isDark ? '#94a3b8' : '#475569',
                                fontSize: 11,
                              }}
                              tickFormatter={(v) => `₹${v}L`}
                            />
                            <YAxis
                              type="category"
                              dataKey="label"
                              width={140}
                              tick={{
                                fill: isDark ? '#cbd5e1' : '#334155',
                                fontSize: 11,
                              }}
                            />
                            <ReferenceLine x={0} stroke="#64748b" />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#0f172a',
                                borderColor: '#334155',
                                borderRadius: '12px',
                                color: '#f8fafc',
                                fontSize: '12px',
                              }}
                              formatter={(val) => [`₹${val} Lakhs`, 'Contribution']}
                            />
                            <Bar dataKey="valueLakhs" radius={[4, 4, 4, 4]} barSize={18}>
                              {result.breakdown.map((entry) => (
                                <Cell
                                  key={entry.label}
                                  fill={
                                    entry.valueLakhs < 0
                                      ? '#f43f5e'
                                      : entry.label.includes('Area')
                                      ? '#3b82f6'
                                      : '#8b5cf6'
                                  }
                                />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="mt-3 space-y-1.5">
                        {result.breakdown.map((b) => (
                          <div
                            key={b.label}
                            className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs ${
                              isDark ? 'bg-slate-950/60' : 'bg-slate-50'
                            }`}
                          >
                            <div>
                              <span
                                className={`font-semibold ${
                                  isDark ? 'text-slate-200' : 'text-slate-800'
                                }`}
                              >
                                {b.label}
                              </span>
                              <span
                                className={`ml-2 hidden text-[11px] sm:inline ${
                                  isDark ? 'text-slate-400' : 'text-slate-500'
                                }`}
                              >
                                ({b.detail})
                              </span>
                            </div>
                            <span
                              className={`font-mono-num font-bold ${
                                b.valueLakhs < 0
                                  ? 'text-rose-500'
                                  : 'text-emerald-500'
                              }`}
                            >
                              {b.valueLakhs >= 0 ? `+₹${b.valueLakhs}L` : `-₹${Math.abs(b.valueLakhs)}L`}
                            </span>
                          </div>
                        ))}
                      </div>
                    </ChartCard>
                  </div>
                </div>

                {/* Prediction Summary */}
                <ChartCard
                  title="Prediction Summary"
                  subtitle="Automated valuation explanation"
                  badge="Demo Output"
                  isDark={isDark}
                >
                  <p
                    className={`text-sm leading-relaxed ${
                      isDark ? 'text-slate-300' : 'text-slate-700'
                    }`}
                  >
                    {result.summary}
                  </p>
                </ChartCard>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`flex min-h-[540px] flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center ${
                  isDark
                    ? 'border-slate-700 bg-slate-900/50'
                    : 'border-slate-300 bg-white/80'
                }`}
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 to-violet-500/15 text-blue-500">
                  <Calculator className="h-8 w-8" />
                </div>
                <h3
                  className={`mt-5 font-display text-xl font-bold ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  Ready to Estimate Property Value
                </h3>
                <p
                  className={`mt-2 max-w-md text-sm ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Adjust the locality, carpet area, configuration, and amenities on the left, then click{' '}
                  <span className="font-semibold text-blue-500">
                    PREDICT HOUSE PRICE
                  </span>{' '}
                  to view the simulated valuation, confidence range, and feature breakdown.
                </p>
                <button
                  type="button"
                  onClick={() => runPrediction(form)}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-blue-500"
                >
                  <Sparkles className="h-4 w-4" />
                  Run Sample Prediction Now
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
