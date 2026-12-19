import { FormEvent, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  CheckCircle2,
  FolderKanban,
  LifeBuoy,
  Pencil,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../../firebase';
import {
  ClientProjectRecord,
  ClientProjectStatus,
  formatTimestampDateTime,
  LeadRecord,
  MilestoneStatus,
  ProjectMilestone,
  SupportTicketPriority,
  SupportTicketRecord,
  SupportTicketStatus,
} from '../../types';

interface ClientDeliveryModuleProps {
  projects: ClientProjectRecord[];
  tickets: SupportTicketRecord[];
  leads: LeadRecord[];
}

type SubView = 'projects' | 'tickets';

const EMPTY_MILESTONE = (idx: number): ProjectMilestone => ({
  id: `ms_${Date.now()}_${idx}`,
  title: '',
  dueDate: '',
  status: 'upcoming',
  deliverable: '',
});

function computeProgress(milestones: ProjectMilestone[]): number {
  if (!milestones.length) return 0;
  const score = milestones.reduce((acc, m) => {
    if (m.status === 'completed') return acc + 1;
    if (m.status === 'in_progress') return acc + 0.5;
    return acc;
  }, 0);
  return Math.round((score / milestones.length) * 100);
}

export function ClientDeliveryModule({
  projects,
  tickets,
  leads,
}: ClientDeliveryModuleProps) {
  const [subView, setSubView] = useState<SubView>('projects');

  // Project editor modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [projectCode, setProjectCode] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [leadId, setLeadId] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [serviceType, setServiceType] = useState('Custom SaaS MVP / Portal');
  const [status, setStatus] = useState<ClientProjectStatus>('in_progress');
  const [targetLaunchDate, setTargetLaunchDate] = useState('');
  const [stagingUrl, setStagingUrl] = useState('');
  const [repositoryUrl, setRepositoryUrl] = useState('');
  const [leadEngineer, setLeadEngineer] = useState('Rahul Mishra');
  const [summary, setSummary] = useState('');
  const [milestones, setMilestones] = useState<ProjectMilestone[]>([]);
  const [formError, setFormError] = useState('');
  const [savingProject, setSavingProject] = useState(false);

  // Ticket response state (keyed by ticket id)
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [statusDrafts, setStatusDrafts] = useState<
    Record<string, SupportTicketStatus>
  >({});
  const [priorityDrafts, setPriorityDrafts] = useState<
    Record<string, SupportTicketPriority>
  >({});
  const [savingTicketId, setSavingTicketId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openNewProject = () => {
    const year = new Date().getFullYear();
    setEditingId(null);
    setProjectCode(`PRJ-${year}-${String(projects.length + 1).padStart(3, '0')}`);
    setProjectTitle('');
    setLeadId('');
    setClientName('');
    setClientEmail('');
    setClientCompany('');
    setServiceType('Custom SaaS MVP / Portal');
    setStatus('discovery');
    setTargetLaunchDate(
      new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
    );
    setStagingUrl('');
    setRepositoryUrl('');
    setLeadEngineer('Rahul Mishra');
    setSummary('');
    setMilestones([
      {
        id: 'ms_1',
        title: 'Architecture & Technical Spec Sign-off',
        dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        status: 'in_progress',
        deliverable: 'Database schema, API contracts, and UI wireframes',
      },
      {
        id: 'ms_2',
        title: 'Core Build & Staging Deployment',
        dueDate: new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10),
        status: 'upcoming',
        deliverable: 'Functional staging preview URL for client QA review',
      },
      {
        id: 'ms_3',
        title: 'Production Launch & Repository Handover',
        dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        status: 'upcoming',
        deliverable: 'DNS cutover, SSL hardening, and full IP transfer',
      },
    ]);
    setFormError('');
    setEditorOpen(true);
  };

  const openEditProject = (proj: ClientProjectRecord) => {
    setEditingId(proj.id);
    setProjectCode(proj.projectCode);
    setProjectTitle(proj.projectTitle);
    setLeadId(proj.leadId || '');
    setClientName(proj.clientName);
    setClientEmail(proj.clientEmail);
    setClientCompany(proj.clientCompany || '');
    setServiceType(proj.serviceType);
    setStatus(proj.status);
    setTargetLaunchDate(proj.targetLaunchDate || '');
    setStagingUrl(proj.stagingUrl || '');
    setRepositoryUrl(proj.repositoryUrl || '');
    setLeadEngineer(proj.leadEngineer || 'Rahul Mishra');
    setSummary(proj.summary || '');
    setMilestones(
      proj.milestones?.length ? proj.milestones : [EMPTY_MILESTONE(1)]
    );
    setFormError('');
    setEditorOpen(true);
  };

  const handleSelectLead = (selectedId: string) => {
    setLeadId(selectedId);
    const found = leads.find((l) => l.id === selectedId);
    if (found) {
      setClientName(found.name);
      setClientEmail(found.email.trim().toLowerCase());
      setClientCompany(found.company || '');
      if (found.serviceType) setServiceType(found.serviceType);
    }
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    const cleanCode = projectCode.trim().toUpperCase();
    const cleanTitle = projectTitle.trim();
    const cleanName = clientName.trim();
    const cleanEmail = clientEmail.trim().toLowerCase();

    if (!/^[A-Z0-9-]+$/.test(cleanCode) || cleanCode.length < 3) {
      setFormError(
        'Project code must be 3–40 uppercase letters, digits, or hyphens (e.g., PRJ-2026-001).'
      );
      return;
    }
    if (cleanTitle.length < 2 || cleanName.length < 2 || cleanEmail.length < 5) {
      setFormError('Project title, client name, and client email are required.');
      return;
    }

    const cleanedMilestones = milestones
      .filter((m) => m.title.trim().length >= 2)
      .slice(0, 12)
      .map((m, idx) => ({
        id: (m.id || `ms_${idx + 1}`).slice(0, 40),
        title: m.title.trim().slice(0, 140),
        dueDate: (m.dueDate || '').trim().slice(0, 40),
        status: m.status,
        deliverable: (m.deliverable || '').trim().slice(0, 400),
      }));

    if (cleanedMilestones.length === 0) {
      setFormError('Add at least one delivery milestone with a title.');
      return;
    }

    setFormError('');
    setSavingProject(true);
    const progressPercent = computeProgress(cleanedMilestones);

    try {
      if (editingId) {
        await updateDoc(doc(db, 'client_projects', editingId), {
          projectCode: cleanCode.slice(0, 40),
          projectTitle: cleanTitle.slice(0, 160),
          clientName: cleanName.slice(0, 120),
          clientEmail: cleanEmail.slice(0, 160),
          clientCompany: clientCompany.trim().slice(0, 120),
          leadId: leadId.slice(0, 128),
          serviceType: serviceType.trim().slice(0, 100),
          status,
          progressPercent,
          targetLaunchDate: targetLaunchDate.trim().slice(0, 40),
          stagingUrl: stagingUrl.trim().slice(0, 240),
          repositoryUrl: repositoryUrl.trim().slice(0, 240),
          leadEngineer: leadEngineer.trim().slice(0, 80),
          summary: summary.trim().slice(0, 1200),
          milestones: cleanedMilestones,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'client_projects'), {
          projectCode: cleanCode.slice(0, 40),
          projectTitle: cleanTitle.slice(0, 160),
          clientName: cleanName.slice(0, 120),
          clientEmail: cleanEmail.slice(0, 160),
          clientCompany: clientCompany.trim().slice(0, 120),
          leadId: leadId.slice(0, 128),
          serviceType: serviceType.trim().slice(0, 100),
          status,
          progressPercent,
          targetLaunchDate: targetLaunchDate.trim().slice(0, 40),
          stagingUrl: stagingUrl.trim().slice(0, 240),
          repositoryUrl: repositoryUrl.trim().slice(0, 240),
          leadEngineer: leadEngineer.trim().slice(0, 80),
          summary: summary.trim().slice(0, 1200),
          milestones: cleanedMilestones,
          createdBy: auth.currentUser?.uid || 'admin',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setEditorOpen(false);
    } catch (err) {
      handleFirestoreError(
        err,
        editingId ? OperationType.UPDATE : OperationType.CREATE,
        editingId ? `client_projects/${editingId}` : 'client_projects'
      );
    } finally {
      setSavingProject(false);
    }
  };

  const handleToggleMilestoneQuick = async (
    proj: ClientProjectRecord,
    milestoneIndex: number
  ) => {
    const nextMilestones: ProjectMilestone[] = proj.milestones.map((m, idx) => {
      if (idx !== milestoneIndex) return m;
      const nextStatus: MilestoneStatus =
        m.status === 'completed'
          ? 'in_progress'
          : m.status === 'in_progress'
            ? 'completed'
            : 'in_progress';
      return { ...m, status: nextStatus };
    });
    const nextProgress = computeProgress(nextMilestones);
    try {
      await updateDoc(doc(db, 'client_projects', proj.id), {
        status: proj.status,
        progressPercent: nextProgress,
        milestones: nextMilestones,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `client_projects/${proj.id}`
      );
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'client_projects', id));
      setConfirmDeleteId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `client_projects/${id}`);
    }
  };

  const handleSaveTicketReply = async (ticket: SupportTicketRecord) => {
    setSavingTicketId(ticket.id);
    const nextStatus = statusDrafts[ticket.id] ?? ticket.status;
    const nextPriority = priorityDrafts[ticket.id] ?? ticket.priority;
    const nextResponse = (
      replyDrafts[ticket.id] !== undefined
        ? replyDrafts[ticket.id]
        : ticket.adminResponse
    )
      .trim()
      .slice(0, 2500);

    try {
      await updateDoc(doc(db, 'support_tickets', ticket.id), {
        status: nextStatus,
        priority: nextPriority,
        adminResponse: nextResponse,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `support_tickets/${ticket.id}`
      );
    } finally {
      setSavingTicketId(null);
    }
  };

  const openTicketCount = tickets.filter(
    (t) => t.status !== 'resolved' && t.status !== 'closed'
  ).length;

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900">
            Client Portal: Delivery &amp; Support
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Records assigned to a client&apos;s email appear live inside their
            secure <span className="font-mono">/portal</span> workspace.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setSubView('projects')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subView === 'projects'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FolderKanban className="w-3.5 h-3.5" />
              Projects ({projects.length})
            </button>
            <button
              type="button"
              onClick={() => setSubView('tickets')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subView === 'tickets'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LifeBuoy className="w-3.5 h-3.5" />
              Support Tickets ({openTicketCount} open)
            </button>
          </div>

          {subView === 'projects' && (
            <button
              type="button"
              onClick={openNewProject}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New Client Project
            </button>
          )}
        </div>
      </div>

      {/* ==================== PROJECTS SUBVIEW ==================== */}
      {subView === 'projects' && (
        <div className="space-y-4">
          {projects.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
              <FolderKanban className="w-8 h-8 mx-auto text-slate-300" />
              <h2 className="font-display text-sm font-semibold text-slate-900">
                No client delivery projects yet
              </h2>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Create a client project with milestones and assign the
                client&apos;s Google email so they can track progress in the
                Client Portal.
              </p>
              <button
                type="button"
                onClick={openNewProject}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Create First Project
              </button>
            </div>
          ) : (
            projects.map((proj) => (
              <div
                key={proj.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs font-mono text-slate-500">
                      {proj.projectCode} ·{' '}
                      <span className="text-blue-700 font-semibold capitalize">
                        {proj.status.replace('_', ' ')}
                      </span>{' '}
                      · Target: {proj.targetLaunchDate || 'TBD'}
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {proj.projectTitle}
                    </h3>
                    <div className="text-xs text-slate-600">
                      Client: <strong className="font-medium">{proj.clientName}</strong>
                      {proj.clientCompany ? ` (${proj.clientCompany})` : ''} ·{' '}
                      <span className="font-mono">{proj.clientEmail}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-sm font-bold text-blue-700 tabular-nums">
                      {proj.progressPercent}%
                    </span>
                    <button
                      type="button"
                      onClick={() => openEditProject(proj)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    {confirmDeleteId === proj.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(proj.id)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label="Delete project"
                        onClick={() => setConfirmDeleteId(proj.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Quick milestone checklist */}
                <div className="divide-y divide-slate-100 px-5 py-2">
                  {(proj.milestones || []).map((m, idx) => (
                    <div
                      key={m.id || idx}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleMilestoneQuick(proj, idx)}
                        className="flex items-center gap-2.5 text-left min-w-0 group cursor-pointer"
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            m.status === 'completed'
                              ? 'text-emerald-600'
                              : m.status === 'in_progress'
                                ? 'text-blue-600'
                                : 'text-slate-300 group-hover:text-slate-500'
                          }`}
                        />
                        <span
                          className={`font-medium truncate ${
                            m.status === 'completed'
                              ? 'text-slate-500 line-through'
                              : 'text-slate-800'
                          }`}
                        >
                          {m.title}
                        </span>
                      </button>
                      <span className="font-mono text-slate-500 tabular-nums shrink-0">
                        {m.status.replace('_', ' ')} · {m.dueDate || '—'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ==================== SUPPORT TICKETS SUBVIEW ==================== */}
      {subView === 'tickets' && (
        <div className="space-y-4">
          {tickets.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
              <LifeBuoy className="w-8 h-8 mx-auto text-slate-300" />
              <h2 className="font-display text-sm font-semibold text-slate-900">
                No support tickets logged yet
              </h2>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Tickets submitted by verified clients inside <span className="font-mono">/portal</span> appear here for engineering triage and response.
              </p>
            </div>
          ) : (
            tickets.map((ticket) => {
              const currentStatus = statusDrafts[ticket.id] ?? ticket.status;
              const currentPriority =
                priorityDrafts[ticket.id] ?? ticket.priority;
              const currentReply =
                replyDrafts[ticket.id] !== undefined
                  ? replyDrafts[ticket.id]
                  : ticket.adminResponse;

              return (
                <div
                  key={ticket.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-xs font-mono text-slate-500">
                        {ticket.ticketNumber} · {ticket.category.replace('_', ' ')}{' '}
                        · {ticket.projectTitle || 'General'}
                      </div>
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        {ticket.subject}
                      </h3>
                      <div className="text-xs text-slate-600">
                        From <strong>{ticket.clientName}</strong>
                        {ticket.clientCompany ? ` (${ticket.clientCompany})` : ''}{' '}
                        · <span className="font-mono">{ticket.clientEmail}</span>{' '}
                        · {formatTimestampDateTime(ticket.createdAt)}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <select
                        aria-label="Ticket priority"
                        value={currentPriority}
                        onChange={(e) =>
                          setPriorityDrafts((prev) => ({
                            ...prev,
                            [ticket.id]: e.target.value as SupportTicketPriority,
                          }))
                        }
                        className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                      >
                        <option value="low">Low Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="high">High Priority</option>
                        <option value="urgent">Urgent</option>
                      </select>
                      <select
                        aria-label="Ticket status"
                        value={currentStatus}
                        onChange={(e) =>
                          setStatusDrafts((prev) => ({
                            ...prev,
                            [ticket.id]: e.target.value as SupportTicketStatus,
                          }))
                        }
                        className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="waiting_client">Waiting Client</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                  </div>

                  <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3.5 whitespace-pre-line">
                    {ticket.description}
                  </p>

                  <div className="space-y-2">
                    <label
                      htmlFor={`reply-${ticket.id}`}
                      className="block text-xs font-medium text-slate-700"
                    >
                      Studio Response (visible to client in /portal)
                    </label>
                    <textarea
                      id={`reply-${ticket.id}`}
                      rows={3}
                      maxLength={2500}
                      value={currentReply}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [ticket.id]: e.target.value,
                        }))
                      }
                      placeholder="Write engineering update, ETA, or resolution notes..."
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={savingTicketId === ticket.id}
                        onClick={() => handleSaveTicketReply(ticket)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {savingTicketId === ticket.id
                          ? 'Saving...'
                          : 'Update Ticket & Send Response'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ==================== PROJECT EDITOR MODAL ==================== */}
      {editorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit client project' : 'Create client project'}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setEditorOpen(false)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900">
                {editingId ? 'Edit Client Delivery Project' : 'New Client Delivery Project'}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setEditorOpen(false)}
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="p-6 space-y-5">
              {formError && (
                <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
                  {formError}
                </div>
              )}

              {leads.length > 0 && !editingId && (
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Prefill from CRM Lead (optional)
                  </label>
                  <select
                    value={leadId}
                    onChange={(e) => handleSelectLead(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50"
                  >
                    <option value="">— Select registered lead —</option>
                    {leads.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name} ({l.email}) — {l.serviceType}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Project Code
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={projectCode}
                    onChange={(e) => setProjectCode(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Project Title
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    placeholder="e.g., B2B Shipment Portal & WhatsApp Engine"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Client Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Client Google Email (portal login)
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={160}
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Client Company
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={clientCompany}
                    onChange={(e) => setClientCompany(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as ClientProjectStatus)
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  >
                    <option value="discovery">Discovery</option>
                    <option value="in_progress">In Progress</option>
                    <option value="staging_review">Staging Review</option>
                    <option value="launched">Launched</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Lead Engineer
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={leadEngineer}
                    onChange={(e) => setLeadEngineer(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Target Launch Date
                  </label>
                  <input
                    type="date"
                    value={targetLaunchDate}
                    onChange={(e) => setTargetLaunchDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Staging URL (optional)
                  </label>
                  <input
                    type="url"
                    maxLength={240}
                    value={stagingUrl}
                    onChange={(e) => setStagingUrl(e.target.value)}
                    placeholder="https://staging.example.com"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Repository URL (optional)
                  </label>
                  <input
                    type="url"
                    maxLength={240}
                    value={repositoryUrl}
                    onChange={(e) => setRepositoryUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Executive Summary
                </label>
                <textarea
                  rows={2}
                  maxLength={1200}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              {/* Milestones List */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-800">
                    Delivery Milestones ({milestones.length}/12)
                  </h3>
                  {milestones.length < 12 && (
                    <button
                      type="button"
                      onClick={() =>
                        setMilestones((prev) => [
                          ...prev,
                          EMPTY_MILESTONE(prev.length + 1),
                        ])
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Milestone
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {milestones.map((m, idx) => (
                    <div
                      key={m.id || idx}
                      className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                        <input
                          type="text"
                          required
                          maxLength={140}
                          placeholder="Milestone title"
                          value={m.title}
                          onChange={(e) =>
                            setMilestones((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, title: e.target.value }
                                  : item
                              )
                            )
                          }
                          className="sm:col-span-6 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded"
                        />
                        <input
                          type="date"
                          value={m.dueDate}
                          onChange={(e) =>
                            setMilestones((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, dueDate: e.target.value }
                                  : item
                              )
                            )
                          }
                          className="sm:col-span-3 px-2 py-1.5 text-xs font-mono bg-white border border-slate-200 rounded"
                        />
                        <div className="sm:col-span-3 flex items-center gap-1.5">
                          <select
                            value={m.status}
                            onChange={(e) =>
                              setMilestones((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        status: e.target
                                          .value as MilestoneStatus,
                                      }
                                    : item
                                )
                              )
                            }
                            className="flex-1 px-2 py-1.5 text-xs bg-white border border-slate-200 rounded"
                          >
                            <option value="upcoming">Upcoming</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                            <option value="blocked">Blocked</option>
                          </select>
                          {milestones.length > 1 && (
                            <button
                              type="button"
                              aria-label="Remove milestone"
                              onClick={() =>
                                setMilestones((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        type="text"
                        maxLength={400}
                        placeholder="Deliverable notes shown to client..."
                        value={m.deliverable}
                        onChange={(e) =>
                          setMilestones((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, deliverable: e.target.value }
                                : item
                            )
                          )
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProject}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {savingProject
                    ? 'Saving...'
                    : editingId
                      ? 'Save Changes'
                      : 'Publish to Client Portal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
