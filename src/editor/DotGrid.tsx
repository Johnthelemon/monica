import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { useViewport } from '@xyflow/react';

/*
 * The editor's dot grid, drawn on a canvas so each dot can have its own
 * opacity. Dropping something sends a ripple through the dots like a drop
 * on water. Only the dots' opacity changes, never the background, and there
 * is no ripple when the phone asks for reduced motion.
 */

export interface DotGridHandle {
  /** Starts a ripple at a point on the screen. */
  ripple: (clientX: number, clientY: number) => void;
}

const SPACING = 24; // in canvas units, so the grid zooms with the nodes
const BASE_ALPHA = 0.2;
const RIPPLE_ALPHA = 0.75;
const RIPPLE_SPEED = 520; // px per second
const RIPPLE_WIDTH = 46; // px
const RIPPLE_LIFE = 1.5; // seconds

interface Ripple {
  x: number;
  y: number;
  start: number;
}

/** Must be rendered inside <ReactFlow> so it can follow panning and zooming. */
export const DotGrid = forwardRef<DotGridHandle>(function DotGrid(_props, ref) {
  const viewport = useViewport();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewportRef = useRef(viewport);
  const ripples = useRef<Ripple[]>([]);
  const frame = useRef(0);
  const drawRef = useRef<() => void>(() => {});

  viewportRef.current = viewport;

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;

    const draw = () => {
      frame.current = 0;
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const { x, y, zoom } = viewportRef.current;
      let step = SPACING * zoom;
      while (step < 14) step *= 2;
      const radius = Math.min(1.6, Math.max(0.9, 1.25 * zoom));
      const offsetX = ((x % step) + step) % step;
      const offsetY = ((y % step) + step) % step;

      const now = performance.now() / 1000;
      const rect = canvas.getBoundingClientRect();
      const active = ripples.current
        .filter((r) => now - r.start < RIPPLE_LIFE)
        .map((r) => {
          const age = now - r.start;
          return { x: r.x - rect.left, y: r.y - rect.top, radius: age * RIPPLE_SPEED, strength: (1 - age / RIPPLE_LIFE) ** 2 };
        });
      ripples.current = ripples.current.filter((r) => now - r.start < RIPPLE_LIFE);

      for (let py = offsetY; py < h; py += step) {
        for (let px = offsetX; px < w; px += step) {
          let alpha = BASE_ALPHA;
          for (const r of active) {
            const d = Math.hypot(px - r.x, py - r.y) - r.radius;
            alpha += RIPPLE_ALPHA * r.strength * Math.exp(-((d / RIPPLE_WIDTH) ** 2));
          }
          ctx.fillStyle = `rgba(243, 233, 220, ${Math.min(1, alpha)})`;
          ctx.beginPath();
          ctx.arc(px, py, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (active.length > 0) frame.current = requestAnimationFrame(draw);
    };

    drawRef.current = () => {
      if (!frame.current) frame.current = requestAnimationFrame(draw);
    };
    drawRef.current();

    const observer = new ResizeObserver(() => drawRef.current());
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, []);

  useEffect(() => drawRef.current(), [viewport]);

  useImperativeHandle(ref, () => ({
    ripple(clientX, clientY) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      ripples.current.push({ x: clientX, y: clientY, start: performance.now() / 1000 });
      drawRef.current();
    },
  }));

  return <canvas ref={canvasRef} className="dot-grid" aria-hidden="true" />;
});
