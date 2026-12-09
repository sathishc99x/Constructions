import React, { useEffect, useRef, useState } from 'react';
import '../styles/ContactFaqSection.css';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { FAQS } from '../data/siteData';
import { OrangeRollButton } from './Header';
import duskBgImg from '../assets/service_plaza.png';

const WHATSAPP_NUMBER = '918939515151';

export default function ContactFaqSection({ quotePrefill }) {
  const sectionRef = useRef(null);
  const bgImgRef = useRef(null);
  const [formState, setFormState] = useState({
    name: '',
    phone: '',
    projectType: 'Duplex House',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(-1);

  useEffect(() => {
    if (!quotePrefill) return;
    const parts = [];
    if (quotePrefill.packageName) parts.push(`Package: ${quotePrefill.packageName}`);
    if (quotePrefill.area) parts.push(`Built-up Area: ${quotePrefill.area} sq ft`);
    if (quotePrefill.floors) parts.push(`Floors: ${quotePrefill.floors}`);
    if (quotePrefill.estimate) parts.push(`Approx. Estimate: ${quotePrefill.estimate}`);
    if (parts.length > 0) {
      setSubmitted(false);
      setFormState((prev) => ({
        ...prev,
        message: `Quote request — ${parts.join(' | ')}.`,
      }));
    }
  }, [quotePrefill]);

  useEffect(() => {
    const node = sectionRef.current;
    const bgImg = bgImgRef.current;
    if (!node || !bgImg) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      bgImg.style.transform = 'scale(1)';
      return undefined;
    }

    let rafId = 0;
    let isVisible = false;

    const update = () => {
      rafId = 0;
      if (!sectionRef.current || !bgImgRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const t = Math.max(0, Math.min(1, (vh - rect.top) / Math.max(1, vh + rect.height)));
      const scale = 1.15 - t * 0.15;
      bgImgRef.current.style.transform = `scale(${scale.toFixed(4)})`;
    };

    const schedule = () => {
      if (isVisible && !rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) schedule();
      },
      { rootMargin: '150px 0px' }
    );
    observer.observe(node);
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = formState.name.trim();
    const phone = formState.phone.trim();
    const message = formState.message.trim();

    if (!name || !phone) return;

    const lines = [
      'Hello Sapthashree Construction, I would like to request a quote:',
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Project Type: ${formState.projectType}`,
    ];

    if (message) {
      lines.push(`Message: ${message}`);
    }

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      lines.join('\n')
    )}`;

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    setSubmitted(true);
    setFormState({
      name: '',
      phone: '',
      projectType: 'Duplex House',
      message: '',
    });
  };

  return (
    <section id="contact" ref={sectionRef} className="contact-section section-pad">
      <img
        ref={bgImgRef}
        src={duskBgImg}
        alt=""
        className="contact-bg-img photo-grade"
        aria-hidden="true"
      />
      <div className="contact-scrim" />

      <div className="container-editorial contact-inner">
        <div className="contact-top-grid">
          <div>
            <span className="label-editorial">CONTACT US</span>
            <h2 className="font-display contact-heading">
              BUILD YOUR HOUSE
              <br />
              <span className="accent">WITH US.</span>
            </h2>
            <p className="contact-lead">
              Visit our Velachery office or send your project requirements for residential,
              commercial, industrial builds, or house bookings for rent and sale.
            </p>

            <div className="contact-info-list">
              <div>
                <div className="contact-info-label">PHONE</div>
                <div className="contact-phone-row">
                  <a href="tel:+918939515151" className="contact-phone-link">
                    +91 89395 15151
                  </a>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hello%20Sapthashree%20Construction%2C%20I%20would%20like%20to%20inquire%20about%20a%20project.`}
                    target="_blank"
                    rel="noreferrer"
                    className="whatsapp-pill-btn"
                  >
                    <MessageCircle size={14} />
                    <span>WHATSAPP US</span>
                  </a>
                </div>
              </div>

              <div>
                <div className="contact-info-label">EMAIL</div>
                <a href="mailto:sapthashreeconstructions@gmail.com">
                  sapthashreeconstructions@gmail.com
                </a>
              </div>

              <div>
                <div className="contact-info-label">OFFICE ADDRESS</div>
                <p className="contact-address">
                  No. 29, Karnam Street, Velachery, Chennai, Tamil Nadu - 600 042
                </p>
              </div>
            </div>
          </div>

          <div className="quote-form-card">
            <h3 className="font-display quote-form-title">BOOK NOW / REQUEST A QUOTE</h3>

            <form onSubmit={handleSubmit}>
              <div className="form-grid-2">
                <div className="form-field">
                  <label htmlFor="quote-name" className="form-label">
                    NAME
                  </label>
                  <input
                    id="quote-name"
                    type="text"
                    required
                    placeholder="Your full name"
                    className="form-control"
                    value={formState.name}
                    onChange={(e) => {
                      setSubmitted(false);
                      setFormState({ ...formState, name: e.target.value });
                    }}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="quote-phone" className="form-label">
                    PHONE (+91)
                  </label>
                  <input
                    id="quote-phone"
                    type="tel"
                    required
                    placeholder="+91 89395 15151"
                    className="form-control"
                    value={formState.phone}
                    onChange={(e) => {
                      setSubmitted(false);
                      setFormState({ ...formState, phone: e.target.value });
                    }}
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="quote-type" className="form-label">
                  PROJECT TYPE
                </label>
                <select
                  id="quote-type"
                  className="form-control"
                  value={formState.projectType}
                  onChange={(e) => setFormState({ ...formState, projectType: e.target.value })}
                >
                  <option value="Duplex House">Duplex House</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Plaza">Plaza</option>
                  <option value="Building">Building</option>
                  <option value="House Booking (Rent / Sale)">House Booking (Rent / Sale)</option>
                  <option value="Commercial / Industrial Project">
                    Commercial / Industrial Project
                  </option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="quote-msg" className="form-label">
                  MESSAGE
                </label>
                <textarea
                  id="quote-msg"
                  rows={4}
                  placeholder="Share your plot location, approximate area, or house booking requirement..."
                  className="form-control"
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                />
              </div>

              <OrangeRollButton label="BOOK NOW" type="submit" className="form-submit-btn" />

              {submitted && (
                <div className="form-success-banner" role="status">
                  Thank you! Your inquiry has been received. Our team at Velachery will contact you
                  shortly.
                </div>
              )}
            </form>
          </div>
        </div>

        <div className="faq-block">
          <div>
            <span className="label-editorial">FREQUENTLY ASKED QUESTIONS</span>
            <h3 className="font-display section-heading faq-heading">
              ANSWERS BEFORE YOU BUILD
            </h3>
          </div>

          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question} className={`faq-item ${isOpen ? 'open' : ''}`}>
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.question}</span>
                    <ChevronDown size={18} className="faq-chevron" />
                  </button>
                  {isOpen && <p className="faq-answer">{item.answer}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}