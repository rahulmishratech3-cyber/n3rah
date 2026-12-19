import { Timestamp } from 'firebase/firestore';

export type CurrencyCode = 'INR' | 'USD';

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'proposal_sent'
  | 'won'
  | 'lost';

export type LeadSource =
  | 'contact_form'
  | 'cost_estimator'
  | 'manual'
  | 'referral';

export type QuotationStatus =
  | 'draft'
  | 'sent'
  | 'accepted'
  | 'rejected'
  | 'expired';

export type InvoiceStatus =
  | 'draft'
  | 'sent'
  | 'partially_paid'
  | 'paid'
  | 'overdue'
  | 'cancelled';

export type DeviceType = 'desktop' | 'tablet' | 'mobile';

export interface LineItem {
  id: string;
  description: string;
  sacCode: string;
  quantity: number;
  unitPrice: number;
}

export interface PageVisitRecord {
  id: string;
  path: string;
  pageTitle: string;
  referrer: string;
  deviceType: DeviceType;
  sessionId: string;
  screenWidth: number;
  createdAt: Timestamp | null;
}

export interface LeadRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  serviceType: string;
  budgetRange: string;
  timeline: string;
  message: string;
  status: LeadStatus;
  source: LeadSource;
  estimatedValue: number;
  currency: CurrencyCode;
  assignedTo: string;
  nextFollowUp: string;
  notes: string;
  consentAccepted: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface QuotationRecord {
  id: string;
  quoteNumber: string;
  leadId: string;
  clientName: string;
  clientEmail: string;
  clientCompany: string;
  clientAddress: string;
  projectTitle: string;
  currency: CurrencyCode;
  items: LineItem[];
  subtotal: number;
  discountPercent: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  status: QuotationStatus;
  validUntil: string;
  terms: string;
  createdBy: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  quotationId: string;
  leadId: string;
  clientName: string;
  clientEmail: string;
  clientCompany: string;
  clientAddress: string;
  clientTaxId: string;
  projectTitle: string;
  currency: CurrencyCode;
  items: LineItem[];
  subtotal: number;
  discountPercent: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  amountPaid: number;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  paymentMethod: string;
  notes: string;
  createdBy: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface StudioSettingsRecord {
  studioName: string;
  legalEntity: string;
  email: string;
  phone: string;
  address: string;
  taxId: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  ifscOrSwift: string;
  upiId: string;
  defaultTaxRate: number;
  defaultTerms: string;
  updatedBy?: string;
  updatedAt?: Timestamp | null;
}

export type ClientProjectStatus =
  | 'discovery'
  | 'in_progress'
  | 'staging_review'
  | 'launched'
  | 'maintenance';

export type MilestoneStatus =
  | 'upcoming'
  | 'in_progress'
  | 'completed'
  | 'blocked';

export interface ProjectMilestone {
  id: string;
  title: string;
  dueDate: string;
  status: MilestoneStatus;
  deliverable: string;
}

export interface ClientProjectRecord {
  id: string;
  projectCode: string;
  projectTitle: string;
  clientName: string;
  clientEmail: string;
  clientCompany: string;
  leadId: string;
  serviceType: string;
  status: ClientProjectStatus;
  progressPercent: number;
  targetLaunchDate: string;
  stagingUrl: string;
  repositoryUrl: string;
  leadEngineer: string;
  summary: string;
  milestones: ProjectMilestone[];
  createdBy: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type SupportTicketCategory =
  | 'bug'
  | 'feature_request'
  | 'billing'
  | 'deployment'
  | 'general';

export type SupportTicketPriority = 'low' | 'medium' | 'high' | 'urgent';

export type SupportTicketStatus =
  | 'open'
  | 'in_progress'
  | 'waiting_client'
  | 'resolved'
  | 'closed';

export type RegisteredClientCollection =
  | 'leads'
  | 'client_projects'
  | 'quotations'
  | 'invoices';

export interface SupportTicketRecord {
  id: string;
  ticketNumber: string;
  clientUid: string;
  clientName: string;
  clientEmail: string;
  clientCompany: string;
  projectTitle: string;
  category: SupportTicketCategory;
  priority: SupportTicketPriority;
  subject: string;
  description: string;
  status: SupportTicketStatus;
  adminResponse: string;
  sourceCollection?: RegisteredClientCollection | 'admin';
  sourceDocId?: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type TeamDepartment =
  | 'Founding Leadership'
  | 'Engineering & Architecture'
  | 'Product & Delivery'
  | 'Design & Growth'
  | 'Operations';

export interface TeamMemberRecord {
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
  phone: string;
  whatsapp: string;
  nfcEnabled: boolean;
  nfcSlug: string;
  cardSerial: string;
  tagline: string;
  displayOrder: number;
  isActive: boolean;
  createdBy: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type TestimonialStatus = 'pending' | 'approved' | 'hidden';

export interface TestimonialRecord {
  id: string;
  author: string;
  role: string;
  company: string;
  projectTitle: string;
  outcome: string;
  quote: string;
  rating: number;
  status: TestimonialStatus;
  isFeatured: boolean;
  displayOrder: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface SiteConfigRecord {
  studioName: string;
  locationText: string;
  contactEmail: string;
  contactPhone: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  footerTagline: string;
  linkedinUrl: string;
  githubUrl: string;
  instagramUrl: string;
  whatsappEnabled: boolean;
  whatsappNumber: string;
  whatsappTitle: string;
  whatsappSubtitle: string;
  whatsappGreeting: string;
  whatsappDefaultMessage: string;
  showAnnouncement: boolean;
  announcementText: string;
  showServicesSection: boolean;
  showWorkSection: boolean;
  showTestimonialsSection: boolean;
  showWhyUsSection: boolean;
  showFaqSection: boolean;
  updatedBy?: string;
  updatedAt?: Timestamp | null;
}

export const DEFAULT_SITE_CONFIG: SiteConfigRecord = {
  studioName: 'N3Rah Tech',
  locationText: 'Delhi NCR, India',
  contactEmail: 'n3rah.tech3@gmail.com',
  contactPhone: '+91 98110 00000',
  heroEyebrow: 'Delhi NCR · Websites, Apps & Custom Software',
  heroTitle: 'We build clean websites and practical software that help your business grow.',
  heroSubtitle:
    'No agency layers, no bloated templates. You work straight with founders Rahul Mishra and Vaibhaw Mishra from first call to launch — with clear pricing and full ownership of your code.',
  heroPrimaryCta: 'Book a Free Call',
  heroSecondaryCta: 'See Our Work',
  footerTagline:
    'A founder-led software studio in Delhi NCR building websites, business apps, billing tools, and WhatsApp workflows for growing teams.',
  linkedinUrl: '',
  githubUrl: '',
  instagramUrl: '',
  whatsappEnabled: true,
  whatsappNumber: '919811000000',
  whatsappTitle: 'Chat with N3Rah Tech',
  whatsappSubtitle: 'Typically replies within 15 minutes',
  whatsappGreeting:
    'Hi! Looking for a website, custom software, or quick pricing estimate? Tell us what you are building and we will reply right away.',
  whatsappDefaultMessage:
    'Hi N3Rah Tech, I would like to discuss a project for my business.',
  showAnnouncement: false,
  announcementText:
    'Now booking new website & software builds for Q1 · Direct founder discovery calls open.',
  showServicesSection: true,
  showWorkSection: true,
  showTestimonialsSection: true,
  showWhyUsSection: true,
  showFaqSection: true,
};

export type LegalSlug =
  | 'privacy-policy'
  | 'terms-of-service'
  | 'refund-cancellation'
  | 'cookie-policy'
  | 'ip-nda'
  | 'sla-maintenance'
  | 'disclaimer';

export type PublicPage =
  | 'home'
  | 'services'
  | 'work'
  | 'pricing'
  | 'blogs'
  | 'team'
  | 'nfc-card'
  | 'showcase-3d'
  | 'about'
  | 'contact'
  | 'portal';

export type AppRoute =
  | { view: PublicPage }
  | { view: 'legal'; slug: LegalSlug }
  | { view: 'admin' };

export interface EstimatePrefill {
  serviceType: string;
  budgetRange: string;
  estimatedValue: number;
  currency: CurrencyCode;
  summary: string;
}

export function formatCurrency(amount: number, currency: CurrencyCode = 'INR'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(safe);
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatTimestampDate(ts: Timestamp | null | undefined): string {
  if (!ts) return 'Just now';
  try {
    return ts.toDate().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

export function formatTimestampDateTime(ts: Timestamp | null | undefined): string {
  if (!ts) return 'Just now';
  try {
    return ts.toDate().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export const DEFAULT_STUDIO_SETTINGS: StudioSettingsRecord = {
  studioName: 'N3Rah Tech',
  legalEntity: 'N3Rah Tech Digital Engineering Studio',
  email: 'n3rah.tech3@gmail.com',
  phone: '+91 98110 00000',
  address: 'Delhi NCR, India',
  taxId: '09AABCN3RAH1Z5',
  bankName: 'HDFC Bank',
  accountName: 'N3Rah Tech Studio',
  accountNumber: '50200084912045',
  ifscOrSwift: 'HDFC0001428',
  upiId: 'n3rahtech@hdfcbank',
  defaultTaxRate: 18,
  defaultTerms:
    '1. 40% advance milestone upon kickoff; 30% on staging approval; 30% prior to production deployment and repository handover.\n2. Full source code and intellectual property transfer upon 100% cleared payment.\n3. Includes 30 days of complimentary post-launch defect remediation.\n4. Third-party cloud hosting, domain registration, and paid API usage are billed directly to the client.',
};
