import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ModernHeroSection } from '../components/ui/modren-and-stunning-hero-section';
import { FinalCta } from '../sections/FinalCta';
import type { BlogPost, ProjectItem } from '../data/atlasData';
import type { AtlasRoute } from '../utils/atlasLogic';

interface SitemapPageProps {
  projects: ProjectItem[];
  posts: BlogPost[];
  onNavigateRoute: (route: AtlasRoute, sectionId?: string) => void;
  onSelectProject: (project: ProjectItem) => void;
  onSelectPost: (post: BlogPost) => void;
  onOpenContact: (defaultPlan?: string) => void;
}

const CORE_ROUTES: { label: string; path: string; route: AtlasRoute; sectionId?: string }[] = [
  { label: 'Home', path: '/', route: 'home' },
  { label: 'About Fitscalez', path: '/#about', route: 'home', sectionId: '#about' },
  { label: 'Services', path: '/#services', route: 'home', sectionId: '#services' },
  { label: 'Pricing', path: '/#pricing', route: 'home', sectionId: '#pricing' },
  { label: 'Projects Portfolio', path: '/projects', route: 'projects' },
  { label: 'Insights & Blog', path: '/blogs', route: 'blogs' },
  { label: 'Careers at Fitscalez', path: '/careers', route: 'careers' },
  { label: 'Contact Us', path: '/contact', route: 'contact' },
  { label: 'Privacy Policy', path: '/privacy', route: 'privacy' },
  { label: 'Terms of Service', path: '/terms', route: 'terms' },
];

export function SitemapPage({
  projects,
  posts,
  onNavigateRoute,
  onSelectProject,
  onSelectPost,
  onOpenContact,
}: SitemapPageProps) {
  return (
    <div data-testid="sitemap-page" className="bg-[#0C0E12]">
      <ModernHeroSection
        titleTop="Site"
        titleAccent="Directory."
        subtitle="Complete index of Fitscalez pages, case studies, and editorial articles."
        onOpenContact={onOpenContact}
        showComposer={false}
        compact
      />

      <section className="py-16 lg:py-24 bg-[#0A0A0D]">
        <div className="atlas-container grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Core Pages */}
          <div className="bg-[#111318] border border-white/[0.06] p-7 space-y-5">
            <span className="atlas-kicker block">[MAIN PAGES]</span>
            <ul className="space-y-3">
              {CORE_ROUTES.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => onNavigateRoute(item.route, item.sectionId)}
                    className="group w-full flex items-center justify-between text-left text-sm text-white/85 hover:text-[#FF3D00] transition-colors cursor-pointer py-1 border-b border-white/[0.04]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-4 h-4 opacity-50 group-hover:opacity-100" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Projects */}
          <div className="bg-[#111318] border border-white/[0.06] p-7 space-y-5">
            <span className="atlas-kicker block">[PROJECTS ({projects.length})]</span>
            <ul className="space-y-3">
              {projects.map((p) => (
                <li key={p.slug}>
                  <button
                    type="button"
                    onClick={() => onSelectProject(p)}
                    className="group w-full flex items-center justify-between gap-3 text-left text-sm text-white/85 hover:text-[#FF3D00] transition-colors cursor-pointer py-1 border-b border-white/[0.04]"
                  >
                    <span className="truncate">{p.title}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 opacity-50 group-hover:opacity-100" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Blogs */}
          <div className="bg-[#111318] border border-white/[0.06] p-7 space-y-5">
            <span className="atlas-kicker block">[ARTICLES ({posts.length})]</span>
            <ul className="space-y-3">
              {posts.map((post) => (
                <li key={post.slug}>
                  <button
                    type="button"
                    onClick={() => onSelectPost(post)}
                    className="group w-full flex items-center justify-between gap-3 text-left text-sm text-white/85 hover:text-[#FF3D00] transition-colors cursor-pointer py-1 border-b border-white/[0.04]"
                  >
                    <span className="truncate">{post.title}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 opacity-50 group-hover:opacity-100" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <FinalCta onOpenContact={onOpenContact} />
    </div>
  );
}
