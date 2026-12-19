import { LegalSlug } from '../types';

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalDocument {
  slug: LegalSlug;
  shortTitle: string;
  title: string;
  subtitle: string;
  effectiveDate: string;
  lastReviewed: string;
  jurisdiction: string;
  sections: LegalSection[];
}

export const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    slug: 'privacy-policy',
    shortTitle: 'Privacy Policy',
    title: 'Privacy Policy & Data Protection Notice',
    subtitle:
      'How N3Rah Tech collects, processes, safeguards, and retains personal and business information in alignment with India’s Digital Personal Data Protection (DPDP) Act, 2023 and GDPR principles.',
    effectiveDate: 'December 1, 2026',
    lastReviewed: 'December 15, 2026',
    jurisdiction: 'Delhi NCR, India',
    sections: [
      {
        heading: '1. Data Fiduciary & Scope',
        paragraphs: [
          'N3Rah Tech ("N3Rah", "we", "us", or "our"), operating from Delhi NCR, India, acts as the Data Fiduciary for personal data submitted through this website, project inquiry forms, cost estimator interactions, commercial quotations, and invoicing communications.',
          'By submitting a contact form, requesting a quotation, or consenting to optional first-party website analytics, you acknowledge the practices described in this Privacy Policy.',
        ],
      },
      {
        heading: '2. Categories of Information We Collect',
        paragraphs: [
          'We practice strict data minimization and collect only information necessary to evaluate, scope, deliver, and invoice software engineering services:',
        ],
        bullets: [
          'Contact & Inquiry Details: Full name, business email address, phone or WhatsApp number, company name, project requirements, indicative budget, and timeline submitted voluntarily through our forms.',
          'Billing & Tax Information: Client legal entity name, registered billing address, GSTIN / Tax Identification Number, and payment transaction references required for statutory accounting under Indian tax law.',
          'First-Party Website Analytics (Consent-Based): Page path visited, page title, referring domain, device class (desktop/tablet/mobile), viewport width, and an anonymous per-tab session identifier. We do not collect raw IP geolocation profiles, cross-site ad cookies, or sell visitor behavior to third-party data brokers.',
        ],
      },
      {
        heading: '3. Purpose Limitation & Lawful Basis',
        paragraphs: [
          'Your data is processed strictly for: (a) responding to project inquiries and preparing fixed-scope quotations; (b) executing Master Service Agreements, NDAs, and milestone billing; (c) complying with statutory GST, income tax, and contractual audit obligations; and (d) improving website speed and content relevance via aggregated first-party page metrics.',
          'We never sell, rent, lease, or trade your personal or business contact records to third parties.',
        ],
      },
      {
        heading: '4. Data Storage, Security & Sub-Processors',
        paragraphs: [
          'Form submissions, CRM records, and billing data are stored on encrypted cloud infrastructure (Google Cloud / Firebase Firestore) protected by TLS 1.3 encryption in transit, AES-256 encryption at rest, role-based access control (RBAC), and multi-factor authenticated administrator access.',
          'Access to client inquiries, quotations, and invoices is strictly limited to authorized founding engineers and accounting personnel under binding confidentiality obligations.',
        ],
      },
      {
        heading: '5. Data Retention Schedule',
        paragraphs: [
          'Project inquiries that do not convert into active engagements are retained for up to 24 months for follow-up continuity unless earlier deletion is requested. Commercial quotations, tax invoices, and signed agreements are retained for 8 financial years as required under Indian statutory accounting regulations. Aggregated website visit logs are purged or anonymized periodically.',
        ],
      },
      {
        heading: '6. Your Rights & Grievance Redressal',
        paragraphs: [
          'Under the DPDP Act 2023 and applicable international privacy frameworks (including GDPR and CCPA), you have the right to request access to your personal data, seek correction of inaccurate records, withdraw analytics consent at any time, or request erasure of non-statutory inquiry records.',
          'To exercise any privacy right or raise a data protection grievance, contact our designated Grievance Officer at n3rah.tech3@gmail.com with the subject line "Data Privacy Request". We acknowledge all verified requests within 72 business hours and resolve them within 15 business days.',
        ],
      },
    ],
  },
  {
    slug: 'terms-of-service',
    shortTitle: 'Terms of Service',
    title: 'Terms of Service & Master Engagement Terms',
    subtitle:
      'Governing terms for browsing this website and engaging N3Rah Tech for bespoke web engineering, SaaS development, mobile apps, and automation services.',
    effectiveDate: 'December 1, 2026',
    lastReviewed: 'December 15, 2026',
    jurisdiction: 'Delhi NCR, India',
    sections: [
      {
        heading: '1. Acceptance & Binding Scope',
        paragraphs: [
          'These Terms of Service govern your use of the N3Rah Tech website and establish the baseline commercial framework for client engagements. Specific deliverables, technical specifications, timelines, and fees for any paid project are governed by the signed Quotation or Statement of Work (SOW), which takes precedence in the event of a conflict.',
          'Estimates generated by the online Cost Estimator are indicative only and do not constitute a binding offer until confirmed in writing via an official numbered N3Rah Tech Quotation.',
        ],
      },
      {
        heading: '2. Milestone Payments & Invoicing',
        paragraphs: [
          'Unless otherwise specified in a signed SOW, standard project engagements follow a three-milestone structure: 40% non-refundable initiation advance to reserve engineering capacity and begin discovery; 30% upon staging prototype and core feature demonstration; and 30% prior to production launch and full Git repository handover.',
          'Invoices are payable within 7 calendar days of issue unless explicitly stated otherwise. Overdue balances exceeding 14 days may result in temporary pause of active development sprints, staging access, or scheduled deployment without penalty to N3Rah Tech. Applicable taxes (including GST where applicable) are itemized separately.',
        ],
      },
      {
        heading: '3. Client Responsibilities & Change Orders',
        paragraphs: [
          'Timely delivery depends on prompt client feedback, access to required third-party accounts (domain registrars, cloud hosts, WhatsApp Business Manager, payment gateways), and brand/copy assets. Delays exceeding 7 calendar days in client inputs will proportionally extend delivery milestones.',
          'Requests that expand functionality, add integrations, or alter approved interface layouts after milestone sign-off constitute a Change Order and will be scoped and quoted transparently prior to implementation.',
        ],
      },
      {
        heading: '4. Acceptance Testing Window',
        paragraphs: [
          'Upon delivery of any staging or final milestone build, the client receives a 7-business-day User Acceptance Testing (UAT) window to report documented deviations from the agreed SOW. If no written defect report is received within 7 business days, or once the build is deployed to live production, the milestone is deemed formally accepted.',
        ],
      },
      {
        heading: '5. Limitation of Liability & Indemnification',
        paragraphs: [
          'To the maximum extent permitted under applicable law, N3Rah Tech’s aggregate liability arising out of or relating to any project, website use, or software deliverable — whether in contract, tort, or negligence — shall not exceed the total professional service fees actually paid by the client to N3Rah Tech under the specific SOW during the three (3) months immediately preceding the claim.',
          'In no event shall N3Rah Tech be liable for indirect, incidental, special, punitive, or consequential damages, including lost profits, business interruption, third-party cloud outages, payment gateway downtime, or loss of data caused by unauthorized third-party modifications after handover.',
          'The client agrees to indemnify and hold N3Rah Tech harmless against claims arising from client-supplied content, trademarks, regulatory compliance of the client’s underlying business model, or unlawful use of delivered software.',
        ],
      },
      {
        heading: '6. Force Majeure & Governing Law',
        paragraphs: [
          'Neither party shall be liable for delays caused by events beyond reasonable control, including upstream cloud infrastructure outages, internet backbone failures, natural disasters, or governmental directives.',
          'These Terms are governed by the laws of the Republic of India. Any dispute not resolved amicably within 30 days of written notice shall be subject to the exclusive jurisdiction of the competent courts in Delhi NCR, India, or binding arbitration under the Arbitration and Conciliation Act, 1996.',
        ],
      },
    ],
  },
  {
    slug: 'refund-cancellation',
    shortTitle: 'Refund & Cancellation',
    title: 'Refund, Cancellation & Project Pause Policy',
    subtitle:
      'Clear, fair financial rules governing milestone advances, scope cancellations, and dormant project holds to prevent billing ambiguity.',
    effectiveDate: 'December 1, 2026',
    lastReviewed: 'December 15, 2026',
    jurisdiction: 'Delhi NCR, India',
    sections: [
      {
        heading: '1. Nature of Custom Engineering Services',
        paragraphs: [
          'Custom software development, interface engineering, and technical architecture involve dedicated senior engineering hours reserved exclusively for your project. Because labor and allocated sprint capacity cannot be resold retroactively, payments reflect engineering effort completed and reserved.',
        ],
      },
      {
        heading: '2. Kickoff Deposit & Milestone Finality',
        paragraphs: [
          'Before technical discovery or design work commences, if a client cancels in writing within 48 hours of deposit payment and zero engineering hours have been logged, N3Rah Tech will refund 90% of the advance (deducting payment processing and administrative costs).',
          'Once technical discovery, architecture documentation, UI prototyping, or codebase initialization has started, the initiation advance is non-refundable. Subsequent milestone payments are non-refundable once the corresponding staging deliverable has been demonstrated or approved.',
        ],
      },
      {
        heading: '3. Mid-Project Termination & Pro-Rata Settlement',
        paragraphs: [
          'Either party may terminate an active engagement with 14 calendar days written notice. Upon termination, the client shall settle all completed milestones plus pro-rata engineering hours logged on the active in-progress sprint. Upon receipt of cleared settlement, N3Rah Tech will deliver all work-in-progress source code and documentation completed up to the termination date.',
        ],
      },
      {
        heading: '4. Client Dormancy & Project Pause',
        paragraphs: [
          'If a project remains stalled for more than 21 consecutive calendar days due to unreceived client assets, approvals, or credentials, N3Rah Tech reserves the right to place the project in Dormant Status and invoice for completed work to date. Reactivating a dormant project is subject to current sprint availability and may require a re-onboarding schedule adjustment.',
        ],
      },
      {
        heading: '5. Third-Party Fees & Retainers',
        paragraphs: [
          'Domain registrations, SSL certificates, cloud hosting credits, WhatsApp Business API conversation fees, and third-party SaaS licenses purchased on a client’s behalf are strictly non-refundable. Monthly maintenance retainers may be cancelled with 15 days notice prior to the next billing cycle.',
        ],
      },
    ],
  },
  {
    slug: 'cookie-policy',
    shortTitle: 'Cookie & Analytics Policy',
    title: 'Cookie & First-Party Analytics Policy',
    subtitle:
      'Transparent disclosure of local storage, essential session tokens, and optional first-party visit tracking used on the N3Rah Tech website.',
    effectiveDate: 'December 1, 2026',
    lastReviewed: 'December 15, 2026',
    jurisdiction: 'Delhi NCR, India',
    sections: [
      {
        heading: '1. Strictly Necessary Storage',
        paragraphs: [
          'We use minimal browser storage strictly required to operate core website functions securely:',
        ],
        bullets: [
          'Consent Preference Key (n3rah_analytics_consent): Remembers whether you accepted or declined optional first-party page visit analytics.',
          'Administrator Authentication Tokens: Firebase Authentication session tokens are created strictly for authorized studio administrators signing into the private Admin Portal.',
        ],
      },
      {
        heading: '2. Privacy-Respecting First-Party Visit Analytics',
        paragraphs: [
          'When you choose to accept analytics, N3Rah Tech records basic first-party visit telemetry (page path, page title, referrer domain, device category, and viewport width) directly into our secured studio database so we can understand which services and case studies visitors find useful.',
          'We do not load invasive third-party ad retargeting pixels, cross-site tracking cookies, or behavioral fingerprinting scripts.',
        ],
      },
      {
        heading: '3. Managing or Withdrawing Consent',
        paragraphs: [
          'You may accept or decline analytics via the preference prompt or clear your browser storage at any time. Declining analytics has zero impact on your ability to view our portfolio, use the cost estimator, or submit a project inquiry.',
        ],
      },
    ],
  },
  {
    slug: 'ip-nda',
    shortTitle: 'IP & NDA Policy',
    title: 'Intellectual Property & Confidentiality (NDA) Policy',
    subtitle:
      'Exact ownership boundaries for custom code, studio boilerplates, open-source components, and client trade secrets.',
    effectiveDate: 'December 1, 2026',
    lastReviewed: 'December 15, 2026',
    jurisdiction: 'Delhi NCR, India',
    sections: [
      {
        heading: '1. 100% Custom Intellectual Property Assignment',
        paragraphs: [
          'Subject strictly to receipt of 100% cleared payment of all agreed project invoices under the applicable SOW, N3Rah Tech assigns to the client full worldwide right, title, and interest in all custom-authored source code, bespoke UI layouts, database schemas, and project-specific documentation created exclusively for that engagement.',
          'Until final payment clears in full, legal ownership of all unpaid deliverables remains with N3Rah Tech.',
        ],
      },
      {
        heading: '2. Pre-Existing Studio Toolkits & Open-Source Libraries',
        paragraphs: [
          'To deliver fast, reliable systems without reinventing foundational code, N3Rah Tech may incorporate pre-existing generic utility modules, configuration boilerplates, or standard open-source frameworks (such as React, Next.js, Tailwind CSS, Node.js, or PostgreSQL drivers).',
          'N3Rah Tech retains ownership of its generic pre-existing utilities while granting the client a perpetual, royalty-free, irrevocable license to use, modify, and host them as part of the delivered software. Open-source dependencies remain governed by their respective permissive licenses (MIT, Apache 2.0, BSD).',
        ],
      },
      {
        heading: '3. Mutual Non-Disclosure & Trade Secrets',
        paragraphs: [
          'All non-public business plans, customer lists, source repositories, credentials, and commercial data shared by a client during discovery or execution are treated as Confidential Information. We readily execute a formal Mutual NDA prior to technical discovery and never reuse client-specific business logic or proprietary datasets for competing clients.',
        ],
      },
      {
        heading: '4. Portfolio Reference Rights',
        paragraphs: [
          'Unless restricted by a signed NDA or written opt-out request, N3Rah Tech may display high-level project outcomes and non-confidential visual excerpts in its studio portfolio after public launch. Clients requiring white-label or stealth confidentiality may opt out at any time in writing.',
        ],
      },
    ],
  },
  {
    slug: 'sla-maintenance',
    shortTitle: 'SLA & Warranty',
    title: 'Service Level Agreement & Post-Launch Warranty',
    subtitle:
      'What is covered under our complimentary 30-day post-launch warranty and optional monthly maintenance retainers.',
    effectiveDate: 'December 1, 2026',
    lastReviewed: 'December 15, 2026',
    jurisdiction: 'Delhi NCR, India',
    sections: [
      {
        heading: '1. 30-Day Complimentary Post-Launch Defect Warranty',
        paragraphs: [
          'Every bespoke project includes 30 calendar days of complimentary warranty support commencing on production deployment or milestone sign-off (whichever occurs first). During this window, N3Rah Tech will remediate reproducible functional defects that deviate from the signed SOW at zero additional cost.',
        ],
      },
      {
        heading: '2. Explicit Exclusions from Free Warranty',
        paragraphs: [
          'The 30-day defect warranty does not cover:',
        ],
        bullets: [
          'New features, layout redesigns, copy updates, or integrations outside the original signed SOW.',
          'Issues introduced by third-party developers, client-installed plugins, or unauthorized edits to production code or database schemas.',
          'Outages, breaking API changes, or rate limits imposed by external providers (AWS, Vercel, Meta/WhatsApp API, Razorpay, domain registrars, or third-party LLMs).',
        ],
      },
      {
        heading: '3. Response Targets Under Active Maintenance Retainers',
        paragraphs: [
          'Clients enrolled in a monthly Cloud & Maintenance Retainer receive structured business-hour response commitments (Monday – Saturday, 10:00 AM – 7:00 PM IST):',
        ],
        bullets: [
          'Severity 1 (Production Site Down / Checkout Blocked): Initial acknowledgment within 2 hours; active triage immediately.',
          'Severity 2 (Core Workflow Degraded with Workaround): Response within 6 business hours.',
          'Severity 3 (Minor UI Defects or Routine Updates): Scheduled within 2 business days.',
        ],
      },
    ],
  },
  {
    slug: 'disclaimer',
    shortTitle: 'Legal Disclaimer',
    title: 'Legal Disclaimer & Acceptable Use Policy',
    subtitle:
      'Clarifications regarding project cost estimates, business outcome projections, third-party services, and prohibited software builds.',
    effectiveDate: 'December 1, 2026',
    lastReviewed: 'December 15, 2026',
    jurisdiction: 'Delhi NCR, India',
    sections: [
      {
        heading: '1. Indicative Pricing & Performance Disclaimer',
        paragraphs: [
          'Metrics presented in N3Rah Tech case studies reflect verified historical outcomes achieved for specific client engagements under their respective market conditions. While we engineer every project to rigorous technical performance and conversion standards, N3Rah Tech cannot guarantee specific search engine rankings, advertising ROI, or future sales revenue, as these depend on market competition, pricing, and ongoing client operations.',
          'Interactive Cost Estimator calculations are for preliminary budgeting only. Binding pricing is established exclusively through a formal written Quotation following technical discovery.',
        ],
      },
      {
        heading: '2. Regulatory Responsibility of Client Businesses',
        paragraphs: [
          'While N3Rah Tech builds secure software following OWASP best practices, each client remains solely responsible for sector-specific licensing, medical/financial disclaimers, tax registration, consumer disclosures, and local regulatory compliance required to operate their business.',
        ],
      },
      {
        heading: '3. Acceptable Use & Ethical Engineering',
        paragraphs: [
          'N3Rah Tech reserves the right to decline or terminate any engagement involving unlawful activity, intellectual property infringement, deceptive financial schemes, unauthorized data scraping, malware, or content violating applicable Indian or international law.',
        ],
      },
    ],
  },
];

export function getLegalDocument(slug: LegalSlug): LegalDocument {
  return (
    LEGAL_DOCUMENTS.find((doc) => doc.slug === slug) ?? LEGAL_DOCUMENTS[0]
  );
}
