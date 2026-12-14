import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, AlertCircle, RotateCcw } from 'lucide-react';

export function DemoBadge({ label = 'Illustrative Demo', variant = 'blue', className = '' }) {
  const styles = {
    blue: 'bg-blue-500/10 text-blue-600 border-blue-500/25 dark-mode-badge-blue',
    violet: 'bg-violet-500/10 text-violet-600 border-violet-500/25',
    amber: 'bg-amber-500/10 text-amber-600 border-amber-500/25',
    emerald: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/25',
    navy: 'bg-white/10 text-blue-200 border-white/15',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border ${
        styles[variant] || styles.blue
      } ${className}`}
    >
      <Sparkles className="w-3 h-3 shrink-0" />
      {label}
    </span>
  );
}

export function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'blue',
  badge = 'Synthetic Demo',
  isDark = false,
  delay = 0,
}) {
  const accents = {
    blue: {
      iconBg: 'from-blue-600 to-indigo-600 shadow-blue-500/25',
      ring: 'group-hover:border-blue-500/40',
      tag: isDark ? 'bg-blue-500/15 text-blue-300 border-blue-400/25' : 'bg-blue-50 text-blue-700 border-blue-200/80',
    },
    violet: {
      iconBg: 'from-violet-600 to-purple-600 shadow-violet-500/25',
      ring: 'group-hover:border-violet-500/40',
      tag: isDark ? 'bg-violet-500/15 text-violet-300 border-violet-400/25' : 'bg-violet-50 text-violet-700 border-violet-200/80',
    },
    cyan: {
      iconBg: 'from-cyan-500 to-blue-600 shadow-cyan-500/25',
      ring: 'group-hover:border-cyan-500/40',
      tag: isDark ? 'bg-cyan-500/15 text-cyan-300 border-cyan-400/25' : 'bg-cyan-50 text-cyan-700 border-cyan-200/80',
    },
    emerald: {
      iconBg: 'from-emerald-500 to-teal-600 shadow-emerald-500/25',
      ring: 'group-hover:border-emerald-500/40',
      tag: isDark ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25' : 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    },
    indigo: {
      iconBg: 'from-indigo-500 to-violet-600 shadow-indigo-500/25',
      ring: 'group-hover:border-indigo-500/40',
      tag: isDark ? 'bg-indigo-500/15 text-indigo-300 border-indigo-400/25' : 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    },
    amber: {
      iconBg: 'from-amber-500 to-orange-600 shadow-amber-500/25',
      ring: 'group-hover:border-amber-500/40',
      tag: isDark ? 'bg-amber-500/15 text-amber-300 border-amber-400/25' : 'bg-amber-50 text-amber-700 border-amber-200/80',
    },
  };

  const a = accents[accent] || accents.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className={`group relative rounded-2xl p-5 border transition-all duration-200 ${a.ring} ${
        isDark
          ? 'bg-slate-900/75 border-slate-800/90 hover:bg-slate-900/95 shadow-lg shadow-black/20'
          : 'bg-white border-slate-200/85 hover:shadow-xl hover:shadow-slate-200/60 shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`w-11 h-11 rounded-xl bg-gradient-to-br ${a.iconBg} shadow-lg flex items-center justify-center text-white shrink-0`}
        >
          {Icon && <Icon className="w-5 h-5" />}
        </div>
        <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${a.tag}`}>
          {badge}
        </span>
      </div>

      <div className="mt-4">
        <p className={`text-xs font-medium tracking-wide uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          {title}
        </p>
        <p className={`mt-1 text-2xl font-bold font-mono-num tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
          {value}
        </p>
        {subtitle && (
          <p className={`mt-1.5 text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {subtitle}
          </p>
        )}
      </div>
    </motion.div>
  );
}

export function ChartCard({
  title,
  subtitle,
  badge,
  rightContent,
  children,
  isDark = false,
  className = '',
}) {
  return (
    <div
      className={`rounded-2xl border p-5 sm:p-6 transition-colors ${
        isDark
          ? 'bg-slate-900/75 border-slate-800/90 shadow-lg shadow-black/20'
          : 'bg-white border-slate-200/85 shadow-sm'
      } ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`text-base sm:text-lg font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {title}
            </h3>
            {badge && (
              <span
                className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                  isDark
                    ? 'bg-violet-500/15 text-violet-300 border-violet-400/25'
                    : 'bg-violet-50 text-violet-700 border-violet-200'
                }`}
              >
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className={`mt-1 text-xs sm:text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {subtitle}
            </p>
          )}
        </div>
        {rightContent && <div className="shrink-0">{rightContent}</div>}
      </div>
      <div className="w-full">{children}</div>
    </div>
  );
}

export function CustomChartTooltip({ active, payload, label, formatter }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="glass-navy text-white px-3.5 py-2.5 rounded-xl shadow-2xl border border-slate-700/70 text-xs max-w-xs">
      {label !== undefined && label !== null && label !== '' && (
        <p className="font-semibold text-blue-200 mb-1.5 border-b border-white/10 pb-1">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const formatted = formatter ? formatter(entry.value, entry.name, entry) : entry.value;
          return (
            <div key={idx} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color || '#3b82f6' }}
                />
                {entry.name}:
              </span>
              <span className="font-mono-num font-semibold text-white">{formatted}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SectionHeader({ title, subtitle, badge, actions, isDark = false }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {title}
          </h1>
          {badge && (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                isDark
                  ? 'bg-blue-500/15 text-blue-300 border-blue-400/25'
                  : 'bg-blue-50 text-blue-700 border-blue-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {badge}
            </span>
          )}
        </div>
        {subtitle && (
          <p className={`mt-1.5 text-sm max-w-3xl ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function EmptyState({ title, description, actionLabel, onAction, isDark = false }) {
  return (
    <div
      className={`rounded-2xl border border-dashed p-10 text-center flex flex-col items-center justify-center ${
        isDark ? 'border-slate-700 bg-slate-900/40' : 'border-slate-300 bg-slate-50/80'
      }`}
    >
      <div
        className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 ${
          isDark ? 'bg-slate-800 text-blue-400' : 'bg-blue-50 text-blue-600'
        }`}
      >
        <AlertCircle className="w-6 h-6" />
      </div>
      <h4 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{title}</h4>
      <p className={`mt-1 text-sm max-w-md ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-blue-600 to-violet-600 text-white hover:opacity-95 transition shadow-md shadow-blue-500/20 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}
