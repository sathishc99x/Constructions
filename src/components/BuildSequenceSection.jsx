import React, { useEffect, useRef, useState } from 'react';
import '../styles/BuildSequenceSection.css';
import { Layers, Pause, Play, RotateCcw } from 'lucide-react';
import BuildingScene from './BuildingScene';
import { BUILD_STAGES } from '../data/siteData';

export default function BuildSequenceSection() {
  const outerRef = useRef(null);
  const liveProgressRef = useRef(0);
  const [hudProgress, setHudProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isXray, setIsXray] = useState(false);
  const [isOrbited, setIsOrbited] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const manualOverrideRef = useRef(false);
  const overrideScrollYRef = useRef(0);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Event-driven scroll reader: updates liveProgressRef on scroll without layout thrashing
  // and resumes automatically after manual slider/stage interactions once the user scrolls.
  useEffect(() => {
    let rafId = 0;
    let lastWeek = -1;
    let lastPct = -1;

    const updateFromScroll = () => {
      rafId = 0;
      if (isPlayingRef.current || !outerRef.current) return;

      if (manualOverrideRef.current) {
        if (Math.abs(window.scrollY - overrideScrollYRef.current) <= 20) {
          return;
        }
        manualOverrideRef.current = false;
      }

      const rect = outerRef.current.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable > 0) {
        const clamped = Math.max(0, Math.min(1, -rect.top / scrollable));
        liveProgressRef.current = clamped;
        const wk = Math.max(1, Math.min(42, Math.round(1 + clamped * 41)));
        const pct = Math.round(clamped * 100);
        if (wk !== lastWeek || pct !== lastPct) {
          lastWeek = wk;
          lastPct = pct;
          setHudProgress(clamped);
        }
      }
    };

    const onScroll = () => {
      if (manualOverrideRef.current && !isPlayingRef.current) {
        if (Math.abs(window.scrollY - overrideScrollYRef.current) > 20) {
          manualOverrideRef.current = false;
        }
      }
      if (!rafId) {
        rafId = requestAnimationFrame(updateFromScroll);
      }
    };

    const onResize = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [isPlaying]);

  // 20s Auto-Playback Loop
  useEffect(() => {
    if (!isPlaying) return undefined;
    let frameId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      const next = Math.min(1, liveProgressRef.current + dt / 20);
      liveProgressRef.current = next;
      setHudProgress(next);
      if (next >= 1) {
        overrideScrollYRef.current = window.scrollY;
        setIsPlaying(false);
        return;
      }
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying]);

  const markManualOverride = () => {
    manualOverrideRef.current = true;
    overrideScrollYRef.current = window.scrollY;
  };

  const handlePlayToggle = () => {
    markManualOverride();
    if (liveProgressRef.current >= 0.992) {
      liveProgressRef.current = 0;
      setHudProgress(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const handleSliderChange = (e) => {
    markManualOverride();
    setIsPlaying(false);
    const val = Number(e.target.value) / 1000;
    liveProgressRef.current = val;
    setHudProgress(val);
  };

  const handleStageSelect = (index) => {
    markManualOverride();
    setIsPlaying(false);
    const target = Math.min(0.98, (index + 0.45) / 5);
    liveProgressRef.current = target;
    setHudProgress(target);
  };

  const currentWeek = Math.max(1, Math.min(42, Math.round(1 + hudProgress * 41)));
  const builtPercent = Math.round(hudProgress * 100);
  const stageIdx = Math.min(5, Math.max(1, Math.floor(hudProgress * 5) + 1));
  const activeStage = BUILD_STAGES[stageIdx - 1];
  const isHandedOver = hudProgress >= 0.88;

  return (
    <section id="process" ref={outerRef} className="build-sequence-outer" aria-label="3D Build Sequence">
      <div className="build-sequence-sticky">
        <BuildingScene
          progressRef={liveProgressRef}
          isXray={isXray}
          resetSignal={resetSignal}
          onOrbitChange={setIsOrbited}
        />

        {/* Top-left Telemetry Pill */}
        <div className="hud-top-left">
          <div className="hud-top-row1">
            <span className="hud-top-eyebrow">FROM DESIGN TO COMPLETION</span>
            <span className="hud-top-week">WEEK {String(currentWeek).padStart(2, '0')} / 42</span>
            <span className="hud-top-pct">{builtPercent}% Built</span>
          </div>
       
        </div>

        {/* Tilted Handed Over Plaque */}
        {isHandedOver && (
          <div className="hud-handed-over-plaque" aria-label="Handed Over">
            HANDED OVER
          </div>
        )}

        <div className="hud-mobile-spacer" aria-hidden="true" />

        {/* Right Floating Stage Details Card */}
        <aside className="hud-stage-card" aria-live="polite">
          <div className="hud-stage-top">
            <span>STAGE {activeStage.code} OF 05</span>
            <span>SAPTHASHREE BUILD SEQUENCE</span>
          </div>

          <div className="hud-stage-badge-row">
            <div className="hud-stage-num">{activeStage.code}</div>
            <div>
              <div className="hud-stage-weeks">{activeStage.weeks}</div>
              <div className="hud-stage-tags">{activeStage.tags}</div>
            </div>
          </div>

          <h2 className="font-display hud-stage-title">{activeStage.title}</h2>

          <div className="hud-active-box">
            <div className="hud-active-label">ACTIVE ON SITE</div>
            <div className="hud-active-text">{activeStage.activeOnSite}</div>
          </div>

          <p className="hud-stage-desc">{activeStage.description}</p>

          <div className="hud-activities-heading">KEY CONSTRUCTION ACTIVITIES</div>
          <ul className="hud-activity-list">
            {activeStage.activities.map((item) => (
              <li key={item.num} className="hud-activity-item">
                <span className="hud-activity-code">{item.num}</span>
                <span>{item.text}</span>
              </li>
            ))}
          </ul>

          <div className="hud-stage-footer">
            <div>
              <div className="hud-footer-label">{activeStage.footerLeftLabel}</div>
              <div className="hud-footer-val">{activeStage.footerLeftValue}</div>
            </div>
            <div>
              <div className="hud-footer-label">{activeStage.footerRightLabel}</div>
              <div className="hud-footer-val">{activeStage.footerRightValue}</div>
            </div>
          </div>
                      <div className="hud-top-row2">
            <span className="hud-top-hint">
              Drag 3D site to orbit 360° · Scroll for 360° build sequence
            </span>
            {isOrbited && (
              <button
                type="button"
                className="hud-reset-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setResetSignal((s) => s + 1);
                  setIsOrbited(false);
                }}
              >
                Reset Angle
              </button>
            )}
          </div>
        </aside>

        {/* Bottom-left Interactive Control Dock */}
        <div className="hud-bottom-dock">
          <div className="dock-top-row">
            <button type="button" className="dock-play-btn" onClick={handlePlayToggle}>
              {hudProgress >= 0.992 ? (
                <RotateCcw size={13} />
              ) : isPlaying ? (
                <Pause size={13} />
              ) : (
                <Play size={13} />
              )}
              <span>{hudProgress >= 0.992 ? 'REPLAY' : isPlaying ? 'PAUSE' : 'PLAY BUILD'}</span>
            </button>

            <input
              type="range"
              min="0"
              max="1000"
              step="1"
              value={Math.round(hudProgress * 1000)}
              onChange={handleSliderChange}
              className="dock-slider"
              aria-label="Build timeline progress"
              style={{
                background: `linear-gradient(90deg, #FCBC00 ${hudProgress * 100}%, rgba(255, 255, 255, 0.2) ${hudProgress * 100}%)`,
              }}
            />

            <span className="dock-weeks-label">W1–W42</span>
          </div>

          <div className="dock-stages-row">
            {BUILD_STAGES.map((stage, idx) => {
              const isActive = stage.id === activeStage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => handleStageSelect(idx)}
                  className={`dock-stage-btn ${isActive ? 'active' : ''}`}
                >
                  <span className="dock-stage-code">{stage.code}</span>
                  <span>{stage.shortLabel}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setIsXray((prev) => !prev)}
              className={`dock-xray-btn ${isXray ? 'active' : ''}`}
            >
              <Layers size={14} />
              <span>{isXray ? 'Full Exterior' : 'Structural X-Ray'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
