export interface ServiceOffering {
  index: string;
  id: string;
  title: string;
  summary: string;
  startingPriceINR: string;
  startingPriceUSD: string;
  timeline: string;
  deliverables: string[];
  featured?: boolean;
}

export interface ProductSuiteItem {
  id: string;
  name: string;
  category: string;
  summary: string;
  stack: string[];
  deploymentTime: string;
}

export interface PortfolioCaseStudy {
  id: string;
  client: string;
  industry: string;
  category: 'Web Platforms' | 'Healthcare & Booking' | 'SaaS & Portals' | 'E-Commerce';
  title: string;
  summary: string;
  image: string;
  imageAlt: string;
  imageFit?: 'cover' | 'contain';
  imageBgClass?: string;
  year: string;
  duration: string;
  headlineMetric: string;
  metrics: { label: string; value: string }[];
  problem: string;
  solution: string;
  deliverables: string[];
  stack: string[];
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  outcome: string;
}

export interface FounderProfile {
  name: string;
  role: string;
  focus: string;
  bio: string;
  specialties: string[];
  initials: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const FIRM_LOGO_URL =
  '/assets/aistudio/logo_n3rah-removebg-preview_260188d8.png';

export const HERO_IMAGE_DARK =
  '/src/assets/images/hero_banner_dark_theme_1797349642097.jpg';
export const HERO_IMAGE_LIGHT =
  '/src/assets/images/hero_banner_light_theme_1797349642922.jpg';

export const STUDIO_COMMITMENTS = [
  {
    value: 'Sub-400ms',
    label: 'Target First Load',
    detail: '95+ Core Web Vitals architecture',
  },
  {
    value: '100%',
    label: 'IP & Source Ownership',
    detail: 'Full repository handover on completion',
  },
  {
    value: '2-Week',
    label: 'Sprint Delivery',
    detail: 'Live staging links & milestone demos',
  },
  {
    value: '30 Days',
    label: 'Post-Launch Warranty',
    detail: 'Complimentary defect remediation',
  },
];

export const SERVICES: ServiceOffering[] = [
  {
    index: '01.',
    id: 'bespoke-web',
    title: 'Bespoke Web Engineering',
    summary:
      'Conversion-focused company websites, B2B digital catalogs, and marketing platforms engineered for sub-second speed, technical SEO, and measurable lead generation.',
    startingPriceINR: '₹15,000',
    startingPriceUSD: '$450',
    timeline: '2 – 3 weeks',
    deliverables: [
      'Custom responsive interface & design system',
      'Technical SEO, schema markup & Core Web Vitals tuning',
      'Lead capture integration with instant WhatsApp or email routing',
      'Complete Git repository & documentation handover',
    ],
    featured: true,
  },
  {
    index: '02.',
    id: 'saas-enterprise',
    title: 'SaaS MVPs & Internal Systems',
    summary:
      'Production-ready web applications, customer portals, CRMs, and operational dashboards architected with clean databases and role-based access control.',
    startingPriceINR: '₹75,000',
    startingPriceUSD: '$1,800',
    timeline: '4 – 8 weeks',
    deliverables: [
      'Multi-tenant architecture & database schema design',
      'Role-based authentication, audit trails & billing workflows',
      'REST / GraphQL APIs with automated test coverage',
      'Scalable cloud deployment on AWS or Vercel Edge',
    ],
    featured: true,
  },
  {
    index: '03.',
    id: 'mobile-desktop',
    title: 'Mobile & Desktop Applications',
    summary:
      'Cross-platform iOS, Android, macOS, and Windows software built with React Native and Electron for field teams, retail operations, and customer engagement.',
    startingPriceINR: '₹45,000',
    startingPriceUSD: '$1,200',
    timeline: '4 – 6 weeks',
    deliverables: [
      'Single-codebase iOS & Android or desktop builds',
      'Offline-resilient state synchronization',
      'App Store & Play Store submission readiness',
    ],
  },
  {
    index: '04.',
    id: 'automation',
    title: 'WhatsApp & Workflow Automation',
    summary:
      'Automated customer inquiry qualification, appointment reminders, and document processing workflows connected directly to your CRM and WhatsApp Business API.',
    startingPriceINR: '₹20,000',
    startingPriceUSD: '$550',
    timeline: '1 – 2 weeks',
    deliverables: [
      'Official WhatsApp Business webhook integration',
      'Automated FAQ handling & lead qualification routing',
      'CRM, billing, and notification triggers',
    ],
  },
  {
    index: '05.',
    id: 'cloud-security',
    title: 'Cloud Infrastructure & Security Retainers',
    summary:
      'Ongoing uptime monitoring, automated daily backups, CI/CD pipelines, and OWASP Top 10 hardening for teams that want reliable engineering continuity after launch.',
    startingPriceINR: '₹8,000 / mo',
    startingPriceUSD: '$250 / mo',
    timeline: 'Ongoing SLA',
    deliverables: [
      'Automated uptime checks & error alerting',
      'Dependency patching & security audits',
      'Direct founder escalation channel',
    ],
  },
];

export const PRODUCT_SUITES: ProductSuiteItem[] = [
  {
    id: 'n3rahrakt',
    name: 'N3RahRakt',
    category: 'Healthcare Coordination',
    summary:
      'Real-time blood donor matching and hospital blood-bank inventory platform with group-based geo-search and instant emergency alerts.',
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'WhatsApp Alerts'],
    deploymentTime: '2 – 3 weeks',
  },
  {
    id: 'n3rah-book',
    name: 'N3Rah Book',
    category: 'Ledger & GST Billing',
    summary:
      'Cloud digital khata, party-wise receivables ledger, GST invoice generator, and automated payment due reminders for businesses.',
    stack: ['React', 'Node.js', 'PostgreSQL', 'PDF Engine'],
    deploymentTime: '2 weeks',
  },
  {
    id: 'n3shop',
    name: 'N3Shop Commerce',
    category: 'E-Commerce Engine',
    summary:
      'Fast storefront architecture with instant catalog filtering, Razorpay and UPI checkout, order notifications, and inventory management.',
    stack: ['Next.js', 'Node.js', 'Razorpay', 'PostgreSQL'],
    deploymentTime: '10 – 14 days',
  },
  {
    id: 'n3dash',
    name: 'N3Dash Operations',
    category: 'Business Analytics',
    summary:
      'Unified executive dashboard consolidating sales revenue, customer pipeline metrics, website traffic, and exportable financial reports.',
    stack: ['React', 'TypeScript', 'PostgreSQL', 'CSV/PDF Export'],
    deploymentTime: '2 weeks',
  },
  {
    id: 'n3bot',
    name: 'N3Bot Assistant',
    category: 'WhatsApp Automation',
    summary:
      'Structured customer support and quote-qualification assistant on WhatsApp and web that captures buyer requirements around the clock.',
    stack: ['WhatsApp API', 'Webhooks', 'Node.js', 'CRM Sync'],
    deploymentTime: '7 days',
  },
  {
    id: 'hrms',
    name: 'N3Rah HRMS',
    category: 'People · Process · Performance',
    summary:
      'Workforce management suite combining employee onboarding, biometric/geo attendance logs, automated payroll sheets, leave workflows, and performance reviews.',
    stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    deploymentTime: '3 weeks',
  },
];

export const CASE_STUDIES: PortfolioCaseStudy[] = [
  {
    id: 'n3rahrakt',
    client: 'N3Rah Rakt',
    industry: 'Healthcare & Blood Bank Management',
    category: 'Healthcare & Booking',
    title: 'N3Rah Rakt — Real-Time Blood Bank Management & Donor Network',
    summary:
      'Engineered an emergency blood availability and verified donor matching network connecting hospitals, blood banks, and voluntary donors with sub-90-second response routing.',
    image: '/assets/aistudio/Gemini_Generated_Image_gg8qmbgg8qmbgg8q_94622b33.png',
    imageAlt: 'N3Rah Rakt — Blood Bank Management official brand artwork',
    imageFit: 'contain',
    imageBgClass: 'bg-white',
    year: '2026',
    duration: '5 Weeks',
    headlineMetric: 'Under 90-Second Verified Donor Match & Alert Routing',
    metrics: [
      { label: 'Donor Match Time', value: '< 90s' },
      { label: 'Blood Groups', value: '8 Live' },
      { label: 'Mobile Load', value: '340ms' },
    ],
    problem:
      'During critical hospital emergencies, families rely on unverified social media forwards and outdated phone lists to locate rare blood groups, causing dangerous coordination delays.',
    solution:
      'Built N3Rah Rakt with live hospital blood-unit inventory boards, city-radius donor lookup filtered by blood group and 90-day eligibility cooldown, verified request escalation, and instant WhatsApp/SMS notifications.',
    deliverables: [
      'Real-time blood group availability & bank inventory portal',
      'Verified voluntary donor directory with eligibility cooldowns',
      'Urgent blood request dispatch & WhatsApp alert routing',
      'Privacy-hardened donor contact protection & hospital desk panel',
    ],
    stack: ['Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'WhatsApp API'],
  },
  {
    id: 'n3rah-book',
    client: 'N3Rah Book',
    industry: 'Business Billing Solutions & GST',
    category: 'SaaS & Portals',
    title: 'N3Rah Book — Business Billing Solutions, GST Invoicing & Ledger',
    summary:
      'Designed a fast cloud accounting book for Indian SMBs and distributors combining party-wise credit/debit ledgers, GST tax invoices, and automated payment reminders.',
    image: '/assets/aistudio/Gemini_Generated_Image_w0rlftw0rlftw0rl_1ff23e8b.png',
    imageAlt: 'N3Rah Book — Business Billing Solutions official brand artwork',
    imageFit: 'contain',
    imageBgClass: 'bg-[#F8F7F2]',
    year: '2026',
    duration: '4 Weeks',
    headlineMetric: '3.4x Faster Receivable Settlement for SMB Teams',
    metrics: [
      { label: 'Collection Speed', value: '3.4x' },
      { label: 'Ledger Accuracy', value: '100%' },
      { label: 'Invoice Export', value: 'Instant PDF' },
    ],
    problem:
      'Small wholesalers and service firms struggled with scattered paper khata notebooks, missed overdue customer follow-ups, and error-prone manual GST invoice calculations at month-end.',
    solution:
      'Architected N3Rah Book with double-checked party balance ledgers, one-click GST-compliant PDF invoices, automated WhatsApp due-date reminders with UPI links, and exportable CA-ready statements.',
    deliverables: [
      'Real-time customer & supplier credit/debit ledger book',
      'GST tax invoice builder with SAC/HSN & PDF export',
      'Automated WhatsApp payment due reminders with UPI details',
      'Role-based staff access with daily cashflow & P&L summaries',
    ],
    stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
  },
  {
    id: 'n3rah-hrms',
    client: 'N3Rah HRMS',
    industry: 'Enterprise Workforce & HR Tech',
    category: 'SaaS & Portals',
    title: 'N3Rah HRMS — People, Process & Performance Workforce Suite',
    summary:
      'Unified human resource management system covering employee onboarding, attendance tracking, leave approvals, automated payroll runs, and KPI performance reviews.',
    image: '/assets/aistudio/ChatGPT_Image_Jul_21__2026__11_14_04_PM_b6d5c437.png',
    imageAlt: 'N3Rah HRMS — People Process Performance official brand artwork',
    imageFit: 'contain',
    imageBgClass: 'bg-white',
    year: '2026',
    duration: '5 Weeks',
    headlineMetric: '70% Reduction in Monthly Payroll & Attendance Reconciliation',
    metrics: [
      { label: 'Payroll Effort', value: '-70%' },
      { label: 'Role Modules', value: 'HR + Staff' },
      { label: 'Compliance', value: 'PF / TDS Ready' },
    ],
    problem:
      'Growing teams across Delhi NCR relied on disconnected biometric exports, spreadsheet leave trackers, and manual payslip PDFs that delayed monthly salary disbursement and performance appraisals.',
    solution:
      'Engineered N3Rah HRMS with role-based employee self-service portals, automated attendance-to-payroll calculations, leave approval workflows, digital document vaults, and structured review cycles.',
    deliverables: [
      'Employee directory, onboarding checklists & document vault',
      'Shift scheduling, attendance logs & leave approval engine',
      'Automated monthly payroll sheet & printable payslip PDFs',
      'Department KPI goal tracking & quarterly performance reviews',
    ],
    stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Role-Based Auth'],
  },
  {
    id: 'rahul-foam-company',
    client: 'Rahul Foam Company',
    industry: 'Industrial Manufacturing',
    category: 'Web Platforms',
    title: 'B2B Digital Product Catalog & Instant Wholesale RFQ Engine',
    summary:
      'Replaced static paper brochures with a sub-400ms searchable product catalog featuring density selectors and direct WhatsApp wholesale quote routing.',
    image: '/src/assets/images/case_rahul_foam_1797345731661.jpg',
    imageAlt: 'Geometric architectural polyurethane foam samples arranged on concrete surface',
    year: '2026',
    duration: '3 Weeks',
    headlineMetric: '2x Qualified Wholesale Inquiries in 30 Days',
    metrics: [
      { label: 'Page Load Time', value: '380ms' },
      { label: 'Core Web Vitals', value: '100 / 100' },
      { label: 'Wholesale RFQ Lift', value: '+104%' },
    ],
    problem:
      'Wholesale distributors had to call repeatedly to confirm polyurethane foam density grades, sheet dimensions, and bulk availability because no structured online catalog existed.',
    solution:
      'Engineered an indexable Next.js and TypeScript catalog with real-time specification filters, downloadable technical data sheets, and one-click WhatsApp RFQ pre-fill payloads routed directly to the sales desk.',
    deliverables: [
      'Filterable industrial SKU catalog with density comparison',
      'Downloadable PDF technical specification sheets',
      'Structured WhatsApp RFQ routing with SKU context',
      'Technical SEO architecture for regional B2B search terms',
    ],
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'WhatsApp Routing', 'Vercel Edge'],
  },
  {
    id: 'apex-wellness-clinic',
    client: 'Apex Health & ClinicCare',
    industry: 'Healthcare Practice',
    category: 'Healthcare & Booking',
    title: 'Mobile Patient Booking Portal & Automated Appointment Reminders',
    summary:
      'Eliminated morning reception bottlenecks and reduced missed patient slots with real-time doctor scheduling and automated 2-hour WhatsApp confirmations.',
    image: '/src/assets/images/case_apex_clinic_1797345736558.jpg',
    imageAlt: 'Minimalist modern private healthcare clinic reception with travertine desk and natural oak slats',
    year: '2026',
    duration: '4 Weeks',
    headlineMetric: '45% Reduction in Patient No-Shows',
    metrics: [
      { label: 'No-Show Drop', value: '-45%' },
      { label: 'Mobile Load', value: '460ms' },
      { label: 'Self-Book Share', value: '72%' },
    ],
    problem:
      'Morning reception lines stayed congested for two hours daily while manual appointment registers led to double-bookings and high patient drop-off rates.',
    solution:
      'Built a mobile-first appointment portal synced with clinician availability slots, paired with automated WhatsApp reminder webhooks two hours before each visit and one-tap rescheduling.',
    deliverables: [
      'Real-time slot availability engine by specialist',
      'Automated 2-hour pre-visit WhatsApp reminders',
      'Front-desk receptionist queue & check-in console',
      'Encrypted patient intake form & consent capture',
    ],
    stack: ['React', 'Node.js', 'PostgreSQL', 'WhatsApp Webhooks', 'REST API'],
  },
  {
    id: 'designcraft-studios',
    client: 'DesignCraft Studios',
    industry: 'Architecture & Interiors',
    category: 'SaaS & Portals',
    title: 'Client Project Portal & Rapid MVP Delivered in Three Weeks',
    summary:
      'Built a centralized milestone review, material sign-off, and document approval workspace that cut back-and-forth email delays across active residential builds.',
    image: '/src/assets/images/case_designcraft_portal_1797345735100.jpg',
    imageAlt: 'Architecture studio desk with stone samples, linen swatches, blueprints, and laptop',
    year: '2026',
    duration: '3 Weeks',
    headlineMetric: '68% Faster Client Sign-Off Cycles',
    metrics: [
      { label: 'Delivery Timeline', value: '21 Days' },
      { label: 'Approval Speed', value: '+68%' },
      { label: 'Code Handover', value: '100% IP' },
    ],
    problem:
      'Design approvals, floor plan revisions, and vendor invoices were scattered across email threads and messaging apps, causing procurement delays and version confusion.',
    solution:
      'Architected a clean client portal with milestone boards, versioned drawing sign-offs, role-based studio permissions, and automated milestone status notifications — delivered ahead of a strict 3-week launch deadline.',
    deliverables: [
      'Role-based client and architect portal',
      'Versioned blueprint review & timestamped sign-offs',
      'Milestone timeline tracker & change-request log',
      'Complete documentation and AWS deployment handover',
    ],
    stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'AWS S3'],
  },
  {
    id: 'n3shop-direct-retail',
    client: 'Kora Acoustic Goods',
    industry: 'Direct-to-Consumer Retail',
    category: 'E-Commerce',
    title: 'High-Speed Direct Storefront with Razorpay & UPI Checkout',
    summary:
      'Migrated a sluggish template storefront onto a custom N3Shop architecture, cutting mobile checkout friction and lifting completed orders across tier-1 and tier-2 cities.',
    image: '/src/assets/images/case_n3shop_commerce_1797345736377.jpg',
    imageAlt: 'Matte charcoal audio hardware and minimalist accessories arranged on cool limestone plinth',
    year: '2026',
    duration: '4 Weeks',
    headlineMetric: '+34% Mobile Checkout Completion',
    metrics: [
      { label: 'Checkout Lift', value: '+34%' },
      { label: 'Time to Interactive', value: '0.6s' },
      { label: 'Payment Modes', value: 'UPI + Cards' },
    ],
    problem:
      'Heavy third-party storefront plugins caused 5-second mobile page loads and a 61% cart abandonment rate during promotional campaigns.',
    solution:
      'Deployed a zero-bloat custom storefront powered by server-rendered product pages, streamlined single-page Razorpay/UPI checkout, and automated order dispatch alerts.',
    deliverables: [
      'Custom product detail & instant filter storefront',
      'Single-step Razorpay, UPI, and card checkout flow',
      'Order management & GST invoice generation panel',
      'Automated shipping status notifications',
    ],
    stack: ['Next.js', 'TypeScript', 'Razorpay API', 'PostgreSQL', 'Tailwind CSS'],
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'sunil-kumar',
    quote:
      'N3Rah Tech transformed our offline wholesale catalog into a fast digital platform. Qualified wholesale inquiries on WhatsApp doubled within the first month, and Rahul and Vaibhaw handled every requirement directly without agency delays.',
    author: 'Sunil Kumar',
    role: 'Managing Director',
    company: 'Rahul Foam Company',
    outcome: '2x wholesale inquiries in 30 days',
  },
  {
    id: 'amit-sharma',
    quote:
      'Working directly with the engineers writing our code made all the difference. They delivered our clinic appointment portal with fast mobile loading, clear scheduling, and zero unnecessary jargon.',
    author: 'Dr. Amit Sharma',
    role: 'Director',
    company: 'Apex Wellness Clinic',
    outcome: '45% fewer missed appointments',
  },
  {
    id: 'priya-verma',
    quote:
      'We needed an operational web portal on a strict three-week timeline. N3Rah delivered ahead of schedule with clean code, transparent milestone pricing, and full repository ownership from day one.',
    author: 'Priya Verma',
    role: 'Co-Founder',
    company: 'DesignCraft Studios',
    outcome: 'Delivered in 21 days with 100% IP transfer',
  },
];

export const PROCESS_STEPS = [
  {
    step: '01.',
    title: 'Discovery & Technical Specification',
    description:
      'We map your business goals, user journeys, database schema, and exact milestone deliverables into a clear written scope before a single line of code is billed.',
  },
  {
    step: '02.',
    title: 'Interface Architecture & Prototyping',
    description:
      'You review interactive layouts, copy hierarchy, and mobile responsiveness upfront so every conversion path is validated before engineering begins.',
  },
  {
    step: '03.',
    title: 'Two-Week Agile Sprints & QA',
    description:
      'We build directly in clean TypeScript and modern cloud stacks with live staging links, bi-weekly demos, and automated validation tests.',
  },
  {
    step: '04.',
    title: 'OWASP Hardening, Launch & Handover',
    description:
      'Production deployment with HTTPS, rate-limiting, role-based security verification, complete Git repository transfer, and 30 days of complimentary warranty care.',
  },
];

export const FOUNDERS: FounderProfile[] = [
  {
    name: 'Rahul Mishra',
    role: 'Co-Founder & Lead Full-Stack Architect',
    focus: 'System Architecture · Backend APIs · Cloud & Automation',
    bio: 'Leads technical discovery, scalable Next.js and Node.js systems, PostgreSQL/Firebase data modeling, and automated WhatsApp & CRM integrations directly with clients.',
    specialties: ['Next.js & React', 'Node.js & Python', 'PostgreSQL & Cloud', 'System Security'],
    initials: 'RM',
  },
  {
    name: 'Vaibhaw Mishra',
    role: 'Co-Founder & Frontend Engineering Lead',
    focus: 'Interface Systems · Performance · Conversion UX',
    bio: 'Leads visual architecture, Core Web Vitals optimization, responsive frontend engineering, and interactive client dashboards with strict attention to accessibility and speed.',
    specialties: ['TypeScript & React', 'Design Systems', 'Core Web Vitals', 'Mobile-First UX'],
    initials: 'VM',
  },
];

export const FAQS: FaqItem[] = [
  {
    question: 'How long does a typical website, app, or SaaS build take?',
    answer:
      'High-converting business websites and B2B catalogs typically launch in 2 to 3 weeks. Custom SaaS MVPs, booking portals, and cross-platform mobile or desktop apps take 4 to 8 weeks depending on integrations and approval speed.',
  },
  {
    question: 'Do I receive 100% ownership of the source code and intellectual property?',
    answer:
      'Yes. Upon cleared completion of the agreed project milestones, 100% of custom source code, design assets, and Git repository access are transferred directly to your organization with zero recurring vendor lock-in fees.',
  },
  {
    question: 'Can we execute a Non-Disclosure Agreement (NDA) before sharing specs?',
    answer:
      'Absolutely. We sign a standard Mutual NDA before reviewing proprietary workflows, commercial pricing structures, or existing repositories.',
  },
  {
    question: 'How are payments structured and protected?',
    answer:
      'All projects follow a clear milestone schedule defined in your formal quotation and Terms of Service — typically 40% kickoff advance, 30% upon staging sign-off, and 30% prior to final production handover. GST-compliant or international wire invoices are issued for every tranche.',
  },
  {
    question: 'What happens after launch if we encounter a bug or need updates?',
    answer:
      'Every project includes 30 calendar days of complimentary post-launch defect remediation and monitoring. After the warranty window, you can either manage the clean codebase in-house or opt into a predictable monthly maintenance retainer.',
  },
  {
    question: 'How do you handle security, data privacy, and legal compliance?',
    answer:
      'We build to OWASP Top 10 standards — enforced HTTPS, strict server-side input validation, role-based access control, and minimal data retention aligned with India’s DPDP Act 2023 and international GDPR expectations.',
  },
];
