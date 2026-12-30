import { useEffect } from 'react';

const SITE_NAME = 'NotesForge';
const DEFAULT_TITLE = 'NotesForge — Study Notes, Solved PYQs & Tech Career Roadmaps';
const DEFAULT_DESCRIPTION =
  'Master engineering exams, coding interviews, and CS core subjects with NotesForge. High-yield study notes, solved PYQ packs, free previews, and a distraction-free online reader.';
const DEFAULT_IMAGE = '/og-cover.svg';

const setMetaTag = (attrName, attrValue, content) => {
  if (!content) return;
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
};

const setCanonicalLink = (href) => {
  if (!href) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
};

const toAbsoluteUrl = (pathOrUrl = '/') => {
  if (!pathOrUrl) return typeof window !== 'undefined' ? window.location.origin : '';
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const origin =
    (import.meta.env.VITE_SITE_URL || '').replace(/\/$/, '') ||
    (typeof window !== 'undefined' ? window.location.origin : '');
  const normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${origin}${normalizedPath}`;
};

export const Seo = ({
  title,
  description = DEFAULT_DESCRIPTION,
  keywords = '',
  path = '',
  image = DEFAULT_IMAGE,
  type = 'website',
  noIndex = false,
  jsonLd = null,
}) => {
  const serializedJsonLd = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const fullTitle = title
      ? title.includes(SITE_NAME)
        ? title
        : `${title} | ${SITE_NAME}`
      : DEFAULT_TITLE;

    const canonicalUrl = toAbsoluteUrl(
      path || (typeof window !== 'undefined' ? window.location.pathname : '/')
    );
    const absoluteImage = toAbsoluteUrl(image || DEFAULT_IMAGE);
    const robotsValue = noIndex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1';

    document.title = fullTitle;
    setCanonicalLink(canonicalUrl);
    setMetaTag('name', 'description', description);
    if (keywords) setMetaTag('name', 'keywords', keywords);
    setMetaTag('name', 'robots', robotsValue);

    // Open Graph
    setMetaTag('property', 'og:site_name', SITE_NAME);
    setMetaTag('property', 'og:type', type);
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', absoluteImage);

    // Twitter / X
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', absoluteImage);

    // Clean previous route JSON-LD scripts
    const existingScripts = document.head.querySelectorAll('script[data-seo-jsonld="true"]');
    existingScripts.forEach((node) => node.remove());

    if (serializedJsonLd) {
      const parsed = JSON.parse(serializedJsonLd);
      const schemas = Array.isArray(parsed) ? parsed : [parsed];
      schemas.filter(Boolean).forEach((schema) => {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.dataset.seoJsonld = 'true';
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
      });
    }

    return () => {
      const stale = document.head.querySelectorAll('script[data-seo-jsonld="true"]');
      stale.forEach((node) => node.remove());
    };
  }, [title, description, keywords, path, image, type, noIndex, serializedJsonLd]);

  return null;
};

export default Seo;
