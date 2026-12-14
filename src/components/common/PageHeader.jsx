import React from 'react';
import { Sparkles } from 'lucide-react';

export default function PageHeader({
  title,
  subtitle,
  badge = 'Simulated Demo Environment',
  rightContent,
  isDark = false,
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1
            className={`font-display text-2xl font-extrabold tracking-tight sm:text-3xl ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            {title}
          </h1>
          {badge && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                isDark
                  ? 'border-violet-500/30 bg-violet-500/15 text-violet-300'
                  : 'border-violet-200 bg-violet-50 text-violet-700'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {badge}
            </span>
          )}
        </div>
        {subtitle && (
          <p
            className={`mt-1.5 max-w-3xl text-sm ${
              isDark ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>

      {rightContent && <div className="flex flex-wrap items-center gap-2.5">{rightContent}</div>}
    </div>
  );
}
