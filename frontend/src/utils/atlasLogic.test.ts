import test from 'node:test';
import assert from 'node:assert/strict';
import {
  wrapIndex,
  getVisibleWindow,
  filterProjectsByCategory,
  computeWordOpacity,
  formatStatValue,
  validateContactForm,
  parseAtlasRoute,
  parseProjectSlug,
  parseBlogSlug,
  getRoutePath,
  getProjectDetailPath,
  getBlogDetailPath,
  getRouteDocumentTitle,
  getProjectDocumentTitle,
  getBlogDocumentTitle,
  getRelatedProjects,
  getRelatedBlogPosts,
} from './atlasLogic';

test('wrapIndex cycles cleanly in both positive and negative directions', () => {
  assert.equal(wrapIndex(0, 1, 4), 1);
  assert.equal(wrapIndex(3, 1, 4), 0);
  assert.equal(wrapIndex(0, -1, 4), 3);
  assert.equal(wrapIndex(1, -3, 4), 2);
  assert.equal(wrapIndex(0, 1, 0), 0);
});

test('getVisibleWindow returns cyclic pairs for testimonials carousel', () => {
  const items = ['Emma', 'Michael', 'Sarah', 'Daniel'];
  assert.deepEqual(getVisibleWindow(items, 0, 2), ['Emma', 'Michael']);
  assert.deepEqual(getVisibleWindow(items, 3, 2), ['Daniel', 'Emma']);
});

test('filterProjectsByCategory returns all or matching projects', () => {
  const projects = [
    { id: '1', category: 'Web Design' },
    { id: '2', category: 'Digital Marketing' },
    { id: '3', category: 'Search Growth' },
  ];
  assert.equal(filterProjectsByCategory(projects, 'All').length, 3);
  assert.equal(filterProjectsByCategory(projects, 'Web Design').length, 1);
  assert.equal(filterProjectsByCategory(projects, 'Branding').length, 0);
});

test('computeWordOpacity maps scroll progress smoothly between minOpacity and 1', () => {
  assert.equal(computeWordOpacity(0, 10, 0, 0.2), 0.2);
  assert.equal(computeWordOpacity(0, 10, 0.5, 0.2), 1);
  assert.equal(computeWordOpacity(9, 10, 1, 0.2), 1);
  const mid = computeWordOpacity(5, 10, 0.55, 0.2);
  assert.ok(mid > 0.2 && mid < 1);
});

test('formatStatValue formats interpolated metrics with suffixes', () => {
  assert.equal(formatStatValue(117, 0, '+'), '0+');
  assert.equal(formatStatValue(117, 1, '+'), '117+');
  assert.equal(formatStatValue(315, 1, '%'), '315%');
  assert.equal(formatStatValue(97, 0.5, '+'), '49+');
});

test('validateContactForm rejects empty or invalid inputs and accepts complete entries', () => {
  const invalid = validateContactForm({
    name: '',
    email: 'not-an-email',
    company: '',
    plan: 'Growth',
    message: 'Hi',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    name: 'Alex Morgan',
    email: 'alex@acme.io',
    company: 'Acme Corp',
    plan: 'Growth',
    message: 'We need a full website redesign and SEO growth retainer.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('parseAtlasRoute and route metadata helpers handle home, projects, project-detail, blogs, blog-detail, and contact paths', () => {
  assert.equal(parseAtlasRoute('/'), 'home');
  assert.equal(parseAtlasRoute('/projects'), 'projects');
  assert.equal(parseAtlasRoute('/projects/'), 'projects');
  assert.equal(parseAtlasRoute('/projects/cloudl-experience-overhaul'), 'project-detail');
  assert.equal(
    parseProjectSlug('/projects/cloudl-experience-overhaul/'),
    'cloudl-experience-overhaul'
  );
  assert.equal(parseProjectSlug('/projects'), null);
  assert.equal(parseAtlasRoute('/blogs'), 'blogs');
  assert.equal(parseAtlasRoute('/blog?ref=footer'), 'blogs');
  assert.equal(
    parseAtlasRoute('/blogs/digital-marketing-strategies-that-generate-qualified-leads'),
    'blog-detail'
  );
  assert.equal(
    parseBlogSlug('/blogs/digital-marketing-strategies-that-generate-qualified-leads/'),
    'digital-marketing-strategies-that-generate-qualified-leads'
  );
  assert.equal(parseBlogSlug('/blogs'), null);
  assert.equal(parseAtlasRoute('/contact'), 'contact');
  assert.equal(parseAtlasRoute('/contact/'), 'contact');
  assert.equal(parseAtlasRoute('/unknown-path'), 'home');

  assert.equal(getRoutePath('home'), '/');
  assert.equal(getRoutePath('projects'), '/projects');
  assert.equal(getRoutePath('project-detail'), '/projects');
  assert.equal(getRoutePath('blogs'), '/blogs');
  assert.equal(getRoutePath('contact'), '/contact');
  assert.equal(
    getProjectDetailPath('stratus-generation-engine'),
    '/projects/stratus-generation-engine'
  );
  assert.equal(
    getBlogDetailPath('creating-high-performance-websites-for-growth'),
    '/blogs/creating-high-performance-websites-for-growth'
  );

  assert.equal(getRouteDocumentTitle('projects'), 'Projects — Fitscalez');
  assert.equal(
    getProjectDocumentTitle('Cloudl Experience Overhaul'),
    'Cloudl Experience Overhaul — Fitscalez'
  );
  assert.equal(getRouteDocumentTitle('blogs'), 'Insights & Articles — Fitscalez Blog');
  assert.equal(getRouteDocumentTitle('contact'), 'Contact — Fitscalez');
  assert.equal(
    getBlogDocumentTitle('Digital marketing strategies that generate qualified leads'),
    'Digital marketing strategies that generate qualified leads — Fitscalez Blog'
  );
});

test('getRelatedProjects excludes the current project and returns next 2 projects cyclically', () => {
  const sample = [
    { slug: 'cloudl-experience-overhaul' },
    { slug: 'stratus-generation-engine' },
    { slug: 'premiere-expansion' },
    { slug: 'lumo-market-launch' },
  ];
  assert.deepEqual(
    getRelatedProjects(sample, 'cloudl-experience-overhaul', 2).map((p) => p.slug),
    ['stratus-generation-engine', 'premiere-expansion']
  );
  assert.deepEqual(
    getRelatedProjects(sample, 'lumo-market-launch', 2).map((p) => p.slug),
    ['cloudl-experience-overhaul', 'stratus-generation-engine']
  );
});

test('getRelatedBlogPosts excludes the current article and returns next 3 posts cyclically', () => {
  const sample = [
    { slug: 'post-1' },
    { slug: 'post-2' },
    { slug: 'post-3' },
    { slug: 'post-4' },
    { slug: 'post-5' },
  ];
  assert.deepEqual(
    getRelatedBlogPosts(sample, 'post-1', 3).map((p) => p.slug),
    ['post-2', 'post-3', 'post-4']
  );
  assert.deepEqual(
    getRelatedBlogPosts(sample, 'post-4', 3).map((p) => p.slug),
    ['post-5', 'post-1', 'post-2']
  );
});
