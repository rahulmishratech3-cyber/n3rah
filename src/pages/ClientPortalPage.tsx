import { FormEvent, useEffect, useMemo, useState } from 'react';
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
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileSpreadsheet,
  FolderKanban,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { DocumentPreviewModal } from '../components/admin/DocumentPreviewModal';
import { FIRM_LOGO_URL } from '../data/studioData';
import {
  auth,
  clientGoogleProvider,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  ClientProjectRecord,
  ClientProjectStatus,
  DEFAULT_STUDIO_SETTINGS,
  formatCurrency,
  formatTimestampDate,
  formatTimestampDateTime,
  InvoiceRecord,
  LeadRecord,
  LeadStatus,
  MilestoneStatus,
  PublicPage,
  QuotationRecord,
  RegisteredClientCollection,
  SupportTicketCategory,
  SupportTicketPriority,
  SupportTicketRecord,
  SupportTicketStatus,
} from '../types';

interface ClientPortalPageProps {
  onNavigatePage: (page: PublicPage) => void;
}

type PortalTab = 'overview' | 'milestones' | 'billing' | 'tickets';

const LEAD_STAGE_LABELS: Record<LeadStatus, string> = {
  new: 'Inquiry Received',
  contacted: 'Discovery Initiated',
  qualified: 'Scope Qualified',
  proposal_sent: 'Proposal Shared',
  won: 'Active Engagement',
  lost: 'Archived',
};

const PROJECT_STATUS_LABELS: Record<ClientProjectStatus, string> = {
  discovery: 'Discovery & Architecture',
  in_progress: 'Active Build',
  staging_review: 'Staging & QA Review',
  launched: 'Launched in Production',
  maintenance: 'Ongoing Maintenance',
};

const MILESTONE_STATUS_META: Record<
  MilestoneStatus,
  { label: string; colorClass: string }
> = {
  completed: {
    label: 'Completed',
    colorClass: 'text-emerald-700 dark:text-emerald-400',
  },
  in_progress: {
    label: 'In Progress',
    colorClass: 'text-blue-700 dark:text-sky-400',
  },
  upcoming: {
    label: 'Upcoming',
    colorClass: 'text-slate-500 dark:text-slate-400',
  },
  blocked: {
    label: 'Needs Review',
    colorClass: 'text-amber-700 dark:text-amber-400',
  },
};

const TICKET_STATUS_META: Record<
  SupportTicketStatus,
  { label: string; colorClass: string }
> = {
  open: { label: 'Open', colorClass: 'text-blue-700 dark:text-sky-400' },
  in_progress: {
    label: 'In Progress',
    colorClass: 'text-indigo-700 dark:text-indigo-400',
  },
  waiting_client: {
    label: 'Awaiting Your Reply',
    colorClass: 'text-amber-700 dark:text-amber-400',
  },
  resolved: {
    label: 'Resolved',
    colorClass: 'text-emerald-700 dark:text-emerald-400',
  },
  closed: {
    label: 'Closed',
    colorClass: 'text-slate-500 dark:text-slate-400',
  },
};

const CATEGORY_LABELS: Record<SupportTicketCategory, string> = {
  bug: 'Defect / Bug',
  feature_request: 'Enhancement',
  billing: 'Billing & Invoice',
  deployment: 'Deployment / Server',
  general: 'General Inquiry',
};

const PRIORITY_LABELS: Record<SupportTicketPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
};

function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://');
}

function sortByCreatedDesc<T extends { createdAt: { toMillis: () => number } | null }>(
  items: T[]
): T[] {
  return [...items].sort(
    (a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
  );
}

export function ClientPortalPage({ onNavigatePage }: ClientPortalPageProps) {
  const [authReady, setAuthReady] = useState(false);
  const [verifyingRegistration, setVerifyingRegistration] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [registeredSource, setRegisteredSource] = useState<{
    collection: RegisteredClientCollection;
    docId: string;
  } | null>(null);
  const [rejectedEmail, setRejectedEmail] = useState('');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<PortalTab>('overview');
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [projects, setProjects] = useState<ClientProjectRecord[]>([]);
  const [quotations, setQuotations] = useState<QuotationRecord[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);

  // Document preview modal state
  const [previewInvoice, setPreviewInvoice] = useState<InvoiceRecord | null>(null);
  const [previewQuotation, setPreviewQuotation] = useState<QuotationRecord | null>(null);

  // New Support Ticket modal state
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketProject, setTicketProject] = useState('');
  const [ticketCategory, setTicketCategory] =
    useState<SupportTicketCategory>('general');
  const [ticketPriority, setTicketPriority] =
    useState<SupportTicketPriority>('medium');
  const [ticketDescription, setTicketDescription] = useState('');
  const [ticketFormError, setTicketFormError] = useState('');
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [closingTicketId, setClosingTicketId] = useState<string | null>(null);

  // Verify Google auth AND confirm email is registered in N3Rah records before unlocking portal
  useEffect(() => {
    let active = true;

    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!active) return;

      if (!currentUser) {
        setUser(null);
        setRegisteredSource(null);
        setVerifyingRegistration(false);
        setAuthReady(true);
        return;
      }

      const emailLower = (currentUser.email || '').trim().toLowerCase();
      if (!currentUser.emailVerified || !emailLower) {
        setUser(null);
        setRegisteredSource(null);
        setAuthError(
          'Your Google account email must be verified before accessing the Client Portal.'
        );
        setVerifyingRegistration(false);
        setAuthReady(true);
        try {
          await signOut(auth);
        } catch {
          // ignore sign-out error
        }
        return;
      }

      setVerifyingRegistration(true);
      try {
        const [projSnap, invSnap, quoteSnap, leadSnap] = await Promise.all([
          getDocs(
            query(
              collection(db, 'client_projects'),
              where('clientEmail', '==', emailLower),
              limit(1)
            )
          ),
          getDocs(
            query(
              collection(db, 'invoices'),
              where('clientEmail', '==', emailLower),
              limit(1)
            )
          ),
          getDocs(
            query(
              collection(db, 'quotations'),
              where('clientEmail', '==', emailLower),
              limit(1)
            )
          ),
          getDocs(
            query(
              collection(db, 'leads'),
              where('email', '==', emailLower),
              limit(1)
            )
          ),
        ]);

        if (!active) return;

        let matched: {
          collection: RegisteredClientCollection;
          docId: string;
        } | null = null;

        if (!projSnap.empty) {
          matched = {
            collection: 'client_projects',
            docId: projSnap.docs[0].id,
          };
        } else if (!invSnap.empty) {
          matched = { collection: 'invoices', docId: invSnap.docs[0].id };
        } else if (!quoteSnap.empty) {
          matched = { collection: 'quotations', docId: quoteSnap.docs[0].id };
        } else if (!leadSnap.empty) {
          matched = { collection: 'leads', docId: leadSnap.docs[0].id };
        }

        if (matched) {
          setUser(currentUser);
          setRegisteredSource(matched);
          setRejectedEmail('');
          setAuthError('');
        } else {
          setUser(null);
          setRegisteredSource(null);
          setRejectedEmail(emailLower);
          setAuthError(
            `Access denied for ${emailLower}. This email is not registered with N3Rah Tech. Only registered leads and active clients can access the Client Portal.`
          );
          try {
            await signOut(auth);
          } catch {
            // ignore sign-out cleanup error
          }
        }
      } catch (err) {
        if (!active) return;
        setUser(null);
        setRegisteredSource(null);
        handleFirestoreError(err, OperationType.LIST, 'client_registration_check');
      } finally {
        if (active) {
          setVerifyingRegistration(false);
          setAuthReady(true);
        }
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  const userEmail = (user?.email || '').trim().toLowerCase();
  const isVerifiedClient = Boolean(
    authReady &&
      !verifyingRegistration &&
      user &&
      user.emailVerified &&
      userEmail &&
      registeredSource
  );

  // Attach strictly email-scoped bounded subscriptions only when verified client is signed in
  useEffect(() => {
    if (!isVerifiedClient || !userEmail) {
      setLeads([]);
      setProjects([]);
      setQuotations([]);
      setInvoices([]);
      setTickets([]);
      return;
    }

    const leadsQuery = query(
      collection(db, 'leads'),
      where('email', '==', userEmail),
      limit(25)
    );
    const projectsQuery = query(
      collection(db, 'client_projects'),
      where('clientEmail', '==', userEmail),
      limit(25)
    );
    const quotesQuery = query(
      collection(db, 'quotations'),
      where('clientEmail', '==', userEmail),
      limit(30)
    );
    const invoicesQuery = query(
      collection(db, 'invoices'),
      where('clientEmail', '==', userEmail),
      limit(50)
    );
    const ticketsQuery = query(
      collection(db, 'support_tickets'),
      where('clientEmail', '==', userEmail),
      limit(50)
    );

    const unsubLeads = onSnapshot(
      leadsQuery,
      (snap) => {
        setLeads(
          sortByCreatedDesc(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<LeadRecord, 'id'>),
            }))
          )
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'leads')
    );

    const unsubProjects = onSnapshot(
      projectsQuery,
      (snap) => {
        setProjects(
          sortByCreatedDesc(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<ClientProjectRecord, 'id'>),
            }))
          )
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'client_projects')
    );

    const unsubQuotes = onSnapshot(
      quotesQuery,
      (snap) => {
        const list = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<QuotationRecord, 'id'>),
          }))
          .filter((q) => q.status !== 'draft');
        setQuotations(sortByCreatedDesc(list));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'quotations')
    );

    const unsubInvoices = onSnapshot(
      invoicesQuery,
      (snap) => {
        const list = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<InvoiceRecord, 'id'>),
          }))
          .filter((inv) => inv.status !== 'draft');
        setInvoices(sortByCreatedDesc(list));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'invoices')
    );

    const unsubTickets = onSnapshot(
      ticketsQuery,
      (snap) => {
        setTickets(
          sortByCreatedDesc(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<SupportTicketRecord, 'id'>),
            }))
          )
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'support_tickets')
    );

    return () => {
      unsubLeads();
      unsubProjects();
      unsubQuotes();
      unsubInvoices();
      unsubTickets();
    };
  }, [isVerifiedClient, userEmail]);

  const handleClientSignIn = async () => {
    setAuthError('');
    setRejectedEmail('');
    setSigningIn(true);
    try {
      const res = await signInWithPopup(auth, clientGoogleProvider);
      if (!res.user.emailVerified) {
        await signOut(auth);
        setAuthError(
          'Your Google account email must be verified before accessing the Client Portal.'
        );
      }
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Sign-in was cancelled or blocked by your browser.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setRegisteredSource(null);
    setRejectedEmail('');
    setAuthError('');
    await signOut(auth);
  };

  const handleCreateTicket = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !userEmail || !registeredSource) return;

    const cleanSubject = ticketSubject.trim();
    const cleanDesc = ticketDescription.trim();
    if (cleanSubject.length < 3 || cleanSubject.length > 160) {
      setTicketFormError('Subject must be between 3 and 160 characters.');
      return;
    }
    if (cleanDesc.length < 5 || cleanDesc.length > 2500) {
      setTicketFormError(
        'Please include at least a brief description (5–2,500 characters).'
      );
      return;
    }

    setTicketFormError('');
    setSubmittingTicket(true);

    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    const ticketNumber = `TKT-${year}-${rand}`;
    const inferredCompany =
      projects[0]?.clientCompany ||
      leads[0]?.company ||
      invoices[0]?.clientCompany ||
      '';
    const inferredName = (
      user.displayName ||
      projects[0]?.clientName ||
      leads[0]?.name ||
      userEmail.split('@')[0] ||
      'Client'
    )
      .trim()
      .slice(0, 120);

    try {
      await addDoc(collection(db, 'support_tickets'), {
        ticketNumber,
        clientUid: user.uid,
        clientName: inferredName.length >= 2 ? inferredName : 'Client User',
        clientEmail: userEmail,
        clientCompany: inferredCompany.slice(0, 120),
        projectTitle: (
          ticketProject.trim() ||
          projects[0]?.projectTitle ||
          'General Engagement'
        ).slice(0, 160),
        category: ticketCategory,
        priority: ticketPriority,
        subject: cleanSubject,
        description: cleanDesc,
        status: 'open',
        adminResponse: '',
        sourceCollection: registeredSource.collection,
        sourceDocId: registeredSource.docId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTicketSubject('');
      setTicketDescription('');
      setTicketCategory('general');
      setTicketPriority('medium');
      setTicketModalOpen(false);
      setActiveTab('tickets');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'support_tickets');
    } finally {
      setSubmittingTicket(false);
    }
  };

  const handleCloseTicket = async (ticket: SupportTicketRecord) => {
    if (ticket.status === 'closed' || closingTicketId) return;
    setClosingTicketId(ticket.id);
    try {
      await updateDoc(doc(db, 'support_tickets', ticket.id), {
        status: 'closed',
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `support_tickets/${ticket.id}`
      );
    } finally {
      setClosingTicketId(null);
    }
  };

  // Workspace summary KPIs
  const metrics = useMemo(() => {
    const totalMilestones = projects.reduce(
      (sum, p) => sum + (p.milestones?.length || 0),
      0
    );
    const completedMilestones = projects.reduce(
      (sum, p) =>
        sum + (p.milestones || []).filter((m) => m.status === 'completed').length,
      0
    );
    const outstandingInr = invoices
      .filter((i) => i.currency === 'INR' && i.status !== 'cancelled')
      .reduce((sum, i) => sum + Math.max(0, i.total - (i.amountPaid || 0)), 0);
    const outstandingUsd = invoices
      .filter((i) => i.currency === 'USD' && i.status !== 'cancelled')
      .reduce((sum, i) => sum + Math.max(0, i.total - (i.amountPaid || 0)), 0);
    const activeTickets = tickets.filter(
      (t) => t.status !== 'resolved' && t.status !== 'closed'
    ).length;

    return {
      totalMilestones,
      completedMilestones,
      outstandingInr,
      outstandingUsd,
      activeTickets,
    };
  }, [projects, invoices, tickets]);

  if (!authReady || verifyingRegistration) {
    return (
      <main className="py-24 px-6 flex items-center justify-center">
        <div className="text-sm text-slate-600 dark:text-slate-300">
          {verifyingRegistration
            ? 'Verifying registered client account...'
            : 'Checking client portal session...'}
        </div>
      </main>
    );
  }

  // Unauthenticated Gate
  if (!isVerifiedClient || !user) {
    return (
      <main className="py-16 md:py-24 px-6">
        <div className="max-w-[960px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left editorial briefing */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-sky-400">
              <Lock className="w-3.5 h-3.5" />
              <span>N3Rah Client Workspace · Email-Isolated Access</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Track project milestones, invoices, and support in one secure
              portal.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Sign in with the verified Google account registered on your N3Rah
              Tech project inquiry, proposal, or billing invoice. Every record
              is cryptographically scoped to your email address.
            </p>
            <ul className="space-y-3 pt-2 text-sm text-slate-700 dark:text-slate-300">
              <li className="flex items-start gap-2.5">
                <FolderKanban className="w-4 h-4 text-blue-700 dark:text-sky-400 shrink-0 mt-0.5" />
                <span>
                  Live sprint milestones, deliverable checklists, and staging
                  preview links.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Receipt className="w-4 h-4 text-blue-700 dark:text-sky-400 shrink-0 mt-0.5" />
                <span>
                  Printable GST tax invoices, commercial quotations, and
                  real-time payment balance.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <LifeBuoy className="w-4 h-4 text-blue-700 dark:text-sky-400 shrink-0 mt-0.5" />
                <span>
                  Direct engineering support tickets answered by co-founders
                  Rahul Mishra &amp; Vaibhaw Mishra.
                </span>
              </li>
            </ul>
          </div>

          {/* Right sign-in card */}
          <div className="lg:col-span-6">
            <div className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-8 space-y-6">
              <div className="flex items-center gap-3">
                <img
                  src={FIRM_LOGO_URL}
                  alt="N3Rah Tech logo"
                  className="w-11 h-11 object-contain rounded-full shrink-0"
                />
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    Client Portal Sign In
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    For registered leads &amp; active N3Rah Tech clients
                  </p>
                </div>
              </div>

              {authError && (
                <div className="space-y-3 text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-500/30 rounded-lg p-4">
                  <div className="flex items-start gap-2.5">
                    {rejectedEmail ? (
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      {rejectedEmail && (
                        <div className="font-semibold text-rose-800 dark:text-rose-200">
                          Unregistered Email Blocked
                        </div>
                      )}
                      <p className="leading-relaxed">{authError}</p>
                    </div>
                  </div>
                  {rejectedEmail && (
                    <button
                      type="button"
                      onClick={() => onNavigatePage('contact')}
                      className="inline-flex items-center gap-1.5 font-semibold text-rose-800 dark:text-rose-200 underline underline-offset-2 cursor-pointer"
                    >
                      Register with a Project Inquiry
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              <button
                type="button"
                disabled={signingIn}
                onClick={handleClientSignIn}
                className="w-full py-3 px-4 text-sm font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {signingIn ? 'Opening Google Sign-In...' : 'Continue with Google'}
              </button>

              <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3">
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    Zero cross-client visibility · Verified email identity only
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Haven&apos;t registered a project brief yet?{' '}
                  <button
                    type="button"
                    onClick={() => onNavigatePage('contact')}
                    className="font-semibold text-blue-700 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    Submit a project inquiry
                  </button>{' '}
                  using your Google email and it will appear here automatically.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const tabs: { key: PortalTab; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      key: 'milestones',
      label: 'Project Milestones',
      icon: FolderKanban,
      count: projects.length,
    },
    {
      key: 'billing',
      label: 'Invoices & Quotes',
      icon: Receipt,
      count: invoices.length + quotations.length,
    },
    {
      key: 'tickets',
      label: 'Support Tickets',
      icon: LifeBuoy,
      count: metrics.activeTickets,
    },
  ];

  return (
    <main className="py-10 md:py-12 px-6">
      <div className="max-w-[1200px] mx-auto space-y-8">
        {/* Workspace Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10">
          <div className="space-y-1 min-w-0">
            <div className="text-xs font-mono text-blue-700 dark:text-sky-400">
              N3Rah Client Portal · Verified Session
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
              Welcome, {user.displayName || userEmail.split('@')[0]}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate">
              {userEmail}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setTicketProject(projects[0]?.projectTitle || '');
                setTicketFormError('');
                setTicketModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New Support Ticket
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0F182B] hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200 dark:border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Workspace Tab Navigation */}
        <div
          role="tablist"
          aria-label="Client portal sections"
          className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 dark:border-white/10"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 -mb-[5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[#0B2A52] text-[#0B2A52] dark:border-sky-400 dark:text-sky-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span className="font-mono text-[11px] tabular-nums opacity-80">
                    ({tab.count})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-1.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Active Projects
            </div>
            <div className="font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {projects.length}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {leads.length} registered {leads.length === 1 ? 'inquiry' : 'inquiries'}
            </div>
          </div>

          <div className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-1.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Milestones Completed
            </div>
            <div className="font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {metrics.completedMilestones}
              <span className="text-sm font-normal text-slate-400">
                {' '}
                / {metrics.totalMilestones}
              </span>
            </div>
            <div className="text-xs text-emerald-700 dark:text-emerald-400">
              Across active builds
            </div>
          </div>

          <div className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-1.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Outstanding Balance
            </div>
            <div className="font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {metrics.outstandingUsd > 0 && metrics.outstandingInr === 0
                ? formatCurrency(metrics.outstandingUsd, 'USD')
                : formatCurrency(metrics.outstandingInr, 'INR')}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {invoices.length} issued {invoices.length === 1 ? 'invoice' : 'invoices'}
              {metrics.outstandingUsd > 0 && metrics.outstandingInr > 0
                ? ` · +${formatCurrency(metrics.outstandingUsd, 'USD')}`
                : ''}
            </div>
          </div>

          <div className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-1.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Active Support Tickets
            </div>
            <div className="font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {metrics.activeTickets}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {tickets.length} total logged
            </div>
          </div>
        </section>

        {/* ==================== OVERVIEW TAB ==================== */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Active Projects Preview */}
            <section className="lg:col-span-7 bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Active Delivery Roadmap
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Live sprint progress and upcoming milestones
                  </p>
                </div>
                {projects.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('milestones')}
                    className="text-xs font-semibold text-blue-700 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    View all milestones
                  </button>
                )}
              </div>

              {projects.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
                  No active builds assigned yet. Once your scope is approved,
                  your project milestones and staging URLs will appear here.
                </p>
              ) : (
                <div className="space-y-4">
                  {projects.map((proj) => {
                    const nextMilestone =
                      proj.milestones.find(
                        (m) =>
                          m.status === 'in_progress' || m.status === 'upcoming'
                      ) || proj.milestones[proj.milestones.length - 1];
                    return (
                      <div
                        key={proj.id}
                        className="p-4 rounded-lg bg-slate-50 dark:bg-[#0A1120] border border-slate-200 dark:border-white/10 space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                              {proj.projectCode} ·{' '}
                              {PROJECT_STATUS_LABELS[proj.status]}
                            </div>
                            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                              {proj.projectTitle}
                            </h3>
                          </div>
                          <span className="font-mono text-sm font-semibold text-blue-700 dark:text-sky-400 tabular-nums">
                            {proj.progressPercent}%
                          </span>
                        </div>

                        <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-[#0B2A52] dark:bg-sky-400 transition-all"
                            style={{
                              width: `${Math.min(100, Math.max(0, proj.progressPercent))}%`,
                            }}
                          />
                        </div>

                        {nextMilestone && (
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 pt-1">
                            <span>
                              Next milestone:{' '}
                              <strong className="font-medium text-slate-900 dark:text-white">
                                {nextMilestone.title}
                              </strong>
                            </span>
                            {nextMilestone.dueDate && (
                              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                Due {nextMilestone.dueDate}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Right column: Registered Inquiries + Recent Tickets */}
            <div className="lg:col-span-5 space-y-6">
              {/* Registered Leads / Inquiries */}
              <section className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-6 space-y-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Registered Inquiries &amp; Onboarding
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Status of project briefs submitted under {userEmail}
                  </p>
                </div>

                {leads.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No inquiry records found for this email.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-white/10">
                    {leads.slice(0, 4).map((lead) => (
                      <div key={lead.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-slate-900 dark:text-white truncate">
                            {lead.serviceType}
                          </span>
                          <span className="text-xs font-medium text-blue-700 dark:text-sky-400 whitespace-nowrap shrink-0">
                            {LEAD_STAGE_LABELS[lead.status]}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {lead.company ? `${lead.company} · ` : ''}
                          Submitted {formatTimestampDate(lead.createdAt)}
                          {lead.assignedTo ? ` · Lead: ${lead.assignedTo}` : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Recent Support Tickets */}
              <section className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Recent Support Activity
                  </h2>
                  {tickets.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('tickets')}
                      className="text-xs font-semibold text-blue-700 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      All tickets
                    </button>
                  )}
                </div>

                {tickets.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No support tickets open. Use &ldquo;New Support Ticket&rdquo;
                    whenever you need engineering help or billing clarification.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-white/10">
                    {tickets.slice(0, 3).map((t) => {
                      const statusMeta = TICKET_STATUS_META[t.status];
                      return (
                        <div key={t.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-slate-900 dark:text-white truncate">
                              {t.subject}
                            </span>
                            <span
                              className={`text-xs font-medium whitespace-nowrap shrink-0 ${statusMeta.colorClass}`}
                            >
                              {statusMeta.label}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                            {t.ticketNumber} · {CATEGORY_LABELS[t.category]}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {/* ==================== PROJECT MILESTONES TAB ==================== */}
        {activeTab === 'milestones' && (
          <section className="space-y-6">
            {projects.length === 0 ? (
              <div className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-10 text-center space-y-3">
                <FolderKanban className="w-8 h-8 mx-auto text-slate-400" />
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  No active delivery schedules yet
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  As soon as N3Rah Tech kicks off your software build, your
                  sprint roadmap, deliverables, and staging preview URLs will
                  sync here in real time.
                </p>
              </div>
            ) : (
              projects.map((proj) => (
                <article
                  key={proj.id}
                  className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden"
                >
                  <div className="p-6 border-b border-slate-200 dark:border-white/10 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          {proj.projectCode} · {proj.serviceType} ·{' '}
                          <span className="text-blue-700 dark:text-sky-400 font-semibold">
                            {PROJECT_STATUS_LABELS[proj.status]}
                          </span>
                        </div>
                        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                          {proj.projectTitle}
                        </h2>
                        {proj.summary && (
                          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed pt-1">
                            {proj.summary}
                          </p>
                        )}
                      </div>

                      <div className="text-left md:text-right space-y-1 shrink-0">
                        <div className="font-mono text-2xl font-bold text-[#0B2A52] dark:text-sky-400 tabular-nums">
                          {proj.progressPercent}%
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          Target launch: {proj.targetLaunchDate || 'TBD'}
                        </div>
                        {proj.leadEngineer && (
                          <div className="text-xs text-slate-600 dark:text-slate-300">
                            Lead: {proj.leadEngineer}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-[#0B2A52] dark:bg-sky-400 transition-all"
                        style={{
                          width: `${Math.min(100, Math.max(0, proj.progressPercent))}%`,
                        }}
                      />
                    </div>

                    {(isSafeHttpUrl(proj.stagingUrl) ||
                      isSafeHttpUrl(proj.repositoryUrl)) && (
                      <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                        {isSafeHttpUrl(proj.stagingUrl) && (
                          <a
                            href={proj.stagingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-semibold text-blue-700 dark:text-sky-400 hover:underline"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Open Staging Preview
                          </a>
                        )}
                        {isSafeHttpUrl(proj.repositoryUrl) && (
                          <a
                            href={proj.repositoryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-sky-400 hover:underline"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            View Code Repository
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Milestones Table/Checklist */}
                  <div className="divide-y divide-slate-200 dark:divide-white/10">
                    {(proj.milestones || []).map((m, idx) => {
                      const meta = MILESTONE_STATUS_META[m.status];
                      return (
                        <div
                          key={m.id || idx}
                          className="px-6 py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="mt-0.5 shrink-0">
                              {m.status === 'completed' ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Clock className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                                <span className="font-mono text-xs text-slate-400 mr-2 tabular-nums">
                                  M{idx + 1}
                                </span>
                                {m.title}
                              </div>
                              {m.deliverable && (
                                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                                  {m.deliverable}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 pl-7 sm:pl-0">
                            <span
                              className={`text-xs font-semibold whitespace-nowrap ${meta.colorClass}`}
                            >
                              {meta.label}
                            </span>
                            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                              {m.dueDate || 'Scheduled'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </article>
              ))
            )}
          </section>
        )}

        {/* ==================== INVOICES & QUOTATIONS TAB ==================== */}
        {activeTab === 'billing' && (
          <div className="space-y-8">
            {/* Invoices */}
            <section className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Tax Invoices &amp; Payment Ledger
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Click any invoice to view or save a printable GST PDF copy
                  </p>
                </div>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {invoices.length} issued
                </span>
              </div>

              {invoices.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No invoices have been issued to {userEmail} yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-[#0A1120]">
                        <th className="py-3 px-6 font-semibold">Invoice</th>
                        <th className="py-3 px-4 font-semibold">Project</th>
                        <th className="py-3 px-4 font-semibold">Due Date</th>
                        <th className="py-3 px-4 font-semibold text-right">Total</th>
                        <th className="py-3 px-4 font-semibold text-right">
                          Balance Due
                        </th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-6 font-semibold text-right">
                          Document
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                      {invoices.map((inv) => {
                        const balance = Math.max(
                          0,
                          inv.total - (inv.amountPaid || 0)
                        );
                        return (
                          <tr
                            key={inv.id}
                            className="hover:bg-slate-50 dark:hover:bg-white/[0.02]"
                          >
                            <td className="py-3.5 px-6 font-mono text-xs font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                              {inv.invoiceNumber}
                            </td>
                            <td className="py-3.5 px-4 text-slate-800 dark:text-slate-200">
                              <div className="font-medium">
                                {inv.projectTitle}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                Issued {inv.issueDate || '—'}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                              {inv.dueDate || '—'}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                              {formatCurrency(inv.total, inv.currency)}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                              {formatCurrency(balance, inv.currency)}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span
                                className={`text-xs font-semibold capitalize ${
                                  inv.status === 'paid'
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : inv.status === 'overdue'
                                      ? 'text-rose-700 dark:text-rose-400'
                                      : 'text-blue-700 dark:text-sky-400'
                                }`}
                              >
                                {inv.status.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="py-3.5 px-6 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setPreviewInvoice(inv)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B2A52] dark:text-sky-400 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200 dark:border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                View / PDF
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Commercial Quotations */}
            <section className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Commercial Quotations &amp; Proposals
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Fixed-scope engineering proposals shared by N3Rah Tech
                  </p>
                </div>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {quotations.length} shared
                </span>
              </div>

              {quotations.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No commercial proposals shared yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-white/10">
                  {quotations.map((q) => (
                    <div
                      key={q.id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                          <FileSpreadsheet className="w-3.5 h-3.5 text-blue-700 dark:text-sky-400" />
                          <span>{q.quoteNumber}</span>
                          <span>·</span>
                          <span className="capitalize">{q.status}</span>
                          {q.validUntil && (
                            <>
                              <span>·</span>
                              <span className="tabular-nums">
                                Valid until {q.validUntil}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {q.projectTitle}
                        </div>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <div className="font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                          {formatCurrency(q.total, q.currency)}
                        </div>
                        <button
                          type="button"
                          onClick={() => setPreviewQuotation(q)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B2A52] dark:text-sky-400 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200 dark:border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          View Quote
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ==================== SUPPORT TICKETS TAB ==================== */}
        {activeTab === 'tickets' && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Support &amp; Engineering Requests
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Direct line to our engineering team for bug reports, change
                  requests, or billing queries
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTicketProject(projects[0]?.projectTitle || '');
                  setTicketFormError('');
                  setTicketModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                Open Support Ticket
              </button>
            </div>

            {tickets.length === 0 ? (
              <div className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-10 text-center space-y-3">
                <LifeBuoy className="w-8 h-8 mx-auto text-slate-400" />
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  No support tickets yet
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Need a feature adjustment, staging fix, or billing
                  clarification? Open a ticket and track the engineering
                  response right here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {tickets.map((ticket) => {
                  const statusMeta = TICKET_STATUS_META[ticket.status];
                  return (
                    <article
                      key={ticket.id}
                      className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-6 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {ticket.ticketNumber}
                            </span>
                            <span>·</span>
                            <span>{CATEGORY_LABELS[ticket.category]}</span>
                            <span>·</span>
                            <span>Priority: {PRIORITY_LABELS[ticket.priority]}</span>
                            {ticket.projectTitle && (
                              <>
                                <span>·</span>
                                <span>{ticket.projectTitle}</span>
                              </>
                            )}
                          </div>
                          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                            {ticket.subject}
                          </h3>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span
                            className={`text-xs font-semibold whitespace-nowrap ${statusMeta.colorClass}`}
                          >
                            {statusMeta.label}
                          </span>
                          {ticket.status !== 'closed' && (
                            <button
                              type="button"
                              disabled={closingTicketId === ticket.id}
                              onClick={() => handleCloseTicket(ticket)}
                              className="px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                            >
                              {closingTicketId === ticket.id
                                ? 'Closing...'
                                : 'Mark Closed'}
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {ticket.description}
                      </p>

                      {ticket.adminResponse && (
                        <div className="p-4 rounded-lg bg-slate-50 dark:bg-[#0A1120] border border-slate-200 dark:border-white/10 space-y-1.5">
                          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-sky-400">
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>N3Rah Engineering Response</span>
                          </div>
                          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                            {ticket.adminResponse}
                          </p>
                        </div>
                      )}

                      <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums pt-1">
                        Opened {formatTimestampDateTime(ticket.createdAt)} · Last
                        updated {formatTimestampDateTime(ticket.updatedAt)}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>

      {/* New Support Ticket Modal */}
      {ticketModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Open a support ticket"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setTicketModalOpen(false)}
        >
          <div
            className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/15 rounded-xl max-w-lg w-full p-6 space-y-5 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200 dark:border-white/10">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Open Support Ticket
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Logged directly under {userEmail}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setTicketModalOpen(false)}
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              {ticketFormError && (
                <div className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-500/30 rounded-lg p-3">
                  {ticketFormError}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="ticket-subject"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Subject
                </label>
                <input
                  id="ticket-subject"
                  type="text"
                  required
                  maxLength={160}
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="e.g., Update WhatsApp webhook callback on staging"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-[#0A1120] border border-slate-300 dark:border-white/15 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-sky-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="ticket-category"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Category
                  </label>
                  <select
                    id="ticket-category"
                    value={ticketCategory}
                    onChange={(e) =>
                      setTicketCategory(e.target.value as SupportTicketCategory)
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#0A1120] border border-slate-300 dark:border-white/15 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-sky-400"
                  >
                    <option value="bug">Defect / Bug</option>
                    <option value="feature_request">Enhancement</option>
                    <option value="deployment">Deployment / Server</option>
                    <option value="billing">Billing &amp; Invoice</option>
                    <option value="general">General Inquiry</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="ticket-priority"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Priority
                  </label>
                  <select
                    id="ticket-priority"
                    value={ticketPriority}
                    onChange={(e) =>
                      setTicketPriority(e.target.value as SupportTicketPriority)
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#0A1120] border border-slate-300 dark:border-white/15 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-sky-400"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ticket-project"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Related Project
                </label>
                {projects.length > 0 ? (
                  <select
                    id="ticket-project"
                    value={ticketProject}
                    onChange={(e) => setTicketProject(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#0A1120] border border-slate-300 dark:border-white/15 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-sky-400"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.projectTitle}>
                        {p.projectCode} — {p.projectTitle}
                      </option>
                    ))}
                    <option value="General Engagement">General Engagement</option>
                  </select>
                ) : (
                  <input
                    id="ticket-project"
                    type="text"
                    maxLength={160}
                    value={ticketProject}
                    onChange={(e) => setTicketProject(e.target.value)}
                    placeholder="Project or inquiry name (optional)"
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-[#0A1120] border border-slate-300 dark:border-white/15 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-sky-400"
                  />
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ticket-description"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Details
                </label>
                <textarea
                  id="ticket-description"
                  required
                  rows={4}
                  maxLength={2500}
                  value={ticketDescription}
                  onChange={(e) => setTicketDescription(e.target.value)}
                  placeholder="Share steps to reproduce, desired outcome, or invoice reference number..."
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-[#0A1120] border border-slate-300 dark:border-white/15 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-sky-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setTicketModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingTicket}
                  className="px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {submittingTicket ? 'Submitting...' : 'Submit Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Invoice / Quotation Preview */}
      {previewInvoice && (
        <DocumentPreviewModal
          mode="invoice"
          invoice={previewInvoice}
          settings={DEFAULT_STUDIO_SETTINGS}
          onClose={() => setPreviewInvoice(null)}
        />
      )}
      {previewQuotation && (
        <DocumentPreviewModal
          mode="quotation"
          quotation={previewQuotation}
          settings={DEFAULT_STUDIO_SETTINGS}
          onClose={() => setPreviewQuotation(null)}
        />
      )}
    </main>
  );
}
