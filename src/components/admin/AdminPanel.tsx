import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import {
  ArrowLeft,
  BarChart3,
  FileSpreadsheet,
  FolderKanban,
  LogOut,
  MessageSquareQuote,
  Receipt,
  Settings,
  ShieldAlert,
  SlidersHorizontal,
  UserCheck,
  Users,
} from 'lucide-react';
import { FIRM_LOGO_URL } from '../../data/studioData';
import {
  auth,
  AUTHORIZED_ADMIN_EMAILS,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../../firebase';
import {
  ClientProjectRecord,
  DEFAULT_SITE_CONFIG,
  DEFAULT_STUDIO_SETTINGS,
  InvoiceRecord,
  LeadRecord,
  PageVisitRecord,
  QuotationRecord,
  SiteConfigRecord,
  StudioSettingsRecord,
  SupportTicketRecord,
  TeamMemberRecord,
  TestimonialRecord,
} from '../../types';
import { AnalyticsOverview } from './AnalyticsOverview';
import { BillingModule } from './BillingModule';
import { ClientDeliveryModule } from './ClientDeliveryModule';
import { CrmModule } from './CrmModule';
import { QuotationsModule } from './QuotationsModule';
import { SettingsModule } from './SettingsModule';
import { SiteControlsModule } from './SiteControlsModule';
import { TeamModule } from './TeamModule';
import { TestimonialsModule } from './TestimonialsModule';

interface AdminPanelProps {
  onExitAdmin: () => void;
}

type AdminTab =
  | 'analytics'
  | 'crm'
  | 'delivery'
  | 'team'
  | 'testimonials'
  | 'site-controls'
  | 'quotations'
  | 'billing'
  | 'settings';

const NAV_ITEMS: { key: AdminTab; label: string; icon: typeof BarChart3 }[] = [
  { key: 'analytics', label: 'Website Analytics', icon: BarChart3 },
  { key: 'crm', label: 'Client CRM', icon: Users },
  { key: 'delivery', label: 'Client Portal & Tickets', icon: FolderKanban },
  { key: 'team', label: 'Team Members', icon: UserCheck },
  { key: 'testimonials', label: 'Reviews & Testimonials', icon: MessageSquareQuote },
  { key: 'site-controls', label: 'Site & WhatsApp', icon: SlidersHorizontal },
  { key: 'quotations', label: 'Quotations', icon: FileSpreadsheet },
  { key: 'billing', label: 'Billing & Invoices', icon: Receipt },
  { key: 'settings', label: 'Studio Settings', icon: Settings },
];

export function AdminPanel({ onExitAdmin }: AdminPanelProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authChecking, setAuthChecking] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [visits, setVisits] = useState<PageVisitRecord[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [projects, setProjects] = useState<ClientProjectRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMemberRecord[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>([]);
  const [siteConfig, setSiteConfig] =
    useState<SiteConfigRecord>(DEFAULT_SITE_CONFIG);
  const [quotations, setQuotations] = useState<QuotationRecord[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [settings, setSettings] = useState<StudioSettingsRecord>(
    DEFAULT_STUDIO_SETTINGS
  );
  const [loadingData, setLoadingData] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [seeding, setSeeding] = useState(false);

  const [prefillQuoteLead, setPrefillQuoteLead] = useState<LeadRecord | null>(
    null
  );

  // Track Firebase Auth readiness & strict single-email admin verification
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setIsAuthorized(false);
        setAuthChecking(false);
        setAuthReady(true);
        return;
      }

      setAuthChecking(true);
      const emailLower = (currentUser.email || '').toLowerCase();
      const allowed =
        currentUser.emailVerified &&
        AUTHORIZED_ADMIN_EMAILS.includes(emailLower);

      if (allowed) {
        setUser(currentUser);
        setIsAuthorized(true);
        setAuthError('');
      } else {
        setIsAuthorized(false);
        setUser(null);
        setAuthError(
          `Access denied for ${currentUser.email || 'this account'}. Only ${AUTHORIZED_ADMIN_EMAILS[0]} is authorized to sign in to the Admin Portal.`
        );
        try {
          await signOut(auth);
        } catch {
          // Ignore sign-out cleanup error
        }
      }

      setAuthChecking(false);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Live bounded subscriptions gated strictly on authReady && isAuthorized
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid || !isAuthorized) return;

    setLoadingData(true);

    const visitsQuery = query(
      collection(db, 'page_visits'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const leadsQuery = query(
      collection(db, 'leads'),
      orderBy('createdAt', 'desc'),
      limit(150)
    );
    const quotesQuery = query(
      collection(db, 'quotations'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const invoicesQuery = query(
      collection(db, 'invoices'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const projectsQuery = query(
      collection(db, 'client_projects'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const ticketsQuery = query(
      collection(db, 'support_tickets'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const teamQuery = query(
      collection(db, 'team_members'),
      orderBy('displayOrder', 'asc'),
      limit(100)
    );
    const testimonialsQuery = query(
      collection(db, 'testimonials'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );

    const unsubVisits = onSnapshot(
      visitsQuery,
      (snap) => {
        setVisits(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<PageVisitRecord, 'id'>),
          }))
        );
        setLoadingData(false);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'page_visits')
    );

    const unsubLeads = onSnapshot(
      leadsQuery,
      (snap) => {
        setLeads(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<LeadRecord, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'leads')
    );

    const unsubQuotes = onSnapshot(
      quotesQuery,
      (snap) => {
        setQuotations(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<QuotationRecord, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'quotations')
    );

    const unsubInvoices = onSnapshot(
      invoicesQuery,
      (snap) => {
        setInvoices(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<InvoiceRecord, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'invoices')
    );

    const unsubProjects = onSnapshot(
      projectsQuery,
      (snap) => {
        setProjects(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ClientProjectRecord, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'client_projects')
    );

    const unsubTickets = onSnapshot(
      ticketsQuery,
      (snap) => {
        setTickets(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<SupportTicketRecord, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'support_tickets')
    );

    const unsubTeam = onSnapshot(
      teamQuery,
      (snap) => {
        setTeamMembers(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<TeamMemberRecord, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'team_members')
    );

    const unsubTestimonials = onSnapshot(
      testimonialsQuery,
      (snap) => {
        setTestimonials(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<TestimonialRecord, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'testimonials')
    );

    // One-time load for studio billing profile
    getDoc(doc(db, 'studio_settings', 'profile'))
      .then((snap) => {
        if (snap.exists()) {
          setSettings({
            ...DEFAULT_STUDIO_SETTINGS,
            ...(snap.data() as Partial<StudioSettingsRecord>),
          });
        }
      })
      .catch((err) =>
        handleFirestoreError(err, OperationType.GET, 'studio_settings/profile')
      );

    // One-time load for public site content & WhatsApp controls
    getDoc(doc(db, 'site_config', 'public'))
      .then((snap) => {
        if (snap.exists()) {
          setSiteConfig({
            ...DEFAULT_SITE_CONFIG,
            ...(snap.data() as Partial<SiteConfigRecord>),
          });
        }
      })
      .catch((err) =>
        handleFirestoreError(err, OperationType.GET, 'site_config/public')
      );

    return () => {
      unsubVisits();
      unsubLeads();
      unsubQuotes();
      unsubInvoices();
      unsubProjects();
      unsubTickets();
      unsubTeam();
      unsubTestimonials();
    };
  }, [authReady, uid, isAuthorized, refreshTick]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const emailLower = (result.user.email || '').toLowerCase();
      if (
        !result.user.emailVerified ||
        !AUTHORIZED_ADMIN_EMAILS.includes(emailLower)
      ) {
        await signOut(auth);
        setAuthError(
          `Access denied for ${result.user.email || 'this account'}. Only ${AUTHORIZED_ADMIN_EMAILS[0]} is permitted to sign in to the Admin Portal.`
        );
      }
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or blocked by the browser.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleConvertToInvoice = useCallback(
    async (q: QuotationRecord) => {
      const year = new Date().getFullYear();
      const invNo = `INV-${year}-${String(invoices.length + 1).padStart(3, '0')}`;
      const today = new Date().toISOString().slice(0, 10);
      const due = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

      try {
        await addDoc(collection(db, 'invoices'), {
          invoiceNumber: invNo,
          quotationId: q.id,
          leadId: q.leadId || '',
          clientName: q.clientName,
          clientEmail: q.clientEmail.trim().toLowerCase(),
          clientCompany: q.clientCompany,
          clientAddress: q.clientAddress,
          clientTaxId: '',
          projectTitle: q.projectTitle,
          currency: q.currency,
          items: q.items,
          subtotal: q.subtotal,
          discountPercent: q.discountPercent,
          taxRate: q.taxRate,
          taxAmount: q.taxAmount,
          total: q.total,
          amountPaid: 0,
          status: 'sent',
          issueDate: today,
          dueDate: due,
          paymentMethod: 'Bank Transfer (NEFT / IMPS)',
          notes: q.terms || settings.defaultTerms,
          createdBy: auth.currentUser?.uid || 'admin',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setActiveTab('billing');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'invoices');
      }
    },
    [invoices.length, settings.defaultTerms]
  );

  // Explicit user-triggered starter dataset (strictly <= 8 docs total)
  const handleSeedDemoData = async () => {
    if (seeding || !auth.currentUser) return;
    setSeeding(true);
    const adminUid = auth.currentUser.uid;
    const today = new Date().toISOString().slice(0, 10);
    const dueNextWeek = new Date(Date.now() + 7 * 86400000)
      .toISOString()
      .slice(0, 10);
    const validTwoWeeks = new Date(Date.now() + 14 * 86400000)
      .toISOString()
      .slice(0, 10);

    try {
      const lead1 = await addDoc(collection(db, 'leads'), {
        name: 'Vikramaditya Joshi',
        email: 'vikram@meridianlogistics.in',
        phone: '+91 98104 22190',
        company: 'Meridian Freight & Warehousing',
        serviceType: 'Custom SaaS MVP / Portal',
        budgetRange: '₹95,000 – ₹1,40,000',
        timeline: 'Standard (3 – 6 weeks)',
        message:
          'Need a shipment tracking portal for 40+ B2B clients with automated WhatsApp dispatch alerts and GST invoice download.',
        status: 'proposal_sent',
        source: 'cost_estimator',
        estimatedValue: 115000,
        currency: 'INR',
        assignedTo: 'Rahul Mishra',
        nextFollowUp: dueNextWeek,
        notes: 'Discovery call completed. Requested formal milestone quote.',
        consentAccepted: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await addDoc(collection(db, 'leads'), {
        name: 'Dr. Meera Nair',
        email: 'meera@clearviewdental.in',
        phone: '+91 98991 77412',
        company: 'ClearView Dental Studio',
        serviceType: 'Bespoke Business Website',
        budgetRange: '₹30,000 – ₹45,000',
        timeline: 'Immediate (Within 2 weeks)',
        message:
          'Looking to replace our slow WordPress website with a fast mobile booking portal and automated appointment reminders.',
        status: 'qualified',
        source: 'contact_form',
        estimatedValue: 38000,
        currency: 'INR',
        assignedTo: 'Vaibhaw Mishra',
        nextFollowUp: dueNextWeek,
        notes: 'Interested in Apex Clinic style appointment flow.',
        consentAccepted: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await addDoc(collection(db, 'quotations'), {
        quoteNumber: `QT-${new Date().getFullYear()}-001`,
        leadId: lead1.id,
        clientName: 'Vikramaditya Joshi',
        clientEmail: 'vikram@meridianlogistics.in',
        clientCompany: 'Meridian Freight & Warehousing',
        clientAddress: 'Sector 62, Noida, Uttar Pradesh',
        projectTitle: 'B2B Shipment Portal & WhatsApp Alert Engine',
        currency: 'INR',
        items: [
          {
            id: 'q1_i1',
            description: 'Client Portal Architecture & RBAC Web App',
            sacCode: '998314',
            quantity: 1,
            unitPrice: 85000,
          },
          {
            id: 'q1_i2',
            description: 'WhatsApp Business Dispatch Webhook Integration',
            sacCode: '998314',
            quantity: 1,
            unitPrice: 20000,
          },
        ],
        subtotal: 105000,
        discountPercent: 0,
        taxRate: 18,
        taxAmount: 18900,
        total: 123900,
        status: 'sent',
        validUntil: validTwoWeeks,
        terms: settings.defaultTerms,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await addDoc(collection(db, 'invoices'), {
        invoiceNumber: `INV-${new Date().getFullYear()}-001`,
        quotationId: '',
        leadId: '',
        clientName: 'Sunil Kumar',
        clientEmail: 'accounts@rahulfoam.in',
        clientCompany: 'Rahul Foam Company',
        clientAddress: 'Site IV Industrial Area, Sahibabad, Ghaziabad',
        clientTaxId: '09AAACR4120K1Z8',
        projectTitle: 'B2B Digital Product Catalog — Final Handover',
        currency: 'INR',
        items: [
          {
            id: 'inv1_i1',
            description: 'Next.js Industrial Catalog & WhatsApp RFQ Engine',
            sacCode: '998314',
            quantity: 1,
            unitPrice: 45000,
          },
        ],
        subtotal: 45000,
        discountPercent: 0,
        taxRate: 18,
        taxAmount: 8100,
        total: 53100,
        amountPaid: 53100,
        status: 'paid',
        issueDate: today,
        dueDate: dueNextWeek,
        paymentMethod: 'Bank Transfer (NEFT / IMPS)',
        notes: 'Settled in full. Complete Git repository transferred.',
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await addDoc(collection(db, 'client_projects'), {
        projectCode: `PRJ-${new Date().getFullYear()}-001`,
        projectTitle: 'B2B Shipment Portal & WhatsApp Alert Engine',
        clientName: 'Vikramaditya Joshi',
        clientEmail: 'vikram@meridianlogistics.in',
        clientCompany: 'Meridian Freight & Warehousing',
        leadId: lead1.id,
        serviceType: 'Custom SaaS MVP / Portal',
        status: 'in_progress',
        progressPercent: 50,
        targetLaunchDate: validTwoWeeks,
        stagingUrl: 'https://staging-meridian.n3rah.vercel.app',
        repositoryUrl: '',
        leadEngineer: 'Rahul Mishra',
        summary:
          'Role-based B2B shipment tracker with automated WhatsApp dispatch notifications and GST invoice download.',
        milestones: [
          {
            id: 'ms_1',
            title: 'Architecture & Database Schema Sign-off',
            dueDate: today,
            status: 'completed',
            deliverable: 'RBAC schema, webhook sequence diagram, and UI prototype',
          },
          {
            id: 'ms_2',
            title: 'Shipment Portal & WhatsApp Dispatch Engine',
            dueDate: dueNextWeek,
            status: 'in_progress',
            deliverable: 'Staging deployment with live WhatsApp Business alerts',
          },
          {
            id: 'ms_3',
            title: 'Production Cutover & Source Handover',
            dueDate: validTwoWeeks,
            status: 'upcoming',
            deliverable: 'Zero-downtime deployment and full Git IP transfer',
          },
        ],
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await addDoc(collection(db, 'support_tickets'), {
        ticketNumber: `TKT-${new Date().getFullYear()}-1001`,
        clientUid: adminUid,
        clientName: 'Vikramaditya Joshi',
        clientEmail: 'vikram@meridianlogistics.in',
        clientCompany: 'Meridian Freight & Warehousing',
        projectTitle: 'B2B Shipment Portal & WhatsApp Alert Engine',
        category: 'feature_request',
        priority: 'medium',
        subject: 'Add bulk CSV export for monthly dispatch summary',
        description:
          'Our warehouse accounts team would like a one-click CSV export of monthly dispatches filtered by client branch.',
        status: 'in_progress',
        adminResponse:
          'Scoped into Sprint 2 staging build — CSV export endpoint will be ready for review this Friday.',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'starter_seed');
    } finally {
      setSeeding(false);
    }
  };

  // Loading auth state
  if (!authReady || authChecking) {
    return (
      <div className="min-h-screen bg-[#060B14] flex items-center justify-center p-6">
        <div className="text-sm text-slate-300">
          Verifying administrator session...
        </div>
      </div>
    );
  }

  // Unauthenticated view
  if (!user) {
    return (
      <div className="min-h-screen bg-[#060B14] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#0F182B] border border-white/10 rounded-xl p-8 space-y-6">
          <div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white mb-6 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Website
            </button>
            <div className="flex items-center gap-3">
              <img
                src={FIRM_LOGO_URL}
                alt="N3Rah Tech logo"
                className="w-11 h-11 object-contain shrink-0 rounded-full"
              />
              <h1 className="font-display text-2xl font-semibold text-white tracking-tight">
                N3Rah Admin Console
              </h1>
            </div>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              Sign in exclusively with{' '}
              <span className="font-mono text-sky-400">
                {AUTHORIZED_ADMIN_EMAILS[0]}
              </span>{' '}
              to access website traffic analytics, client CRM, quotations, and
              billing.
            </p>
          </div>

          {authError && (
            <div className="text-xs text-red-300 bg-red-950/60 border border-red-500/30 rounded-lg p-3">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleSignIn}
            className="w-full py-2.5 px-4 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors cursor-pointer"
          >
            Sign in with Google ({AUTHORIZED_ADMIN_EMAILS[0]})
          </button>

          <p className="text-xs text-slate-400 leading-relaxed">
            Restricted exclusively to {AUTHORIZED_ADMIN_EMAILS[0]} at both
            authentication and Firestore security rule layers. Any other Gmail
            account is automatically blocked and signed out.
          </p>
        </div>
      </div>
    );
  }

  // Authenticated but unauthorized email
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#060B14] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#0F182B] border border-white/10 rounded-xl p-8 space-y-5">
          <div className="flex items-center gap-3 text-sky-400">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <h1 className="font-display text-lg font-semibold text-white">
              Access Restricted
            </h1>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Signed in as{' '}
            <span className="font-mono font-medium text-white">
              {user.email}
            </span>
            , which does not have administrator permissions for N3Rah Tech.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg cursor-pointer"
            >
              Sign Out & Switch Account
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="px-4 py-2 text-xs font-medium text-slate-200 border border-white/15 hover:bg-white/10 rounded-lg cursor-pointer"
            >
              Return to Site
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentNav =
    NAV_ITEMS.find((item) => item.key === activeTab) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Sidebar (256px desktop, top nav on mobile) */}
      <aside className="w-full lg:w-64 bg-[#060B14] text-slate-300 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col shrink-0">
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <div className="inline-flex items-center gap-2.5 min-w-0">
            <img
              src={FIRM_LOGO_URL}
              alt="N3Rah Tech logo"
              className="w-8 h-8 object-contain shrink-0 rounded-full"
            />
            <span className="font-display text-base font-bold text-white tracking-tight truncate">
              N3Rah Console
            </span>
          </div>
          <button
            type="button"
            onClick={onExitAdmin}
            className="text-xs text-slate-400 hover:text-sky-400 transition-colors cursor-pointer"
          >
            View Site
          </button>
        </div>

        <nav
          aria-label="Admin sections"
          className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:flex-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-sky-400 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block p-4 border-t border-slate-800 space-y-3">
          <div className="text-xs">
            <div className="font-medium text-white truncate">
              {user.displayName || 'Studio Admin'}
            </div>
            <div className="text-slate-400 truncate text-[11px]">
              {user.email}
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4">
          <div className="text-sm text-slate-500 truncate">
            <span>N3Rah Operations</span>
            <span className="mx-2 text-slate-300">/</span>
            <span className="font-medium text-slate-900">
              {currentNav.label}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-500 font-mono">
              {leads.length} leads · {projects.length} projects ·{' '}
              {teamMembers.length} team · {testimonials.length} reviews
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </header>

        <main className="p-6 max-w-[1320px] w-full mx-auto flex-1">
          {activeTab === 'analytics' && (
            <AnalyticsOverview
              visits={visits}
              leads={leads}
              quotations={quotations}
              invoices={invoices}
              loading={loadingData}
              onRefresh={() => setRefreshTick((t) => t + 1)}
              onSeedDemoData={handleSeedDemoData}
              seeding={seeding}
            />
          )}

          {activeTab === 'crm' && (
            <CrmModule
              leads={leads}
              onCreateQuotationFromLead={(lead) => {
                setPrefillQuoteLead(lead);
                setActiveTab('quotations');
              }}
            />
          )}

          {activeTab === 'delivery' && (
            <ClientDeliveryModule
              projects={projects}
              tickets={tickets}
              leads={leads}
            />
          )}

          {activeTab === 'team' && <TeamModule teamMembers={teamMembers} />}

          {activeTab === 'testimonials' && (
            <TestimonialsModule testimonials={testimonials} />
          )}

          {activeTab === 'site-controls' && (
            <SiteControlsModule
              config={siteConfig}
              onConfigUpdated={setSiteConfig}
            />
          )}

          {activeTab === 'quotations' && (
            <QuotationsModule
              quotations={quotations}
              leads={leads}
              settings={settings}
              prefillLead={prefillQuoteLead}
              onClearPrefillLead={() => setPrefillQuoteLead(null)}
              onConvertToInvoice={handleConvertToInvoice}
            />
          )}

          {activeTab === 'billing' && (
            <BillingModule invoices={invoices} settings={settings} />
          )}

          {activeTab === 'settings' && (
            <SettingsModule
              settings={settings}
              onSettingsUpdated={setSettings}
            />
          )}
        </main>
      </div>
    </div>
  );
}
