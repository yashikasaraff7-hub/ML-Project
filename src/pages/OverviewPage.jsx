import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  IndianRupee,
  Maximize2,
  Target,
  Activity,
  TrendingUp,
  Calculator,
  Database,
  BarChart3,
  MapPin,
  GitCompare,
  ArrowRight,
  Cpu,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import KpiCard from '../components/common/KpiCard';
import ChartCard from '../components/common/ChartCard';
import PageHeader from '../components/common/PageHeader';
import {
  DATASET_SUMMARY,
  DEMO_MODEL_METRICS,
  getLocalityAnalytics,
} from '../data/mumbaiHousingData';
import {
  formatLakhsToDisplay,
  formatLakhsExact,
  formatArea,
} from '../utils/formatters';

const PRESET_SCENARIOS = [
  {
    name: 'Bandra Sea-View 3 BHK',
    tag: 'Ultra-Prime',
    input: {
      locality: 'Bandra',
      carpetArea: 1380,
      buildingAge: 4,
      floor: 14,
      bedrooms: 3,
      bathrooms: 3,
      parking: true,
      lift: true,
      gym: true,
    },
  },
  {
    name: 'Powai Lakefront 2 BHK',
    tag: 'Tech Corridor',
    input: {
      locality: 'Powai',
      carpetArea: 960,
      buildingAge: 6,
      floor: 11,
      bedrooms: 2,
      bathrooms: 2,
      parking: true,
      lift: true,
      gym: true,
    },
  },
  {
    name: 'Thane Township 2 BHK',
    tag: 'Growth Value',
    input: {
      locality: 'Thane',
      carpetArea: 840,
      buildingAge: 3,
      floor: 16,
      bedrooms: 2,
      bathrooms: 2,
      parking: true,
      lift: true,
      gym: false,
    },
  },
];

export default function OverviewPage({
  onNavigate,
  onRunPresetPrediction,
  isDark,
}) {
  const localityStats = useMemo(() => getLocalityAnalytics(), []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Executive Analytics Overview"
        subtitle="AI-Powered Real Estate Price Prediction System — Interactive Multiple Linear Regression analytics across 7 key Mumbai micro-markets."
        badge="Frontend Demo • Synthetic Data"
        isDark={isDark}
        rightContent={
          <button
            type="button"
            onClick={() => onNavigate('prediction')}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:brightness-110"
          >
            <Calculator className="h-4 w-4" />
            Predict House Price
          </button>
        }
      />

      {/* Hero Glassmorphic Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="glass-navy relative overflow-hidden rounded-3xl p-6 text-white shadow-2xl shadow-slate-950/30 sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-violet-600/20 blur-3xl" />

        <div className="relative grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300">
              <Cpu className="h-3.5 w-3.5" />
              Multiple Linear Regression Architecture • Ready for Python Joblib API
            </div>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Mumbai Residential Valuation Intelligence
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300">
              Explore simulated property valuations, inspect 210 synthetic Mumbai listings, analyze 8 core ML diagnostics, and benchmark locality pricing tiers across Bandra, Dadar, Powai, Andheri, Borivali, Thane, and Navi Mumbai.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('prediction')}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-900 shadow-md transition hover:bg-blue-50"
              >
                <Sparkles className="h-4 w-4 text-violet-600" />
                Launch Estimator
              </button>
              <button
                type="button"
                onClick={() => onNavigate('analysis')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600/80 bg-slate-800/70 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-blue-400/60 hover:bg-slate-800"
              >
                <BarChart3 className="h-4 w-4 text-blue-400" />
                View 8 ML Graphs
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dataset')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-transparent px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white"
              >
                <Database className="h-4 w-4" />
                Dataset Explorer
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                Quick-Try Demo Scenarios
              </p>
              <div className="mt-3 space-y-2.5">
                {PRESET_SCENARIOS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => onRunPresetPrediction(preset.input)}
                    className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-slate-900/60 px-3.5 py-2.5 text-left transition hover:border-blue-400/60 hover:bg-slate-900/90"
                  >
                    <div>
                      <p className="text-xs font-semibold text-white">
                        {preset.name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {preset.input.carpetArea} sq.ft. • Floor {preset.input.floor} •{' '}
                        {preset.tag}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-blue-400" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 6 Required Dashboard KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <KpiCard
          title="Total Properties Analysed"
          value={DATASET_SUMMARY.totalRecords.toLocaleString('en-IN')}
          subtext={`${DATASET_SUMMARY.trainCount} Train / ${DATASET_SUMMARY.testCount} Test (Synthetic Sample)`}
          icon={Building2}
          accent="blue"
          badgeText="Synthetic Demo"
          isDark={isDark}
          delay={0.03}
          onClick={() => onNavigate('dataset')}
        />
        <KpiCard
          title="Average Property Price"
          value={formatLakhsToDisplay(DATASET_SUMMARY.avgPriceLakhs)}
          subtext={`${formatLakhsExact(DATASET_SUMMARY.avgPriceLakhs)} across 7 localities`}
          icon={IndianRupee}
          accent="violet"
          badgeText="Demo Mean"
          isDark={isDark}
          delay={0.06}
          onClick={() => onNavigate('localities')}
        />
        <KpiCard
          title="Average Carpet Area"
          value={formatArea(DATASET_SUMMARY.avgCarpetArea)}
          subtext="Spanning 1 BHK to 4 BHK layouts"
          icon={Maximize2}
          accent="cyan"
          badgeText="Demo Mean"
          isDark={isDark}
          delay={0.09}
          onClick={() => onNavigate('analysis')}
        />
        <KpiCard
          title="Model R² Score"
          value={DEMO_MODEL_METRICS.r2.toFixed(3)}
          subtext="Illustrative variance explained (20% test split)"
          icon={Target}
          accent="emerald"
          badgeText="Illustrative Metric"
          isDark={isDark}
          delay={0.12}
          onClick={() => onNavigate('performance')}
        />
        <KpiCard
          title="Model MAE"
          value={`₹${DEMO_MODEL_METRICS.mae} L`}
          subtext="Mean Absolute Error on synthetic test set"
          icon={Activity}
          accent="blue"
          badgeText="Illustrative Metric"
          isDark={isDark}
          delay={0.15}
          onClick={() => onNavigate('performance')}
        />
        <KpiCard
          title="Model RMSE"
          value={`₹${DEMO_MODEL_METRICS.rmse} L`}
          subtext="Root Mean Squared Error on synthetic test set"
          icon={TrendingUp}
          accent="violet"
          badgeText="Illustrative Metric"
          isDark={isDark}
          delay={0.18}
          onClick={() => onNavigate('performance')}
        />
      </div>

      {/* Overview Chart + Quick Module Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ChartCard
            title="Average Property Price by Locality"
            subtitle="Illustrative synthetic mean valuation (in Lakhs) across the 7 covered Mumbai micro-markets."
            badge="Demo Snapshot"
            isDark={isDark}
            action={
              <button
                type="button"
                onClick={() => onNavigate('localities')}
                className="text-xs font-semibold text-blue-500 hover:text-blue-400"
              >
                Full Locality Insights →
              </button>
            }
          >
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={localityStats}
                  margin={{ top: 10, right: 16, left: 6, bottom: 20 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? '#1e293b' : '#e2e8f0'}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="locality"
                    tick={{
                      fill: isDark ? '#94a3b8' : '#475569',
                      fontSize: 12,
                    }}
                    axisLine={{ stroke: isDark ? '#334155' : '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{
                      fill: isDark ? '#94a3b8' : '#475569',
                      fontSize: 12,
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${v}L`}
                  />
                  <Tooltip
                    cursor={{ fill: isDark ? 'rgba(59,130,246,0.08)' : 'rgba(59,130,246,0.06)' }}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                    formatter={(value) => [`₹${value} Lakhs`, 'Avg Price (Demo)']}
                  />
                  <Bar dataKey="avgPrice" radius={[8, 8, 0, 0]} maxBarSize={48}>
                    {localityStats.map((entry) => (
                      <Cell key={entry.locality} fill={entry.badgeColor} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <div className="lg:col-span-5">
          <ChartCard
            title="Platform Modules"
            subtitle="Jump directly to any interactive analytics or machine learning module."
            isDark={isDark}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {[
                {
                  page: 'prediction',
                  title: 'Price Prediction Engine',
                  desc: 'Simulate house prices with custom locality, area & amenities.',
                  icon: Calculator,
                  color: 'text-blue-500 bg-blue-500/10',
                },
                {
                  page: 'analysis',
                  title: 'Exploratory Data Analysis',
                  desc: '8 interactive Recharts graphs including correlation heatmap.',
                  icon: BarChart3,
                  color: 'text-violet-500 bg-violet-500/10',
                },
                {
                  page: 'comparison',
                  title: 'Property Comparison',
                  desc: 'Compare up to 3 Mumbai residences side-by-side visually.',
                  icon: GitCompare,
                  color: 'text-cyan-500 bg-cyan-500/10',
                },
                {
                  page: 'localities',
                  title: 'Locality Benchmarking',
                  desc: 'Inspect highest/lowest markets & ₹/sq.ft. benchmarks.',
                  icon: MapPin,
                  color: 'text-emerald-500 bg-emerald-500/10',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.page}
                    type="button"
                    onClick={() => onNavigate(item.page)}
                    className={`group flex items-center gap-3.5 rounded-xl border p-3.5 text-left transition ${
                      isDark
                        ? 'border-slate-800 bg-slate-950/50 hover:border-blue-500/50 hover:bg-slate-800/60'
                        : 'border-slate-200/80 bg-slate-50/70 hover:border-blue-300 hover:bg-blue-50/40'
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-bold ${
                          isDark ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p
                        className={`truncate text-xs ${
                          isDark ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        {item.desc}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-blue-500" />
                  </button>
                );
              })}
            </div>
          </ChartCard>
        </div>
      </div>
    </div>
  );
}
