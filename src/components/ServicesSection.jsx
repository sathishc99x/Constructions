import React, { useRef, useState } from 'react';
import '../styles/ServicesSection.css';
import { ChevronDown } from 'lucide-react';
import { SERVICES } from '../data/siteData';
import useRevealBatch from '../hooks/useRevealBatch';
import duplexImg from '../assets/service_duplex.png';
import apartmentImg from '../assets/service_apartment_dusk.png';
import plazaImg from '../assets/service_plaza.png';
import consultancyImg from '../assets/service_consultancy.jpg';

const IMAGE_MAP = {
  duplex: duplexImg,
  apartment: apartmentImg,
  plaza: plazaImg,
  consultancy: consultancyImg,
};

export default function ServicesSection() {
  const sectionRef = useRef(null);
  const [openIndex, setOpenIndex] = useState(0);

  useRevealBatch(sectionRef, '.service-reveal', 100);

  return (
    <section id="services" ref={sectionRef} className="theme-light section-pad">
      <div className="container-editorial">
        <div className="services-header-grid">
          <div>
            <span className="label-editorial">OUR SERVICES &amp; PROJECT CATEGORIES</span>
            <h2 className="font-display section-heading" style={{ marginBottom: 0 }}>
              BUILT FROM DESIGN TO COMPLETION
            </h2>
          </div>

          <p className="services-intro">
            Our team manages every project from initial concept and design through final
            completion—on time and within budget—across residential, commercial, industrial, and
            rent or sale house bookings.
          </p>
        </div>

        {/* Desktop (>=1280px) horizontal accordion & Tablet (900px-1279px) 2x2 grid */}
        <div className="services-deck">
          {SERVICES.map((service, idx) => (
            <article key={service.id} className={`service-card ratio-${idx} service-reveal reveal-batch-item`}>
              <img src={IMAGE_MAP[service.imageKey]} alt={service.title} className="photo-grade" />
              <div className="service-card-scrim" />
              <div className="service-card-body">
                <span className="label-editorial">{service.eyebrow}</span>
                <h3 className="font-display service-card-title">{service.title}</h3>
                <div className="service-card-expand">
                  <p className="service-card-desc">{service.description}</p>
                  <a href="#contact" className="service-card-cta link-draw">
                    <span>BOOK NOW</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Tablet (<900px) & Mobile vertical click accordion */}
        <div className="services-mobile-accordion">
          {SERVICES.map((service, idx) => {
            const isOpen = openIndex === idx;
            const [numPart, countPart] = service.eyebrow.split('·').map((s) => s.trim());
            return (
              <div key={service.id} className="service-acc-item">
                <button
                  type="button"
                  className="service-acc-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                >
                  <div className="service-acc-left">
                    <span className="label-editorial">{numPart}</span>
                    <span className="font-display service-acc-title">{service.title}</span>
                    <span className="service-acc-count">{countPart}</span>
                  </div>
                  <ChevronDown
                    size={18}
                    className={`service-acc-chevron ${isOpen ? 'open' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div className="service-acc-panel">
                    <div className="service-acc-img-wrap photo-vignette">
                      <img
                        src={IMAGE_MAP[service.imageKey]}
                        alt={service.title}
                        className="photo-grade"
                      />
                    </div>
                    <p className="label-editorial" style={{ marginTop: '0.85rem' }}>
                      {service.eyebrow}
                    </p>
                    <p className="service-acc-desc">{service.description}</p>
                    <a href="#contact" className="service-card-cta link-draw">
                      <span>BOOK NOW</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
