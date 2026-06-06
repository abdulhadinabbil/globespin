import { useEffect, useRef } from 'react';
import { X, MapPin, Globe, Lightbulb, Languages, Users, Maximize2, RotateCcw } from 'lucide-react';
import { Country } from '../data/countries';

interface ResultModalProps {
  country: Country | null;
  onClose: () => void;
  onSpinAgain: () => void;
}

const CONTINENT_THEMES: Record<string, { bg: string; accent: string; glow: string; mapBg: string }> = {
  'Asia': { bg: 'from-rose-950 to-slate-900', accent: '#f87171', glow: 'rgba(248,113,113,0.3)', mapBg: 'rgba(248,113,113,0.08)' },
  'Europe': { bg: 'from-blue-950 to-slate-900', accent: '#60a5fa', glow: 'rgba(96,165,250,0.3)', mapBg: 'rgba(96,165,250,0.08)' },
  'Africa': { bg: 'from-amber-950 to-slate-900', accent: '#fbbf24', glow: 'rgba(251,191,36,0.3)', mapBg: 'rgba(251,191,36,0.08)' },
  'North America': { bg: 'from-emerald-950 to-slate-900', accent: '#34d399', glow: 'rgba(52,211,153,0.3)', mapBg: 'rgba(52,211,153,0.08)' },
  'South America': { bg: 'from-orange-950 to-slate-900', accent: '#fb923c', glow: 'rgba(251,146,60,0.3)', mapBg: 'rgba(251,146,60,0.08)' },
  'Oceania': { bg: 'from-cyan-950 to-slate-900', accent: '#22d3ee', glow: 'rgba(34,211,238,0.3)', mapBg: 'rgba(34,211,238,0.08)' },
};

// Map image from a public tileset centered on the country location
const COUNTRY_MAP_COORDS: Record<string, [number, number, number]> = {
  // [lat, lng, zoom]
  'af': [33.9, 67.7, 5], 'am': [40.1, 45.0, 6], 'az': [40.1, 47.6, 6],
  'bh': [26.0, 50.6, 9], 'bd': [23.7, 90.4, 6], 'bt': [27.5, 90.4, 7],
  'bn': [4.9, 115.0, 8], 'kh': [12.6, 104.9, 6], 'cn': [35.9, 104.2, 4],
  'cy': [35.1, 33.4, 7], 'ge': [42.3, 43.4, 6], 'in': [20.6, 79.0, 4],
  'id': [-0.8, 113.9, 4], 'ir': [32.4, 53.7, 5], 'iq': [33.2, 43.7, 5],
  'il': [31.0, 34.9, 7], 'jp': [37.1, 138.0, 5], 'jo': [31.2, 36.5, 7],
  'kz': [48.0, 68.0, 4], 'kw': [29.3, 47.5, 9], 'kg': [41.2, 74.8, 6],
  'la': [18.2, 103.9, 6], 'lb': [33.9, 35.9, 8], 'my': [4.2, 109.5, 5],
  'mv': [3.2, 73.2, 7], 'mn': [46.9, 103.8, 4], 'mm': [19.2, 96.7, 5],
  'np': [28.4, 84.1, 6], 'kp': [40.0, 127.5, 6], 'om': [22.0, 57.6, 6],
  'pk': [30.4, 69.3, 5], 'ps': [31.9, 35.2, 8], 'ph': [12.9, 122.0, 5],
  'qa': [25.3, 51.2, 9], 'sa': [24.7, 45.1, 5], 'sg': [1.4, 103.8, 10],
  'kr': [36.6, 128.0, 6], 'lk': [7.9, 80.8, 7], 'sy': [35.0, 38.1, 6],
  'tw': [23.6, 121.0, 7], 'tj': [38.9, 71.3, 6], 'th': [15.9, 100.9, 5],
  'tl': [-8.8, 125.7, 8], 'tr': [39.1, 35.2, 5], 'tm': [39.0, 59.6, 5],
  'ae': [24.5, 54.4, 7], 'uz': [41.4, 64.6, 5], 'vn': [14.1, 108.3, 5],
  'ye': [15.6, 48.5, 6],
  'al': [41.2, 20.2, 7], 'ad': [42.5, 1.5, 10], 'at': [47.5, 14.6, 6],
  'by': [53.7, 27.9, 5], 'be': [50.5, 4.5, 7], 'ba': [44.2, 17.9, 7],
  'bg': [42.7, 25.5, 6], 'hr': [45.2, 15.5, 7], 'cz': [49.8, 15.5, 6],
  'dk': [56.3, 9.5, 6], 'ee': [58.6, 25.0, 6], 'fi': [64.0, 26.0, 5],
  'fr': [46.2, 2.2, 5], 'de': [51.2, 10.5, 5], 'gr': [39.1, 21.8, 6],
  'hu': [47.2, 19.5, 6], 'is': [65.0, -18.0, 5], 'ie': [53.2, -8.2, 6],
  'it': [42.8, 12.8, 5], 'xk': [42.6, 20.9, 8], 'lv': [56.9, 24.6, 6],
  'li': [47.1, 9.6, 10], 'lt': [55.2, 24.0, 6], 'lu': [49.8, 6.1, 9],
  'mt': [35.9, 14.4, 10], 'md': [47.4, 28.4, 7], 'mc': [43.7, 7.4, 13],
  'me': [42.7, 19.4, 8], 'nl': [52.4, 5.3, 7], 'mk': [41.6, 21.7, 7],
  'no': [64.5, 17.5, 4], 'pl': [52.1, 19.4, 5], 'pt': [39.6, -8.2, 6],
  'ro': [45.9, 25.0, 6], 'ru': [61.5, 105.3, 3], 'sm': [43.9, 12.5, 12],
  'rs': [44.0, 21.0, 6], 'sk': [48.7, 19.7, 7], 'si': [46.1, 14.8, 8],
  'es': [40.5, -3.7, 5], 'se': [62.2, 17.6, 4], 'ch': [46.8, 8.2, 7],
  'ua': [49.0, 31.4, 5], 'gb': [55.4, -3.4, 5], 'va': [41.9, 12.5, 14],
  'dz': [28.0, 2.6, 4], 'ao': [-11.2, 17.9, 5], 'bj': [9.3, 2.3, 6],
  'bw': [-22.3, 24.7, 5], 'bf': [12.4, -1.6, 6], 'bi': [-3.4, 30.0, 8],
  'cv': [16.0, -24.0, 8], 'cm': [3.9, 11.5, 5], 'cf': [6.6, 20.9, 5],
  'td': [15.5, 18.7, 5], 'km': [-11.6, 43.3, 9], 'cd': [-2.9, 23.7, 4],
  'cg': [-0.2, 15.8, 6], 'ci': [7.5, -5.5, 6], 'dj': [11.8, 42.6, 8],
  'eg': [26.8, 30.8, 5], 'gq': [1.7, 10.3, 7], 'er': [15.2, 39.8, 6],
  'sz': [-26.5, 31.5, 8], 'et': [9.1, 40.5, 5], 'ga': [-0.8, 11.6, 6],
  'gm': [13.4, -15.3, 8], 'gh': [7.9, -1.0, 6], 'gn': [11.0, -10.9, 6],
  'gw': [12.0, -15.2, 8], 'ke': [0.0, 38.0, 5], 'ls': [-29.6, 28.2, 8],
  'lr': [6.4, -9.4, 7], 'ly': [25.0, 17.2, 5], 'mg': [-18.8, 46.9, 5],
  'mw': [-13.3, 34.3, 6], 'ml': [17.6, -4.0, 5], 'mr': [20.3, -10.9, 5],
  'mu': [-20.3, 57.6, 10], 'ma': [31.8, -7.1, 5], 'mz': [-18.7, 35.5, 5],
  'na': [-22.6, 17.1, 5], 'ne': [17.6, 8.1, 5], 'ng': [9.1, 8.7, 5],
  'rw': [-2.0, 30.0, 8], 'st': [1.0, 7.0, 10], 'sn': [14.5, -14.5, 6],
  'sl': [8.5, -11.8, 7], 'so': [5.2, 46.2, 5], 'za': [-29.0, 25.1, 5],
  'ss': [7.9, 30.2, 6], 'sd': [15.6, 30.5, 5], 'tz': [-6.4, 34.9, 5],
  'tg': [8.6, 0.8, 7], 'tn': [34.0, 9.0, 6], 'ug': [1.4, 32.3, 6],
  'zm': [-13.1, 27.8, 5], 'zw': [-19.0, 29.2, 6],
  'ag': [17.1, -61.8, 10], 'bs': [24.3, -76.0, 7], 'bb': [13.2, -59.6, 11],
  'bz': [17.2, -88.5, 7], 'ca': [60.0, -95.0, 3], 'cr': [9.9, -84.2, 7],
  'cu': [22.0, -80.0, 6], 'dm': [15.4, -61.4, 11], 'do': [18.7, -70.2, 8],
  'sv': [13.8, -89.2, 8], 'gd': [12.1, -61.7, 11], 'gt': [15.8, -90.2, 7],
  'ht': [19.1, -72.3, 8], 'hn': [14.8, -87.2, 7], 'jm': [18.1, -77.3, 9],
  'mx': [24.0, -102.5, 5], 'ni': [12.9, -85.2, 7], 'pa': [8.6, -80.8, 7],
  'kn': [17.3, -62.7, 11], 'lc': [13.9, -60.9, 11], 'vc': [13.3, -61.2, 11],
  'tt': [10.7, -61.2, 9], 'us': [39.5, -98.4, 4],
  'ar': [-34.6, -64.0, 4], 'bo': [-16.3, -63.6, 5], 'br': [-10.0, -53.0, 4],
  'cl': [-35.7, -71.5, 4], 'co': [4.1, -72.5, 5], 'ec': [-1.8, -78.2, 6],
  'gy': [5.0, -58.8, 7], 'py': [-23.4, -58.4, 6], 'pe': [-9.2, -75.0, 5],
  'sr': [4.1, -56.0, 7], 'uy': [-32.5, -55.8, 6], 've': [8.0, -66.6, 5],
  'au': [-27.0, 134.0, 4], 'fj': [-17.7, 178.1, 8], 'ki': [1.9, -157.4, 7],
  'mh': [7.1, 171.2, 8], 'fm': [6.9, 158.2, 7], 'nr': [-0.5, 166.9, 12],
  'nz': [-42.0, 172.0, 5], 'pw': [7.5, 134.6, 9], 'pg': [-6.3, 144.0, 5],
  'ws': [-13.8, -172.1, 9], 'sb': [-9.6, 160.2, 7], 'to': [-21.2, -175.2, 9],
  'tv': [-8.5, 179.2, 12], 'vu': [-15.4, 167.0, 8], 'ck': [-21.2, -159.8, 10],
  'sc': [-4.7, 55.5, 10], 'eh': [24.2, -12.9, 6],
};

export function ResultModal({ country, onClose, onSpinAgain }: ResultModalProps) {
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!country) return;
    const el = backdropRef.current;
    if (!el) return;
    el.style.opacity = '0';
    requestAnimationFrame(() => {
      el.style.transition = 'opacity 0.25s ease';
      el.style.opacity = '1';
    });
  }, [country]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!country) return null;

  const theme = CONTINENT_THEMES[country.continent] ?? CONTINENT_THEMES['Asia'];
  const coords = COUNTRY_MAP_COORDS[country.id];

  // OpenStreetMap tile URL for map preview
  const getMapUrl = () => {
    if (!coords) return null;
    const [lat, lng, zoom] = coords;
    // Use a tile from OpenStreetMap
    const tileX = Math.floor((lng + 180) / 360 * Math.pow(2, zoom));
    const tileY = Math.floor((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * Math.pow(2, zoom));
    return `https://tile.openstreetmap.org/${zoom}/${tileX}/${tileY}.png`;
  };

  const mapUrl = getMapUrl();

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(12px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="relative w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden"
        style={{
          background: 'linear-gradient(160deg, #0f172a 0%, #1e293b 100%)',
          border: `1px solid ${theme.accent}22`,
          boxShadow: `0 0 80px ${theme.glow}, 0 32px 64px rgba(0,0,0,0.7)`,
          animation: 'modalIn 0.4s cubic-bezier(0.34,1.4,0.64,1) forwards',
          maxHeight: '92vh',
          overflowY: 'auto',
        }}
      >
        {/* Top accent line */}
        <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, transparent 0%, ${theme.accent} 30%, ${theme.accent} 70%, transparent 100%)` }} />

        {/* Map header */}
        <div className="relative h-40 overflow-hidden">
          {mapUrl ? (
            <img
              src={mapUrl}
              alt={`Map of ${country.name}`}
              className="w-full h-full object-cover"
              style={{ filter: 'saturate(0.7) brightness(0.5)', imageRendering: 'auto' }}
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
          ) : (
            <div className="w-full h-full" style={{ background: theme.mapBg }} />
          )}

          {/* Gradient overlay */}
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to bottom, rgba(15,23,42,0.3) 0%, rgba(15,23,42,0.9) 100%)' }}
          />

          {/* Map attribution */}
          {mapUrl && (
            <div className="absolute bottom-2 right-2 text-[9px] text-white/30">
              © OpenStreetMap
            </div>
          )}

          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/40 backdrop-blur-sm text-white/70 hover:text-white hover:bg-black/60 transition-all duration-200"
          >
            <X size={18} />
          </button>

          {/* Flag + Name overlay */}
          <div className="absolute bottom-4 left-5 flex items-end gap-4">
            <div
              style={{
                filter: `drop-shadow(0 4px 16px ${theme.glow})`,
                animation: 'bounceIn 0.5s cubic-bezier(0.34,1.56,0.64,1) 0.1s both',
                width: 72,
                height: 54,
                flexShrink: 0,
                borderRadius: 6,
                overflow: 'hidden',
                border: '2px solid rgba(255,255,255,0.25)',
                boxShadow: `0 4px 16px ${theme.glow}`,
                position: 'relative',
              }}
            >
              <img
                src={`https://flagcdn.com/w80/${country.id}.png`}
                alt={`Flag of ${country.name}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                onError={(e) => {
                  const t = e.currentTarget;
                  t.style.display = 'none';
                  const fallback = t.nextElementSibling as HTMLElement | null;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              <span
                className="text-5xl select-none leading-none"
                style={{ display: 'none', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', position: 'absolute', inset: 0 }}
              >
                {country.flag}
              </span>
            </div>
            <div className="pb-1">
              <h2 className="text-2xl font-extrabold text-white tracking-tight leading-none">
                {country.name}
              </h2>
              <span
                className="inline-block mt-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ backgroundColor: `${theme.accent}20`, color: theme.accent, border: `1px solid ${theme.accent}40` }}
              >
                {country.continent}
              </span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-5 pb-6 pt-4 space-y-4">
          {/* Greeting */}
          <div
            className="rounded-2xl p-4 text-center"
            style={{ background: `${theme.accent}10`, border: `1px solid ${theme.accent}25` }}
          >
            <div className="flex items-center justify-center gap-2 mb-1.5">
              <Languages size={13} style={{ color: theme.accent }} />
              <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: theme.accent }}>
                {country.greetingLanguage}
              </span>
            </div>
            <p className="text-3xl font-bold text-white">{country.greeting}</p>
            <p className="text-xs text-white/35 mt-1">Local greeting</p>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-3 gap-3">
            <InfoCard icon={<MapPin size={13} style={{ color: theme.accent }} />} label="Capital" value={country.capital} accent={theme.accent} />
            {country.population && (
              <InfoCard icon={<Users size={13} style={{ color: theme.accent }} />} label="Population" value={country.population} accent={theme.accent} />
            )}
            {country.area && (
              <InfoCard icon={<Maximize2 size={13} style={{ color: theme.accent }} />} label="Area" value={country.area} accent={theme.accent} />
            )}
          </div>

          {/* Fun fact */}
          <div
            className="rounded-2xl p-4"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <div className="flex items-center gap-2 mb-2.5">
              <Lightbulb size={13} style={{ color: theme.accent }} />
              <span className="text-xs font-semibold uppercase tracking-widest text-white/40">Fun Fact</span>
            </div>
            <p className="text-sm text-white/75 leading-relaxed">{country.funFact}</p>
          </div>

          {/* Globe link */}
          <a
            href={`https://en.wikipedia.org/wiki/${encodeURIComponent(country.name)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs font-medium transition-all duration-200 hover:opacity-80"
            style={{ color: theme.accent }}
          >
            <Globe size={13} />
            Learn more on Wikipedia
          </a>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              onClick={onClose}
              className="flex-1 py-3.5 rounded-2xl font-semibold text-sm transition-all duration-200 hover:opacity-90 active:scale-95 border border-white/10 text-white/60 hover:text-white hover:bg-white/[0.06]"
            >
              Close
            </button>
            <button
              onClick={onSpinAgain}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm transition-all duration-200 hover:opacity-90 active:scale-95 text-white"
              style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}bb)`, boxShadow: `0 4px 20px ${theme.glow}` }}
            >
              <RotateCcw size={14} />
              Spin Again
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.9) translateY(20px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes bounceIn {
          from { opacity: 0; transform: scale(0.2); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

function InfoCard({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string; accent: string }) {
  return (
    <div
      className="rounded-2xl p-3.5"
      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      <div className="flex items-center gap-1.5 mb-1.5">
        {icon}
        <span className="text-[10px] font-semibold uppercase tracking-widest text-white/35">{label}</span>
      </div>
      <p className="text-white font-semibold text-xs leading-snug">{value}</p>
    </div>
  );
}
