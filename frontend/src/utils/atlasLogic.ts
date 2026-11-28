export interface ContactFormValues {
  name: string;
  email: string;
  company: string;
  plan: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormValues, string>>;
}

export interface FilterableProject {
  id: string;
  category: string;
}

/**
 * Wraps an index cyclically across [0, total - 1].
 */
export function wrapIndex(current: number, delta: number, total: number): number {
  if (total <= 0) return 0;
  return ((current + delta) % total + total) % total;
}

/**
 * Returns a slice of `visibleCount` items wrapping cyclically from `startIndex`.
 */
export function getVisibleWindow<T>(items: readonly T[], startIndex: number, visibleCount: number): T[] {
  if (items.length === 0 || visibleCount <= 0) return [];
  const count = Math.min(visibleCount, items.length);
  const result: T[] = [];
  for (let i = 0; i < count; i++) {
    result.push(items[wrapIndex(startIndex, i, items.length)]);
  }
  return result;
}

/**
 * Filters projects by category label ("All" returns all projects).
 */
export function filterProjectsByCategory<T extends FilterableProject>(
  projects: readonly T[],
  category: string
): T[] {
  if (!category || category === 'All') return [...projects];
  return projects.filter((p) => p.category.toLowerCase() === category.toLowerCase());
}

/**
 * Computes individual word opacity for scroll-scrubbed editorial reveal.
 */
export function computeWordOpacity(
  wordIndex: number,
  totalWords: number,
  scrollProgress: number,
  minOpacity = 0.2
): number {
  if (totalWords <= 0) return 1;
  const clamped = Math.max(0, Math.min(1, scrollProgress));
  const span = 1 / totalWords;
  const wordStart = wordIndex * span * 0.88;
  const wordEnd = Math.min(1, wordStart + span * 1.12);
  if (clamped <= wordStart) return minOpacity;
  if (clamped >= wordEnd || clamped >= 1) return 1;
  const localT = (clamped - wordStart) / Math.max(0.0001, wordEnd - wordStart);
  return Number((minOpacity + localT * (1 - minOpacity)).toFixed(3));
}

/**
 * Formats an animated metric stat counter.
 */
export function formatStatValue(target: number, progress: number, suffix: string): string {
  const clamped = Math.max(0, Math.min(1, progress));
  const current = Math.round(target * clamped);
  return `${current}${suffix}`;
}

/**
 * Validates contact / project inquiry form input.
 */
export function validateContactForm(values: ContactFormValues): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormValues, string>> = {};
  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();
  const trimmedMessage = values.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmedEmail)) {
    errors.email = 'Please enter a valid work email address.';
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Tell us a bit more about your project (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export type AtlasRoute =
  | 'home'
  | 'projects'
  | 'project-detail'
  | 'blogs'
  | 'blog-detail'
  | 'careers'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'sitemap'
  | 'lead';

/**
 * Extracts a project case study slug from `/projects/:slug` or `/project/:slug` paths.
 */
export function parseProjectSlug(pathname: string): string | null {
  const cleaned = pathname.split('?')[0].split('#')[0].replace(/\/+$/, '');
  const match = cleaned.match(/^\/projects?\/([^/]+)$/i);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]).toLowerCase();
  } catch {
    return match[1].toLowerCase();
  }
}

/**
 * Extracts a blog article slug from `/blogs/:slug` or `/blog/:slug` paths.
 */
export function parseBlogSlug(pathname: string): string | null {
  const cleaned = pathname.split('?')[0].split('#')[0].replace(/\/+$/, '');
  const match = cleaned.match(/^\/blogs?\/([^/]+)$/i);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]).toLowerCase();
  } catch {
    return match[1].toLowerCase();
  }
}

/**
 * Normalizes a browser pathname into one of the Atlas Studio routes.
 */
export function parseAtlasRoute(pathname: string): AtlasRoute {
  if (parseProjectSlug(pathname)) return 'project-detail';
  if (parseBlogSlug(pathname)) return 'blog-detail';
  const cleaned = pathname.split('?')[0].split('#')[0].replace(/\/+$/, '').toLowerCase();
  if (cleaned === '/projects' || cleaned === '/project') return 'projects';
  if (cleaned === '/blogs' || cleaned === '/blog') return 'blogs';
  if (cleaned === '/careers' || cleaned === '/career') return 'careers';
  if (cleaned === '/contact') return 'contact';
  if (cleaned === '/privacy') return 'privacy';
  if (cleaned === '/terms') return 'terms';
  if (cleaned === '/sitemap') return 'sitemap';
  if (cleaned === '/lead' || cleaned === '/leads') return 'lead';
  return 'home';
}

/**
 * Maps an AtlasRoute back to its canonical URL pathname.
 */
export function getRoutePath(route: AtlasRoute): string {
  if (route === 'projects' || route === 'project-detail') return '/projects';
  if (route === 'blogs' || route === 'blog-detail') return '/blogs';
  if (route === 'careers') return '/careers';
  if (route === 'contact') return '/contact';
  if (route === 'privacy') return '/privacy';
  if (route === 'terms') return '/terms';
  if (route === 'sitemap') return '/sitemap';
  if (route === 'lead') return '/lead';
  return '/';
}

/**
 * Builds the canonical URL pathname for an individual project case study.
 */
export function getProjectDetailPath(slug: string): string {
  return `/projects/${encodeURIComponent(slug)}`;
}

/**
 * Builds the canonical URL pathname for an individual blog article.
 */
export function getBlogDetailPath(slug: string): string {
  return `/blogs/${encodeURIComponent(slug)}`;
}

/**
 * Returns the browser document title for each Atlas Studio route.
 */
export function getRouteDocumentTitle(route: AtlasRoute): string {
  if (route === 'projects' || route === 'project-detail') return 'Projects — Fitscalez';
  if (route === 'blogs' || route === 'blog-detail') return 'Insights & Articles — Fitscalez Blog';
  if (route === 'careers') return 'Careers — Fitscalez';
  if (route === 'contact') return 'Contact — Fitscalez';
  if (route === 'privacy') return 'Privacy Policy — Fitscalez';
  if (route === 'terms') return 'Terms of Service — Fitscalez';
  if (route === 'sitemap') return 'Sitemap — Fitscalez';
  if (route === 'lead') return 'Control Center & Analytics — Fitscalez';
  return 'Fitscalez — Web Development & Digital Marketing Agency';
}

/**
 * Returns the browser document title for an individual project case study page.
 */
export function getProjectDocumentTitle(title: string): string {
  return `${title} — Fitscalez`;
}

/**
 * Returns the browser document title for an individual blog article page.
 */
export function getBlogDocumentTitle(title: string): string {
  return `${title} — Fitscalez Blog`;
}

/**
 * Returns `count` related projects excluding the currently active slug, preserving cyclic order.
 */
export function getRelatedProjects<T extends { slug: string }>(
  projects: readonly T[],
  currentSlug: string,
  count = 2
): T[] {
  if (projects.length <= 1 || count <= 0) return [];
  const currentIndex = projects.findIndex((p) => p.slug === currentSlug);
  const start = currentIndex >= 0 ? currentIndex + 1 : 0;
  const related: T[] = [];
  for (let offset = 0; offset < projects.length && related.length < count; offset++) {
    const candidate = projects[wrapIndex(start, offset, projects.length)];
    if (candidate.slug !== currentSlug) {
      related.push(candidate);
    }
  }
  return related;
}

/**
 * Returns `count` related blog posts excluding the currently active slug, preserving cyclic order.
 */
export function getRelatedBlogPosts<T extends { slug: string }>(
  posts: readonly T[],
  currentSlug: string,
  count = 3
): T[] {
  if (posts.length <= 1 || count <= 0) return [];
  const currentIndex = posts.findIndex((p) => p.slug === currentSlug);
  const start = currentIndex >= 0 ? currentIndex + 1 : 0;
  const related: T[] = [];
  for (let offset = 0; offset < posts.length && related.length < count; offset++) {
    const candidate = posts[wrapIndex(start, offset, posts.length)];
    if (candidate.slug !== currentSlug) {
      related.push(candidate);
    }
  }
  return related;
}
