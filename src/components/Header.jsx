import React, { useEffect, useRef, useState } from 'react';
import '../styles/Header.css';
import { Menu, X } from 'lucide-react';
import { NAV_LINKS } from '../data/siteData';
import brandLogo from '../assets/sapthashree-logo.png';

export function OrangeRollButton({ label, href, onClick, className = '', type = 'button' }) {
  const inner = (
    <span className="btn-roll-wrap">
      <span className="btn-roll-primary">{label}</span>
      <span className="btn-roll-clone" aria-hidden="true">
        {label}
      </span>
    </span>
  );

  if (href) {
    return (
      <a href={href} onClick={onClick} className={`btn-orange ${className}`}>
        {inner}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} className={`btn-orange ${className}`}>
      {inner}
    </button>
  );
}

export default function Header({ onSelectProjectFilter }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastYRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 80);
      if (mobileOpen) {
        setHidden(false);
        lastYRef.current = y;
        return;
      }
      if (y > 140 && y > lastYRef.current + 6) {
        setHidden(true);
      } else if (y < lastYRef.current - 4 || y <= 80) {
        setHidden(false);
      }
      lastYRef.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 900 && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mobileOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleProjectsClick = () => {
    setMobileOpen(false);
    if (onSelectProjectFilter) {
      onSelectProjectFilter('All Projects');
    }
    const target = document.getElementById('projects');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`site-header ${scrolled ? 'scrolled' : ''} ${hidden ? 'header-hidden' : ''} ${
          mobileOpen ? 'menu-open' : ''
        }`}
      >
        <div className="container-editorial header-inner">
          <a
            href="#home"
            className="brand-link"
            onClick={() => {
              setMobileOpen(false);
            }}
          >
            <img
              src={brandLogo}
              alt=""
              className="brand-logo-img"
              aria-hidden="true"
            />
            <span className="brand-name font-display">SAPTHASHREE CONSTRUCTION</span>
          </a>

          <nav className="desktop-nav" aria-label="Main navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="nav-link link-draw"
                onClick={() => {
                  if ((item.label === 'Projects' || item.label === 'Gallery') && onSelectProjectFilter) {
                    onSelectProjectFilter('All Projects');
                  }
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <OrangeRollButton label="BOOK NOW" href="#contact" className="header-cta-desktop" />
            <button
              type="button"
              className={`mobile-menu-btn ${mobileOpen ? 'is-open' : ''}`}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <nav className="mobile-drawer-nav">
            <a href="#home" className="mobile-drawer-link font-display" onClick={() => setMobileOpen(false)}>
              HOME
            </a>
            <a href="#about" className="mobile-drawer-link font-display" onClick={() => setMobileOpen(false)}>
              ABOUT US
            </a>
            <a
              href="#projects"
              className="mobile-drawer-link font-display"
              onClick={handleProjectsClick}
            >
              PROJECTS
            </a>
            <a href="#pricing" className="mobile-drawer-link font-display" onClick={() => setMobileOpen(false)}>
              PRICING
            </a>
            <a
              href="#projects"
              className="mobile-drawer-link font-display"
              onClick={handleProjectsClick}
            >
              GALLERY
            </a>
            <a href="#contact" className="mobile-drawer-link font-display" onClick={() => setMobileOpen(false)}>
              CONTACT US
            </a>
          </nav>

          <div className="mobile-drawer-footer">
            <OrangeRollButton
              label="BOOK NOW"
              href="#contact"
              className="mobile-drawer-cta"
              onClick={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}