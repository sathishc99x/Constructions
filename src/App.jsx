import React, { useEffect, useState } from 'react';
import Preloader from './components/Preloader';
import OrangeCursor from './components/OrangeCursor';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import BuildSequenceSection from './components/BuildSequenceSection';
import ServicesSection from './components/ServicesSection';
import TrackRecordSection from './components/TrackRecordSection';
import ProjectsSection from './components/ProjectsSection';
import PricingSection from './components/PricingSection';
import TrustSection from './components/TrustSection';
import TestimonialsSection from './components/TestimonialsSection';
import ContactFaqSection from './components/ContactFaqSection';
import Footer from './components/Footer';
import WhatsAppFab from './components/WhatsAppFab';

export default function App() {
  const [projectFilter, setProjectFilter] = useState('All Projects');
  const [quotePrefill, setQuotePrefill] = useState(null);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    if (window.location.hash || window.location.pathname !== '/') {
      window.history.replaceState(null, '', `/${window.location.search}`);
    }

    window.scrollTo(0, 0);

    const params = new URLSearchParams(window.location.search);
    const area = params.get('area');
    const packageName = params.get('package');
    const floors = params.get('floors');
    const estimate = params.get('estimate');
    if (area || packageName || floors || estimate) {
      setQuotePrefill({
        area: area || '',
        packageName: packageName || '',
        floors: floors || '',
        estimate: estimate || '',
        nonce: Date.now(),
      });
    }
  }, []);

  const handleRequestQuote = ({ area, packageName, floors, estimate }) => {
    setQuotePrefill({
      area,
      packageName,
      floors,
      estimate,
      nonce: Date.now(),
    });
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <Preloader />
      <OrangeCursor />
      <div className="film-grain-overlay" aria-hidden="true" />
      <Header onSelectProjectFilter={setProjectFilter} />
      <main>
        <HeroSection />
        <AboutSection />
        <BuildSequenceSection />
        <ServicesSection />
        <TrackRecordSection />
        <ProjectsSection activeFilter={projectFilter} onChangeFilter={setProjectFilter} />
        <PricingSection onRequestQuote={handleRequestQuote} />
        <TrustSection />
        <TestimonialsSection />
        <ContactFaqSection quotePrefill={quotePrefill} />
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  );
}
