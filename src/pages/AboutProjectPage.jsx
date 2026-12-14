import React from 'react';
import {
  Cpu,
  Layers,
  Code2,
  CheckCircle2,
  ArrowRight,
  Calculator,
  Server,
  Target,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import ChartCard from '../components/common/ChartCard';
import {
  ML_WORKFLOW_STEPS,
  PYTHON_TECH_STACK,
} from '../data/mumbaiHousingData';

const EVALUATION_METRIC_DOCS = [
  {
    name: 'MAE (Mean Absolute Error)',
    formula: '(1/n) Σ |yᵢ − ŷᵢ|',
    desc: 'Measures average absolute difference between actual and predicted property prices in Lakhs. Easy to interpret directly in currency.',
  },
  {
    name: 'MSE (Mean Squared Error)',
    formula: '(1/n) Σ (yᵢ − ŷᵢ)²',
    desc: 'Squares residual errors prior to averaging, heavily penalizing large valuation misses and guiding OLS optimization.',
  },
  {
    name: 'RMSE (Root Mean Squared Error)',
    formula: '√MSE',
    desc: 'Brings MSE back into original price units (Lakhs), highlighting the standard deviation of prediction residuals.',
  },
  {
    name: 'R² Score (Coefficient of Determination)',
    formula: '1 − (SS_res / SS_tot)',
    desc: 'Indicates the proportion of total house price variance explained by the linear regression features (1.0 = perfect fit).',
  },
];

export default function AboutProjectPage({ onNavigate, isDark }) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="About Mumbai House Price Estimator"
        subtitle="System architecture, Multiple Linear Regression methodology, Python ML stack, and 9-stage pipeline documentation."
        badge="Project Documentation"
        isDark={isDark}
        rightContent={
          <button
            type="button"
            onClick={() => onNavigate('prediction')}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:brightness-110"
          >
            <Calculator className="h-4 w-4" />
            Try Price Predictor
          </button>
        }
      />

      {/* Executive Summary Banner */}
      <div className="glass-navy relative overflow-hidden rounded-3xl p-6 text-white shadow-xl sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300">
              <Cpu className="h-3.5 w-3.5" />
              Algorithm: Multiple Linear Regression (Supervised ML)
            </div>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight">
              Mumbai House Price Estimator
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              An AI-powered real estate analytics platform designed to estimate residential apartment prices across 7 prominent Mumbai localities. Built with a clean, decoupled React + Vite + Tailwind frontend that currently runs deterministic demo simulations and is engineered for seamless integration with a Python Scikit-learn & Joblib backend.
            </p>
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs">
              <p className="font-bold uppercase tracking-wider text-blue-300">
                Core Scope
              </p>
              <ul className="mt-2.5 space-y-2 text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  7 Mumbai Real Estate Localities
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  9-Feature Multiple Linear Regression
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  8 Interactive EDA & Diagnostic Charts
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Decoupled Service Layer for Python API
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* ML Tech Stack */}
      <ChartCard
        title="Machine Learning Implementation Stack"
        subtitle="Libraries powering the Python Multiple Linear Regression training & serialization pipeline."
        badge="Python Ecosystem"
        isDark={isDark}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PYTHON_TECH_STACK.map((lib) => (
            <div
              key={lib.name}
              className={`rounded-2xl border p-4 transition ${
                isDark
                  ? 'border-slate-800 bg-slate-950/60 hover:border-blue-500/50'
                  : 'border-slate-200 bg-slate-50/70 hover:border-blue-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-violet-500/20 text-blue-500">
                    <Code2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h4
                      className={`font-display text-sm font-bold ${
                        isDark ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {lib.name}
                    </h4>
                    <p className="text-[11px] font-semibold text-violet-500">
                      {lib.role}
                    </p>
                  </div>
                </div>
              </div>
              <p
                className={`mt-2.5 text-xs leading-relaxed ${
                  isDark ? 'text-slate-400' : 'text-slate-600'
                }`}
              >
                {lib.detail}
              </p>
            </div>
          ))}
        </div>
      </ChartCard>

      {/* 9-Step ML Workflow */}
      <ChartCard
        title="End-to-End Machine Learning Workflow (9 Stages)"
        subtitle="Structured supervised learning lifecycle from raw Mumbai listings to evaluated predictions."
        badge="ML Pipeline"
        isDark={isDark}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {ML_WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className={`relative rounded-2xl border p-4 ${
                isDark
                  ? 'border-slate-800 bg-slate-950/60'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 font-mono-num text-xs font-bold text-white">
                  {item.step}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    isDark
                      ? 'bg-slate-800 text-slate-300'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.tools}
                </span>
              </div>
              <h4
                className={`mt-3 font-display text-sm font-bold ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                {item.title}
              </h4>
              <p
                className={`mt-1.5 text-xs leading-relaxed ${
                  isDark ? 'text-slate-400' : 'text-slate-600'
                }`}
              >
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </ChartCard>

      {/* Evaluation Metrics + Future Integration Blueprint */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ChartCard
            title="Evaluation Metrics Explained"
            subtitle="Standard regression benchmarks used to validate model generalization."
            badge="Metrics"
            isDark={isDark}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {EVALUATION_METRIC_DOCS.map((metric) => (
                <div
                  key={metric.name}
                  className={`rounded-xl border p-4 ${
                    isDark
                      ? 'border-slate-800 bg-slate-950/60'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-500">
                    <Target className="h-4 w-4 shrink-0" />
                    <span>{metric.name}</span>
                  </div>
                  <p className="mt-1.5 font-mono-num text-xs font-semibold text-violet-500">
                    {metric.formula}
                  </p>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      isDark ? 'text-slate-400' : 'text-slate-600'
                    }`}
                  >
                    {metric.desc}
                  </p>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>

        <div className="lg:col-span-5">
          <ChartCard
            title="Future Backend Integration"
            subtitle="Connecting this React UI to a live Python ML API."
            badge="API Ready"
            isDark={isDark}
          >
            <div className="space-y-3 text-xs leading-relaxed">
              <div
                className={`rounded-xl border p-3.5 ${
                  isDark
                    ? 'border-slate-800 bg-slate-950/70 text-slate-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-emerald-500">
                  <Server className="h-4 w-4" />
                  <span>Drop-In Service Architecture</span>
                </div>
                <p className="mt-1.5">
                  All prediction calls are routed through{' '}
                  <code className="rounded bg-blue-500/15 px-1.5 py-0.5 font-mono-num text-blue-500">
                    src/services/predictionService.js
                  </code>
                  . To connect a live FastAPI or Flask server loading a{' '}
                  <code className="rounded bg-violet-500/15 px-1.5 py-0.5 font-mono-num text-violet-500">
                    joblib
                  </code>{' '}
                  model, swap the simulated function with a standard{' '}
                  <code className="font-mono-num">POST /api/predict</code> fetch request.
                </p>
              </div>

              <div
                className={`rounded-xl border p-3.5 font-mono-num text-[11px] ${
                  isDark
                    ? 'border-slate-800 bg-slate-950 text-blue-300'
                    : 'border-slate-200 bg-slate-900 text-blue-200'
                }`}
              >
                <p className="text-slate-400"># Future Python FastAPI endpoint</p>
                <p>model = joblib.load("mumbai_mlr.pkl")</p>
                <p>pred = model.predict(features_df)[0]</p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('performance')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-500 hover:text-blue-400"
              >
                <span>Inspect Model Performance Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </ChartCard>
        </div>
      </div>
    </div>
  );
}
