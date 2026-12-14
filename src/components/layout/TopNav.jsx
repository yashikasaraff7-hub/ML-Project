import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  Bell,
  User,
  Sun,
  Moon,
  Menu,
  Building2,
  MapPin,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  X,
} from 'lucide-react';
import { NAV_ITEMS } from './Sidebar';
import { LOCALITIES } from '../../services/predictionService';
import { SYNTHETIC_PROPERTIES } from '../../data/mumbaiHousingData';
import { formatLakhsToDisplay, formatArea } from '../../utils/formatters';

export default function TopNav({
  onOpenMobileMenu,
  onNavigate,
  onSelectLocalityFilter,
  isDark,
  onToggleTheme,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { pages: [], localities: [], properties: [] };

    const pages = NAV_ITEMS.filter((p) =>
      p.label.toLowerCase().includes(q)
    ).slice(0, 3);

    const localities = LOCALITIES.filter((loc) =>
      loc.toLowerCase().includes(q)
    ).slice(0, 4);

    const properties = SYNTHETIC_PROPERTIES.filter(
      (prop) =>
        prop.locality.toLowerCase().includes(q) ||
        prop.id.toLowerCase().includes(q) ||
        `${prop.bedrooms} bhk`.includes(q)
    ).slice(0, 4);

    return { pages, localities, properties };
  }, [searchQuery]);

  const hasResults =
    searchResults.pages.length > 0 ||
    searchResults.localities.length > 0 ||
    searchResults.properties.length > 0;

  const notifications = [
    {
      id: 1,
      title: 'Demo MLR Model Ready',
      detail: 'Simulated Multiple Linear Regression coefficients active (R² = 0.89+ demo).',
      time: 'Active',
      actionPage: 'performance',
    },
    {
      id: 2,
      title: '210 Synthetic Records Loaded',
      detail: 'Sample Mumbai real estate records across 7 localities ready for EDA.',
      time: 'Dataset',
      actionPage: 'dataset',
    },
    {
      id: 3,
      title: 'Python API Integration Ready',
      detail: 'Frontend prediction service isolated for future Scikit-learn + Joblib backend.',
      time: 'Architecture',
      actionPage: 'about',
    },
  ];

  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur-xl transition-colors ${
        isDark
          ? 'border-slate-800/80 bg-[#0A1224]/90 text-slate-100'
          : 'border-slate-200/80 bg-[#0A1224] text-white'
      }`}
    >
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile menu + Project logo/title */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-xl border border-slate-700/80 bg-slate-800/70 p-2 text-slate-200 hover:bg-slate-800 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 lg:hidden">
              <Building2 className="h-4 w-4 text-white" />
            </div>
            <div>
              <span className="block font-display text-sm font-bold tracking-wide text-white sm:text-base">
                MUMBAI HOUSE PRICE ESTIMATOR
              </span>
              <span className="hidden text-[11px] text-slate-400 sm:block">
                AI-Powered Real Estate Price Prediction System
              </span>
            </div>
          </button>
        </div>

        {/* Center/Right: Global Search Bar */}
        <div ref={searchRef} className="relative hidden max-w-md flex-1 md:block">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Search localities (Bandra, Powai), pages, or sample IDs..."
              className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 py-2 pl-10 pr-9 text-xs text-slate-100 placeholder-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 rounded p-0.5 text-slate-400 hover:text-white"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {searchOpen && searchQuery.trim().length > 0 && (
            <div className="absolute left-0 right-0 mt-2 overflow-hidden rounded-2xl border border-slate-700/90 bg-slate-900 shadow-2xl shadow-black/50">
              {!hasResults ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  No matching pages, localities, or sample records for "{searchQuery}".
                </div>
              ) : (
                <div className="max-h-80 overflow-y-auto p-2">
                  {searchResults.pages.length > 0 && (
                    <div className="mb-2">
                      <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Modules
                      </p>
                      {searchResults.pages.map((page) => (
                        <button
                          key={page.id}
                          type="button"
                          onClick={() => {
                            onNavigate(page.id);
                            setSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs text-slate-200 hover:bg-slate-800"
                        >
                          <span className="font-medium">{page.label}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-blue-400" />
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.localities.length > 0 && (
                    <div className="mb-2">
                      <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Mumbai Localities
                      </p>
                      {searchResults.localities.map((loc) => (
                        <button
                          key={loc}
                          type="button"
                          onClick={() => {
                            if (onSelectLocalityFilter) onSelectLocalityFilter(loc);
                            onNavigate('localities');
                            setSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs text-slate-200 hover:bg-slate-800"
                        >
                          <span className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-violet-400" />
                            <span>{loc} Insights</span>
                          </span>
                          <span className="text-[11px] text-slate-400">View locality</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.properties.length > 0 && (
                    <div>
                      <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Synthetic Sample Records
                      </p>
                      {searchResults.properties.map((prop) => (
                        <button
                          key={prop.id}
                          type="button"
                          onClick={() => {
                            if (onSelectLocalityFilter) onSelectLocalityFilter(prop.locality);
                            onNavigate('dataset');
                            setSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs text-slate-200 hover:bg-slate-800"
                        >
                          <div>
                            <span className="font-mono-num font-semibold text-blue-400">
                              {prop.id}
                            </span>{' '}
                            <span>
                              • {prop.bedrooms} BHK, {prop.locality} ({formatArea(prop.carpetArea)})
                            </span>
                          </div>
                          <span className="font-mono-num font-semibold text-emerald-400">
                            {formatLakhsToDisplay(prop.price)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Actions: Theme toggle, Notifications, Profile */}
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-blue-500/60 hover:text-white"
            title={isDark ? 'Switch to Crisp Light Surface' : 'Switch to Deep Navy Dark Mode'}
            aria-label="Toggle theme"
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                <span className="hidden xl:inline">Light Surface</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-blue-400" />
                <span className="hidden xl:inline">Dark Mode</span>
              </>
            )}
          </button>

          {/* Notification icon */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/90 text-slate-300 transition hover:border-blue-500/60 hover:text-white"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-500" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-700/90 bg-slate-900 text-slate-100 shadow-2xl shadow-black/50">
                <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-white">
                    System Status
                  </span>
                  <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-semibold text-blue-300">
                    3 Updates
                  </span>
                </div>
                <div className="divide-y divide-slate-800/80">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        onNavigate(n.actionPage);
                        setNotifOpen(false);
                      }}
                      className="block w-full px-4 py-3 text-left transition hover:bg-slate-800/70"
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-white">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          {n.title}
                        </span>
                        <span className="text-[10px] text-slate-400">{n.time}</span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                        {n.detail}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profile icon */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/90 p-1.5 pr-2.5 text-slate-200 transition hover:border-violet-500/60 hover:text-white"
              aria-label="User profile"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 text-white">
                <User className="h-3.5 w-3.5" />
              </div>
              <span className="hidden text-xs font-semibold sm:inline">
                ML Workspace
              </span>
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-700/90 bg-slate-900 p-3 text-slate-100 shadow-2xl shadow-black/50">
                <div className="rounded-xl bg-slate-800/70 p-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-violet-400" />
                    <p className="text-xs font-bold text-white">
                      Mumbai Real Estate Analytics
                    </p>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Frontend Demo Mode • Multiple Linear Regression Architecture
                  </p>
                </div>
                <div className="mt-2 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('prediction');
                      setProfileOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    <span>Open Price Predictor</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('performance');
                      setProfileOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    <span>Model Metrics & Split</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('about');
                      setProfileOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    <span>About ML Project</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
