'use client';

import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

const DWELL_MS = 4500;

function advance(el: HTMLElement, direction: number, reduced: boolean) {
  if (!el.firstElementChild) return;
  const step =
    el.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap);
  const max = el.scrollWidth - el.clientWidth;
  if (max < 2) return;
  const wrap = direction > 0 ? el.scrollLeft >= max - 2 : el.scrollLeft <= 2;
  el.scrollTo({
    left: wrap ? (direction > 0 ? 0 : max) : el.scrollLeft + step * direction,
    behavior: reduced || wrap ? 'instant' : 'smooth',
  });
}

export function RailControls({ children }: { readonly children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [overflow, setOverflow] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => setReduced(query.matches);
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth;
      setOverflow(max > 1);
      setProgress(max > 1 ? Math.max(0, Math.min(1, el.scrollLeft / max)) : 0);
    };
    const frame = requestAnimationFrame(() => {
      motion();
      measure();
    });
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    query.addEventListener('change', motion);
    el.addEventListener('scroll', measure, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      query.removeEventListener('change', motion);
      el.removeEventListener('scroll', measure);
    };
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el || !overflow || paused || reduced) return;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting === true;
    });
    observer.observe(el);
    const timer = window.setInterval(() => {
      if (
        visible &&
        !document.hidden &&
        !el.contains(document.activeElement) &&
        !el.matches(':active')
      )
        advance(el, 1, false);
    }, DWELL_MS);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
    };
  }, [overflow, paused, reduced]);

  const control =
    'inline-grid size-11 place-items-center rounded-full border border-border text-primary hover:border-primary hover:bg-surface-tint focus-visible:outline-2 focus-visible:outline-focus';
  return (
    <>
      <ul
        id="catalogue-rail"
        aria-label="Products"
        ref={track}
        className="mt-8 flex snap-x snap-mandatory list-none gap-6 overflow-x-auto p-1 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
      {overflow && (
        <div className="mt-3 flex items-center gap-3">
          <div
            aria-hidden="true"
            className="relative me-3 h-1 flex-1 overflow-hidden rounded-full bg-border"
          >
            <span
              className="absolute h-full w-1/4 rounded-full bg-primary"
              style={{ left: `${progress * 75}%` }}
            />
          </div>
          {!reduced && (
            <button
              type="button"
              className={control}
              aria-label={paused ? 'Resume product rotation' : 'Pause product rotation'}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
          {([-1, 1] as const).map((d) => (
            <button
              key={d}
              type="button"
              className={control}
              aria-controls="catalogue-rail"
              aria-label={d === 1 ? 'Next product' : 'Previous product'}
              onClick={() => {
                if (track.current) advance(track.current, d, reduced);
              }}
            >
              {d === 1 ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
