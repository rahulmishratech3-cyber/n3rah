import { FormEvent, useMemo, useState } from 'react';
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
  DownloadCloud,
  EyeOff,
  MessageSquareQuote,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { TESTIMONIALS } from '../../data/studioData';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import {
  formatTimestampDate,
  TestimonialRecord,
  TestimonialStatus,
} from '../../types';

interface TestimonialsModuleProps {
  testimonials: TestimonialRecord[];
}

const STATUS_BADGE: Record<
  TestimonialStatus,
  { label: string; classes: string }
> = {
  pending: {
    label: 'Pending Review',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  approved: {
    label: 'Live on Site',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  hidden: {
    label: 'Hidden',
    classes: 'bg-slate-200 text-slate-700 border-slate-300',
  },
};

export function TestimonialsModule({ testimonials }: TestimonialsModuleProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | TestimonialStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [outcome, setOutcome] = useState('');
  const [quote, setQuote] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [status, setStatus] = useState<TestimonialStatus>('approved');
  const [isFeatured, setIsFeatured] = useState(false);
  const [displayOrder, setDisplayOrder] = useState<number>(10);

  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState('');

  const showFeedback = (msg: string) => {
    setFeedbackBanner(msg);
    window.setTimeout(() => {
      setFeedbackBanner((prev) => (prev === msg ? '' : prev));
    }, 3500);
  };

  const openNewModal = () => {
    setEditingId(null);
    setAuthor('');
    setRole('');
    setCompany('');
    setProjectTitle('');
    setOutcome('');
    setQuote('');
    setRating(5);
    setStatus('approved');
    setIsFeatured(false);
    setDisplayOrder((testimonials.length + 1) * 10);
    setFormError('');
    setEditorOpen(true);
  };

  const openEditModal = (item: TestimonialRecord) => {
    setEditingId(item.id);
    setAuthor(item.author);
    setRole(item.role);
    setCompany(item.company);
    setProjectTitle(item.projectTitle);
    setOutcome(item.outcome);
    setQuote(item.quote);
    setRating(item.rating);
    setStatus(item.status);
    setIsFeatured(item.isFeatured);
    setDisplayOrder(Number.isFinite(item.displayOrder) ? item.displayOrder : 10);
    setFormError('');
    setEditorOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanAuthor = author.trim().slice(0, 100);
    const cleanRole = role.trim().slice(0, 100);
    const cleanCompany = company.trim().slice(0, 120);
    const cleanProjectTitle = projectTitle.trim().slice(0, 140);
    const cleanOutcome = outcome.trim().slice(0, 120);
    const cleanQuote = quote.trim().slice(0, 1200);
    const safeRating = Math.max(1, Math.min(5, Math.round(Number(rating) || 5)));
    const safeOrder = Math.max(0, Math.min(999, Math.round(Number(displayOrder) || 0)));

    if (cleanAuthor.length < 2) {
      setFormError('Please enter the client name (at least 2 characters).');
      return;
    }
    if (cleanQuote.length < 10) {
      setFormError('Please enter the review quote (at least 10 characters).');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, 'testimonials', editingId), {
          author: cleanAuthor,
          role: cleanRole,
          company: cleanCompany,
          projectTitle: cleanProjectTitle,
          outcome: cleanOutcome,
          quote: cleanQuote,
          rating: safeRating,
          status,
          isFeatured,
          displayOrder: safeOrder,
          updatedAt: serverTimestamp(),
        });
        showFeedback(`Updated review from ${cleanAuthor}.`);
      } else {
        await addDoc(collection(db, 'testimonials'), {
          author: cleanAuthor,
          role: cleanRole,
          company: cleanCompany,
          projectTitle: cleanProjectTitle,
          outcome: cleanOutcome,
          quote: cleanQuote,
          rating: safeRating,
          status,
          isFeatured,
          displayOrder: safeOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showFeedback(`Added review from ${cleanAuthor}.`);
      }
      setEditorOpen(false);
    } catch (err) {
      handleFirestoreError(
        err,
        editingId ? OperationType.UPDATE : OperationType.CREATE,
        editingId ? `testimonials/${editingId}` : 'testimonials'
      );
      setFormError('Could not save this review. Please check fields and retry.');
    } finally {
      setSaving(false);
    }
  };

  const handleSetStatus = async (
    item: TestimonialRecord,
    nextStatus: TestimonialStatus
  ) => {
    setBusyId(item.id);
    try {
      await updateDoc(doc(db, 'testimonials', item.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      showFeedback(
        nextStatus === 'approved'
          ? `Approved review from ${item.author} — now live on Home page.`
          : nextStatus === 'hidden'
          ? `Hidden review from ${item.author}.`
          : `Moved review from ${item.author} back to Pending.`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `testimonials/${item.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleFeatured = async (item: TestimonialRecord) => {
    setBusyId(item.id);
    try {
      await updateDoc(doc(db, 'testimonials', item.id), {
        isFeatured: !item.isFeatured,
        updatedAt: serverTimestamp(),
      });
      showFeedback(
        !item.isFeatured
          ? `Pinned ${item.author}'s review to the front of the carousel.`
          : `Unpinned ${item.author}'s review.`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `testimonials/${item.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: TestimonialRecord) => {
    try {
      await deleteDoc(doc(db, 'testimonials', item.id));
      setConfirmDeleteId(null);
      showFeedback(`Deleted review from ${item.author}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `testimonials/${item.id}`);
    }
  };

  const handleImportDefaults = async () => {
    if (seeding) return;
    setSeeding(true);
    try {
      const existingAuthors = new Set(
        testimonials.map((t) => t.author.trim().toLowerCase())
      );
      let imported = 0;
      for (let i = 0; i < TESTIMONIALS.length; i++) {
        const preset = TESTIMONIALS[i];
        if (existingAuthors.has(preset.author.trim().toLowerCase())) continue;

        await addDoc(collection(db, 'testimonials'), {
          author: preset.author.slice(0, 100),
          role: preset.role.slice(0, 100),
          company: preset.company.slice(0, 120),
          projectTitle: 'Custom Web Platform',
          outcome: preset.outcome.slice(0, 120),
          quote: preset.quote.slice(0, 1200),
          rating: 5,
          status: 'approved',
          isFeatured: i === 0,
          displayOrder: (i + 1) * 10,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        imported++;
      }
      showFeedback(
        imported > 0
          ? `Imported ${imported} default client reviews into Firestore.`
          : 'All default reviews are already saved.'
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'testimonials');
    } finally {
      setSeeding(false);
    }
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...testimonials]
      .sort((a, b) => {
        if (a.status === 'pending' && b.status !== 'pending') return -1;
        if (a.status !== 'pending' && b.status === 'pending') return 1;
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        return (a.displayOrder ?? 999) - (b.displayOrder ?? 999);
      })
      .filter((item) => {
        if (statusFilter !== 'all' && item.status !== statusFilter) return false;
        if (!q) return true;
        return (
          item.author.toLowerCase().includes(q) ||
          item.company.toLowerCase().includes(q) ||
          item.projectTitle.toLowerCase().includes(q) ||
          item.quote.toLowerCase().includes(q)
        );
      });
  }, [testimonials, statusFilter, searchQuery]);

  const pendingCount = testimonials.filter((t) => t.status === 'pending').length;
  const approvedCount = testimonials.filter((t) => t.status === 'approved').length;
  const featuredCount = testimonials.filter((t) => t.isFeatured && t.status === 'approved').length;
  const avgRating =
    approvedCount > 0
      ? (
          testimonials
            .filter((t) => t.status === 'approved')
            .reduce((sum, t) => sum + (t.rating || 5), 0) / approvedCount
        ).toFixed(1)
      : '5.0';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-950 tracking-tight">
            Client Reviews & Testimonials
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Moderate reviews submitted from the public Home page form, pin top
            stories first, or add new testimonials manually.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {testimonials.length === 0 && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleImportDefaults}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <DownloadCloud className="w-4 h-4" />
              {seeding ? 'Importing...' : 'Import 3 Default Reviews'}
            </button>
          )}
          <button
            type="button"
            onClick={openNewModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B2A52] hover:bg-blue-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Review
          </button>
        </div>
      </div>

      {feedbackBanner && (
        <div className="flex items-center gap-2 px-4 py-3 text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedbackBanner}</span>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Pending Moderation</div>
          <div className="font-mono text-2xl font-bold text-amber-600 mt-1 tabular-nums">
            {pendingCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Awaiting approval
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Published Live</div>
          <div className="font-mono text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
            {approvedCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Visible in carousel
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Featured First</div>
          <div className="font-mono text-2xl font-bold text-blue-700 mt-1 tabular-nums">
            {featuredCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Shown at front of strip
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Average Rating</div>
          <div className="font-mono text-2xl font-bold text-slate-950 mt-1 tabular-nums">
            {avgRating} / 5
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Across approved reviews
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'pending', 'approved', 'hidden'] as const).map((tab) => {
            const active = statusFilter === tab;
            const label =
              tab === 'all'
                ? `All (${testimonials.length})`
                : tab === 'pending'
                ? `Pending (${pendingCount})`
                : tab === 'approved'
                ? `Approved (${approvedCount})`
                : `Hidden (${testimonials.filter((t) => t.status === 'hidden').length})`;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B2A52] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search author, company, or quote..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      {/* Reviews List */}
      {testimonials.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 mx-auto flex items-center justify-center">
            <MessageSquareQuote className="w-6 h-6" />
          </div>
          <div className="max-w-lg mx-auto space-y-1.5">
            <h2 className="font-display text-lg font-semibold text-slate-950">
              No reviews saved in Firestore yet
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              The public carousel currently shows your 3 baseline client
              stories. New submissions from the Home page form land here for
              approval, or you can import the 3 defaults to edit them directly.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={openNewModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0B2A52] hover:bg-blue-900 rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add First Review
            </button>
            <button
              type="button"
              disabled={seeding}
              onClick={handleImportDefaults}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg cursor-pointer disabled:opacity-60"
            >
              <DownloadCloud className="w-4 h-4" />
              {seeding ? 'Importing...' : 'Import 3 Default Reviews'}
            </button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
          No reviews match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const badge = STATUS_BADGE[item.status] || STATUS_BADGE.pending;
            const busy = busyId === item.id;
            return (
              <article
                key={item.id}
                className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-4 ${
                  item.status === 'pending'
                    ? 'border-amber-300 ring-1 ring-amber-100'
                    : 'border-slate-200'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display text-base font-semibold text-slate-950">
                          {item.author}
                        </h3>
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded border ${badge.classes}`}
                        >
                          {badge.label}
                        </span>
                        {item.isFeatured && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                            <Sparkles className="w-3 h-3" />
                            Featured
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        {[item.role, item.company].filter(Boolean).join(', ') ||
                          'Client'}
                        {item.projectTitle ? ` · ${item.projectTitle}` : ''}
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < item.rating
                              ? 'text-amber-500 fill-amber-500'
                              : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <blockquote className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 border border-slate-200/80 rounded-lg p-3">
                    “{item.quote}”
                  </blockquote>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>
                      {item.outcome ? (
                        <>
                          Outcome:{' '}
                          <span className="font-medium text-blue-700">
                            {item.outcome}
                          </span>
                        </>
                      ) : (
                        'No outcome tag'
                      )}
                    </span>
                    <span className="font-mono">
                      Order #{item.displayOrder} · {formatTimestampDate(item.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.status !== 'approved' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleSetStatus(item, 'approved')}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md cursor-pointer disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve Live
                      </button>
                    )}
                    {item.status === 'approved' && (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleToggleFeatured(item)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer disabled:opacity-50 ${
                            item.isFeatured
                              ? 'bg-blue-50 text-blue-800 border border-blue-200'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          {item.isFeatured ? 'Pinned' : 'Pin First'}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleSetStatus(item, 'hidden')}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer disabled:opacity-50"
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                          Hide
                        </button>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>

                    {confirmDeleteId === item.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 text-xs text-slate-600 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="testimonial-modal-title"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <h2
                  id="testimonial-modal-title"
                  className="font-display text-lg font-bold text-slate-950"
                >
                  {editingId ? 'Edit Client Review' : 'Add Client Review'}
                </h2>
                <p className="text-xs text-slate-500">
                  Approved reviews appear immediately in the Home page carousel.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {formError && (
                <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g., Sunil Kumar"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Role / Title
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g., Director"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Company
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g., Rahul Foam Company"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Project Built
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    placeholder="e.g., B2B Website & Catalog"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Key Result Tag
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={outcome}
                    onChange={(e) => setOutcome(e.target.value)}
                    placeholder="e.g., 2x faster inquiries"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Rating (1–5)
                  </label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Star{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Quote / Feedback *
                </label>
                <textarea
                  required
                  rows={4}
                  maxLength={1200}
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder="Write the client review quote..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Visibility Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TestimonialStatus)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                  >
                    <option value="approved">Approved (Live on Site)</option>
                    <option value="pending">Pending Review</option>
                    <option value="hidden">Hidden</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                Pin this review to the front of the carousel
              </label>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#0B2A52] hover:bg-blue-900 rounded-lg cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Save Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
