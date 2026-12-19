import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Search, X } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { BLOG_POSTS, BlogArticle } from '../data/editorialData';
import { PublicPage } from '../types';

interface BlogsPageProps {
  onNavigatePage: (page: PublicPage) => void;
  onQuickInquire: (title: string, serviceType?: string) => void;
}

const BLOG_CATEGORIES = [
  'All Articles',
  'Engineering',
  'Case Deep-Dives',
  'Automation',
  'Legal & Security',
] as const;

export function BlogsPage({
  onNavigatePage,
  onQuickInquire,
}: BlogsPageProps) {
  const [activeCategory, setActiveCategory] =
    useState<(typeof BLOG_CATEGORIES)[number]>('All Articles');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<BlogArticle | null>(
    null
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredPosts = BLOG_POSTS.filter((post) => {
    const matchesCategory =
      activeCategory === 'All Articles' || post.category === activeCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      post.title.toLowerCase().includes(normalizedQuery) ||
      post.excerpt.toLowerCase().includes(normalizedQuery) ||
      post.author.toLowerCase().includes(normalizedQuery) ||
      post.category.toLowerCase().includes(normalizedQuery)
    );
  });

  const featuredPost =
    activeCategory === 'All Articles' && !normalizedQuery
      ? filteredPosts[0] ?? null
      : null;
  const gridPosts = featuredPost ? filteredPosts.slice(1) : filteredPosts;

  return (
    <main className="bg-[#F6F9FC] text-slate-900 dark:bg-[#060B14] dark:text-slate-100 transition-colors">
      {/* Header */}
      <section className="pt-16 pb-12 border-b border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-3">
            Engineering Journal & Insights
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] max-w-3xl mb-5">
            Practical architecture notes, product deep-dives, and growth playbooks.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            Written directly by our founders in Delhi NCR — covering web
            performance, real-time healthcare & GST platforms, WhatsApp
            automation, and legal IP protection for modern businesses.
          </p>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="py-12 bg-[#F6F9FC] dark:bg-[#060B14]">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10">
            <div
              role="tablist"
              aria-label="Filter articles by topic"
              className="flex items-center gap-1 p-1 bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-lg overflow-x-auto max-w-full"
            >
              {BLOG_CATEGORIES.map((category) => {
                const active = activeCategory === category;
                return (
                  <button
                    key={category}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setActiveCategory(category)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#0B2A52] dark:bg-sky-400 text-white dark:text-slate-950 font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                aria-label="Search blog articles"
                className="w-full pl-10 pr-4 py-2 text-sm bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/15 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/25 focus:border-blue-600 dark:focus:border-sky-400"
              />
            </div>
          </div>

          {/* Featured Lead Article */}
          {featuredPost && (
            <article className="mb-10 bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto bg-slate-100 dark:bg-[#162238] border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-white/10">
                <ResilientImage
                  src={featuredPost.image}
                  alt={featuredPost.imageAlt}
                  fallbackTitle={featuredPost.category}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
                    <span className="font-medium text-blue-700 dark:text-sky-400">
                      Featured · {featuredPost.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredPost.publishedDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredPost.readTime}</span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white leading-tight [text-wrap:balance] mb-4">
                    {featuredPost.title}
                  </h2>

                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                    {featuredPost.excerpt}
                  </p>
                </div>

                <div className="pt-5 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    By{' '}
                    <span className="font-medium text-slate-900 dark:text-white">
                      {featuredPost.author}
                    </span>{' '}
                    · {featuredPost.authorRole}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(featuredPost)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-sky-400 hover:text-blue-900 dark:hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Read Full Article
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          )}

          {/* Article Grid */}
          {gridPosts.length === 0 ? (
            <div className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-12 text-center">
              <p className="text-base font-medium text-slate-900 dark:text-white mb-2">
                No matching articles found
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                Try switching categories or clearing your search filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All Articles');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {gridPosts.map((post) => (
                <article
                  key={post.id}
                  className="group bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25 rounded-xl overflow-hidden flex flex-col transition-colors"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-[#162238] border-b border-slate-200 dark:border-white/10">
                    <ResilientImage
                      src={post.image}
                      alt={post.imageAlt}
                      fallbackTitle={post.category}
                      className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                    />
                  </div>

                  <div className="p-6 sm:p-7 flex flex-col flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2.5">
                      <span className="font-medium text-blue-700 dark:text-sky-400">
                        {post.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{post.publishedDate}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.readTime}</span>
                    </div>

                    <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white leading-snug mb-3">
                      {post.title}
                    </h3>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6 flex-1">
                      {post.excerpt}
                    </p>

                    <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-4">
                      <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {post.author}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedArticle(post)}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-sky-400 hover:text-blue-900 dark:hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Read Article
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bottom Engineering Consultation CTA */}
      <section className="py-16 bg-slate-100/75 dark:bg-[#0A1120] border-t border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white tracking-tight mb-2">
              Want us to audit your website speed or software architecture?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Schedule a 30-minute technical review with Rahul Mishra and
              Vaibhaw Mishra — clear recommendations, zero sales fluff.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigatePage('contact')}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
          >
            Request Technical Audit
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Full Article Reader Modal */}
      {selectedArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="blog-reader-title"
          className="fixed inset-0 z-50 bg-slate-950/65 dark:bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/15 rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto my-auto text-slate-900 dark:text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white dark:bg-[#0F182B] border-b border-slate-200 dark:border-white/10 px-6 py-4 flex items-center justify-between gap-4">
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {selectedArticle.category} · {selectedArticle.publishedDate} ·{' '}
                {selectedArticle.readTime}
              </div>
              <button
                type="button"
                aria-label="Close article reader"
                onClick={() => setSelectedArticle(null)}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <article className="p-6 sm:p-8 space-y-6">
              <div>
                <h2
                  id="blog-reader-title"
                  className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white leading-tight [text-wrap:balance] mb-3"
                >
                  {selectedArticle.title}
                </h2>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Written by{' '}
                  <span className="font-medium text-slate-900 dark:text-white">
                    {selectedArticle.author}
                  </span>{' '}
                  — {selectedArticle.authorRole}
                </div>
              </div>

              <div className="aspect-[16/9] rounded-lg overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#162238]">
                <ResilientImage
                  src={selectedArticle.image}
                  alt={selectedArticle.imageAlt}
                  fallbackTitle={selectedArticle.category}
                />
              </div>

              <div className="bg-slate-50 dark:bg-[#060B14] border border-slate-200 dark:border-white/10 rounded-lg p-5">
                <h3 className="font-display text-sm font-semibold text-slate-950 dark:text-white mb-3">
                  Key Engineering Takeaways
                </h3>
                <ul className="space-y-2">
                  {selectedArticle.keyTakeaways.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                    >
                      <Check className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-6">
                {selectedArticle.sections.map((sec) => (
                  <section key={sec.heading} className="space-y-3">
                    <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                      {sec.heading}
                    </h3>
                    {sec.paragraphs.map((para, idx) => (
                      <p
                        key={idx}
                        className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                      >
                        {para}
                      </p>
                    ))}
                  </section>
                ))}
              </div>

              <div className="pt-5 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Planning a similar initiative for your business?
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const title = selectedArticle.title;
                    const service = selectedArticle.relatedService;
                    setSelectedArticle(null);
                    onQuickInquire(`Article Inquiry: ${title}`, service);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Discuss with Founders
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          </div>
        </div>
      )}
    </main>
  );
}
