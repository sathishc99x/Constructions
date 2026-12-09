export const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About Us', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Gallery', href: '#projects' },
  { label: 'Contact Us', href: '#contact' },
];

export const BUILD_STAGES = [
  {
    id: 1,
    code: '01',
    shortLabel: 'Site Prep',
    weeks: 'WEEKS 1–4',
    tags: 'SURVEY · CONCEPT & DESIGN · SITE CLEARING',
    title: 'PLANNING & SITE PREPARATION',
    activeOnSite:
      'Surveying the plot, aligning layout centerlines & preparing construction drawings',
    description:
      'We begin every build with site inspection, plot leveling, architectural concept planning, and transparent budgeting so execution stays on schedule and within cost.',
    activities: [
      { num: '01', text: 'Plot clearing, soil assessment & datum level benchmarking' },
      { num: '02', text: 'Architectural layout, structural drawings & alignment checks' },
      { num: '03', text: 'End-to-end project schedule & cost-effective material planning' },
    ],
    footerLeftLabel: 'SCOPE',
    footerLeftValue: 'Design & Planning',
    footerRightLabel: 'DELIVERY',
    footerRightValue: 'On-Time Schedule',
  },
  {
    id: 2,
    code: '02',
    shortLabel: 'Foundation',
    weeks: 'WEEKS 5–9',
    tags: 'EXCAVATION · STEEL REINFORCEMENT · PLINTH BEAMS',
    title: 'SOIL & FOUNDATION',
    activeOnSite:
      'Excavating footings, tying steel reinforcement & pouring concrete foundation',
    description:
      'Careful excavation and leveling precede reinforced steel mats, anti-termite treatment, and high-grade concrete foundations engineered for structural stability.',
    activities: [
      { num: '01', text: 'Measured pit excavation, trench shoring & leveling bed' },
      { num: '02', text: 'Reinforced steel grid placement & perimeter shuttering' },
      { num: '03', text: 'Concrete foundation cast, plinth tie beams & column starters' },
    ],
    footerLeftLabel: 'QUALITY FOCUS',
    footerLeftValue: 'Structural Grade',
    footerRightLabel: 'SUPERVISION',
    footerRightValue: 'Daily Site Team',
  },
  {
    id: 3,
    code: '03',
    shortLabel: 'Structure',
    weeks: 'WEEKS 10–26',
    tags: 'COLUMNS & SLABS · FORMWORK · BRICK MASONRY',
    title: 'RCC FRAME & STRUCTURE',
    activeOnSite:
      'Casting columns and roof slabs floor by floor with brick masonry infill',
    description:
      'Columns, beams, and reinforced concrete slabs rise cleanly floor by floor with curing discipline and solid masonry infill overseen by our engineering team.',
    activities: [
      { num: '01', text: 'Plumb-checked RCC columns, beams & lift/staircase cores' },
      { num: '02', text: 'Precision formwork shuttering, slab pours & curing cycles' },
      { num: '03', text: 'Brick masonry infill walls & perimeter safety systems' },
    ],
    footerLeftLabel: 'BUILD TYPES',
    footerLeftValue: 'Duplex · Apt · Plaza',
    footerRightLabel: 'AUDIT',
    footerRightValue: 'Stage Inspections',
  },
  {
    id: 4,
    code: '04',
    shortLabel: 'Finishing',
    weeks: 'WEEKS 27–38',
    tags: 'PLUMBING & ELECTRICAL · PLASTERING · GLAZING & WOODWORK',
    title: 'WALLS, MEP & FINISHING',
    activeOnSite:
      'Installing concealed electrical/plumbing lines, plastering & facade glazing',
    description:
      'Concealed plumbing and electrical conduits are tested before smooth plastering, durable exterior weather finishes, glazing, and tailored architectural detailing.',
    activities: [
      { num: '01', text: 'Concealed plumbing & electrical lines pressure-tested' },
      { num: '02', text: 'Multi-coat cement plastering & weather-resistant exterior paint' },
      { num: '03', text: 'Windows, architectural fins, flooring & waterproofing' },
    ],
    footerLeftLabel: 'CRAFTSMANSHIP',
    footerLeftValue: 'High Detail Standard',
    footerRightLabel: 'SUSTAINABILITY',
    footerRightValue: 'Durable Materials',
  },
  {
    id: 5,
    code: '05',
    shortLabel: 'Handover',
    weeks: 'WEEKS 39–42',
    tags: 'FINAL INSPECTION · SITE CLEARANCE · READY FOR OCCUPANCY',
    title: 'FINAL BUILDING & HANDOVER',
    activeOnSite:
      'Completing quality checks, exterior paving & handing over finished keys',
    description:
      'Every electrical switch, plumbing fixture, and surface finish undergoes thorough final inspection before we clear the site and hand over your home or commercial building.',
    activities: [
      { num: '01', text: 'Driveway paving, perimeter gate & exterior lighting completion' },
      { num: '02', text: 'Comprehensive quality & finishing snag inspection' },
      { num: '03', text: 'Smooth handover for occupancy, rent, or sale' },
    ],
    footerLeftLabel: 'EXPERIENCE',
    footerLeftValue: '14 Years',
    footerRightLabel: 'COMMITMENT',
    footerRightValue: 'On-Time Handover',
  },
];

export const SERVICES = [
  {
    id: 'duplex',
    eyebrow: '01 · 24+ PROJECTS',
    title: 'DUPLEX HOUSE',
    description:
      'Thoughtfully planned duplex homes balancing natural light, durable structural execution, and refined finishes—also available for rent or sale bookings.',
    imageKey: 'duplex',
  },
  {
    id: 'apartment',
    eyebrow: '02 · 30+ PROJECTS',
    title: 'APARTMENT',
    description:
      'Efficient, sustainable residential apartments managed from architectural blueprint to key handover with strict adherence to schedule and budget.',
    imageKey: 'apartment',
  },
  {
    id: 'plaza',
    eyebrow: '03 · 42+ PROJECTS',
    title: 'PLAZA',
    description:
      'High-visibility commercial plazas built for retail and office tenants with clear spans, practical circulation, and dependable build quality.',
    imageKey: 'plaza',
  },
  {
    id: 'building',
    eyebrow: '04 · 55+ PROJECTS',
    title: 'BUILDING',
    description:
      'Full-cycle project management for standalone buildings and industrial spaces—delivered on time and within budget with 14 years of proven expertise.',
    imageKey: 'consultancy',
  },
];

export const TRACK_RECORD = [
  {
    value: 14,
    suffix: '+',
    isNumeric: true,
    title: 'YEARS OF EXPERIENCE',
    description:
      'Over 14 years delivering residential, commercial & industrial builds under Rakesh Dayalan.',
  },
  {
    value: 25,
    suffix: '+',
    isNumeric: true,
    title: 'COMPLETED PROJECTS',
    description:
      'Verified area presence across Tambaram West, Madipakkam, Pallavaram, Poonamalle & Padappai.',
  },
  {
    value: 100,
    suffix: '+',
    isNumeric: true,
    title: 'HAPPY CUSTOMERS',
    description:
      'Homeowners, commercial tenants & families served with build and rent/sale bookings.',
  },
  {
    value: 6,
    suffix: '+',
    isNumeric: true,
    title: 'CHENNAI SERVICE ZONES',
    description:
      'Active across Velachery, Madipakkam, Tambaram West, Pallavaram, Poonamalle & Padappai.',
  },
];

export const PROJECTS = [
  {
    id: 'madipakkam-kubera-ongoing',
    name: 'MADIPAKKAM KUBERA NAGAR',
    status: 'Ongoing',
    filterGroup: 'Ongoing',
    sizeVariant: 'portrait',
    rooms: 'Details on request',
    bathrooms: 'Details on request',
    area: 'Details on request',
    floorPlanText: 'Details on request',
    hasFloorPlanModal: false,
    imageKey: 'madipakkamKuberaOngoing',
    objectPosition: '50% 42%',
  },
  {
    id: 'tambaram-west',
    name: 'TAMBARAM WEST',
    status: 'Sold',
    filterGroup: 'Completed',
    sizeVariant: 'landscape',
    rooms: '3 rooms',
    bathrooms: '2 bathrooms',
    area: '5 x 9 m²',
    floorPlanText: 'Available',
    hasFloorPlanModal: true,
    imageKey: 'tambaramWest',
    objectPosition: '50% 48%',
  },
  {
    id: 'madipakkam-kubera-completed',
    name: 'MADIPAKKAM KUBERA NAGAR',
    status: 'Completed',
    filterGroup: 'Completed',
    sizeVariant: 'square',
    rooms: 'Details on request',
    bathrooms: 'Details on request',
    area: 'Details on request',
    floorPlanText: 'Details on request',
    hasFloorPlanModal: false,
    imageKey: 'madipakkamKuberaCompleted',
    objectPosition: '50% 48%',
  },
  {
    id: 'madipakkam-rajaji',
    name: 'MADIPAKKAM RAJAJI NAGAR',
    status: 'Completed',
    filterGroup: 'Completed',
    sizeVariant: 'landscape',
    rooms: 'Details on request',
    bathrooms: 'Details on request',
    area: 'Details on request',
    floorPlanText: 'Details on request',
    hasFloorPlanModal: false,
    imageKey: 'madipakkamRajaji',
    objectPosition: '50% 45%',
  },
  {
    id: 'madipakkam-ramnagar-north',
    name: 'MADIPAKKAM RAMNAGAR NORTH',
    status: 'Completed',
    filterGroup: 'Completed',
    sizeVariant: 'landscape',
    rooms: 'Details on request',
    bathrooms: 'Details on request',
    area: 'Details on request',
    floorPlanText: 'Details on request',
    hasFloorPlanModal: false,
    imageKey: 'madipakkamRamnagarNorth',
    objectPosition: '50% 50%',
  },
  {
    id: 'madipakkam-ramnagar',
    name: 'MADIPAKKAM RAMNAGAR',
    status: 'Completed',
    filterGroup: 'Completed',
    sizeVariant: 'tall',
    rooms: 'Details on request',
    bathrooms: 'Details on request',
    area: 'Details on request',
    floorPlanText: 'Details on request',
    hasFloorPlanModal: false,
    imageKey: 'madipakkamRamnagar',
    objectPosition: '50% 42%',
  },
  {
    id: 'pallavaram-parvathipuram',
    name: 'PALLAVARAM PARVATHIPURAM',
    status: 'Completed',
    filterGroup: 'Completed',
    sizeVariant: 'landscape',
    rooms: 'Details on request',
    bathrooms: 'Details on request',
    area: 'Details on request',
    floorPlanText: 'Details on request',
    hasFloorPlanModal: false,
    imageKey: 'pallavaramParvathipuram',
    objectPosition: '50% 48%',
  },
  {
    id: 'poonamalle-seneerkuppam',
    name: 'POONAMALLE SENEERKUPPAM',
    status: 'Completed',
    filterGroup: 'Completed',
    sizeVariant: 'square',
    rooms: 'Details on request',
    bathrooms: 'Details on request',
    area: 'Details on request',
    floorPlanText: 'Details on request',
    hasFloorPlanModal: false,
    imageKey: 'poonamalleSeneerkuppam',
    objectPosition: '50% 50%',
  },
  {
    id: 'padappai',
    name: 'PADAPPAI',
    status: 'Completed',
    filterGroup: 'Completed',
    sizeVariant: 'square',
    rooms: 'Details on request',
    bathrooms: 'Details on request',
    area: 'Details on request',
    floorPlanText: 'Details on request',
    hasFloorPlanModal: false,
    imageKey: 'padappai',
    objectPosition: '50% 45%',
  },
];

export const TRUST_PILLARS = [
  {
    num: '01',
    icon: 'shield',
    title: 'TRUSTED',
    description:
      'Backed by 14 years of consistent workmanship, verified project delivery, and lasting client relationships across Chennai.',
  },
  {
    num: '02',
    icon: 'headphones',
    title: '24/7 SUPPORT',
    description:
      'Responsive communication and dedicated guidance from initial concept planning through completion and handover.',
  },
  {
    num: '03',
    icon: 'landmark',
    title: 'EASY FINANCING',
    description:
      'Clear documentation and milestone transparency to help simplify home construction loans and property purchases.',
  },
  {
    num: '04',
    icon: 'building',
    title: 'WIDE RANGE OF HOUSES',
    description:
      'Duplex houses, apartments, plazas, and commercial buildings—plus ready house bookings for rent or sale.',
  },
];

export const TESTIMONIALS = [
  {
    id: 1,
    quote:
      'Sapthashree Construction delivered our project right on schedule with impressive attention to detail in every room. Their communication stayed clear and dependable from day one to handover.',
    initials: 'AJ',
    author: 'Ajaikumar',
    role: 'Client Review · Chennai',
  },
  {
    id: 2,
    quote:
      'Finding quality craftsmanship at an honest, affordable budget felt effortless with Rakesh Dayalan and his team. Every stage was explained transparently without compromising on materials.',
    initials: 'SU',
    author: 'Suriya',
    role: 'Client Review · Chennai',
  },
  {
    id: 3,
    quote:
      'From initial design coordination to final finishing, the team maintained high standards and met every promised milestone. Truly reliable construction management and workmanship.',
    initials: 'VI',
    author: 'Vicky',
    role: 'Client Review · Chennai',
  },
];

export const FAQS = [
  {
    question: 'What types of construction projects do you handle?',
    answer:
      'We handle both residential and commercial projects—ranging from small residential builds to large commercial and industrial buildings—covering design, construction, and full project management with a strong focus on quality and sustainability.',
  },
  {
    question: 'How can I inquire about your services or request a quote?',
    answer:
      'You can submit your details using the Book Now / Request a Quote form above, call us directly at +91 89395 15151, message us on WhatsApp, or visit our Velachery office at No. 29, Karnam Street.',
  },
  {
    question: 'Do you offer project management services?',
    answer:
      'Yes. We provide complete end-to-end project management from architectural planning, soil assessment, and budgeting through structural execution, finishing, and final handover.',
  },
  {
    question: 'Can I see examples of your completed projects?',
    answer:
      'Yes—browse our Projects & Gallery section above to explore ongoing and completed builds across Madipakkam, Tambaram West, Pallavaram, Poonamalle, and Padappai, or schedule a site visit with our team.',
  },
];

export const FOOTER_AREAS = [
  'Tambaram West',
  'Poonamalle',
  'Pallavaram',
  'Padappai',
  'Madipakkam',
];

export const PRICING_CONFIG = {
  showPrices: true,
  gstPercent: 0,
  showRangeToggle: false,
  minAreaInput: 1,
  maxAreaInput: 20000,
  sliderMin: 1,
  sliderMax: 5000,
  defaultArea: 1,
  defaultFloors: 1,
  defaultPackageId: 'basic',
  whatsappNumber: '918939515151',
};

export const ESTIMATOR_CONTENT = {
  title: 'Instant Cost Estimator',
  subtitle: 'Adjust your built-up area, package tier, and floors for a quick estimate.',
  areaLabel: 'Plot / Built-up Area (sq ft)',
  areaRangeHint: 'Range: 1 – 20,000 sq ft (slider: 1 – 5,000)',
  packageLabel: 'Package Tier',
  floorsLabel: 'Number of Floors',
  floorOptions: [1, 2, 3, 4],
  rangeToggleLabel: 'Show ±5% estimate range',
  resultLabel: 'Estimated Cost',
  hiddenPriceMessage: 'Contact our Velachery team for a tailored per-square-foot quotation.',
  approxNote: 'This is an approximate estimate, not a final quotation.',
  requestQuoteLabel: 'Request Detailed Quote',
  whatsappLabel: 'Chat on WhatsApp',
};
export const PRICING_SECTION_CONTENT = {
  label: 'Our Packages',
  heading: 'Transparent Pricing, Built Per Square Foot',
  subtext: 'Choose a package, enter your plot area, and get an instant estimate.',
  popularBadge: 'Most Popular',
  startingFromLabel: 'starting from',
  unitSuffix: '/ sq ft',
  contactForQuoteLabel: 'Contact for quote',
 
  disclaimer: 'Final cost depends on design and site conditions.',
};

export const PACKAGES = [
  {
    id: 'basic',
    name: 'Basic',
    rate: 2500,
    description: 'Essential quality construction for budget-friendly homes.',
    inclusions: [
      'Standard branded cement and steel',
      'Vitrified tile flooring',
      'Standard electrical and plumbing',
      'Primer + 2 coats paint',
      'Standard doors and windows',
      'Basic bathroom fittings',
    ],
  },
  {
    id: 'standard',
    name: 'Standard',
    rate: 2700,
    popular: true,
    description: 'Our most chosen package: balanced quality and value.',
    inclusions: [
      'Premium branded cement and TMT steel',
      'Premium vitrified or granite flooring',
      'Concealed branded electrical and plumbing',
      'Premium emulsion paint',
      'Teak-finish main door, UPVC/aluminium windows',
      'Branded sanitaryware and modular switches',
      'Granite kitchen platform',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    rate: 2950,
    description: 'High-end finishes and custom detailing for luxury homes.',
    inclusions: [
      'Top-grade cement and TMT steel',
      'Italian-finish tile or marble flooring',
      'Premium concealed electrical, smart-ready wiring',
      'Luxury emulsion with texture accents',
      'Teak main door, premium windows',
      'Premium branded fittings',
      'Modular kitchen provision',
      'False ceiling in living areas',
    ],
  },
];


export const PRICING_TRUST_STRIP = [
  { id: 'experience', label: '14 Years Experience', icon: 'award' },
  { id: 'transparent', label: 'Transparent Pricing', icon: 'shield' },
  { id: 'delivery', label: 'On-Time Delivery', icon: 'clock' },
];
