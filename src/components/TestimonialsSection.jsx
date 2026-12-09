import React, { useEffect, useState } from 'react';
import '../styles/TestimonialsSection.css';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { TESTIMONIALS } from '../data/siteData';

export default function TestimonialsSection() {
  const [index, setIndex] = useState(0);
  const current = TESTIMONIALS[index];

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [index]);

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  return (
    <section className="theme-light section-pad testimonials-section">
      <div className="container-editorial testimonials-inner">
        <div className="testimonials-wrap">
          <span className="label-editorial">CLIENT TESTIMONIALS</span>

          <div className="quote-watermark" aria-hidden="true">
            “
          </div>

          <div className="testimonial-quote-box">
            <div key={current.id} className="testimonial-slide">
              <blockquote className="testimonial-quote">“{current.quote}”</blockquote>

              <div className="testimonial-author-row">
                <div className="testimonial-avatar">{current.initials}</div>
                <div>
                  <div className="testimonial-name">{current.author}</div>
                  <div className="testimonial-role">{current.role}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="testimonial-controls">
            <button
              type="button"
              className="carousel-btn"
              onClick={handlePrev}
              aria-label="Previous testimonial"
            >
              <ArrowLeft size={16} />
            </button>
            <span className="carousel-counter">
              {String(index + 1).padStart(2, '0')} / {String(TESTIMONIALS.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              className="carousel-btn"
              onClick={handleNext}
              aria-label="Next testimonial"
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}