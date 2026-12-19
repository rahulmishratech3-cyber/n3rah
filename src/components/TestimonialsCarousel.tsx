import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MessageSquarePlus,
  Star,
  X,
} from 'lucide-react';
import { TESTIMONIALS } from '../data/studioData';
import { db } from '../firebase';
import { TestimonialRecord } from '../types';

interface DisplayReview {
  id: string;
  author: string;
  role: string;
  company: string;
  projectTitle: string;
  outcome: string;
  quote: string;
  rating: number;
}

const DEFAULT_REVIEWS: DisplayReview[] = TESTIMONIALS.map((t) => ({
  id: t.id,
  author: t.author,
  role: t.role,
  company: t.company,
  projectTitle: 'Custom Web Platform',
  outcome: t.outcome,
  quote: t.quote,
  rating: 5,
}));

export function TestimonialsCarousel() {
  const [reviews, setReviews] = useState<DisplayReview[]>(DEFAULT_REVIEWS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [formOpen, setFormOpen] = useState(false);

  // Review submission form state
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [outcome, setOutcome] = useState('');
  const [quote, setQuote] = useState('');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    const approvedQuery = query(
      collection(db, 'testimonials'),
      where('status', '==', 'approved'),
      limit(30)
    );

    getDocs(approvedQuery)
      .then((snap) => {
        if (!active) return;
        const rows = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<TestimonialRecord, 'id'>),
          }))
          .sort((a, b) => {
            if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
            return (a.displayOrder ?? 999) - (b.displayOrder ?? 999);
          });

        if (rows.length > 0) {
          const fsMapped: DisplayReview[] = rows.map((r) => ({
            id: r.id,
            author: r.author,
            role: r.role,
            company: r.company,
            projectTitle: r.projectTitle,
            outcome: r.outcome,
            quote: r.quote,
            rating: r.rating,
          }));
          const seenAuthors = new Set(
            fsMapped.map((r) => r.author.trim().toLowerCase())
          );
          const merged = [
            ...fsMapped,
            ...DEFAULT_REVIEWS.filter(
              (d) => !seenAuthors.has(d.author.trim().toLowerCase())
            ),
          ];
          setReviews(merged);
        }
      })
      .catch(() => {
        // Keep baseline verified testimonials on offline/network error
      });

    return () => {
      active = false;
    };
  }, []);

  const total = reviews.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return '5.0';
    const sum = reviews.reduce((acc, r) => acc + (r.rating || 5), 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  // Subtle auto-advance pauses when user opens the review form
  useEffect(() => {
    if (formOpen || total <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [formOpen, total]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmittedSuccess(false);

    const cleanAuthor = author.trim().slice(0, 100);
    const cleanRole = role.trim().slice(0, 100);
    const cleanCompany = company.trim().slice(0, 120);
    const cleanProject = projectTitle.trim().slice(0, 140);
    const cleanOutcome = outcome.trim().slice(0, 120);
    const cleanQuote = quote.trim().slice(0, 1200);
    const safeRating = Math.max(1, Math.min(5, Math.round(rating)));

    if (cleanAuthor.length < 2) {
      setSubmitError('Please enter your name.');
      return;
    }
    if (cleanQuote.length < 10) {
      setSubmitError('Please share at least a short sentence about your experience.');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'testimonials'), {
        author: cleanAuthor,
        role: cleanRole,
        company: cleanCompany,
        projectTitle: cleanProject,
        outcome: cleanOutcome,
        quote: cleanQuote,
        rating: safeRating,
        status: 'pending',
        isFeatured: false,
        displayOrder: 100,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setSubmittedSuccess(true);
      setAuthor('');
      setRole('');
      setCompany('');
      setProjectTitle('');
      setOutcome('');
      setQuote('');
      setRating(5);
    } catch {
      setSubmitError(
        'Could not send your review right now. Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const activeReview = reviews[safeIndex];

  return (
    <section
      id="testimonials"
      className="py-20 sm:py-24 bg-slate-100/75 dark:bg-[#0A1120] border-t border-slate-200 dark:border-white/10"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Header row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-2">
              Client Stories
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
              What business owners say after working with us.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-3">
              Rated <span className="font-mono font-semibold text-slate-950 dark:text-white tabular-nums">{avgRating}/5</span> across{' '}
              <span className="font-mono tabular-nums">{reviews.length}</span> verified client reviews.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setFormOpen((prev) => !prev);
                setSubmittedSuccess(false);
                setSubmitError('');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-white bg-white dark:bg-[#0F182B] hover:bg-slate-50 dark:hover:bg-white/10 border border-slate-300 dark:border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {formOpen ? (
                <>
                  <X className="w-4 h-4" />
                  Close Form
                </>
              ) : (
                <>
                  <MessageSquarePlus className="w-4 h-4 text-blue-700 dark:text-sky-400" />
                  Write a Review
                </>
              )}
            </button>
          </div>
        </div>

        {/* Carousel Showcase */}
        {activeReview && (
          <div className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-2xl p-8 sm:p-12">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div
                className="flex items-center gap-1"
                aria-label={`${activeReview.rating} out of 5 stars`}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < activeReview.rating
                        ? 'text-amber-500 fill-amber-500'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                ))}
                {activeReview.outcome && (
                  <span className="ml-3 text-xs font-medium text-blue-700 dark:text-sky-400">
                    {activeReview.outcome}
                  </span>
                )}
              </div>

              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                {String(safeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </div>
            </div>

            <blockquote className="text-lg sm:text-2xl font-display font-medium text-slate-900 dark:text-white leading-snug max-w-4xl mb-8">
              “{activeReview.quote}”
            </blockquote>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-6 border-t border-slate-200 dark:border-white/10">
              <div>
                <div className="font-display text-base font-semibold text-slate-950 dark:text-white">
                  {activeReview.author}
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                  {[activeReview.role, activeReview.company].filter(Boolean).join(', ')}
                  {activeReview.projectTitle ? ` · ${activeReview.projectTitle}` : ''}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="flex items-center gap-1.5 mr-2">
                  {reviews.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Show review from ${item.author}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === safeIndex
                          ? 'w-6 bg-[#0B2A52] dark:bg-sky-400'
                          : 'w-2 bg-slate-300 dark:bg-white/20 hover:bg-slate-400 dark:hover:bg-white/40'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous review"
                  className="w-10 h-10 rounded-lg border border-slate-300 dark:border-white/15 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next review"
                  className="w-10 h-10 rounded-lg border border-slate-300 dark:border-white/15 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Quick Review Preview Strip */}
        {reviews.length > 1 && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {reviews.slice(0, 3).map((item, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-white dark:bg-[#0F182B] border-blue-600 dark:border-sky-400'
                      : 'bg-white/60 dark:bg-[#0F182B]/50 border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25'
                  }`}
                >
                  <div className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                    {item.author}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {item.company || item.role || 'Client'}
                  </div>
                  <div className="text-xs text-blue-700 dark:text-sky-400 mt-2 truncate">
                    {item.outcome || item.quote.slice(0, 48)}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Public Review Submission Form */}
        {formOpen && (
          <div className="mt-8 bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-2xl p-6 sm:p-8">
            <div className="max-w-2xl mb-6">
              <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                Share your experience with N3Rah Tech
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Worked with our team recently? Leave an honest review below. Our
                founders verify and publish every submission from the admin
                panel before it goes live.
              </p>
            </div>

            {submittedSuccess ? (
              <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 text-sm text-emerald-900 dark:text-emerald-200">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">Thank you for your review.</div>
                  <p className="text-xs mt-1 text-emerald-800 dark:text-emerald-300">
                    Your feedback has been received and queued for review. Once
                    approved by the N3Rah Tech team, it will appear in the
                    testimonials carousel.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                {submitError && (
                  <div className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 rounded-lg p-3">
                    {submitError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Your Rating
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        aria-label={`Rate ${value} out of 5 stars`}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            value <= rating
                              ? 'text-amber-500 fill-amber-500'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
                      {rating}.0 / 5.0
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="e.g., Rohan Gupta"
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-[#060B14] border border-slate-300 dark:border-white/15 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-600 dark:focus:border-sky-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Role
                    </label>
                    <input
                      type="text"
                      maxLength={100}
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="e.g., Founder / Director"
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-[#060B14] border border-slate-300 dark:border-white/15 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-600 dark:focus:border-sky-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Company
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g., Gupta Logistics"
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-[#060B14] border border-slate-300 dark:border-white/15 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-600 dark:focus:border-sky-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      What did we build together?
                    </label>
                    <input
                      type="text"
                      maxLength={140}
                      value={projectTitle}
                      onChange={(e) => setProjectTitle(e.target.value)}
                      placeholder="e.g., Business Website, Billing Portal"
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-[#060B14] border border-slate-300 dark:border-white/15 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-600 dark:focus:border-sky-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Key Result (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={outcome}
                      onChange={(e) => setOutcome(e.target.value)}
                      placeholder="e.g., Delivered in 2 weeks, more calls"
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-[#060B14] border border-slate-300 dark:border-white/15 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-600 dark:focus:border-sky-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Your Review *
                  </label>
                  <textarea
                    required
                    rows={3}
                    maxLength={1200}
                    value={quote}
                    onChange={(e) => setQuote(e.target.value)}
                    placeholder="Share what it was like working with Rahul, Vaibhaw, and the team..."
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-[#060B14] border border-slate-300 dark:border-white/15 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-600 dark:focus:border-sky-400"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Reviews are moderated by N3Rah Tech before publishing.
                  </span>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setFormOpen(false)}
                      className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-white/15 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2 text-xs font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {submitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
