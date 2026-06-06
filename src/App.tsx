import { useState, useCallback } from 'react';
import { Sun, Moon, Globe2, Settings, RotateCcw, Play, ChevronDown } from 'lucide-react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { SpinWheel } from './components/SpinWheel';
import { ResultModal } from './components/ResultModal';
import { CountryPanel } from './components/CountryPanel';
import { Confetti } from './components/Confetti';
import { Country, UNIQUE_COUNTRIES } from './data/countries';

function AppInner() {
  const { theme, toggleTheme } = useTheme();
  const [activeCountries, setActiveCountries] = useState<Country[]>(UNIQUE_COUNTRIES);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<Country | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [removeAfterSpin, setRemoveAfterSpin] = useState(false);

  const handleResult = useCallback((country: Country) => {
    setResult(country);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 4000);
    if (removeAfterSpin) {
      setActiveCountries(prev => prev.filter(c => c.id !== country.id));
    }
  }, [removeAfterSpin]);

  const handleCloseModal = () => setResult(null);
  const isDark = theme === 'dark';

  const continentStats = ['Asia', 'Europe', 'Africa', 'North America', 'South America', 'Oceania'].map(cont => ({
    name: cont,
    short: cont === 'North America' ? 'N. Am.' : cont === 'South America' ? 'S. Am.' : cont,
    count: activeCountries.filter(c => c.continent === cont).length,
    total: UNIQUE_COUNTRIES.filter(c => c.continent === cont).length,
  }));

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-300 ${isDark ? 'bg-gray-950 text-white' : 'bg-slate-50 text-gray-900'}`}
    >
      {/* Ambient background */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(14,165,233,0.12) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(20,184,166,0.06) 0%, transparent 50%)'
            : 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(14,165,233,0.08) 0%, transparent 60%)',
        }}
      />

      {/* Header */}
      <header className={`relative z-10 flex items-center justify-between px-5 sm:px-8 py-4 border-b ${isDark ? 'border-white/[0.06] bg-gray-950/80' : 'border-black/[0.06] bg-white/80'}`} style={{ backdropFilter: 'blur(20px)' }}>
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg"
            style={{ background: 'linear-gradient(135deg, #0ea5e9, #14b8a6)' }}
          >
            <Globe2 size={18} className="text-white" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight leading-none">GlobeSpin</h1>
            <p className={`text-[11px] font-medium mt-0.5 ${isDark ? 'text-white/35' : 'text-gray-400'}`}>
              {activeCountries.length} / {UNIQUE_COUNTRIES.length} Countries
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className={`p-2.5 rounded-xl transition-all duration-200 ${isDark ? 'bg-white/[0.06] text-white/60 hover:bg-white/[0.12] hover:text-white' : 'bg-black/[0.04] text-gray-500 hover:bg-black/[0.08] hover:text-gray-800'}`}
          >
            {isDark ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <button
            onClick={() => setPanelOpen(o => !o)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
              panelOpen
                ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/25'
                : isDark
                  ? 'bg-white/[0.06] text-white/70 hover:bg-white/[0.12] hover:text-white'
                  : 'bg-black/[0.04] text-gray-600 hover:bg-black/[0.08] hover:text-gray-900'
            }`}
          >
            <Settings size={15} />
            <span className="hidden sm:inline">Countries</span>
          </button>
        </div>
      </header>

      {/* Main layout */}
      <div className="flex flex-1 relative overflow-hidden">
        {/* Wheel area */}
        <main className="flex-1 flex flex-col items-center px-4 pt-4 pb-6 min-w-0">
          {/* Title - compact */}
          <div className="text-center mb-4">
            <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}
              style={{ letterSpacing: '-0.03em' }}>
              Spin the Globe
            </h2>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-white/35' : 'text-gray-400'}`}>
              {activeCountries.length} countries on wheel
            </p>
          </div>

          {/* Wheel */}
          <div className="relative" style={{ width: '100%', maxWidth: 420 }}>
            <SpinWheel
              countries={activeCountries}
              onResult={handleResult}
              spinning={spinning}
              setSpinning={setSpinning}
            />
          </div>

          {/* Spin button */}
          <button
            onClick={() => { if (!spinning && activeCountries.length >= 2) setSpinning(true); }}
            disabled={spinning || activeCountries.length < 2}
            className={`mt-4 flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-sm tracking-wide transition-all duration-200 select-none ${
              spinning || activeCountries.length < 2
                ? `cursor-not-allowed ${isDark ? 'bg-white/[0.06] text-white/25' : 'bg-black/[0.04] text-gray-300'}`
                : 'bg-gradient-to-r from-sky-500 to-teal-500 text-white hover:from-sky-400 hover:to-teal-400 hover:scale-[1.03] active:scale-[0.97] shadow-lg shadow-sky-500/30'
            }`}
          >
            <Play size={16} fill={spinning || activeCountries.length < 2 ? 'none' : 'currentColor'} strokeWidth={spinning || activeCountries.length < 2 ? 2 : 0} />
            {spinning ? 'Spinning...' : 'SPIN'}
          </button>

          {activeCountries.length < 2 && (
            <p className={`mt-2 text-xs font-medium ${isDark ? 'text-red-400/60' : 'text-red-400'}`}>
              Add at least 2 countries
            </p>
          )}

          {/* Stats - compact horizontal row */}
          <div className="mt-4 flex items-center gap-3 sm:gap-4 flex-wrap justify-center">
            {continentStats.map(({ name, short, count, total }) => (
              <div key={name} className="flex items-center gap-1.5">
                <span className={`text-sm font-bold tabular-nums ${isDark ? 'text-white/70' : 'text-gray-600'}`}>{count}</span>
                <span className={`text-[9px] font-semibold uppercase tracking-wide ${isDark ? 'text-white/25' : 'text-gray-400'}`}>{short}</span>
              </div>
            ))}
          </div>

          {/* Quick reset */}
          {activeCountries.length < UNIQUE_COUNTRIES.length && (
            <button
              onClick={() => setActiveCountries(UNIQUE_COUNTRIES)}
              className={`mt-3 flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all duration-200 ${isDark ? 'text-sky-400/70 hover:text-sky-300 hover:bg-white/[0.04]' : 'text-sky-500/80 hover:text-sky-600 hover:bg-sky-50'}`}
            >
              <RotateCcw size={11} />
              Reset all
            </button>
          )}
        </main>

        {/* Side panel overlay on mobile */}
        {panelOpen && (
          <div
            className="fixed inset-0 z-20 sm:hidden"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
            onClick={() => setPanelOpen(false)}
          />
        )}

        {/* Side panel */}
        <aside
          className={`fixed sm:relative right-0 top-0 bottom-0 z-30 sm:z-10 transition-all duration-300 flex flex-col ${
            panelOpen ? 'translate-x-0' : 'translate-x-full sm:translate-x-full'
          }`}
          style={{ width: panelOpen ? 360 : 0, minWidth: panelOpen ? 360 : 0, overflow: 'hidden' }}
        >
          <div
            className={`w-[360px] h-full flex flex-col ${isDark ? 'bg-gray-900 border-l border-white/[0.07]' : 'bg-white border-l border-black/[0.07]'}`}
          >
            <div className={`flex items-center justify-between px-5 py-4 border-b ${isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'}`}>
              <div>
                <h3 className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Country Manager</h3>
                <p className={`text-xs mt-0.5 ${isDark ? 'text-white/35' : 'text-gray-400'}`}>{activeCountries.length} active on wheel</p>
              </div>
              <button
                onClick={() => setPanelOpen(false)}
                className={`p-2 rounded-xl transition-all duration-200 ${isDark ? 'text-white/40 hover:text-white/70 hover:bg-white/[0.06]' : 'text-gray-400 hover:text-gray-600 hover:bg-black/[0.04]'}`}
              >
                <ChevronDown size={18} className="rotate-90" />
              </button>
            </div>

            {/* Remove after spin */}
            <div className={`px-5 py-3 border-b ${isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'}`}>
              <label className="flex items-center justify-between gap-3 cursor-pointer group">
                <div>
                  <p className={`text-sm font-medium ${isDark ? 'text-white/80' : 'text-gray-700'}`}>Remove after spin</p>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-white/30' : 'text-gray-400'}`}>Country removed from wheel after each spin</p>
                </div>
                <div
                  className={`relative flex-shrink-0 w-11 h-6 rounded-full transition-colors duration-200 ${removeAfterSpin ? 'bg-sky-500' : isDark ? 'bg-white/15' : 'bg-gray-200'}`}
                  onClick={() => setRemoveAfterSpin(v => !v)}
                >
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-md transition-transform duration-200 ${removeAfterSpin ? 'translate-x-5.5' : 'translate-x-1'}`} style={{ transform: removeAfterSpin ? 'translateX(22px)' : 'translateX(4px)' }} />
                </div>
              </label>
            </div>

            <div className="flex-1 overflow-hidden">
              <CountryPanel
                activeCountries={activeCountries}
                onActiveChange={setActiveCountries}
                removeAfterSpin={removeAfterSpin}
                onRemoveAfterSpinChange={setRemoveAfterSpin}
              />
            </div>
          </div>
        </aside>
      </div>

      <Confetti active={showConfetti} />
      <ResultModal country={result} onClose={handleCloseModal} onSpinAgain={() => { setResult(null); setSpinning(true); }} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  );
}
