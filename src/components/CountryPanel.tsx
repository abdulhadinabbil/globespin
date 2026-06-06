import { useState, useMemo } from 'react';
import { Search, X, RotateCcw, Filter, Check, Plus, Minus, Globe } from 'lucide-react';
import { Country, UNIQUE_COUNTRIES, CONTINENTS, Continent } from '../data/countries';
import { useTheme } from '../context/ThemeContext';

interface CountryPanelProps {
  activeCountries: Country[];
  onActiveChange: (countries: Country[]) => void;
  removeAfterSpin: boolean;
  onRemoveAfterSpinChange: (v: boolean) => void;
}


const CONTINENT_COLORS: Record<string, string> = {
  'Asia': '#f87171',
  'Europe': '#60a5fa',
  'Africa': '#fbbf24',
  'North America': '#34d399',
  'South America': '#fb923c',
  'Oceania': '#22d3ee',
  'Antarctica': '#a78bfa',
};

export function CountryPanel({ activeCountries, onActiveChange }: CountryPanelProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [search, setSearch] = useState('');
  const [continentFilter, setContinentFilter] = useState<Continent | 'All'>('All');
  const [showActiveOnly, setShowActiveOnly] = useState(false);

  const activeIds = useMemo(() => new Set(activeCountries.map(c => c.id)), [activeCountries]);

  const filtered = useMemo(() => {
    return UNIQUE_COUNTRIES.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.capital.toLowerCase().includes(search.toLowerCase());
      const matchesContinent = continentFilter === 'All' || c.continent === continentFilter;
      const matchesActive = !showActiveOnly || activeIds.has(c.id);
      return matchesSearch && matchesContinent && matchesActive;
    });
  }, [search, continentFilter, showActiveOnly, activeIds]);

  const toggleCountry = (country: Country) => {
    if (activeIds.has(country.id)) {
      onActiveChange(activeCountries.filter(c => c.id !== country.id));
    } else {
      onActiveChange([...activeCountries, country]);
    }
  };

  const addAll = () => {
    const toAdd = filtered.filter(c => !activeIds.has(c.id));
    onActiveChange([...activeCountries, ...toAdd]);
  };

  const removeAll = () => {
    const toRemoveIds = new Set(filtered.map(c => c.id));
    onActiveChange(activeCountries.filter(c => !toRemoveIds.has(c.id)));
  };

  const resetAll = () => onActiveChange(UNIQUE_COUNTRIES);

  const continentCounts = useMemo(() => {
    const counts: Record<string, { total: number; active: number }> = {};
    (['All', ...CONTINENTS] as (Continent | 'All')[]).forEach(cont => {
      const all = cont === 'All' ? UNIQUE_COUNTRIES : UNIQUE_COUNTRIES.filter(c => c.continent === cont);
      const active = all.filter(c => activeIds.has(c.id));
      counts[cont] = { total: all.length, active: active.length };
    });
    return counts;
  }, [activeIds]);

  const allFilteredActive = filtered.length > 0 && filtered.every(c => activeIds.has(c.id));
  const noneFilteredActive = filtered.every(c => !activeIds.has(c.id));

  return (
    <div className={`flex flex-col h-full px-4 py-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
      {/* Search */}
      <div className="relative mb-3">
        <Search size={14} className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-white/25' : 'text-gray-400'}`} />
        <input
          type="text"
          placeholder="Search by country or capital..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className={`w-full pl-9 pr-9 py-2.5 rounded-xl text-sm transition-all outline-none border ${
            isDark
              ? 'bg-white/[0.05] border-white/[0.08] text-white placeholder-white/25 focus:border-sky-400/50 focus:bg-white/[0.08]'
              : 'bg-black/[0.04] border-black/[0.07] text-gray-900 placeholder-gray-400 focus:border-sky-400/60 focus:bg-black/[0.06]'
          }`}
        />
        {search && (
          <button onClick={() => setSearch('')} className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${isDark ? 'text-white/25 hover:text-white/60' : 'text-gray-400 hover:text-gray-600'}`}>
            <X size={14} />
          </button>
        )}
      </div>

      {/* Continent filters */}
      <div className="flex gap-1.5 flex-wrap mb-3">
        {(['All', ...CONTINENTS.filter(c => c !== 'Antarctica')] as (Continent | 'All')[]).map(cont => {
          const counts = continentCounts[cont];
          const isActive = continentFilter === cont;
          const color = cont === 'All' ? '#94a3b8' : (CONTINENT_COLORS[cont] ?? '#94a3b8');
          return (
            <button
              key={cont}
              onClick={() => setContinentFilter(cont)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 border ${
                isActive
                  ? 'text-white border-transparent'
                  : isDark
                    ? 'bg-transparent border-white/[0.08] text-white/40 hover:text-white/70 hover:border-white/15'
                    : 'bg-transparent border-black/[0.08] text-gray-500 hover:text-gray-700 hover:border-black/15'
              }`}
              style={isActive ? { backgroundColor: `${color}30`, borderColor: `${color}60`, color } : {}}
            >
              {cont === 'All' ? 'All' : cont === 'North America' ? 'N. Am.' : cont === 'South America' ? 'S. Am.' : cont}
              {' '}
              <span style={{ opacity: 0.6 }}>
                {counts.active}/{counts.total}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bulk actions */}
      <div className={`flex items-center gap-2 mb-3 pb-3 border-b ${isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'}`}>
        <button
          onClick={showActiveOnly ? () => setShowActiveOnly(false) : () => setShowActiveOnly(true)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 border ${
            showActiveOnly
              ? 'bg-sky-500/20 border-sky-400/40 text-sky-400'
              : isDark
                ? 'border-white/[0.08] text-white/40 hover:text-white/70'
                : 'border-black/[0.08] text-gray-500 hover:text-gray-700'
          }`}
        >
          <Globe size={11} />
          {showActiveOnly ? 'On Wheel' : 'All'}
        </button>

        <div className="flex-1" />

        {!allFilteredActive && (
          <button
            onClick={addAll}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 border bg-emerald-500/15 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25`}
          >
            <Plus size={11} />
            Add {!noneFilteredActive ? 'rest' : 'all'}
          </button>
        )}

        {!noneFilteredActive && (
          <button
            onClick={removeAll}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 border bg-red-500/15 border-red-500/30 text-red-400 hover:bg-red-500/25"
          >
            <Minus size={11} />
            Remove
          </button>
        )}

        <button
          onClick={resetAll}
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 border ${isDark ? 'border-white/[0.08] text-white/35 hover:text-white/60' : 'border-black/[0.08] text-gray-400 hover:text-gray-600'}`}
        >
          <RotateCcw size={11} />
          Reset
        </button>
      </div>

      {/* Count */}
      <div className={`flex items-center gap-1.5 mb-2 ${isDark ? 'text-white/25' : 'text-gray-400'}`}>
        <Filter size={11} />
        <span className="text-xs">{filtered.length} shown · {activeCountries.length} on wheel</span>
      </div>

      {/* Country list */}
      <div
        className="flex-1 overflow-y-auto -mr-1 pr-1 space-y-0.5"
        style={{ scrollbarWidth: 'thin', scrollbarColor: isDark ? 'rgba(255,255,255,0.1) transparent' : 'rgba(0,0,0,0.1) transparent' }}
      >
        {filtered.map(country => {
          const isActive = activeIds.has(country.id);
          const contColor = CONTINENT_COLORS[country.continent] ?? '#94a3b8';

          return (
            <button
              key={country.id}
              onClick={() => toggleCountry(country)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 text-left group ${
                isActive
                  ? isDark ? 'bg-white/[0.06] hover:bg-white/[0.09]' : 'bg-black/[0.04] hover:bg-black/[0.07]'
                  : isDark ? 'hover:bg-white/[0.04]' : 'hover:bg-black/[0.03]'
              }`}
            >
              {/* Active indicator */}
              <div
                className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-150 ${
                  isActive ? 'border-transparent' : isDark ? 'border-white/20' : 'border-gray-300'
                }`}
                style={isActive ? { backgroundColor: contColor } : {}}
              >
                {isActive && <Check size={11} className="text-white" strokeWidth={3} />}
              </div>

              {/* Flag */}
              <div className="flex-shrink-0 overflow-hidden rounded" style={{ width: 28, height: 20, border: '1px solid rgba(128,128,128,0.2)' }}>
                <img
                  src={`https://flagcdn.com/w40/${country.id}.png`}
                  alt={country.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  onError={(e) => {
                    const t = e.currentTarget;
                    t.style.display = 'none';
                    const fallback = t.nextElementSibling as HTMLElement | null;
                    if (fallback) fallback.style.display = 'inline';
                  }}
                />
                <span className="text-base select-none" style={{ display: 'none', lineHeight: 1 }}>{country.flag}</span>
              </div>

              {/* Name & details */}
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${isDark ? 'text-white/85' : 'text-gray-800'}`}>{country.name}</p>
                <p className={`text-[11px] truncate ${isDark ? 'text-white/30' : 'text-gray-400'}`}>{country.capital}</p>
              </div>

              {/* Continent dot */}
              <div
                className="flex-shrink-0 w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: contColor, opacity: 0.7 }}
              />
            </button>
          );
        })}

        {filtered.length === 0 && (
          <div className={`flex flex-col items-center justify-center py-16 ${isDark ? 'text-white/20' : 'text-gray-300'}`}>
            <Search size={28} className="mb-3" />
            <p className="text-sm font-medium">No countries found</p>
            <p className="text-xs mt-1 opacity-70">Try a different search term</p>
          </div>
        )}
      </div>
    </div>
  );
}
