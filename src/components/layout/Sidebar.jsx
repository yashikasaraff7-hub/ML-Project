import React from 'react';
import {
  LayoutDashboard,
  Calculator,
  Database,
  BarChart3,
  Target,
  MapPin,
  GitCompare,
  Info,
  Building2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  X,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'prediction', label: 'Price Prediction', icon: Calculator },
  { id: 'dataset', label: 'Dataset Explorer', icon: Database },
  { id: 'analysis', label: 'Data Analysis', icon: BarChart3 },
  { id: 'performance', label: 'Model Performance', icon: Target },
  { id: 'localities', label: 'Locality Insights', icon: MapPin },
  { id: 'comparison', label: 'Property Comparison', icon: GitCompare },
  { id: 'about', label: 'About Project', icon: Info },
];

export default function Sidebar({
  activePage,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  comparisonCount = 0,
}) {
  const sidebarBody = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[#080F21] text-slate-200 border-r border-slate-800/80 select-none">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
        <button
          type="button"
          onClick={() => {
            onNavigate('overview');
            if (isMobile) onCloseMobile();
          }}
          className="flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 shadow-lg shadow-blue-600/30">
            <Building2 className="h-5 w-5 text-white" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="overflow-hidden">
              <p className="truncate font-display text-sm font-extrabold tracking-wide text-white">
                MUMBAI ESTATE
              </p>
              <p className="truncate text-[10px] font-medium uppercase tracking-widest text-blue-400">
                ML Price Estimator
              </p>
            </div>
          )}
        </button>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/80 text-slate-400 transition hover:border-blue-500/50 hover:text-white"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {/* Navigation items */}
      <div className="flex-1 overflow-y-auto px-3 py-5">
        {(!collapsed || isMobile) && (
          <p className="mb-2.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Analytics Workspace
          </p>
        )}

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  if (isMobile) onCloseMobile();
                }}
                title={collapsed && !isMobile ? item.label : undefined}
                className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600/90 to-violet-600/90 text-white shadow-md shadow-blue-600/25'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-transform duration-200 ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-400 group-hover:scale-105 group-hover:text-blue-400'
                  }`}
                />
                {(!collapsed || isMobile) && (
                  <span className="flex-1 truncate text-left">{item.label}</span>
                )}
                {(!collapsed || isMobile) &&
                  item.id === 'comparison' &&
                  comparisonCount > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-blue-500/20 text-blue-300'
                      }`}
                    >
                      {comparisonCount}/3
                    </span>
                  )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom ML engine status card */}
      <div className="border-t border-slate-800/80 p-3">
        {!collapsed || isMobile ? (
          <div className="rounded-xl border border-slate-700/60 bg-gradient-to-br from-slate-900 to-[#0d1730] p-3.5">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>
              <span className="text-xs font-semibold text-white">
                MLR Demo Engine
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
              Simulated Linear Regression UI. Ready for Python + Joblib API hook.
            </p>
            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-blue-400">
              <Cpu className="h-3.5 w-3.5" />
              <span>210 Synthetic Records</span>
            </div>
          </div>
        ) : (
          <div
            className="flex justify-center py-1"
            title="MLR Demo Engine Active (210 Synthetic Records)"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/70 bg-slate-900 text-emerald-400">
              <Cpu className="h-4 w-4" />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-300 ${
          collapsed ? 'w-[76px]' : 'w-[260px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarBody(false)}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw]">
            {sidebarBody(true)}
          </div>
        </div>
      )}
    </>
  );
}
