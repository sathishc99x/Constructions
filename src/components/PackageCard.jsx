import React from 'react';
import { Check } from 'lucide-react';
import { PRICING_SECTION_CONTENT } from '../data/siteData';

const inrFormatter = new Intl.NumberFormat('en-IN');

export default function PackageCard({ pkg, showPrices }) {
  return (
    <article
      className={`package-card reveal-batch-item ${
        pkg.popular ? 'is-popular' : ''
      }`}
    >
      {pkg.popular && (
        <span className="package-popular-badge">
          {PRICING_SECTION_CONTENT.popularBadge}
        </span>
      )}

      <div className="package-card-head">
        <h3 className="font-display package-name">{pkg.name}</h3>

        <div className="package-price-block">
          {showPrices ? (
            <>
              <span className="package-starting-label">
                {PRICING_SECTION_CONTENT.startingFromLabel}
              </span>

              <div className="package-price-row">
                <span className="font-display package-price-val">
                  ₹{inrFormatter.format(pkg.rate)}
                </span>

                <span className="package-price-unit">
                  {PRICING_SECTION_CONTENT.unitSuffix}
                </span>
              </div>
            </>
          ) : (
            <div className="package-price-contact">
              {PRICING_SECTION_CONTENT.contactForQuoteLabel}
            </div>
          )}
        </div>

        <p className="package-desc">{pkg.description}</p>
      </div>

      <div className="package-divider" />

      <ul className="package-inclusions">
        {pkg.inclusions.map((item) => (
          <li key={item} className="package-inclusion-item">
            <span className="package-check-icon" aria-hidden="true">
              <Check size={14} strokeWidth={2.4} />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}