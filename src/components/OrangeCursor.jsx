import React, { useEffect, useRef } from 'react';
import '../styles/OrangeCursor.css';

export default function OrangeCursor() {
  const ringRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    const state = {
      targetX: -120,
      targetY: -120,
      ringX: -120,
      ringY: -120,
      active: false,
      hovered: false,
    };

    let rafId = 0;

    const tick = () => {
      state.ringX += (state.targetX - state.ringX) * 0.22;
      state.ringY += (state.targetY - state.ringY) * 0.22;

      const ring = ringRef.current;
      const dot = dotRef.current;

      if (ring && dot) {
        if (state.active) {
          const half = state.hovered ? 28 : 20;
          ring.style.opacity = '1';
          dot.style.opacity = '1';
          ring.style.transform = `translate3d(${state.ringX - half}px, ${state.ringY - half}px, 0)`;
          dot.style.transform = `translate3d(${state.targetX - 7}px, ${state.targetY - 7}px, 0)`;
          ring.classList.toggle('hovered', state.hovered);
        } else {
          ring.style.opacity = '0';
          dot.style.opacity = '0';
        }
      }

      if (state.active && (Math.abs(state.targetX - state.ringX) > 0.2 || Math.abs(state.targetY - state.ringY) > 0.2)) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const schedule = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e) => {
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      state.targetX = e.clientX;
      state.targetY = e.clientY;
      state.active = Boolean(target.closest('header, #home'));
      state.hovered = Boolean(target.closest('a, button'));
      schedule();
    };

    const onScroll = () => {
      if (!state.active) return;
      const el = document.elementFromPoint(state.targetX, state.targetY);
      state.active = Boolean(el && el.closest('header, #home'));
      state.hovered = Boolean(el && el.closest('a, button'));
      schedule();
    };

    const onLeave = () => {
      state.active = false;
      schedule();
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="hero-cursor-ring" style={{ opacity: 0 }} aria-hidden="true" />
      <div ref={dotRef} className="hero-cursor-dot" style={{ opacity: 0 }} aria-hidden="true" />
    </>
  );
}
