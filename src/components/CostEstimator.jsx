import React, { useEffect, useMemo, useRef, useState } from 'react';
import '../styles/CostEstimator.css';
import { MessageCircle } from 'lucide-react';
import { OrangeRollButton } from './Header';
import { ESTIMATOR_CONTENT, PRICING_CONFIG } from '../data/siteData';

const inrFormatter = new Intl.NumberFormat('en-IN');

function useCountTween(target, durationMs = 400) {
  const [displayValue, setDisplayValue] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      currentRef.current = target;
      setDisplayValue(target);
      return undefined;
    }

    const from = currentRef.current;
    if (from === target) return undefined;

    const start = performance.now();
    let rafId = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(from + (target - from) * eased);
      currentRef.current = next;
      setDisplayValue(next);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return displayValue;
}

export default function CostEstimator({ packages, onRequestQuote }) {
  const {
    showPrices,
    gstPercent,
    showRangeToggle,
    maxAreaInput,
    sliderMax,
    defaultFloors,
    defaultPackageId,
    whatsappNumber,
  } = PRICING_CONFIG;

  const minArea = 1;
  const sliderMin = 1;
  const initialArea = 1;

  const [area, setArea] = useState(initialArea);
  const [areaInputText, setAreaInputText] = useState(String(initialArea));
  const [selectedPkgId, setSelectedPkgId] = useState(defaultPackageId);
  const [floors, setFloors] = useState(defaultFloors);
  const [rangeEnabled, setRangeEnabled] = useState(false);

  const selectedPackage = useMemo(
    () => packages.find((p) => p.id === selectedPkgId) || packages[0],
    [packages, selectedPkgId]
  );

  const safeArea = Number.isFinite(area)
    ? Math.max(minArea, Math.min(maxAreaInput, area))
    : initialArea;

  const packageRate = Number(selectedPackage?.rate) || 0;
  const gstRate = Math.max(0, Number(gstPercent) || 0);

  const rawTotal = useMemo(() => {
    const base = safeArea * floors * packageRate;
    const gstMultiplier = 1 + gstRate / 100;
    return Math.round(base * gstMultiplier);
  }, [safeArea, floors, packageRate, gstRate]);

  const animatedTotal = useCountTween(rawTotal, 400);

  const handleNumberInputChange = (e) => {
    const digitsOnly = e.target.value.replace(/[^\d]/g, '');
    setAreaInputText(digitsOnly);
    if (digitsOnly === '') return;
    const parsed = Number.parseInt(digitsOnly, 10);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.max(minArea, Math.min(maxAreaInput, parsed));
      setArea(clamped);
    }
  };

  const handleNumberInputBlur = () => {
    const parsed = Number.parseInt(areaInputText, 10);
    const next = Number.isNaN(parsed)
      ? initialArea
      : Math.max(minArea, Math.min(maxAreaInput, parsed));
    setArea(next);
    setAreaInputText(String(next));
  };

  const handleSliderChange = (e) => {
    const val = Number.parseInt(e.target.value, 10);
    if (!Number.isNaN(val)) {
      setArea(val);
      setAreaInputText(String(val));
    }
  };

  const sliderValue = Math.max(sliderMin, Math.min(sliderMax, safeArea));
  const sliderPct = ((sliderValue - sliderMin) / Math.max(1, sliderMax - sliderMin)) * 100;

  const formattedTotal = `₹${inrFormatter.format(animatedTotal)}`;
  const minRange = `₹${inrFormatter.format(Math.round(animatedTotal * 0.95))}`;
  const maxRange = `₹${inrFormatter.format(Math.round(animatedTotal * 1.05))}`;

  const rawMinRange = `₹${inrFormatter.format(Math.round(rawTotal * 0.95))}`;
  const rawMaxRange = `₹${inrFormatter.format(Math.round(rawTotal * 1.05))}`;
  const quoteEstimate = !showPrices
    ? ''
    : rangeEnabled
    ? `${rawMinRange} – ${rawMaxRange}`
    : `₹${inrFormatter.format(rawTotal)}`;

  const packageName = selectedPackage?.name || '';
  const whatsappMessage = showPrices
    ? `Hello Sapthashree Construction, I would like a detailed quote for ${inrFormatter.format(safeArea)} sq ft, ${floors} floor(s), ${packageName} package (approx. estimate: ${quoteEstimate}).`
    : `Hello Sapthashree Construction, I would like a detailed quote for ${inrFormatter.format(safeArea)} sq ft, ${floors} floor(s), ${packageName} package.`;

  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <div className="estimator-panel reveal-batch-item">
      <div className="estimator-grid">
        {/* Left: Inputs */}
        <div className="estimator-inputs">
          <div className="estimator-header">
            <h3 className="font-display estimator-title">{ESTIMATOR_CONTENT.title}</h3>
            <p className="estimator-subtitle">{ESTIMATOR_CONTENT.subtitle}</p>
          </div>

          <div className="estimator-field">
            <div className="estimator-label-row">
              <label htmlFor="estimator-area-input" className="estimator-label">
                {ESTIMATOR_CONTENT.areaLabel}
              </label>
              <span className="estimator-hint">{ESTIMATOR_CONTENT.areaRangeHint}</span>
            </div>

            <div className="estimator-area-controls">
              <input
                id="estimator-area-input"
                type="text"
                inputMode="numeric"
                value={areaInputText}
                onChange={handleNumberInputChange}
                onBlur={handleNumberInputBlur}
                className="estimator-number-input"
                aria-describedby="estimator-area-range"
              />
              <span className="estimator-unit-tag">sq ft</span>
            </div>

            <input
              id="estimator-area-range"
              type="range"
              min={sliderMin}
              max={sliderMax}
              step={1}
              value={sliderValue}
              onChange={handleSliderChange}
              aria-label="Plot or built-up area slider in square feet"
              className="estimator-slider"
              style={{
                background: `linear-gradient(90deg, var(--orange) ${sliderPct}%, rgba(0, 28, 61, 0.16) ${sliderPct}%)`,
              }}
            />
          </div>

          <div className="estimator-field">
            <span id="estimator-pkg-label" className="estimator-label">
              {ESTIMATOR_CONTENT.packageLabel}
            </span>
            <div
              className="estimator-segmented"
              role="group"
              aria-labelledby="estimator-pkg-label"
            >
              {packages.map((pkg) => {
                const isActive = pkg.id === selectedPackage?.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    aria-pressed={isActive}
                    className={`estimator-seg-btn ${isActive ? 'active' : ''}`}
                    onClick={() => setSelectedPkgId(pkg.id)}
                  >
                    {pkg.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="estimator-field">
            <span id="estimator-floors-label" className="estimator-label">
              {ESTIMATOR_CONTENT.floorsLabel}
            </span>
            <div
              className="estimator-floors-row"
              role="group"
              aria-labelledby="estimator-floors-label"
            >
              {ESTIMATOR_CONTENT.floorOptions.map((num) => {
                const isActive = floors === num;
                return (
                  <button
                    key={num}
                    type="button"
                    aria-pressed={isActive}
                    className={`estimator-floor-chip ${isActive ? 'active' : ''}`}
                    onClick={() => setFloors(num)}
                  >
                    {num} {num === 1 ? 'Floor' : 'Floors'}
                  </button>
                );
              })}
            </div>
          </div>

          {showRangeToggle && showPrices && (
            <label className="estimator-range-toggle">
              <input
                type="checkbox"
                checked={rangeEnabled}
                onChange={(e) => setRangeEnabled(e.target.checked)}
              />
              <span>{ESTIMATOR_CONTENT.rangeToggleLabel}</span>
            </label>
          )}
        </div>

        {/* Right: Live Result */}
        <div className="estimator-result-box" aria-live="polite">
          <div className="estimator-result-eyebrow">{ESTIMATOR_CONTENT.resultLabel}</div>

          {showPrices ? (
            <>
              <div className="font-display estimator-total-value">
                {rangeEnabled ? `${minRange} – ${maxRange}` : formattedTotal}
              </div>
              <div className="estimator-breakdown">
                {inrFormatter.format(safeArea)} sq ft × {floors}{' '}
                {floors === 1 ? 'floor' : 'floors'} × ₹{inrFormatter.format(packageRate)}
                /sq ft
                {gstRate > 0 ? ` + ${gstRate}% GST` : ''}
              </div>
            </>
          ) : (
            <div className="estimator-hidden-msg">{ESTIMATOR_CONTENT.hiddenPriceMessage}</div>
          )}

          <p className="estimator-approx-note">{ESTIMATOR_CONTENT.approxNote}</p>

          <div className="estimator-actions">
            <OrangeRollButton
              label={ESTIMATOR_CONTENT.requestQuoteLabel}
              className="estimator-quote-btn"
              onClick={() =>
                onRequestQuote?.({
                  area: safeArea,
                  floors,
                  packageName,
                  estimate: quoteEstimate,
                })
              }
            />
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="estimator-whatsapp-btn"
            >
              <MessageCircle size={16} aria-hidden="true" />
              <span>{ESTIMATOR_CONTENT.whatsappLabel}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}