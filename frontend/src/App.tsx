import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import {
  AllWorksModal,
  BlogModal,
  ContactModal,
  ProjectModal,
  type SubmittedInquiry,
} from './components/Modals';
import { Hero } from './sections/Hero';
import { LogoBar } from './sections/LogoBar';
import { AboutSection } from './sections/AboutSection';
import { StatsSection } from './sections/StatsSection';
import { FeaturedWorks } from './sections/FeaturedWorks';
import { ServicesSection } from './sections/ServicesSection';
import { ProcessSection } from './sections/ProcessSection';
import { TeamBanner } from './sections/TeamBanner';
import { PricingSection } from './sections/PricingSection';
import { TeamSection } from './sections/TeamSection';
import { TestimonialsSection } from './sections/TestimonialsSection';
import { BlogSection } from './sections/BlogSection';
import { FaqSection } from './sections/FaqSection';
import { FinalCta } from './sections/FinalCta';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { BlogsPage } from './pages/BlogsPage';
import { BlogDetailPage } from './pages/BlogDetailPage';
import { CareerPage } from './pages/CareerPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPage } from './pages/LegalPage';
import { SitemapPage } from './pages/SitemapPage';

const LeadDashboardPage = lazy(() =>
  import('./pages/LeadDashboardPage').then((m) => ({ default: m.LeadDashboardPage }))
);
const ComingSoonPage = lazy(() =>
  import('./pages/ComingSoonPage').then((m) => ({ default: m.ComingSoonPage }))
);
import { useAtlasContent } from './hooks/useAtlasQueries';
import { useLenisGsap } from './hooks/useLenisGsap';
import { trackPageView } from './utils/api';
import {
  getBlogDetailPath,
  getBlogDocumentTitle,
  getProjectDetailPath,
  getProjectDocumentTitle,
  getRouteDocumentTitle,
  getRoutePath,
  parseAtlasRoute,
  parseBlogSlug,
  parseProjectSlug,
  type AtlasRoute,
} from './utils/atlasLogic';
import type { BlogPost, ProjectItem } from './data/atlasData';

const queryClient = new QueryClient();
const COMING_SOON_MODE = true;

const ROUTE_DESCRIPTIONS: Record<AtlasRoute, string> = {
  home: 'Fitscalez — Web development, MERN stack engineering, SEO, and digital marketing agency driving measurable business growth.',
  projects: 'Explore selected web development, MERN stack, and digital marketing case studies by Fitscalez.',
  'project-detail': 'Case study and technical breakdown of a Fitscalez client project.',
  blogs: 'Insights on web development, SEO, performance optimization, and digital growth from Fitscalez.',
  'blog-detail': 'Read the latest article from the Fitscalez engineering and marketing blog.',
  careers: 'Join Fitscalez — explore open roles in web development, design, and digital marketing.',
  contact: 'Get in touch with Fitscalez to start your web development or digital marketing project.',
  privacy: 'Privacy Policy for Fitscalez.',
  terms: 'Terms of Service for Fitscalez.',
  lead: 'Fitscalez Lead Management Dashboard.',
  sitemap: 'Sitemap for Fitscalez.',
};

function AtlasStudioExperience() {
  const { data } = useAtlasContent();

  const [activeRoute, setActiveRoute] = useState<AtlasRoute>(() =>
    typeof window !== 'undefined' ? parseAtlasRoute(window.location.pathname) : 'home'
  );
  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(() =>
    typeof window !== 'undefined' ? parseProjectSlug(window.location.pathname) : null
  );
  const [activeBlogSlug, setActiveBlogSlug] = useState<string | null>(() =>
    typeof window !== 'undefined' ? parseBlogSlug(window.location.pathname) : null
  );
  const [pendingSectionId, setPendingSectionId] = useState<string | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactDefaultService, setContactDefaultService] = useState('');
  const [inquiries, setInquiries] = useState<SubmittedInquiry[]>([]);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [allWorksOpen, setAllWorksOpen] = useState(false);
  const [activeBlogPost, setActiveBlogPost] = useState<BlogPost | null>(null);

  const currentProjectDetail =
    activeRoute === 'project-detail'
      ? data.projects.find((p) => p.slug === activeProjectSlug) || data.projects[0]
      : null;

  const currentBlogPost =
    activeRoute === 'blog-detail'
      ? data.blogs.find((b) => b.slug === activeBlogSlug) || data.blogs[0]
      : null;

  const anyModalOpen =
    contactOpen || Boolean(activeProject) || allWorksOpen || Boolean(activeBlogPost);

  const { scrollToTarget, resetScrollImmediate } = useLenisGsap(anyModalOpen);

  if (COMING_SOON_MODE && activeRoute !== 'lead') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#f7fafc]" />}>
        <ComingSoonPage />
      </Suspense>
    );
  }

  // Sync browser document title, canonical URL, and refresh ScrollTrigger on route switches
  useEffect(() => {
    if (activeRoute === 'project-detail' && currentProjectDetail) {
      document.title = getProjectDocumentTitle(currentProjectDetail.title);
    } else if (activeRoute === 'blog-detail' && currentBlogPost) {
      document.title = getBlogDocumentTitle(currentBlogPost.title);
    } else {
      document.title = getRouteDocumentTitle(activeRoute);
    }
    if (typeof window !== 'undefined') {
      const canonicalPath =
        COMING_SOON_MODE && activeRoute !== 'lead' ? '/' : window.location.pathname;
      const canonicalUrl = `${window.location.origin}${canonicalPath}`;
      let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.rel = 'canonical';
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.href = canonicalUrl;

      let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
      if (!robotsMeta) {
        robotsMeta = document.createElement('meta');
        robotsMeta.name = 'robots';
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.content =
        COMING_SOON_MODE && activeRoute !== 'lead' ? 'noindex, nofollow' : 'index, follow';

      const metaDescription =
        (activeRoute === 'project-detail' && currentProjectDetail?.summary) ||
        (activeRoute === 'blog-detail' && currentBlogPost?.excerpt) ||
        ROUTE_DESCRIPTIONS[activeRoute] ||
        ROUTE_DESCRIPTIONS.home;
      let descMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (!descMeta) {
        descMeta = document.createElement('meta');
        descMeta.name = 'description';
        document.head.appendChild(descMeta);
      }
      descMeta.content = metaDescription;

      if (activeRoute !== 'lead') {
        trackPageView(window.location.pathname, document.title);
      }
    }
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 280);
    return () => window.clearTimeout(timer);
  }, [activeRoute, currentProjectDetail, currentBlogPost]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const nextRoute = parseAtlasRoute(window.location.pathname);
      const nextProjectSlug = parseProjectSlug(window.location.pathname);
      const nextBlogSlug = parseBlogSlug(window.location.pathname);
      setActiveRoute(nextRoute);
      setActiveProjectSlug(nextProjectSlug);
      setActiveBlogSlug(nextBlogSlug);
      resetScrollImmediate();
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [resetScrollImmediate]);

  // Scroll smoothly to a queued home section (e.g. clicking ABOUT while on subpages)
  useEffect(() => {
    if (activeRoute === 'home' && pendingSectionId) {
      const target = pendingSectionId;
      setPendingSectionId(null);
      const timer = window.setTimeout(() => {
        scrollToTarget(target);
      }, 260);
      return () => window.clearTimeout(timer);
    }
  }, [activeRoute, pendingSectionId, scrollToTarget]);

  const handleNavigateRoute = useCallback(
    (nextRoute: AtlasRoute, sectionId?: string) => {
      const targetPath = getRoutePath(nextRoute);

      if (
        nextRoute === activeRoute &&
        nextRoute !== 'blog-detail' &&
        nextRoute !== 'project-detail'
      ) {
        if (sectionId) {
          scrollToTarget(sectionId);
        } else {
          scrollToTarget(0);
        }
        return;
      }

      if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
        window.history.pushState({ route: nextRoute }, '', targetPath);
      }

      if (sectionId) {
        setPendingSectionId(sectionId);
      } else {
        setPendingSectionId(null);
      }

      setActiveProjectSlug(null);
      setActiveBlogSlug(null);
      setActiveRoute(nextRoute);
      resetScrollImmediate();
    },
    [activeRoute, scrollToTarget, resetScrollImmediate]
  );

  const handleOpenProjectDetail = useCallback(
    (project: ProjectItem) => {
      const targetPath = getProjectDetailPath(project.slug);
      setActiveProject(null);
      setAllWorksOpen(false);
      setActiveBlogPost(null);
      setPendingSectionId(null);

      if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
        window.history.pushState({ route: 'project-detail', slug: project.slug }, '', targetPath);
      }

      setActiveBlogSlug(null);
      setActiveProjectSlug(project.slug);
      setActiveRoute('project-detail');
      resetScrollImmediate();
    },
    [resetScrollImmediate]
  );

  const handleOpenBlogDetail = useCallback(
    (post: BlogPost) => {
      const targetPath = getBlogDetailPath(post.slug);
      setActiveProject(null);
      setAllWorksOpen(false);
      setActiveBlogPost(null);
      setPendingSectionId(null);

      if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
        window.history.pushState({ route: 'blog-detail', slug: post.slug }, '', targetPath);
      }

      setActiveProjectSlug(null);
      setActiveBlogSlug(post.slug);
      setActiveRoute('blog-detail');
      resetScrollImmediate();
    },
    [resetScrollImmediate]
  );

  const handleOpenContact = useCallback(
    (serviceOrPlan?: string) => {
      setActiveProject(null);
      setAllWorksOpen(false);
      setActiveBlogPost(null);
      setContactDefaultService(serviceOrPlan || '');
      handleNavigateRoute('contact');
    },
    [handleNavigateRoute]
  );

  return (
    <div className="relative min-h-screen bg-[#0C0E12] text-white selection:bg-[#FF3D00] selection:text-white">
      {/* Continuous subtle architectural vertical guide lines framing the entire page like atlasdesign.framer.ai */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-[1380px] border-x border-white/[0.05] z-30"
      />
      <Navbar
        activeRoute={activeRoute}
        onNavigateRoute={handleNavigateRoute}
        onOpenContact={handleOpenContact}
      />

      <main>
        <AnimatePresence mode="wait">
          {activeRoute === 'home' && (
            <motion.div
              key="route-home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <Hero
                projects={data.projects}
                onOpenContact={handleOpenContact}
                onSelectProject={handleOpenProjectDetail}
              />

              <LogoBar />

              <AboutSection onOpenContact={handleOpenContact} />

              <StatsSection stats={data.stats} onOpenContact={handleOpenContact} />

              <FeaturedWorks
                projects={data.projects}
                onSelectProject={handleOpenProjectDetail}
                onOpenAllWorks={() => handleNavigateRoute('projects')}
              />

              <ServicesSection services={data.services} />

              <ProcessSection steps={data.process} />

              <TeamBanner onOpenContact={handleOpenContact} />

              <PricingSection
                plans={data.pricing}
                onSelectPlan={(planName) => handleOpenContact(planName)}
              />

              <TeamSection
                members={data.team}
                onOpenContact={handleOpenContact}
              />

              <TestimonialsSection
                testimonials={data.testimonials}
                onSeeWork={() => handleNavigateRoute('projects')}
              />

              <BlogSection
                posts={data.blogs}
                onSelectPost={handleOpenBlogDetail}
                onSeeAllBlogs={() => handleNavigateRoute('blogs')}
              />

              <FaqSection onOpenContact={handleOpenContact} />

              <FinalCta onOpenContact={handleOpenContact} />
            </motion.div>
          )}

          {activeRoute === 'projects' && (
            <motion.div
              key="route-projects"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <ProjectsPage
                projects={data.projects}
                onSelectProject={handleOpenProjectDetail}
                onOpenContact={handleOpenContact}
              />
            </motion.div>
          )}

          {activeRoute === 'project-detail' && currentProjectDetail && (
            <motion.div
              key={`route-project-${currentProjectDetail.slug}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <ProjectDetailPage
                project={currentProjectDetail}
                allProjects={data.projects}
                onSelectProject={handleOpenProjectDetail}
                onOpenContact={handleOpenContact}
              />
            </motion.div>
          )}

          {activeRoute === 'blogs' && (
            <motion.div
              key="route-blogs"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <BlogsPage
                posts={data.blogs}
                onSelectPost={handleOpenBlogDetail}
                onOpenContact={handleOpenContact}
              />
            </motion.div>
          )}

          {activeRoute === 'blog-detail' && currentBlogPost && (
            <motion.div
              key={`route-blog-${currentBlogPost.slug}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <BlogDetailPage
                post={currentBlogPost}
                allPosts={data.blogs}
                onSelectPost={handleOpenBlogDetail}
                onOpenContact={handleOpenContact}
              />
            </motion.div>
          )}

          {activeRoute === 'careers' && (
            <motion.div
              key="route-careers"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <CareerPage onOpenContact={handleOpenContact} />
            </motion.div>
          )}

          {activeRoute === 'contact' && (
            <motion.div
              key="route-contact"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <ContactPage
                defaultService={contactDefaultService}
                inquiries={inquiries}
                onSubmitInquiry={(inq) => setInquiries((prev) => [inq, ...prev])}
              />
            </motion.div>
          )}

          {(activeRoute === 'privacy' || activeRoute === 'terms') && (
            <motion.div
              key={`route-${activeRoute}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <LegalPage type={activeRoute} onOpenContact={handleOpenContact} />
            </motion.div>
          )}

          {activeRoute === 'sitemap' && (
            <motion.div
              key="route-sitemap"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <SitemapPage
                projects={data.projects}
                posts={data.blogs}
                onNavigateRoute={handleNavigateRoute}
                onSelectProject={handleOpenProjectDetail}
                onSelectPost={handleOpenBlogDetail}
                onOpenContact={handleOpenContact}
              />
            </motion.div>
          )}

          {activeRoute === 'lead' && (
            <motion.div
              key="route-lead"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <Suspense fallback={<div className="min-h-[60vh]" />}>
                <LeadDashboardPage />
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer
        onNavigateRoute={handleNavigateRoute}
        onOpenContact={handleOpenContact}
      />

      {/* Interactive Modals */}
      <ContactModal
        open={contactOpen}
        defaultPlan={contactDefaultService || 'Growth'}
        onClose={() => setContactOpen(false)}
        inquiries={inquiries}
        onSubmitInquiry={(inq) => setInquiries((prev) => [inq, ...prev])}
      />

      <ProjectModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onStartSimilar={(plan) => handleOpenContact(plan)}
      />

      <AllWorksModal
        open={allWorksOpen}
        projects={data.projects}
        onClose={() => setAllWorksOpen(false)}
        onSelectProject={setActiveProject}
      />

      <BlogModal
        post={activeBlogPost}
        allPosts={data.blogs}
        onClose={() => setActiveBlogPost(null)}
        onSelectPost={setActiveBlogPost}
      />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <AtlasStudioExperience />
      </QueryClientProvider>
    </MotionConfig>
  );
}
