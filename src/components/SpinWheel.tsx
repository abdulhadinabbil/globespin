import { useRef, useEffect, useCallback, useState } from 'react';
import { Country } from '../data/countries';
import { useSound } from '../hooks/useSound';

interface SpinWheelProps {
  countries: Country[];
  onResult: (country: Country) => void;
  spinning: boolean;
  setSpinning: (v: boolean) => void;
}

const MIN_SEGMENTS = 2;

// Cache for preloaded flag images keyed by country id
const flagImageCache = new Map<string, HTMLImageElement>();

function preloadFlagImage(id: string): Promise<HTMLImageElement> {
  if (flagImageCache.has(id)) {
    return Promise.resolve(flagImageCache.get(id)!);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      flagImageCache.set(id, img);
      resolve(img);
    };
    img.onerror = () => {
      // Create a blank placeholder on error
      const placeholder = new Image();
      flagImageCache.set(id, placeholder);
      resolve(placeholder);
    };
    img.src = `https://flagcdn.com/w40/${id}.png`;
  });
}

export function SpinWheel({ countries, onResult, spinning, setSpinning }: SpinWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rotationRef = useRef(0);
  const rafRef = useRef<number>(0);
  const lastTickSegRef = useRef(-1);
  const { playTick, playWin, playSpinStart } = useSound();
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);
  const [glowing, setGlowing] = useState(false);
  const glowingRef = useRef(false);
  const winnerIndexRef = useRef<number | null>(null);
  const flagsLoadedRef = useRef(false);

  const segmentAngle = countries.length > 0 ? (Math.PI * 2) / countries.length : Math.PI * 2;

  const getWinnerIndex = useCallback((rotation: number) => {
    if (countries.length === 0) return 0;
    const normalized = ((rotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const pointerAngle = Math.PI * 1.5;
    const adjusted = (pointerAngle - normalized + Math.PI * 2) % (Math.PI * 2);
    return Math.floor(adjusted / segmentAngle) % countries.length;
  }, [countries.length, segmentAngle]);

  const drawWheel = useCallback((rotation: number, highlightIndex: number | null, isGlowing: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false })!;
    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const outerR = size / 2 - 12;
    const innerR = outerR * 0.18;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, size, size);

    if (countries.length < MIN_SEGMENTS) {
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.font = `${size * 0.036}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Add at least 2 countries', cx, cy);
      return;
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);

    // Outer glow ring
    const glowGrad = ctx.createRadialGradient(0, 0, outerR - 2, 0, 0, outerR + 16);
    glowGrad.addColorStop(0, isGlowing ? 'rgba(250,204,21,0.4)' : 'rgba(14,165,233,0.2)');
    glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.beginPath();
    ctx.arc(0, 0, outerR + 16, 0, Math.PI * 2);
    ctx.fillStyle = glowGrad;
    ctx.fill();

    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(0, 0, outerR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.shadowBlur = 0;

    countries.forEach((country, i) => {
      const startAngle = i * segmentAngle;
      const endAngle = startAngle + segmentAngle;
      const isWinner = highlightIndex === i;
      const midAngle = startAngle + segmentAngle / 2;

      ctx.save();

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, outerR, startAngle, endAngle);
      ctx.closePath();

      if (isWinner && isGlowing) {
        const grad = ctx.createRadialGradient(0, 0, innerR, 0, 0, outerR);
        grad.addColorStop(0, '#fef9c3');
        grad.addColorStop(0.3, country.color);
        grad.addColorStop(1, shadeColor(country.color, -25));
        ctx.fillStyle = grad;
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 25;
      } else {
        const grad = ctx.createRadialGradient(0, 0, innerR, 0, 0, outerR);
        grad.addColorStop(0, lightenColor(country.color, 20));
        grad.addColorStop(1, shadeColor(country.color, -20));
        ctx.fillStyle = grad;
      }
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.beginPath();
      ctx.moveTo(Math.cos(startAngle) * innerR, Math.sin(startAngle) * innerR);
      ctx.lineTo(Math.cos(startAngle) * outerR, Math.sin(startAngle) * outerR);
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.restore();

      // Text and flag
      const textR = outerR * 0.58;
      const tx = Math.cos(midAngle) * textR;
      const ty = Math.sin(midAngle) * textR;

      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(midAngle + Math.PI / 2);

      const availArc = segmentAngle * outerR;
      const flagW = Math.min(availArc * 0.55, size * 0.072, 38);
      const flagH = flagW * 0.67;

      if (flagW >= 8) {
        const img = flagImageCache.get(country.id);
        if (img && img.complete && img.naturalWidth > 0) {
          // Draw flag image with rounded clip
          ctx.save();
          const rx = -flagW / 2;
          const ry = -flagH - 2;
          const radius = 2;
          ctx.beginPath();
          ctx.moveTo(rx + radius, ry);
          ctx.lineTo(rx + flagW - radius, ry);
          ctx.quadraticCurveTo(rx + flagW, ry, rx + flagW, ry + radius);
          ctx.lineTo(rx + flagW, ry + flagH - radius);
          ctx.quadraticCurveTo(rx + flagW, ry + flagH, rx + flagW - radius, ry + flagH);
          ctx.lineTo(rx + radius, ry + flagH);
          ctx.quadraticCurveTo(rx, ry + flagH, rx, ry + flagH - radius);
          ctx.lineTo(rx, ry + radius);
          ctx.quadraticCurveTo(rx, ry, rx + radius, ry);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(img, rx, ry, flagW, flagH);
          ctx.restore();
          // Border around flag
          ctx.strokeStyle = 'rgba(255,255,255,0.3)';
          ctx.lineWidth = 0.5;
          ctx.strokeRect(-flagW / 2, -flagH - 2, flagW, flagH);
        } else {
          // Fallback: emoji flag if image not loaded
          ctx.font = `${flagW * 0.85}px serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'alphabetic';
          ctx.fillText(country.flag, 0, 0);
        }
      }

      // Name label
      if (availArc > 22) {
        const fontSize = Math.min(flagW * 0.38, size * 0.022, 12);
        if (fontSize >= 5) {
          ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
          ctx.fillStyle = 'rgba(255,255,255,0.95)';
          ctx.textBaseline = 'top';
          ctx.textAlign = 'center';
          ctx.shadowColor = 'rgba(0,0,0,0.9)';
          ctx.shadowBlur = 4;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 1;

          const maxW = availArc * 0.8;
          let label = country.name;
          while (ctx.measureText(label).width > maxW && label.length > 2) {
            label = label.slice(0, -1);
          }
          if (label !== country.name) label += '…';
          ctx.fillText(label, 0, 2);
          ctx.shadowBlur = 0;
        }
      }

      ctx.restore();
    });

    ctx.restore();

    // Center cap shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(cx, cy, innerR * 1.15, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();

    const capGrad = ctx.createRadialGradient(cx - innerR * 0.3, cy - innerR * 0.3, 0, cx, cy, innerR * 1.15);
    capGrad.addColorStop(0, '#334155');
    capGrad.addColorStop(0.6, '#1e293b');
    capGrad.addColorStop(1, '#0f172a');
    ctx.beginPath();
    ctx.arc(cx, cy, innerR * 1.15, 0, Math.PI * 2);
    ctx.fillStyle = capGrad;
    ctx.fill();

    const capBorderGrad = ctx.createLinearGradient(cx - innerR, cy - innerR, cx + innerR, cy + innerR);
    capBorderGrad.addColorStop(0, 'rgba(255,255,255,0.25)');
    capBorderGrad.addColorStop(1, 'rgba(255,255,255,0.05)');
    ctx.beginPath();
    ctx.arc(cx, cy, innerR * 1.15, 0, Math.PI * 2);
    ctx.strokeStyle = capBorderGrad;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = `800 ${size * 0.034}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = isGlowing ? '#fbbf24' : 'rgba(255,255,255,0.85)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SPIN', cx, cy);

    // Pointer
    const pw = size * 0.036;
    const ph = size * 0.055;
    ctx.save();
    ctx.translate(cx, 6);

    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 8;

    ctx.beginPath();
    ctx.moveTo(0, ph);
    ctx.lineTo(-pw / 2, 0);
    ctx.lineTo(pw / 2, 0);
    ctx.closePath();

    const ptGrad = ctx.createLinearGradient(0, 0, 0, ph);
    ptGrad.addColorStop(0, isGlowing ? '#fbbf24' : '#f0f9ff');
    ptGrad.addColorStop(1, isGlowing ? '#f59e0b' : '#94a3b8');
    ctx.fillStyle = ptGrad;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }, [countries, segmentAngle]);

  // Preload flag images for current country set, then redraw
  useEffect(() => {
    flagsLoadedRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    const size = Math.min(parent?.clientWidth ?? 480, 480);
    canvas.width = size;
    canvas.height = size;
    drawWheel(rotationRef.current, winnerIndexRef.current, glowingRef.current);

    const uncached = countries.filter(c => !flagImageCache.has(c.id));
    if (uncached.length === 0) {
      flagsLoadedRef.current = true;
      return;
    }

    let loaded = 0;
    uncached.forEach(country => {
      preloadFlagImage(country.id).then(() => {
        loaded++;
        if (loaded === uncached.length) {
          flagsLoadedRef.current = true;
          if (!spinning) {
            drawWheel(rotationRef.current, winnerIndexRef.current, glowingRef.current);
          }
        } else if (loaded % 20 === 0 && !spinning) {
          drawWheel(rotationRef.current, winnerIndexRef.current, glowingRef.current);
        }
      });
    });
  }, [countries, drawWheel, spinning]);

  useEffect(() => {
    if (!spinning) return;

    const totalSpins = 8 + Math.random() * 6;
    const targetRotation = rotationRef.current + Math.PI * 2 * totalSpins;
    const duration = 3500 + Math.random() * 1500;
    const startTime = performance.now();
    const startRotation = rotationRef.current;

    playSpinStart();
    setWinnerIndex(null);
    winnerIndexRef.current = null;
    setGlowing(false);
    glowingRef.current = false;
    lastTickSegRef.current = -1;

    const easeOut = (t: number) => 1 - Math.pow(1 - t, 5);

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOut(progress);
      const currentRotation = startRotation + (targetRotation - startRotation) * eased;
      rotationRef.current = currentRotation;

      const currentSeg = Math.floor(
        (((currentRotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / segmentAngle
      ) % countries.length;

      if (currentSeg !== lastTickSegRef.current && lastTickSegRef.current !== -1) {
        const remainingProgress = 1 - progress;
        if (remainingProgress > 0.05) playTick();
      }
      lastTickSegRef.current = currentSeg;

      const idx = getWinnerIndex(currentRotation);
      drawWheel(currentRotation, progress > 0.88 ? idx : null, false);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        const finalIndex = getWinnerIndex(currentRotation);
        setWinnerIndex(finalIndex);
        winnerIndexRef.current = finalIndex;
        setGlowing(true);
        glowingRef.current = true;
        drawWheel(currentRotation, finalIndex, true);
        setSpinning(false);
        playWin();
        setTimeout(() => {
          onResult(countries[finalIndex]);
          setGlowing(false);
          glowingRef.current = false;
          drawWheel(rotationRef.current, finalIndex, false);
        }, 800);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [spinning, countries, drawWheel, getWinnerIndex, onResult, playSpinStart, playTick, playWin, setSpinning, segmentAngle]);

  useEffect(() => {
    if (!spinning) {
      drawWheel(rotationRef.current, winnerIndex, glowing);
    }
  }, [glowing, spinning, drawWheel, winnerIndex]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (spinning || countries.length < MIN_SEGMENTS) return;
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);
    const dist = Math.sqrt((mx - cx) ** 2 + (my - cy) ** 2);
    const innerR = (canvas.width / 2 - 12) * 0.18 * 1.15;
    if (dist < innerR * 1.5) {
      setSpinning(true);
    }
  };

  return (
    <div className="relative flex items-center justify-center w-full">
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        className="cursor-pointer rounded-full"
        style={{
          maxWidth: '100%',
          filter: 'drop-shadow(0 8px 32px rgba(0,0,0,0.5)) drop-shadow(0 0 60px rgba(14,165,233,0.15))',
        }}
      />
    </div>
  );
}

function shadeColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, Math.min(255, (num >> 16) + percent));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + percent));
  const b = Math.max(0, Math.min(255, (num & 0xff) + percent));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function lightenColor(hex: string, percent: number): string {
  return shadeColor(hex, percent);
}
