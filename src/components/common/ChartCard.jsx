import React from 'react';
import { motion } from 'framer-motion';

export default function ChartCard({
  title,
  subtitle,
  badge,
  action,
  children,
  isDark = false,
  className = '',
  delay = 0,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className={`rounded-2xl p-5 sm:p-6 transition-colors ${
        isDark
          ? 'bg-slate-900/90 border border-slate-800 shadow-xl shadow-black/20'
          : 'bg-white border border-slate-200/90 shadow-sm shadow-slate-200/50'
      } ${className}`}
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h3
              className={`font-display text-base font-bold tracking-tight sm:text-lg ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {title}
            </h3>
            {badge && (
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  isDark
                    ? 'bg-blue-500/15 text-blue-300 border border-blue-500/25'
                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p
              className={`mt-1 text-xs sm:text-sm ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="flex items-center gap-2">{action}</div>}
      </div>

      <div className="w-full">{children}</div>
    </motion.div>
  );
}
