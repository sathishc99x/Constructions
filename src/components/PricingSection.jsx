import React, { useRef } from 'react';
import '../styles/PricingSection.css';
import { Award, Clock, ShieldCheck } from 'lucide-react';
import {
  PACKAGES,
  PRICING_CONFIG,
  PRICING_SECTION_CONTENT,
  PRICING_TRUST_STRIP,
} from '../data/siteData';
import useRevealBatch from '../hooks/useRevealBatch';
import PackageCard from './PackageCard';
import CostEstimator from './CostEstimator';
import ComparisonTable from './ComparisonTable';

const TRUST_ICONS = {
  award: Award,
  shield: ShieldCheck,
  clock: Clock,
};

export default function PricingSection({ onRequestQuote }) {
  const sectionRef = useRef(null);
  useRevealBatch(sectionRef, '.reveal-batch-item', 120);

  const handleCardQuote = (pkg) => {
    if (!onRequestQuote) return;
    onRequestQuote({
      packageName: pkg.name,
      area: PRICING_CONFIG.defaultArea,
      floors: PRICING_CONFIG.defaultFloors,
      estimate: '',
    });
  };

  return (
    <section id="pricing" ref={sectionRef} className="pricing-section">
      <div className="container-editorial">
        <div className="pricing-header">
          <span className="label-editorial">{PRICING_SECTION_CONTENT.label}</span>
          <h2 className="font-display section-heading pricing-heading">
            {PRICING_SECTION_CONTENT.heading}
          </h2>
          <p className="pricing-subtext">{PRICING_SECTION_CONTENT.subtext}</p>
        </div>

        <div className="packages-grid">
          {PACKAGES.map((pkg) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              showPrices={PRICING_CONFIG.showPrices}
              onSelectQuote={handleCardQuote}
            />
          ))}
        </div>

        <CostEstimator packages={PACKAGES} onRequestQuote={onRequestQuote} />

        <div className="pricing-trust-strip reveal-batch-item">
          {PRICING_TRUST_STRIP.map((item) => {
            const Icon = TRUST_ICONS[item.icon] || ShieldCheck;
            return (
              <div key={item.id} className="pricing-trust-item">
                <Icon size={17} className="pricing-trust-icon" aria-hidden="true" />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>

        <ComparisonTable />
      </div>
    </section>
  );
}
