import React, { useEffect, useRef, useState } from 'react';
import '../styles/TrackRecordSection.css';
import { TRACK_RECORD } from '../data/siteData';
import useRevealBatch from '../hooks/useRevealBatch';

function AnimatedCounter({ target }) {
  const [count, setCount] = useState(0);
  const elRef = useRef(null);
  const startedRef = useRef(false);

  useEffect(() => {
    const node = elRef.current;
    if (!node) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(target);
      return undefined;
    }

    let rafId = 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          const start = performance.now();
          const duration = 1500;

          const step = (now) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            setCount(Math.round(eased * target));
            if (t < 1) {
              rafId = requestAnimationFrame(step);
            } else {
              rafId = 0;
            }
          };

          rafId = requestAnimationFrame(step);
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [target]);

  return <span ref={elRef}>{count}</span>;
}

export default function TrackRecordSection() {
  const sectionRef = useRef(null);
  useRevealBatch(sectionRef, '.track-card', 100);

  return (
    <section ref={sectionRef} className="theme-dark section-pad">
      <div className="container-editorial">
        <div className="track-header-grid">
          <div>
            <span className="label-editorial">OUR TRACK RECORD</span>
            <h2 className="font-display section-heading" style={{ marginBottom: 0 }}>
              MEASURED BY EVERY DELIVERY
            </h2>
          </div>

          <p className="track-subtitle">
            Over 14 years of residential, commercial, and industrial construction across key Chennai
            neighborhoods—managed from concept to handover.
          </p>
        </div>

        <div className="track-grid">
          {TRACK_RECORD.map((item) => (
            <div key={item.title} className="track-card reveal-batch-item">
              <div className="track-stat-row">
                {item.isNumeric ? (
                  <div className="track-number">
                    <AnimatedCounter target={item.value} />
                    <span className="plus">{item.suffix}</span>
                  </div>
                ) : (
                  <>
                    <div className="track-number tbd">{item.value}</div>
                    <span className="track-pending-badge">{item.badge}</span>
                  </>
                )}
              </div>

              <div className="track-divider" />
              <h3 className="track-card-title">{item.title}</h3>
              <p className="track-card-desc">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
