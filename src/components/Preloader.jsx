import React, { useEffect, useState } from 'react';
import '../styles/Preloader.css';
import brandLogo from '../assets/sapthashree-logo.png';

export default function Preloader() {
  const [phase, setPhase] = useState('loading'); // 'loading' | 'exiting' | 'done'
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPercent(100);
      setPhase('done');
      return undefined;
    }

    const start = performance.now();
    const duration = 1150;
    let rafId = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setPercent(Math.round(eased * 100));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    const t1 = setTimeout(() => setPhase('exiting'), 1250);
    const t2 = setTimeout(() => setPhase('done'), 1800);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      className={`site-preloader ${phase === 'exiting' ? 'exiting' : ''}`}
      aria-hidden={phase === 'exiting'}
    >
      <div className="preloader-inner">
        <div className="preloader-emblem">
          <img
            src={brandLogo}
            alt="Sapthashree Construction"
            className="preloader-logo-img"
          />
        </div>

        <div className="font-display preloader-title">SAPTHASHREE CONSTRUCTION</div>
        <div className="preloader-sub">14 YEARS OF EXCELLENCE · CHENNAI</div>

        <div className="preloader-progress-wrap">
          <div className="preloader-bar-track">
            <div className="preloader-bar-fill" />
          </div>
          <span className="preloader-pct">{String(percent).padStart(2, '0')}%</span>
        </div>
      </div>
    </div>
  );
}