import React, { useEffect, useRef } from 'react';
import '../styles/AboutSection.css';
import aboutEngineerImg from '../assets/about_engineer.jpg';

const ABOUT_TEXT =
  'Sapthashree Construction is a leading construction company specializing in residential, commercial and industrial projects. With a focus on quality, innovation and sustainability, we ensure timely and cost-effective project delivery. Our team manages each project from design to completion, maintaining high standards of excellence, and we are committed to building long-lasting relationships with our clients. With over 14 years of experience, we also offer house bookings for rent or sale.';

const ABOUT_WORDS = ABOUT_TEXT.split(' ');

export default function AboutSection() {
  const sectionRef = useRef(null);
  const wordsWrapRef = useRef(null);
  const photoRef = useRef(null);

  useEffect(() => {
    const node = sectionRef.current;
    const wordsWrap = wordsWrapRef.current;
    if (!node || !wordsWrap) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      const spans = wordsWrap.children;
      for (let i = 0; i < spans.length; i += 1) {
        spans[i].style.opacity = '1';
      }
      return undefined;
    }

    let rafId = 0;
    let curShift = 0;
    let curProgress = -1;
    let isVisible = false;

    const clamp01 = (v) => Math.max(0, Math.min(1, v));

    const computeTargets = () => {
      const vh = Math.max(1, window.innerHeight);
      const pRect = wordsWrap.getBoundingClientRect();
      // Matches GSAP ScrollTrigger: start 'top 80%', end 'bottom 58%'
      const startY = vh * 0.82;
      const endY = vh * 0.56 - pRect.height;
      const denom = Math.max(1, startY - endY);
      const targetProgress = clamp01((startY - pRect.top) / denom);

      const sRect = node.getBoundingClientRect();
      const targetShift = clamp01((vh - sRect.top) / (vh + sRect.height)) * 12 - 6;
      return { targetProgress, targetShift };
    };

    const applyWordOpacities = (progress) => {
      const spans = wordsWrap.children;
      const total = spans.length;
      if (total === 0) return;

      // Smooth cascading window per word so words illuminate gradually as user scrolls
      const windowSize = 0.24;
      for (let i = 0; i < total; i += 1) {
        const wordStart = (i / Math.max(1, total - 1)) * (1 - windowSize);
        const wordT = clamp01((progress - wordStart) / windowSize);
        const opacity = 0.28 + 0.72 * wordT;
        spans[i].style.opacity = opacity.toFixed(4);
      }
    };

    const update = () => {
      if (!sectionRef.current || !wordsWrapRef.current) {
        rafId = 0;
        return;
      }

      const { targetProgress, targetShift } = computeTargets();
      if (curProgress < 0) {
        curProgress = targetProgress;
        curShift = targetShift;
      } else {
        curProgress += (targetProgress - curProgress) * 0.18;
        curShift += (targetShift - curShift) * 0.14;
      }

      applyWordOpacities(curProgress);

      if (photoRef.current) {
        photoRef.current.style.transform = `translate3d(0, ${curShift.toFixed(3)}%, 0)`;
      }

      const settled =
        Math.abs(targetProgress - curProgress) < 0.002 &&
        Math.abs(targetShift - curShift) < 0.02;

      if (!settled && isVisible) {
        rafId = requestAnimationFrame(update);
      } else {
        applyWordOpacities(targetProgress);
        if (photoRef.current) {
          photoRef.current.style.transform = `translate3d(0, ${targetShift.toFixed(3)}%, 0)`;
        }
        rafId = 0;
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) scheduleUpdate();
      },
      { rootMargin: '200px 0px' }
    );
    observer.observe(node);

    // Initialize immediately in case user loads or jumps mid-page
    const initial = computeTargets();
    curProgress = initial.targetProgress;
    curShift = initial.targetShift;
    applyWordOpacities(curProgress);

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  return (
    <section id="about" ref={sectionRef} className="theme-light section-pad about-section">
      <div className="container-editorial about-grid">
        <div>
          <span className="label-editorial">ABOUT US · 14 YEARS OF EXPERIENCE</span>
          <h2 className="font-display section-heading">
            BUILT FOR LASTING QUALITY &amp; TRUST
          </h2>

          <p ref={wordsWrapRef} className="about-narrative">
            {ABOUT_WORDS.map((word, idx) => (
              <span key={`${word}-${idx}`} className="word-reveal" style={{ opacity: 0.28 }}>
                {word}
                {idx < ABOUT_WORDS.length - 1 ? '\u00A0' : ''}
              </span>
            ))}
          </p>

          <div className="about-meta-row">
            <div>
              <div className="about-meta-label">FOUNDER &amp; CEO</div>
              <div className="about-meta-value">RAKESH DAYALAN</div>
            </div>
            <div>
              <div className="about-meta-label">EXPERIENCE</div>
              <div className="about-meta-value">14 YEARS</div>
            </div>
            <div>
              <div className="about-meta-label">SERVICES</div>
              <div className="about-meta-value">BUILD · RENT · SALE</div>
            </div>
          </div>
        </div>

        <div className="about-photo-frame">
          <div className="about-photo-wireframe">
            <div className="about-photo-img-wrap photo-vignette">
              <img
                ref={photoRef}
                src={aboutEngineerImg}
                alt="Rakesh Dayalan reviewing architectural drawings on site"
                className="photo-grade"
              />
            </div>
          </div>
          <div className="about-caption">
            RAKESH DAYALAN, FOUNDER &amp; CEO — SAPTHASHREE CONSTRUCTION
          </div>
        </div>
      </div>
    </section>
  );
}
