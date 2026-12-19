import { BLOG_POSTS, STUDIO_TEAM } from '../data/editorialData';
import { HOME_FAQS, SERVICES_FAQS } from '../data/seoContent';
import { getLegalDocument } from '../data/legalDocuments';
import { SERVICES } from '../data/studioData';
import { AppRoute } from '../types';

export interface RouteSeoMeta {
  path: string;
  title: string;
  description: string;
  robots: string;
  ogType?: 'website' | 'article';
}

export function getRouteSeoMeta(route: AppRoute): RouteSeoMeta {
  if (route.view === 'admin') {
    return {
      path: '/admin',
      title: 'Admin Console — N3Rah Tech',
      description: 'Private operations console for N3Rah Tech administrators.',
      robots: 'noindex, nofollow',
    };
  }
  if (route.view === 'portal') {
    return {
      path: '/portal',
      title: 'Client Portal — N3Rah Tech',
      description:
        'Secure client workspace for registered N3Rah Tech leads and clients to track delivery milestones, invoices, and support tickets.',
      robots: 'noindex, nofollow',
    };
  }
  if (route.view === 'legal') {
    const doc = getLegalDocument(route.slug);
    return {
      path: `/legal/${doc.slug}`,
      title: `${doc.shortTitle} — N3Rah Tech`,
      description:
        `Read N3Rah Tech's ${doc.shortTitle} covering contractual protections, DPDP Act 2023 compliance, client IP ownership, and service terms.`,
      robots: 'index, follow',
    };
  }

  switch (route.view) {
    case 'services':
      return {
        path: '/services',
        title: 'Custom Software & Web Services — N3Rah Tech',
        description:
          'Explore bespoke business websites, SaaS MVPs, mobile apps, WhatsApp automation, N3RahRakt, and N3Rah Book engineered in Delhi NCR.',
        robots:
          'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      };
    case 'work':
      return {
        path: '/work',
        title: 'Portfolio & Software Case Studies — N3Rah Tech',
        description:
          'Inspect production builds by N3Rah Tech including N3RahRakt, N3Rah Book, B2B industrial catalogs, and clinical booking platforms.',
        robots:
          'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      };
    case 'pricing':
      return {
        path: '/pricing',
        title: 'Software Cost Estimator & Pricing — N3Rah Tech',
        description:
          'Estimate custom website, SaaS MVP, or mobile app development investment in INR or USD with transparent milestone pricing from N3Rah Tech.',
        robots:
          'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      };
    case 'blogs':
      return {
        path: '/blogs',
        title: 'Engineering Blog & SEO Guides — N3Rah Tech',
        description:
          'Read founder-authored engineering guides on Core Web Vitals, Technical SEO, SaaS costs in India, WhatsApp APIs, and DPDP Act 2023.',
        robots:
          'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      };
    case 'team':
      return {
        path: '/team',
        title: 'Founders & Engineering Team — N3Rah Tech',
        description:
          'Meet co-founders Rahul Mishra and Vaibhaw Mishra and the specialized full-stack, security, and QA engineering pods at N3Rah Tech.',
        robots:
          'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      };
    case 'nfc-card':
      return {
        path: '/nfc-card',
        title: 'Executive Team NFC Cards — N3Rah Tech',
        description:
          'Official tap-to-connect digital NFC profiles and vCard downloads for N3Rah Tech co-founders and engineering leads in Delhi NCR.',
        robots:
          'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      };
    case 'showcase-3d':
      return {
        path: '/showcase-3d',
        title: 'Interactive 3D NFC Titanium Card Studio — N3Rah Tech',
        description:
          'Inspect N3Rah Tech titanium NFC business cards in interactive 3D with metallic finishes, exploded hardware layers, and studio lighting.',
        robots:
          'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      };
    case 'about':
      return {
        path: '/about',
        title: 'About N3Rah Tech — Delhi NCR Software Studio',
        description:
          'Learn how N3Rah Tech delivers founder-led software engineering, OWASP security hygiene, and 100% client IP ownership across Delhi NCR and globally.',
        robots:
          'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      };
    case 'contact':
      return {
        path: '/contact',
        title: 'Start a Project & Request Proposal — N3Rah Tech',
        description:
          'Book a discovery call or request a fixed-scope quotation with Mutual NDA protection directly from N3Rah Tech co-founders in Delhi NCR.',
        robots:
          'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      };
    default:
      return {
        path: '/',
        title: 'N3Rah Tech — Custom Software & Web Engineering Studio',
        description:
          'Custom software, high-speed websites, SaaS MVPs, and WhatsApp automation engineered in Delhi NCR by senior founders with 100% source code ownership.',
        robots:
          'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      };
  }
}

function upsertMetaTag(
  attr: 'name' | 'property',
  key: string,
  content: string
): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url: string): void {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function buildRouteJsonLd(
  route: AppRoute,
  origin: string,
  canonicalUrl: string,
  meta: RouteSeoMeta
): Record<string, unknown> | null {
  if (route.view === 'admin' || route.view === 'portal') {
    return null;
  }

  const breadcrumbs = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${origin}/`,
    },
  ];
  if (meta.path !== '/') {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: 2,
      name: meta.title.split('—')[0].trim(),
      item: canonicalUrl,
    });
  }

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs,
    },
  ];

  if (route.view === 'home') {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: HOME_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  } else if (route.view === 'services') {
    graph.push({
      '@type': 'Service',
      name: 'Custom Software & Web Engineering Services',
      provider: {
        '@type': 'Organization',
        name: 'N3Rah Tech',
        url: origin,
      },
      areaServed: ['Delhi NCR', 'India', 'Global'],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'N3Rah Tech Engineering Disciplines',
        itemListElement: SERVICES.map((svc) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: svc.title,
            description: svc.summary,
          },
        })),
      },
    });
    graph.push({
      '@type': 'FAQPage',
      mainEntity: SERVICES_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  } else if (route.view === 'pricing') {
    graph.push({
      '@type': 'WebApplication',
      name: 'N3Rah Tech Project Cost Estimator',
      url: canonicalUrl,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'All',
      description:
        'Interactive custom software, website, SaaS MVP, and automation cost estimator supporting INR and USD milestone budgeting.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
    });
  } else if (route.view === 'blogs') {
    graph.push({
      '@type': 'Blog',
      name: 'N3Rah Tech Engineering Journal',
      url: canonicalUrl,
      description: meta.description,
      blogPost: BLOG_POSTS.map((post) => ({
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.excerpt,
        datePublished: post.publishedDate,
        author: {
          '@type': 'Person',
          name: post.author,
          jobTitle: post.authorRole,
        },
        publisher: {
          '@type': 'Organization',
          name: 'N3Rah Tech',
        },
        articleSection: post.category,
      })),
    });
  } else if (route.view === 'about' || route.view === 'team') {
    graph.push({
      '@type': 'AboutPage',
      name: meta.title,
      url: canonicalUrl,
      mainEntity: STUDIO_TEAM.slice(0, 2).map((member) => ({
        '@type': 'Person',
        name: member.name,
        jobTitle: member.role,
        worksFor: {
          '@type': 'Organization',
          name: 'N3Rah Tech',
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function applyRouteSeo(route: AppRoute): RouteSeoMeta {
  const meta = getRouteSeoMeta(route);
  const origin = window.location.origin;
  const canonicalUrl = `${origin}${meta.path}`;

  document.title = meta.title;
  upsertCanonical(canonicalUrl);
  upsertMetaTag('name', 'description', meta.description);
  upsertMetaTag('name', 'robots', meta.robots);

  upsertMetaTag('property', 'og:type', meta.ogType || 'website');
  upsertMetaTag('property', 'og:title', meta.title);
  upsertMetaTag('property', 'og:description', meta.description);
  upsertMetaTag('property', 'og:url', canonicalUrl);

  upsertMetaTag('name', 'twitter:title', meta.title);
  upsertMetaTag('name', 'twitter:description', meta.description);

  const scriptId = 'n3rah-route-jsonld';
  const existing = document.getElementById(scriptId);
  const jsonLd = buildRouteJsonLd(route, origin, canonicalUrl, meta);

  if (!jsonLd) {
    if (existing) existing.remove();
    return meta;
  }

  const scriptEl =
    existing ||
    (() => {
      const s = document.createElement('script');
      s.id = scriptId;
      s.type = 'application/ld+json';
      document.head.appendChild(s);
      return s;
    })();

  scriptEl.textContent = JSON.stringify(jsonLd);
  return meta;
}
