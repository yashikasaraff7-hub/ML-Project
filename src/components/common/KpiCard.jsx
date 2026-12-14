import React from 'react';
import { motion } from 'framer-motion';

export default function KpiCard({
  title,
  value,
  subtext,
  icon: Icon,
  accent = 'blue',
  badgeText = 'Demo Metric',
  isDark = false,
  delay = 0,
  onClick,
}) {
  const accentStyles = {
    blue: {
      iconBg: isDark
        ? 'bg-blue-500/15 text-blue-400 border border-blue-500/25'
        : 'bg-blue-50 text-blue-600 border border-blue-100',
      glow: 'from-blue-500/15 to-transparent',
      badge: isDark
        ? 'bg-blue-500/15 text-blue-300 border-blue-500/25'
        : 'bg-blue-50 text-blue-700 border-blue-200/80',
    },
    violet: {
      iconBg: isDark
        ? 'bg-violet-500/15 text-violet-400 border border-violet-500/25'
        : 'bg-violet-50 text-violet-600 border border-violet-100',
      glow: 'from-violet-500/15 to-transparent',
      badge: isDark
        ? 'bg-violet-500/15 text-violet-300 border-violet-500/25'
        : 'bg-violet-50 text-violet-700 border-violet-200/80',
    },
    cyan: {
      iconBg: isDark
        ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25'
        : 'bg-cyan-50 text-cyan-600 border border-cyan-100',
      glow: 'from-cyan-500/15 to-transparent',
      badge: isDark
        ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25'
        : 'bg-cyan-50 text-cyan-700 border-cyan-200/80',
    },
    emerald: {
      iconBg: isDark
        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
        : 'bg-emerald-50 text-emerald-600 border border-emerald-100',
      glow: 'from-emerald-500/15 to-transparent',
      badge: isDark
        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25'
        : 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    },
  };

  const styles = accentStyles[accent] || accentStyles.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay }}
      whileHover={{ y: -3 }}
      onClick={onClick}
      className={`relative overflow-hidden rounded-2xl p-5 transition-all duration-200 ${
        onClick ? 'cursor-pointer' : ''
      } ${
        isDark
          ? 'bg-slate-900/90 border border-slate-800 hover:border-slate-700 shadow-lg shadow-black/20'
          : 'bg-white border border-slate-200/90 hover:border-blue-300/80 shadow-sm hover:shadow-md shadow-slate-200/60'
      }`}
    >
      <div
        className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${styles.glow} blur-2xl`}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${styles.iconBg}`}>
          {Icon && <Icon className="h-5 w-5" />}
        </div>

        {badgeText && (
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${styles.badge}`}
          >
            {badgeText}
          </span>
        )}
      </div>

      <div className="relative mt-4">
        <p
          className={`text-xs font-medium uppercase tracking-wider ${
            isDark ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          {title}
        </p>
        <p
          className={`mt-1.5 font-mono-num text-2xl font-bold tracking-tight ${
            isDark ? 'text-white' : 'text-slate-900'
          }`}
        >
          {value}
        </p>
        {subtext && (
          <p
            className={`mt-1.5 text-xs ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {subtext}
          </p>
        )}
      </div>
    </motion.div>
  );
}
