export interface IndustrySolution {
  id: string;
  sector: string;
  headline: string;
  summary: string;
  outcomes: string[];
  recommendedService: string;
}

export interface ComparisonRow {
  dimension: string;
  n3rahStandard: string;
  typicalTemplateAgency: string;
}

export interface SeoFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface TechnicalSeoPillar {
  code: string;
  title: string;
  metric: string;
  detail: string;
}

export interface RegionalCoverage {
  region: string;
  hubs: string;
  detail: string;
}

export const INDUSTRY_SOLUTIONS: IndustrySolution[] = [
  {
    id: 'healthcare-blood-banks',
    sector: 'Healthcare & Blood Networks',
    headline: 'Clinical Portals, Appointment Booking & Live Blood Inventory',
    summary:
      'From N3RahRakt emergency blood donor coordination to specialist clinic booking portals, we build privacy-first healthcare software engineered for zero-downtime reliability on Indian mobile networks.',
    outcomes: [
      'Real-time blood group availability & verified donor dispatch',
      'Automated WhatsApp appointment reminders reducing no-shows',
      'DPDP Act 2023 aligned role-based patient data access',
    ],
    recommendedService: 'Custom SaaS MVP / Portal',
  },
  {
    id: 'manufacturing-b2b',
    sector: 'Manufacturing & Industrial B2B',
    headline: 'Search-Indexed Product Catalogs & Direct WhatsApp RFQ Flows',
    summary:
      'Help industrial buyers across Delhi NCR and export markets discover technical specifications fast on Google Search and request custom bulk quotes in two taps without waiting on slow PDF brochures.',
    outcomes: [
      'Sub-second mobile catalog pages engineered for Core Web Vitals',
      'Structured Product schema & specification filters for organic B2B search',
      'Instant RFQ routing straight into your sales CRM and WhatsApp',
    ],
    recommendedService: 'Bespoke Business Website',
  },
  {
    id: 'sme-gst-finance',
    sector: 'Distributors, Traders & Service Firms',
    headline: 'GST Invoicing, Party Khata Ledgers & Payment Reconciliation',
    summary:
      'Built on the proven N3Rah Book foundation, we tailor automated GST billing, HSN/SAC tax summaries, party ledgers, and UPI/NEFT payment reminders for growing businesses outgrowing spreadsheets.',
    outcomes: [
      'Automated CGST/SGST/IGST calculations and printable PDF tax invoices',
      'WhatsApp overdue alerts with direct payment links to speed up collections',
      'CA-ready monthly exports and tamper-evident audit trails',
    ],
    recommendedService: 'Custom SaaS MVP / Portal',
  },
  {
    id: 'saas-startups',
    sector: 'Funded & Bootstrapped Startups',
    headline: 'Investor-Ready SaaS MVPs with Multi-Tenant Security',
    summary:
      'Move from technical blueprint to live paying users in 4–6 weeks. Our co-founders architect clean React, TypeScript, Node.js, PostgreSQL, and Firebase platforms your future in-house engineers can scale effortlessly.',
    outcomes: [
      'Role-based client portals, Razorpay/Stripe subscriptions, and analytics',
      '100% source code and intellectual property transfer upon completion',
      'Zero fragile no-code ceilings or surprise per-seat vendor lock-in',
    ],
    recommendedService: 'Custom SaaS MVP / Portal',
  },
  {
    id: 'logistics-field-ops',
    sector: 'Logistics, Warehousing & Field Services',
    headline: 'Shipment Tracking Portals & Automated Dispatch Notifications',
    summary:
      'Replace fragmented phone calls and manual Excel updates with authenticated customer portals where B2B clients check live shipment milestones, download invoices, and log support requests.',
    outcomes: [
      'Email-verified client portal with strict per-customer data isolation',
      'Automated WhatsApp dispatch updates triggered by warehouse milestones',
      'Mobile-responsive web and cross-platform field apps',
    ],
    recommendedService: 'WhatsApp & Workflow Automation',
  },
  {
    id: 'professional-firms',
    sector: 'Architecture, Legal & Advisory Practices',
    headline: 'Authority Websites Engineered for Organic Search & Inbound Leads',
    summary:
      'Position your firm ahead of competitors in Delhi NCR and global markets with editorial typography, structured Schema.org markup, lightning-fast load times, and frictionless consultation scheduling.',
    outcomes: [
      'Semantic HTML5, JSON-LD structured data, and clean canonical URLs',
      'Case study showcases designed to demonstrate verified E-E-A-T authority',
      'Built-in lead qualification forms synced to your private Admin Console',
    ],
    recommendedService: 'Bespoke Business Website',
  },
];

export const ENGINEERING_COMPARISON: ComparisonRow[] = [
  {
    dimension: 'Core Web Vitals & Mobile Speed',
    n3rahStandard:
      'Sub-second React/Next.js builds tuned for green LCP, INP, and zero layout shift (CLS) on 4G.',
    typicalTemplateAgency:
      'Heavy multi-plugin page builders loading 10–15 MB of unused scripts with slow mobile paint.',
  },
  {
    dimension: 'Technical SEO & Structured Data',
    n3rahStandard:
      'Semantic headings, dynamic per-route metadata, XML sitemaps, canonical URLs, and Schema.org JSON-LD baked into code.',
    typicalTemplateAgency:
      'Relies on bloated third-party SEO plugins with duplicate meta tags and broken mobile markup.',
  },
  {
    dimension: 'Source Code & IP Ownership',
    n3rahStandard:
      '100% written IP transfer and Git repository ownership under your company account from day one.',
    typicalTemplateAgency:
      'Proprietary theme licenses or agency-owned hosting accounts that lock you into monthly retainers.',
  },
  {
    dimension: 'Engineering Accountability',
    n3rahStandard:
      'Direct collaboration with co-founders Rahul Mishra & Vaibhaw Mishra plus live Client Portal milestone tracking.',
    typicalTemplateAgency:
      'Sales reps hand off your brief to rotating junior contractors with opaque status updates.',
  },
  {
    dimension: 'Security & Privacy Compliance',
    n3rahStandard:
      'Server-enforced database rules, OWASP Top 10 hygiene, Mutual NDA option, and DPDP Act 2023 alignment.',
    typicalTemplateAgency:
      'Unpatched plugin ecosystems vulnerable to injection attacks and unencrypted form endpoints.',
  },
];

export const TECHNICAL_SEO_PILLARS: TechnicalSeoPillar[] = [
  {
    code: '01',
    title: 'Core Web Vitals Engineering',
    metric: 'LCP < 1.2s · INP < 100ms · CLS 0.00',
    detail:
      'Every N3Rah Tech web platform ships with optimized critical rendering paths, locked media aspect ratios, compressed modern image formats, and lean JavaScript bundles so search engines and mobile buyers experience instant interactivity.',
  },
  {
    code: '02',
    title: 'Schema.org JSON-LD & Rich Results',
    metric: 'Organization · Service · FAQPage · BlogPosting',
    detail:
      'We embed machine-readable structured data tailored to your business model so Google Search and AI Overviews accurately understand your services, pricing context, founders, locations, and frequently asked questions.',
  },
  {
    code: '03',
    title: 'Clean Semantic Hierarchy & Crawlability',
    metric: 'XML Sitemap · Robots Policy · Canonical URLs',
    detail:
      'Logical H1–H3 outline structure, descriptive alt text, clean History API URLs, explicit canonical links, and strict noindex directives on private portals ensure crawl budget focuses exclusively on revenue-generating pages.',
  },
  {
    code: '04',
    title: 'E-E-A-T & Conversion Copy Architecture',
    metric: 'Experience · Expertise · Authoritativeness · Trust',
    detail:
      'Search engines reward verifiable expertise over generic filler. We structure case studies, author credentials, transparent pricing estimators, and legal compliance pages to earn trust from both search algorithms and executive buyers.',
  },
];

export const SERVICE_REGIONS: RegionalCoverage[] = [
  {
    region: 'Delhi NCR (Headquarters & On-Site Discovery)',
    hubs: 'New Delhi · Noida · Gurugram · Ghaziabad · Faridabad',
    detail:
      'In-person technical workshops, industrial catalog shoots, and direct architecture reviews across NCR business corridors—supported by GST-compliant invoicing.',
  },
  {
    region: 'Pan-India Remote Engineering',
    hubs: 'Bengaluru · Mumbai · Pune · Hyderabad · Ahmedabad',
    detail:
      'Structured 2-week agile sprints, staging preview links, and live milestone visibility through our authenticated Client Portal for fast-growing Indian startups and SMEs.',
  },
  {
    region: 'Global Client Delivery',
    hubs: 'United States · United Kingdom · UAE · Singapore',
    detail:
      'Overlapping business-hour communication windows, USD fixed-milestone billing via international wire/Stripe, Mutual NDA execution, and GDPR-aligned data engineering.',
  },
];

export const HOME_FAQS: SeoFaqItem[] = [
  {
    id: 'cost-custom-website-india',
    question:
      'How much does a custom business website or SaaS MVP cost with N3Rah Tech?',
    answer:
      'High-converting bespoke business websites start from ₹25,000 ($350) with delivery in 1–2 weeks, while custom SaaS MVPs, B2B portals, and web applications start from ₹75,000 ($1,000) with delivery in 3–6 weeks. You can generate an instant milestone estimate in INR or USD using our interactive Cost Estimator on the Pricing page.',
  },
  {
    id: 'seo-included-in-builds',
    question:
      'Are technical SEO and Core Web Vitals optimization included in every website you build?',
    answer:
      'Yes. Every website we engineer includes semantic HTML5 heading architecture, per-page meta titles and descriptions, OpenGraph social cards, canonical URLs, XML sitemaps, Schema.org JSON-LD structured data, mobile-first responsiveness, and sub-second Core Web Vitals tuning out of the box—no bloated SEO plugins required.',
  },
  {
    id: 'source-code-ownership',
    question: 'Do we receive 100% source code and intellectual property ownership?',
    answer:
      'Yes. Upon cleared milestone settlement, 100% of the custom source code, Git repository, database schemas, and design assets transfer directly to your legal entity. Your domain, cloud hosting, and payment gateways are always provisioned under your own credentials with zero vendor lock-in.',
  },
  {
    id: 'delhi-ncr-and-remote',
    question:
      'Where is N3Rah Tech located, and do you work with clients outside Delhi NCR?',
    answer:
      'N3Rah Tech is headquartered in Delhi NCR, India—serving clients across New Delhi, Noida, Gurugram, Ghaziabad, and Faridabad—while delivering software remotely for businesses across India, the United States, the United Kingdom, UAE, and Singapore.',
  },
  {
    id: 'client-portal-tracking',
    question: 'How do clients track project delivery milestones, invoices, and support?',
    answer:
      'Every registered lead and active client receives private access to our email-verified Client Portal. Inside the portal, you can review live sprint milestones, open staging preview links, download printable GST tax invoices and commercial quotations, and submit engineering support tickets directly to the co-founders.',
  },
  {
    id: 'n3rahrakt-n3rah-book-customization',
    question:
      'Can N3RahRakt or N3Rah Book be customized and deployed for our organization?',
    answer:
      'Yes. Both N3RahRakt (real-time blood bank inventory and donor dispatch) and N3Rah Book (GST billing, party khata ledgers, and WhatsApp payment reminders) are available as modular accelerators that we white-label, customize to your workflows, and deploy under your own domain in days.',
  },
];

export const SERVICES_FAQS: SeoFaqItem[] = [
  {
    id: 'why-react-nextjs-over-wordpress',
    question:
      'Why does N3Rah Tech build with React, Next.js, and TypeScript instead of WordPress templates?',
    answer:
      'Multi-plugin WordPress templates frequently suffer from slow mobile load times, plugin security vulnerabilities, and layout shifts that hurt Google rankings. Custom React and Next.js engineering delivers sub-second load speed, clean semantic markup, stronger OWASP security hygiene, and effortless scalability as your business adds custom portals or automation.',
  },
  {
    id: 'whatsapp-automation-scope',
    question: 'What business workflows can you automate with the WhatsApp Business API?',
    answer:
      'We build compliant WhatsApp Business API pipelines for instant website lead triage, automated appointment confirmations, B2B catalog and brochure dispatch, GST invoice delivery with UPI payment links, and CRM pipeline updates—so no inquiry sits unanswered after business hours.',
  },
  {
    id: 'post-launch-sla-support',
    question: 'What happens after our website or software launches in production?',
    answer:
      'Every custom build includes 30 days of complimentary post-launch defect remediation and stabilization. For growing teams, we also offer optional monthly cloud maintenance, security patching, Core Web Vitals monitoring, and feature sprint retainers.',
  },
  {
    id: 'nda-and-data-privacy',
    question: 'Do you sign a Mutual NDA and comply with India’s DPDP Act 2023?',
    answer:
      'Yes. We execute a Mutual Non-Disclosure Agreement prior to reviewing proprietary specifications and engineer every web application with explicit user consent capture, encrypted HTTPS transport, and server-enforced database security rules aligned with the DPDP Act 2023 and GDPR.',
  },
];
