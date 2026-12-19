import { TeamDepartment } from '../types';

export interface BlogArticle {
  id: string;
  slug: string;
  category: 'Engineering' | 'Case Deep-Dives' | 'Automation' | 'Legal & Security';
  title: string;
  excerpt: string;
  author: string;
  authorRole: string;
  publishedDate: string;
  readTime: string;
  image: string;
  imageAlt: string;
  keyTakeaways: string[];
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
  relatedService: string;
}

export interface StudioMember {
  id: string;
  name: string;
  role: string;
  department: TeamDepartment;
  location: string;
  initials: string;
  photoUrl?: string;
  bio: string;
  focusAreas: string[];
  email: string;
  nfcPresetId?: string;
  nfcSlug?: string;
}

export const TEAM_PORTRAIT_PRESETS: { label: string; url: string }[] = [
  {
    label: 'Rahul Mishra',
    url: '/src/assets/images/team_rahul_mishra_1797697181026.jpg',
  },
  {
    label: 'Vaibhaw Mishra',
    url: '/src/assets/images/team_vaibhaw_mishra_1797697182201.jpg',
  },
  {
    label: 'Design Lead',
    url: '/src/assets/images/team_frontend_lead_1797697180562.jpg',
  },
  {
    label: 'Backend Lead',
    url: '/src/assets/images/team_backend_lead_1797697181457.jpg',
  },
  {
    label: 'Mobile Lead',
    url: '/src/assets/images/team_mobile_lead_1797697182295.jpg',
  },
  {
    label: 'QA & Delivery',
    url: '/src/assets/images/team_qa_lead_1797697182829.jpg',
  },
];

export const NFC_SHOWCASE_IMAGE =
  '/src/assets/images/nfc_card_showcase_1797348666794.jpg';

export const BLOG_POSTS: BlogArticle[] = [
  {
    id: 'sub-second-websites-b2b-conversion',
    slug: 'sub-second-websites-b2b-conversion',
    category: 'Engineering',
    title: 'Why Sub-Second Websites Outconvert Drag-and-Drop Templates by 2.4x for Indian B2B Firms',
    excerpt:
      'Most manufacturing, clinical, and SaaS websites bleed qualified buyers before the hero image finishes loading. Here is the exact frontend architecture we use to hit sub-400ms first paint on 4G networks.',
    author: 'Rahul Mishra',
    authorRole: 'Co-Founder & Systems Architect',
    publishedDate: 'December 10, 2026',
    readTime: '6 min read',
    image: '/src/assets/images/blog_engineering_speed_1797348668070.jpg',
    imageAlt: 'Software engineering workstation showing web architecture diagrams and clean code',
    keyTakeaways: [
      'Every additional 1.2 seconds of mobile load latency drops B2B quote requests by 18%–24% on Indian 4G connections.',
      'Replacing heavy multi-plugin page builders with strictly typed React/Next.js bundles cuts JavaScript payload size by over 70%.',
      'Pairing direct WhatsApp handoff with structured inquiry forms doubles response velocity without adding sales headcount.',
    ],
    sections: [
      {
        heading: 'The Hidden Cost of Bloated Agency Templates',
        paragraphs: [
          'When business owners commission a corporate website, the visual mockup often looks acceptable on a studio Wi-Fi connection. Once deployed to real procurement managers browsing on mobile data in industrial parks or transit, 14 megabytes of unoptimized sliders, unused CSS frameworks, and third-party tracking scripts stall the page for six to nine seconds.',
          'At N3Rah Tech, our first audit on legacy sites routinely uncovers 35+ render-blocking network requests. Visitors rarely wait—they return to Google Search and call the next supplier whose catalog opens cleanly.',
        ],
      },
      {
        heading: 'Our Sub-400ms Performance Checklist',
        paragraphs: [
          'We engineer every site on lean, statically optimized or edge-rendered architectures using Next.js, React 19, and Tailwind CSS with zero runtime style overhead. Images are locked to explicit aspect ratios to guarantee zero Cumulative Layout Shift (CLS) while loading progressively.',
          'Above-the-fold copy, primary navigation, and conversion actions ship in the initial critical chunk so buyers can inspect technical specs or trigger an instant quotation within the first second.',
        ],
      },
      {
        heading: 'Designing for Commercial Conversion, Not Vanity Awards',
        paragraphs: [
          'Fast rendering only pays off when paired with clear commercial pathways. We pair every service or catalog section directly with transparent starting ranges, verifiable client outcomes, and pre-filled inquiry triggers that land directly inside your CRM.',
        ],
      },
    ],
    relatedService: 'Bespoke Business Website',
  },
  {
    id: 'architecting-n3rahrakt-realtime-blood-network',
    slug: 'architecting-n3rahrakt-realtime-blood-network',
    category: 'Case Deep-Dives',
    title: 'Architecting N3RahRakt: Real-Time Blood Inventory & Verified Donor Dispatch Under Load',
    excerpt:
      'How we engineered a low-latency emergency blood bank coordination network capable of matching compatible donors and hospital blood units in under 90 seconds across Delhi NCR.',
    author: 'Rahul Mishra',
    authorRole: 'Co-Founder & Systems Architect',
    publishedDate: 'December 4, 2026',
    readTime: '7 min read',
    image: '/src/assets/images/case_n3rahrakt_1797347268685.jpg',
    imageAlt: 'N3RahRakt emergency blood donor coordination and blood bank inventory dashboard',
    keyTakeaways: [
      'Emergency blood requests fail primarily because hospital stock spreadsheets go stale within hours.',
      'Geo-indexed donor eligibility queues prevent donor fatigue while prioritizing verified nearby matches.',
      'Multi-channel WhatsApp and SMS fallback alerts ensure critical requests reach donors even during poor app connectivity.',
    ],
    sections: [
      {
        heading: 'Solving Stale Inventory During Critical Emergencies',
        paragraphs: [
          'During emergency surgeries or trauma admissions, families often spend frantic hours calling blood banks whose published inventory lists are days out of date. When designing N3RahRakt, our primary architectural mandate was eliminating stale stock visibility.',
          'We built live transactional unit counters for whole blood, platelets, and plasma segmented by blood group and expiry window. Hospital technicians update reservations in two clicks, propagating inventory deltas across the network in real time.',
        ],
      },
      {
        heading: 'Eligibility Guardrails & Rapid Dispatch',
        paragraphs: [
          'Broadcasting an emergency alert to every registered user creates alert fatigue and low response rates. N3RahRakt filters candidates automatically by blood compatibility matrix, 90-day donation cooldown windows, and proximity radius before firing targeted alerts.',
          'The result is a verified match confirmation loop that averaged under 90 seconds during clinical pilot deployments.',
        ],
      },
    ],
    relatedService: 'Custom SaaS MVP / Portal',
  },
  {
    id: 'n3rah-book-gst-ledger-automation',
    slug: 'n3rah-book-gst-ledger-automation',
    category: 'Case Deep-Dives',
    title: 'Automating GST Billing, Party Khatas & Payment Reconciliation with N3Rah Book',
    excerpt:
      'Why growing distributors and service studios outgrow manual spreadsheets—and how structured GST invoice ledgers cut monthly closing overhead by 65%.',
    author: 'Vaibhaw Mishra',
    authorRole: 'Co-Founder & Product Engineering',
    publishedDate: 'November 26, 2026',
    readTime: '5 min read',
    image: '/src/assets/images/case_n3rah_book_1797347268236.jpg',
    imageAlt: 'N3Rah Book cloud accounting ledger and GST invoicing dashboard',
    keyTakeaways: [
      'Unreconciled partial payments and missing HSN/SAC tax lines are the #1 source of month-end CA delays.',
      'Automated WhatsApp payment reminders with embedded UPI links recover overdue invoices up to 3.1x faster.',
      'Immutable audit trails protect growing businesses from accidental ledger overwrites.',
    ],
    sections: [
      {
        heading: 'Moving Beyond Fragile Multi-Sheet Spreadsheets',
        paragraphs: [
          'Most SMEs start invoicing in Word templates and tracking receivables in Excel. By the time a firm handles 60+ monthly clients, broken formulas, duplicate invoice numbers, and missed GST rate calculations turn every quarter-end into a firefighting sprint.',
          'N3Rah Book unifies party khata balances, automated CGST/SGST/IGST calculations, and partial payment tracking inside a single cloud-synced workspace accessible on both desktop and mobile.',
        ],
      },
      {
        heading: 'Closing the Cashflow Loop',
        paragraphs: [
          'Generating an invoice is only half the workflow. We wired automated due-date reminders directly into WhatsApp Business templates with instant payment link attachments and printable PDF statements—dramatically shortening average Days Sales Outstanding (DSO).',
        ],
      },
    ],
    relatedService: 'Custom SaaS MVP / Portal',
  },
  {
    id: 'whatsapp-business-api-lead-routing',
    slug: 'whatsapp-business-api-lead-routing',
    category: 'Automation',
    title: 'The WhatsApp Business API Playbook: Converting Inbound Leads in Under 60 Seconds',
    excerpt:
      'Buyers in India and global B2B markets abandon slow email threads. Learn how automated WhatsApp triage, CRM logging, and founder escalation capture high-intent leads reliably.',
    author: 'Vaibhaw Mishra',
    authorRole: 'Co-Founder & Product Engineering',
    publishedDate: 'November 18, 2026',
    readTime: '5 min read',
    image: '/src/assets/images/blog_whatsapp_automation_1797348668334.jpg',
    imageAlt: 'Minimalist studio desk with smartphone and notebook representing WhatsApp workflow automation',
    keyTakeaways: [
      'Responding to a high-intent web inquiry within 5 minutes increases deal qualification likelihood by over 4x.',
      'Structured WhatsApp menus capture budget, timeline, and service scope without forcing buyers to download an app.',
      'Every conversation syncs automatically to your CRM so zero follow-ups slip through personal phones.',
    ],
    sections: [
      {
        heading: 'Why Personal WhatsApp Breaks Down at Scale',
        paragraphs: [
          'Many businesses already close deals on WhatsApp, but rely on a single founder or salesperson’s personal phone. Leads get buried beneath personal chats, inquiries arriving after 8 PM go unanswered until the next afternoon, and management has zero visibility into pipeline value.',
        ],
      },
      {
        heading: 'Structured Automation Without Sounding Robotic',
        paragraphs: [
          'Effective automation handles the repetitive first 90 seconds gracefully—confirming receipt, sharing a relevant brochure or appointment slot, and logging structured fields into Firebase or PostgreSQL—before handing the conversation cleanly to a senior human.',
        ],
      },
    ],
    relatedService: 'WhatsApp & Workflow Automation',
  },
  {
    id: 'dpdp-2023-and-ip-ownership-guide',
    slug: 'dpdp-2023-and-ip-ownership-guide',
    category: 'Legal & Security',
    title: 'DPDP Act 2023 & 100% IP Ownership: 5 Clauses Every Founder Must Verify Before Hiring a Studio',
    excerpt:
      'Protect your startup or enterprise from vendor lock-in, missing source-code assignments, and data privacy liability with this practical pre-contract engineering checklist.',
    author: 'Rahul Mishra',
    authorRole: 'Co-Founder & Systems Architect',
    publishedDate: 'November 8, 2026',
    readTime: '6 min read',
    image: '/src/assets/images/blog_security_legal_1797348669147.jpg',
    imageAlt: 'Modern secure enterprise server corridor with brushed dark steel racks',
    keyTakeaways: [
      'Always verify explicit written assignment of custom source code and repository ownership upon milestone completion.',
      'Ensure domain names, cloud hosting accounts, and payment gateways are registered under your own company credentials—never an agency’s.',
      'Under India’s DPDP Act 2023, explicit consent logging and strict role-based database access rules are mandatory baseline hygiene.',
    ],
    sections: [
      {
        heading: 'Eliminating Agency Hostage Scenarios',
        paragraphs: [
          'Every quarter, we rescue businesses whose previous vendor registered their domain, cloud server, and source repository under the agency’s private account. When the relationship sours, the client cannot even deploy a simple pricing update without paying an exit ransom.',
          'At N3Rah Tech, every repository, cloud workspace, and domain is provisioned directly under your legal entity from day one, backed by our written IP & Confidentiality Policy.',
        ],
      },
      {
        heading: 'Security Rules as First-Class Deliverables',
        paragraphs: [
          'Modern web apps require server-enforced access control, validated input schemas, encrypted transport, and explicit privacy consent capture. Never accept client-side-only security checks on customer databases or admin panels.',
        ],
      },
    ],
    relatedService: 'Cloud Maintenance & Security Retainer',
  },
  {
    id: 'technical-seo-core-web-vitals-2026',
    slug: 'technical-seo-core-web-vitals-2026',
    category: 'Engineering',
    title: 'Technical SEO & Core Web Vitals in 2026: Engineering React & Next.js Websites That Rank',
    excerpt:
      'Google’s ranking systems reward fast, clean, semantically structured sites. Learn how to pass LCP, INP, and CLS thresholds while shipping rich Schema.org JSON-LD structured data.',
    author: 'Rahul Mishra',
    authorRole: 'Co-Founder & Systems Architect',
    publishedDate: 'December 14, 2026',
    readTime: '7 min read',
    image: '/src/assets/images/blog_engineering_speed_1797348668070.jpg',
    imageAlt: 'High-speed web performance audit and technical SEO architecture console',
    keyTakeaways: [
      'Interaction to Next Paint (INP) under 200ms and Largest Contentful Paint (LCP) under 2.5s are non-negotiable baselines for competitive search rankings.',
      'Dynamic per-route canonical URLs, unique 30–60 character titles, and 120–160 character meta descriptions prevent duplicate-snippet cannibalization in SPAs.',
      'Pairing visible FAQ accordions with synchronized FAQPage and Organization JSON-LD improves visibility in both classic results and AI Overviews.',
    ],
    sections: [
      {
        heading: 'Why Technical SEO Starts Inside Your Codebase',
        paragraphs: [
          'Too many teams treat SEO as an afterthought—handing a slow, poorly structured site to a marketing vendor months after launch. In 2026, search engines evaluate rendered DOM clarity, Core Web Vitals field metrics (LCP, INP, CLS), mobile tap targets, and clean canonical URL architecture directly.',
          'When we architect a React or Next.js website at N3Rah Tech, semantic landmarks (<main>, <article>, <section>, single <h1> per page), compressed imagery with explicit dimensions, and zero-jank state updates are enforced at pull-request time.',
        ],
      },
      {
        heading: 'Structured Data & Crawl Hygiene That Compounds Organic Traffic',
        paragraphs: [
          'Adding clean Organization, Service, BlogPosting, and FAQPage JSON-LD gives crawlers unambiguous context about who built the site, where you operate (such as Delhi NCR and global remote markets), and which commercial problems you solve.',
          'Equally important is keeping private dashboards—like Admin Consoles and Client Portals—explicitly marked with noindex directives and robots.txt disallow rules so search engines spend 100% of crawl budget on your public service, portfolio, and editorial pages.',
        ],
      },
    ],
    relatedService: 'Bespoke Business Website',
  },
  {
    id: 'custom-software-saas-cost-guide-india',
    slug: 'custom-software-saas-cost-guide-india',
    category: 'Engineering',
    title: 'How Much Does Custom Software & SaaS MVP Development Cost in Delhi NCR & India?',
    excerpt:
      'A transparent, line-by-line breakdown of website, B2B portal, mobile app, and SaaS MVP engineering budgets in India—plus how to avoid hidden agency retainers and scope creep.',
    author: 'Vaibhaw Mishra',
    authorRole: 'Co-Founder & Product Engineering',
    publishedDate: 'December 12, 2026',
    readTime: '6 min read',
    image: '/src/assets/images/case_n3rah_book_1797347268236.jpg',
    imageAlt: 'Structured software milestone quotation and budget breakdown dashboard',
    keyTakeaways: [
      'High-speed custom business websites in India typically range from ₹25,000 to ₹65,000 depending on interactive calculators, CMS/CRM integrations, and multilingual catalogs.',
      'Production SaaS MVPs with role-based auth, payment gateways, and admin consoles typically fall between ₹75,000 and ₹2,50,000 over 4–8 weeks.',
      'Fixed-milestone proposals (40% kickoff / 30% staging / 30% handover) protect founders from open-ended hourly billing surprises.',
    ],
    sections: [
      {
        heading: 'What Actually Drives Custom Software Pricing',
        paragraphs: [
          'Two quotes for the exact same one-line idea can differ by 5x because agencies rarely itemize architectural scope. The real cost drivers are authentication and role-based access rules, third-party API integrations (WhatsApp Business API, Razorpay/Stripe, ERP webhooks), data migration complexity, and automated testing coverage.',
          'Before writing a single line of code, demand a written technical specification with numbered deliverables and an explicit milestone schedule.',
        ],
      },
      {
        heading: 'Calculating Total Cost of Ownership Over 24 Months',
        paragraphs: [
          'A cheap template website that requires ₹8,000/month in proprietary plugin renewals and loses half of its mobile ad clicks to 7-second load times is far more expensive than a lean custom React build hosted on modern edge infrastructure with 100% client source-code ownership.',
        ],
      },
    ],
    relatedService: 'Custom SaaS MVP / Portal',
  },
  {
    id: 'eeat-ai-overviews-b2b-organic-growth',
    slug: 'eeat-ai-overviews-b2b-organic-growth',
    category: 'Automation',
    title: 'E-E-A-T & AI Overviews: How B2B Service Websites Win High-Intent Organic Leads Today',
    excerpt:
      'Generic AI-spun blog posts no longer rank. Discover how founder-attributed case studies, comparison matrices, and direct answers earn citations in modern search experiences.',
    author: 'Vaibhaw Mishra',
    authorRole: 'Co-Founder & Product Engineering',
    publishedDate: 'December 7, 2026',
    readTime: '5 min read',
    image: '/src/assets/images/blog_whatsapp_automation_1797348668334.jpg',
    imageAlt: 'B2B digital strategy workspace planning E-E-A-T editorial content and lead conversion',
    keyTakeaways: [
      'Demonstrated first-hand Experience (real metrics, concrete stack decisions, named authors) is the strongest differentiator under modern helpful-content guidelines.',
      'Clear comparison tables and concise, direct Q&A sections make your expertise easy for both human buyers and search engines to parse.',
      'Internal linking between industry guides, case studies, pricing estimators, and contact forms turns organic readers into booked discovery calls.',
    ],
    sections: [
      {
        heading: 'Writing People-First Engineering Content',
        paragraphs: [
          'Modern search algorithms aggressively demote thin, keyword-stuffed pages that repeat obvious definitions without answering real buyer questions. B2B decision-makers searching for a software partner want specifics: delivery timelines, architectural trade-offs, security posture, and verifiable case outcomes.',
          'Publishing real engineering teardowns—like how N3RahRakt achieves sub-90-second blood donor matching or how N3Rah Book reconciles partial GST payments—proves authentic capability in a way generic marketing copy never can.',
        ],
      },
      {
        heading: 'Connecting Organic Discovery to Direct Conversion',
        paragraphs: [
          'Every high-intent informational page should offer a natural next step without intrusive popups: an interactive cost estimator, a relevant case study, or a low-friction technical consultation trigger.',
        ],
      },
    ],
    relatedService: 'Bespoke Business Website',
  },
];

export const STUDIO_TEAM: StudioMember[] = [
  {
    id: 'rahul-mishra',
    name: 'Rahul Mishra',
    role: 'Co-Founder & Lead Systems Architect',
    department: 'Founding Leadership',
    location: 'Delhi NCR, India',
    initials: 'RM',
    photoUrl: '/src/assets/images/team_rahul_mishra_1797697181026.jpg',
    bio: 'Leads full-stack architecture, database security modeling, SaaS engineering, and cloud deployments across N3Rah Rakt, N3Rah Book, and custom client builds.',
    focusAreas: ['Next.js & React', 'Firebase & PostgreSQL', 'Cloud & Security'],
    email: 'n3rah.tech3@gmail.com',
    nfcPresetId: 'rahul',
  },
  {
    id: 'vaibhaw-mishra',
    name: 'Vaibhaw Mishra',
    role: 'Co-Founder & Product Engineering Lead',
    department: 'Founding Leadership',
    location: 'Delhi NCR, India',
    initials: 'VM',
    photoUrl: '/src/assets/images/team_vaibhaw_mishra_1797697182201.jpg',
    bio: 'Runs product UX, WhatsApp Business automation, client discovery, and day-to-day sprint delivery so every launch feels clean, simple, and on schedule.',
    focusAreas: ['Product UX & Web', 'WhatsApp Automation', 'Client Delivery'],
    email: 'n3rah.tech3@gmail.com',
    nfcPresetId: 'vaibhaw',
  },
  {
    id: 'frontend-design-pod',
    name: 'Ananya Verma',
    role: 'Lead UI Engineer & Design Systems',
    department: 'Engineering & Architecture',
    location: 'Delhi NCR, India',
    initials: 'AV',
    photoUrl: '/src/assets/images/team_frontend_lead_1797697180562.jpg',
    bio: 'Crafts crisp, responsive interfaces, fast-loading landing pages, and clean customer dashboards built with React, TypeScript, and Tailwind CSS.',
    focusAreas: ['Design Systems', 'Accessibility', 'Mobile-First UI'],
    email: 'n3rah.tech3@gmail.com',
  },
  {
    id: 'backend-security-pod',
    name: 'Karan Mehta',
    role: 'Senior Backend & Cloud Engineer',
    department: 'Engineering & Architecture',
    location: 'Delhi NCR, India',
    initials: 'KM',
    photoUrl: '/src/assets/images/team_backend_lead_1797697181457.jpg',
    bio: 'Builds dependable APIs, Razorpay and Stripe payment pipelines, GST billing modules, and role-based database permissions.',
    focusAreas: ['Node.js & APIs', 'Payments & GST', 'Database Security'],
    email: 'n3rah.tech3@gmail.com',
  },
  {
    id: 'mobile-automation-pod',
    name: 'Neha Kapoor',
    role: 'Mobile Apps & Automation Specialist',
    department: 'Product & Delivery',
    location: 'Delhi NCR, India',
    initials: 'NK',
    photoUrl: '/src/assets/images/team_mobile_lead_1797697182295.jpg',
    bio: 'Ships cross-platform Android and iOS apps, NFC tap cards, and automated WhatsApp follow-up flows that save hours of manual work.',
    focusAreas: ['React Native & Flutter', 'NFC Profiles', 'WhatsApp Flows'],
    email: 'n3rah.tech3@gmail.com',
  },
  {
    id: 'qa-delivery-pod',
    name: 'Rohan Malhotra',
    role: 'QA & Client Success Lead',
    department: 'Product & Delivery',
    location: 'Delhi NCR, India',
    initials: 'RM',
    photoUrl: '/src/assets/images/team_qa_lead_1797697182829.jpg',
    bio: 'Tests every screen across real phones and laptops before launch and coordinates our 30-day complimentary post-launch support window.',
    focusAreas: ['Device Testing', 'Release Checklists', 'Client Support'],
    email: 'n3rah.tech3@gmail.com',
  },
];

export interface NfcCardProfile {
  id: string;
  slug: string;
  label: string;
  fullName: string;
  role: string;
  department: string;
  company: string;
  location: string;
  email: string;
  phone: string;
  whatsapp: string;
  website: string;
  tagline: string;
  specialties: string[];
  initials: string;
  photoUrl?: string;
  cardSerial: string;
}

export const TEAM_NFC_CARDS: NfcCardProfile[] = [
  {
    id: 'rahul',
    slug: 'rahul-mishra',
    label: 'Rahul Mishra',
    fullName: 'Rahul Mishra',
    role: 'Co-Founder & Lead Systems Architect',
    department: 'Founding Leadership',
    company: 'N3Rah Tech',
    location: 'Delhi NCR, India',
    email: 'n3rah.tech3@gmail.com',
    phone: '+91 98110 00000',
    whatsapp: 'https://wa.me/919811000000',
    website: 'https://n3rah.vercel.app',
    tagline: 'Custom Software · SaaS Architecture · Cloud & Security',
    specialties: ['Next.js & React Architecture', 'Firebase & PostgreSQL', 'Cloud DevOps & Security'],
    initials: 'RM',
    photoUrl: '/src/assets/images/team_rahul_mishra_1797697181026.jpg',
    cardSerial: 'N3R-EXEC-001',
  },
  {
    id: 'vaibhaw',
    slug: 'vaibhaw-mishra',
    label: 'Vaibhaw Mishra',
    fullName: 'Vaibhaw Mishra',
    role: 'Co-Founder & Product Engineering Lead',
    department: 'Founding Leadership',
    company: 'N3Rah Tech',
    location: 'Delhi NCR, India',
    email: 'n3rah.tech3@gmail.com',
    phone: '+91 98110 00000',
    whatsapp: 'https://wa.me/919811000000',
    website: 'https://n3rah.vercel.app',
    tagline: 'Websites · WhatsApp Automation · Product UX',
    specialties: ['Product UX & Web', 'WhatsApp Automation', 'Client Delivery'],
    initials: 'VM',
    photoUrl: '/src/assets/images/team_vaibhaw_mishra_1797697182201.jpg',
    cardSerial: 'N3R-EXEC-002',
  },
  {
    id: 'engineering',
    slug: 'engineering-desk',
    label: 'Engineering Desk',
    fullName: 'N3Rah Engineering Desk',
    role: 'Architecture, APIs & Technical Support',
    department: 'Engineering & Architecture',
    company: 'N3Rah Tech',
    location: 'Delhi NCR, India',
    email: 'n3rah.tech3@gmail.com',
    phone: '+91 98110 00000',
    whatsapp: 'https://wa.me/919811000000',
    website: 'https://n3rah.vercel.app',
    tagline: 'Direct Technical Scoping · Code Reviews · Deployment Support',
    specialties: ['Full-Stack Delivery', 'Security Hygiene', 'Fast Mobile Builds'],
    initials: 'ED',
    photoUrl: '/src/assets/images/team_backend_lead_1797697181457.jpg',
    cardSerial: 'N3R-TECH-003',
  },
  {
    id: 'delivery',
    slug: 'client-operations',
    label: 'Client Operations',
    fullName: 'N3Rah Client Operations',
    role: 'Proposals, Quotations, Billing & SLA Desk',
    department: 'Product & Delivery',
    company: 'N3Rah Tech',
    location: 'Delhi NCR, India',
    email: 'n3rah.tech3@gmail.com',
    phone: '+91 98110 00000',
    whatsapp: 'https://wa.me/919811000000',
    website: 'https://n3rah.vercel.app',
    tagline: 'Fixed-Scope Quotations · Mutual NDA · 30-Day Support',
    specialties: ['Fixed Milestone Proposals', 'GST & Wire Invoicing', 'Post-Launch Support'],
    initials: 'CO',
    photoUrl: '/src/assets/images/team_qa_lead_1797697182829.jpg',
    cardSerial: 'N3R-OPS-004',
  },
];
