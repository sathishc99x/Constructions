import React, { useRef } from 'react';
import '../styles/TrustSection.css';
import { Building2, Headphones, Landmark, ShieldCheck } from 'lucide-react';
import { TRUST_PILLARS } from '../data/siteData';
import useRevealBatch from '../hooks/useRevealBatch';
import duskHouseImg from '../assets/service_apartment_dusk.png';

const ICONS = {
  shield: ShieldCheck,
  headphones: Headphones,
  landmark: Landmark,
  building: Building2,
};

export default function TrustSection() {
  const sectionRef = useRef(null);
  useRevealBatch(sectionRef, '.trust-item', 120);

  return (
    <section ref={sectionRef} className="theme-dark section-pad">
      <div className="container-editorial trust-grid">
        <div className="trust-photo-wrap">
          <div className="trust-photo-inner photo-vignette">
            <span className="trust-badge">14+ YEARS OF TRUST</span>
            <img
              src={duskHouseImg}
              alt="Sapthashree Construction completed residential property at dusk"
              className="photo-grade"
            />
          </div>
        </div>

        <div>
          <span className="label-editorial">WHY CHOOSE SAPTHASHREE CONSTRUCTION</span>
          <h2 className="font-display section-heading">BUILT ON TRUST &amp; SUPPORT</h2>

          <div className="trust-list">
            {TRUST_PILLARS.map((item) => {
              const Icon = ICONS[item.icon];
              return (
                <div key={item.num} className="trust-item reveal-batch-item">
                  <div className="trust-icon-box" aria-hidden="true">
                    <Icon size={20} />
                  </div>
                  <div>
                    <div className="trust-title-row">
                      {/* <span className="trust-num-pill">{item.num}</span> */}
                      <h3 className="font-display trust-item-title">{item.title}</h3>
                    </div>
                    <p className="trust-item-desc">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
