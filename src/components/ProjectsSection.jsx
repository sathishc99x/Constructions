import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import '../styles/ProjectsSection.css';
import { FileText, X } from 'lucide-react';
import { PROJECTS } from '../data/siteData';
import { OrangeRollButton } from './Header';
import madipakkamKuberaOngoingImg from '../assets/madipakkam-kubera-ongoing.jpg';
import tambaramWestImg from '../assets/tambaram-west.jpg';
import madipakkamKuberaCompletedImg from '../assets/madipakkam-kubera-completed.jpg';
import madipakkamRajajiImg from '../assets/madipakkam-rajaji-nagar.jpg';
import madipakkamRamnagarNorthImg from '../assets/madipakkam-ramnagar-north.jpg';
import madipakkamRamnagarImg from '../assets/madipakkam-ramnagar.jpg';
import pallavaramParvathipuramImg from '../assets/pallavaram-parvathipuram.jpg';
import poonamalleSeneerkuppamImg from '../assets/poonamalle-seneerkuppam.jpg';
import padappaiImg from '../assets/padappai.jpg';

const PROJECT_IMAGES = {
  madipakkamKuberaOngoing: madipakkamKuberaOngoingImg,
  tambaramWest: tambaramWestImg,
  madipakkamKuberaCompleted: madipakkamKuberaCompletedImg,
  madipakkamRajaji: madipakkamRajajiImg,
  madipakkamRamnagarNorth: madipakkamRamnagarNorthImg,
  madipakkamRamnagar: madipakkamRamnagarImg,
  pallavaramParvathipuram: pallavaramParvathipuramImg,
  poonamalleSeneerkuppam: poonamalleSeneerkuppamImg,
  padappai: padappaiImg,
};

const SIZE_BY_IMAGE_KEY = {
  madipakkamKuberaOngoing: 'tall',
  tambaramWest: 'tall',
  madipakkamKuberaCompleted: 'medium',
  madipakkamRajaji: 'compact',
  madipakkamRamnagarNorth: 'medium',
  madipakkamRamnagar: 'tall',
  pallavaramParvathipuram: 'compact',
  poonamalleSeneerkuppam: 'medium',
  padappai: 'compact',
};

const LEGACY_SIZE_MAP = {
  tall: 'tall',
  medium: 'medium',
  compact: 'compact',
  portrait: 'tall',
  square: 'medium',
  landscape: 'compact',
};

const OBJECT_POSITION_BY_IMAGE_KEY = {
  madipakkamKuberaOngoing: '50% 45%',
  tambaramWest: '50% 45%',
  madipakkamKuberaCompleted: '50% 50%',
  madipakkamRajaji: '50% 35%',
  madipakkamRamnagarNorth: '30% 60%',
  madipakkamRamnagar: '55% 55%',
  pallavaramParvathipuram: '45% 40%',
  poonamalleSeneerkuppam: '50% 50%',
  padappai: '50% 45%',
};

const ALIGN_CLASSES = ['align-top', 'align-bottom', 'align-center'];

function getCardSizeVariant(project) {
  return (
    SIZE_BY_IMAGE_KEY[project.imageKey] ||
    LEGACY_SIZE_MAP[project.sizeVariant] ||
    'medium'
  );
}

export default function ProjectsSection({ activeFilter, onChangeFilter }) {
  const outerRef = useRef(null);
  const stickyRef = useRef(null);
  const trackViewportRef = useRef(null);
  const trackRef = useRef(null);
  const cardRefs = useRef([]);
  const parallaxRefs = useRef([]);
  const prevFilterRef = useRef(activeFilter);

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [outerHeight, setOuterHeight] = useState(4798);
  const [modalProject, setModalProject] = useState(null);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All Projects') return PROJECTS;
    return PROJECTS.filter((p) => p.filterGroup === activeFilter);
  }, [activeFilter]);

  const usePinnedDesktop = isDesktop && !prefersReducedMotion;

  useEffect(() => {
    const onResizeMode = () => {
      setIsDesktop(window.innerWidth >= 900);
    };
    onResizeMode();
    window.addEventListener('resize', onResizeMode);

    let mq;
    const onMotionChange = (e) => setPrefersReducedMotion(e.matches);
    if (typeof window.matchMedia === 'function') {
      mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      setPrefersReducedMotion(mq.matches);
      if (mq.addEventListener) mq.addEventListener('change', onMotionChange);
      else if (mq.addListener) mq.addListener(onMotionChange);
    }

    return () => {
      window.removeEventListener('resize', onResizeMode);
      if (mq) {
        if (mq.removeEventListener) mq.removeEventListener('change', onMotionChange);
        else if (mq.removeListener) mq.removeListener(onMotionChange);
      }
    };
  }, []);

  useLayoutEffect(() => {
    const filterChanged = prevFilterRef.current !== activeFilter;
    prevFilterRef.current = activeFilter;

    // Read BEFORE measure() shrinks outerRef height so deep scrolls (image 5+) are detected
    const preRect = outerRef.current ? outerRef.current.getBoundingClientRect() : null;
    const shouldSnapToSectionTop = Boolean(
      filterChanged && preRect && preRect.top < -2 && preRect.bottom > 0
    );

    if (filterChanged && trackViewportRef.current) {
      trackViewportRef.current.scrollLeft = 0;
    }

    const snapScrollToSectionTop = () => {
      if (!shouldSnapToSectionTop || !outerRef.current) return;
      const targetY = Math.max(
        0,
        Math.round(window.scrollY + outerRef.current.getBoundingClientRect().top)
      );
      const prevBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, targetY);
      document.documentElement.style.scrollBehavior = prevBehavior;
      if (window.lenis && typeof window.lenis.scrollTo === 'function') {
        window.lenis.scrollTo(targetY, { immediate: true });
      }
    };

    const resetTransforms = () => {
      if (trackRef.current) {
        trackRef.current.style.transform = '';
      }
      for (let i = 0; i < parallaxRefs.current.length; i += 1) {
        const el = parallaxRefs.current[i];
        if (el) el.style.transform = '';
      }
    };

    if (!usePinnedDesktop) {
      resetTransforms();
      snapScrollToSectionTop();
      return undefined;
    }

    let maxShift = 0;
    let stickyHeight = window.innerHeight;
    let desiredOuterHeight = window.innerHeight;
    let curX = 0;
    let hasSnappedInitial = false;
    let rafId = 0;
    let snapRafId = 0;
    let lastTime = 0;

    const measure = () => {
      if (!outerRef.current || !trackRef.current) return;
      const trackWidth = trackRef.current.scrollWidth;
      const vw = document.documentElement.clientWidth || window.innerWidth;
      stickyHeight = stickyRef.current
        ? Math.max(window.innerHeight, stickyRef.current.offsetHeight)
        : window.innerHeight;
      maxShift = Math.max(0, trackWidth - vw);
      desiredOuterHeight =
        maxShift <= 24
          ? stickyHeight
          : stickyHeight + Math.max(400, maxShift);
      outerRef.current.style.height = `${desiredOuterHeight}px`;
      setOuterHeight((prev) =>
        Math.abs(prev - desiredOuterHeight) < 1 ? prev : desiredOuterHeight
      );
    };

    const tick = (now) => {
      if (!outerRef.current || !trackRef.current) {
        rafId = 0;
        return;
      }

      if (maxShift <= 24) {
        curX = 0;
        hasSnappedInitial = true;
        trackRef.current.style.transform = 'translate3d(0px, 0, 0)';
        for (let i = 0; i < filteredProjects.length; i += 1) {
          const parallaxEl = parallaxRefs.current[i];
          if (parallaxEl) parallaxEl.style.transform = 'translate3d(0%, 0, 0)';
        }
        rafId = 0;
        return;
      }

      const rect = outerRef.current.getBoundingClientRect();
      const scrollable = Math.max(1, desiredOuterHeight - stickyHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
      const targetX = -progress * maxShift;

      if (!hasSnappedInitial) {
        curX = targetX;
        hasSnappedInitial = true;
        lastTime = now;
      } else {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        const alpha = 1 - Math.exp(-dt * 10);
        curX += (targetX - curX) * alpha;
        if (Math.abs(targetX - curX) < 0.08) curX = targetX;
      }

      trackRef.current.style.transform = `translate3d(${curX.toFixed(2)}px, 0, 0)`;

      const vw = document.documentElement.clientWidth || window.innerWidth;
      for (let i = 0; i < filteredProjects.length; i += 1) {
        const card = cardRefs.current[i];
        const parallaxEl = parallaxRefs.current[i];
        if (card && parallaxEl) {
          const cardRect = card.getBoundingClientRect();
          const cardProgress = Math.max(
            0,
            Math.min(1, (vw - cardRect.left) / (vw + cardRect.width))
          );
          const imgShift = -4 + cardProgress * 8;
          parallaxEl.style.transform = `translate3d(${imgShift.toFixed(3)}%, 0, 0)`;
        }
      }

      if (Math.abs(targetX - curX) > 0.15) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    measure();
    if (shouldSnapToSectionTop) {
      snapScrollToSectionTop();
      snapRafId = requestAnimationFrame(() => {
        snapScrollToSectionTop();
        scheduleTick();
      });
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) scheduleTick();
      },
      { rootMargin: '250px 0px' }
    );
    if (outerRef.current) observer.observe(outerRef.current);

    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        measure();
        scheduleTick();
      });
      if (trackRef.current) resizeObserver.observe(trackRef.current);
      if (stickyRef.current) resizeObserver.observe(stickyRef.current);
    }

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          measure();
          scheduleTick();
        }
      });
    }

    scheduleTick();
    window.addEventListener('scroll', scheduleTick, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('resize', scheduleTick);

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (snapRafId) cancelAnimationFrame(snapRafId);
      observer.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('scroll', scheduleTick);
      window.removeEventListener('resize', measure);
      window.removeEventListener('resize', scheduleTick);
    };
  }, [activeFilter, filteredProjects, usePinnedDesktop]);

  useEffect(() => {
    if (!modalProject) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalProject]);

  const handleCardAction = (project) => {
    if (project.hasFloorPlanModal) {
      setModalProject(project);
    } else {
      const contactEl = document.querySelector('#contact');
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <>
      <section
        id="projects"
        ref={outerRef}
        className={`projects-outer ${usePinnedDesktop ? 'is-pinned-mode' : 'is-carousel-mode'}`}
        style={usePinnedDesktop ? { height: `${outerHeight}px` } : undefined}
      >
        <div ref={stickyRef} className="projects-sticky">
          <div className="container-editorial projects-header-row">
            <div>
              <p className="label-editorial projects-eyebrow">
                Our Projects &amp; Gallery
              </p>
              <h2 className="font-display h2-scale">
                PROJECTS ACROSS CHENNAI
              </h2>
            </div>

            <div className="filter-tabs" role="tablist" aria-label="Filter projects by status">
              {['All Projects', 'Ongoing', 'Completed'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === tab}
                  className={`filter-tab-btn ${activeFilter === tab ? 'active' : ''}`}
                  onClick={() => onChangeFilter(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div ref={trackViewportRef} className="projects-track-viewport">
            <div ref={trackRef} className="projects-track">
              {filteredProjects.map((project, idx) => {
                const sizeClass = `size-${getCardSizeVariant(project)}`;
                const alignClass = usePinnedDesktop ? ALIGN_CLASSES[idx % 3] : '';
                const objectPos =
                  project.objectPosition ||
                  OBJECT_POSITION_BY_IMAGE_KEY[project.imageKey] ||
                  'center center';

                return (
                  <article
                    key={project.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    data-cursor="view"
                    className={`project-card ${sizeClass} ${alignClass}`}
                  >
                    <div
                      className="project-img-box photo-vignette is-clickable"
                      role="button"
                      tabIndex={0}
                      aria-label={
                        project.hasFloorPlanModal
                          ? `View floor plan for ${project.name}`
                          : `Inquire about ${project.name}`
                      }
                      onClick={() => handleCardAction(project)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleCardAction(project);
                        }
                      }}
                    >
                      <span
                        className={`project-status-pill ${
                          project.status === 'Ongoing'
                            ? 'ongoing'
                            : project.status === 'Sold'
                            ? 'sold'
                            : ''
                        }`}
                      >
                        {project.status}
                      </span>
                      <div
                        ref={(el) => {
                          parallaxRefs.current[idx] = el;
                        }}
                        className="project-img-parallax"
                      >
                        <img
                          src={PROJECT_IMAGES[project.imageKey]}
                          alt={project.name}
                          loading="lazy"
                          className="photo-grade"
                          style={{ objectPosition: objectPos }}
                        />
                      </div>
                    </div>

                    <div className="project-meta">
                      <div className="project-head-row">
                        <h3 className="project-name">{project.name}</h3>
                        {project.hasFloorPlanModal ? (
                          <button
                            type="button"
                            className="floorplan-trigger-btn"
                            onClick={() => setModalProject(project)}
                          >
                            <FileText size={14} />
                            <span>Floor plan</span>
                          </button>
                        ) : (
                          <span className="project-status-text">{project.status}</span>
                        )}
                      </div>

                      <dl className="project-specs-grid">
                        <div>
                          <dt className="key">Rooms: </dt>
                          <dd>{project.rooms}</dd>
                        </div>
                        <div>
                          <dt className="key">Bathrooms: </dt>
                          <dd>{project.bathrooms}</dd>
                        </div>
                        <div>
                          <dt className="key">Area: </dt>
                          <dd>{project.area}</dd>
                        </div>
                        <div>
                          <dt className="key">Floor plan: </dt>
                          <dd>{project.floorPlanText}</dd>
                        </div>
                      </dl>
                    </div>
                  </article>
                );
              })}

              <div className="project-cta-endcard">
                <p className="label-editorial">Our Projects &amp; Gallery</p>
                <h3 className="font-display">PLANNING A HOME OR COMMERCIAL BUILD?</h3>
                <p className="font-body">
                  Speak with Sapthashree Construction in Velachery for end-to-end project
                  management or rent &amp; sale house bookings.
                </p>
                <OrangeRollButton label="Book Now" href="#contact" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {modalProject && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="floorplan-modal-title"
          onClick={() => setModalProject(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <p className="label-editorial">FLOOR PLAN SPECIFICATION</p>
                <h3 id="floorplan-modal-title" className="font-display modal-title">
                  {modalProject.name}
                </h3>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close floor plan modal"
                onClick={() => setModalProject(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-metrics">
              <div className="modal-metric-box">
                <div className="modal-metric-label">STATUS</div>
                <div className="modal-metric-val sold">{modalProject.status}</div>
              </div>
              <div className="modal-metric-box">
                <div className="modal-metric-label">ROOMS</div>
                <div className="modal-metric-val">{modalProject.rooms}</div>
              </div>
              <div className="modal-metric-box">
                <div className="modal-metric-label">BATHROOMS</div>
                <div className="modal-metric-val">{modalProject.bathrooms}</div>
              </div>
              <div className="modal-metric-box">
                <div className="modal-metric-label">AREA</div>
                <div className="modal-metric-val">{modalProject.area}</div>
              </div>
            </div>

            <div className="modal-blueprint-box">
              <svg viewBox="0 0 540 260" width="100%" aria-label="Schematic floor plan">
                <rect
                  x="12"
                  y="12"
                  width="516"
                  height="218"
                  fill="none"
                  stroke="#AC8054"
                  strokeWidth="2"
                />
                <line
                  x1="210"
                  y1="12"
                  x2="210"
                  y2="230"
                  stroke="#DDE7F0"
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                />
                <line
                  x1="210"
                  y1="120"
                  x2="528"
                  y2="120"
                  stroke="#DDE7F0"
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                />
                <line
                  x1="369"
                  y1="120"
                  x2="369"
                  y2="230"
                  stroke="#DDE7F0"
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                />
                <rect
                  x="12"
                  y="12"
                  width="102"
                  height="88"
                  fill="none"
                  stroke="#FCBC00"
                  strokeDasharray="4 4"
                  strokeWidth="1.2"
                />
                <text
                  x="111"
                  y="125"
                  fill="#FFFFFF"
                  fontSize="13"
                  textAnchor="middle"
                  fontFamily="DM Sans, sans-serif"
                >
                  LIVING / HALL
                </text>
                <text
                  x="369"
                  y="70"
                  fill="#FFFFFF"
                  fontSize="13"
                  textAnchor="middle"
                  fontFamily="DM Sans, sans-serif"
                >
                  {`${modalProject.rooms} · ${modalProject.bathrooms}`.toUpperCase()}
                </text>
                <text
                  x="289"
                  y="179"
                  fill="#AC8054"
                  fontSize="11"
                  textAnchor="middle"
                  fontFamily="DM Sans, sans-serif"
                >
                  BATHROOM 01
                </text>
                <text
                  x="448"
                  y="179"
                  fill="#AC8054"
                  fontSize="11"
                  textAnchor="middle"
                  fontFamily="DM Sans, sans-serif"
                >
                  BATHROOM 02
                </text>
                <text
                  x="270"
                  y="250"
                  fill="#AC8054"
                  fontSize="10"
                  textAnchor="middle"
                  fontFamily="DM Sans, sans-serif"
                >
                  FOOTPRINT: {modalProject.area}
                </text>
              </svg>
            </div>

            <div className="modal-foot">
              <p className="modal-note">
                Detailed architectural drawings and site dimensions are shared during consultation.
              </p>

              <OrangeRollButton
                label="Book Now"
                href="#contact"
                onClick={() => setModalProject(null)}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}