import React, { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from './components/layout/Sidebar';
import TopNav from './components/layout/TopNav';
import OverviewPage from './pages/OverviewPage';
import PricePredictionPage from './pages/PricePredictionPage';
import DatasetExplorerPage from './pages/DatasetExplorerPage';
import DataAnalysisPage from './pages/DataAnalysisPage';
import ModelPerformancePage from './pages/ModelPerformancePage';
import LocalityInsightsPage from './pages/LocalityInsightsPage';
import PropertyComparisonPage from './pages/PropertyComparisonPage';
import AboutProjectPage from './pages/AboutProjectPage';
import { SYNTHETIC_PROPERTIES } from './data/mumbaiHousingData';

export default function App() {
  const [activePage, setActivePage] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const [presetPredictionInput, setPresetPredictionInput] = useState(null);
  const [datasetLocalityFilter, setDatasetLocalityFilter] = useState('All');

  // Pre-seed Property Comparison with 2 contrasting synthetic Mumbai residences
  const [comparisonProperties, setComparisonProperties] = useState(() => {
    const bandraSample = SYNTHETIC_PROPERTIES.find(
      (p) => p.locality === 'Bandra' && p.bedrooms === 3
    );
    const powaiSample = SYNTHETIC_PROPERTIES.find(
      (p) => p.locality === 'Powai' && p.bedrooms === 2
    );
    return [bandraSample, powaiSample].filter(Boolean);
  });

  const handleNavigate = useCallback((page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRunPresetPrediction = useCallback(
    (input) => {
      setPresetPredictionInput({ ...input });
      handleNavigate('prediction');
    },
    [handleNavigate]
  );

  const handlePredictInLocality = useCallback(
    (locality) => {
      setPresetPredictionInput({
        locality,
        carpetArea: 980,
        buildingAge: 5,
        floor: 9,
        bedrooms: 2,
        bathrooms: 2,
        parking: true,
        lift: true,
        gym: true,
      });
      handleNavigate('prediction');
    },
    [handleNavigate]
  );

  const handleAddToComparison = useCallback((property) => {
    setComparisonProperties((prev) => {
      if (prev.some((item) => item.id === property.id)) return prev;
      if (prev.length >= 3) {
        // Replace oldest if triggered from prediction, or keep max 3
        return [...prev.slice(1), property];
      }
      return [...prev, property];
    });
  }, []);

  const handleRemoveFromComparison = useCallback((id) => {
    setComparisonProperties((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearComparison = useCallback(() => {
    setComparisonProperties([]);
  }, []);

  function renderPage() {
    switch (activePage) {
      case 'overview':
        return (
          <OverviewPage
            onNavigate={handleNavigate}
            onRunPresetPrediction={handleRunPresetPrediction}
            isDark={isDark}
          />
        );
      case 'prediction':
        return (
          <PricePredictionPage
            initialInput={presetPredictionInput}
            onAddPredictedToComparison={handleAddToComparison}
            isDark={isDark}
          />
        );
      case 'dataset':
        return (
          <DatasetExplorerPage
            initialLocalityFilter={datasetLocalityFilter}
            onClearInitialLocality={() => setDatasetLocalityFilter('All')}
            onAddToComparison={handleAddToComparison}
            comparisonIds={comparisonProperties.map((p) => p.id)}
            isDark={isDark}
          />
        );
      case 'analysis':
        return <DataAnalysisPage isDark={isDark} />;
      case 'performance':
        return <ModelPerformancePage isDark={isDark} />;
      case 'localities':
        return (
          <LocalityInsightsPage
            onPredictInLocality={handlePredictInLocality}
            isDark={isDark}
          />
        );
      case 'comparison':
        return (
          <PropertyComparisonPage
            selectedProperties={comparisonProperties}
            onAddProperty={handleAddToComparison}
            onRemoveProperty={handleRemoveFromComparison}
            onClearAll={handleClearComparison}
            isDark={isDark}
          />
        );
      case 'about':
        return <AboutProjectPage onNavigate={handleNavigate} isDark={isDark} />;
      default:
        return (
          <OverviewPage
            onNavigate={handleNavigate}
            onRunPresetPrediction={handleRunPresetPrediction}
            isDark={isDark}
          />
        );
    }
  }

  return (
    <div
      className={`flex min-h-screen transition-colors duration-300 ${
        isDark ? 'bg-[#070D1B] text-slate-100' : 'bg-[#F1F5F9] text-slate-900'
      }`}
    >
      {/* Persistent Dark Navy Sidebar */}
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        comparisonCount={comparisonProperties.length}
      />

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={handleNavigate}
          onSelectLocalityFilter={(loc) => setDatasetLocalityFilter(loc)}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Subtle Footer */}
        <footer
          className={`border-t px-6 py-4 text-center text-xs ${
            isDark
              ? 'border-slate-800/80 bg-[#080F21] text-slate-500'
              : 'border-slate-200 bg-white/80 text-slate-500'
          }`}
        >
          <span>
            <strong>MUMBAI HOUSE PRICE ESTIMATOR</strong> — AI-Powered Real Estate Price Prediction System • Frontend Simulation Mode (Synthetic Demo Data • Multiple Linear Regression UI)
          </span>
        </footer>
      </div>
    </div>
  );
}
