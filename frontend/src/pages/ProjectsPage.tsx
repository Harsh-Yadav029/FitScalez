import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { ModernHeroSection } from '../components/ui/modren-and-stunning-hero-section';
import { FinalCta } from '../sections/FinalCta';
import type { ProjectItem } from '../data/atlasData';

gsap.registerPlugin(ScrollTrigger);

interface ProjectsPageProps {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
  onOpenContact: (defaultPlan?: string) => void;
}

interface WorkRowCardProps {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
  className?: string;
}

function SelectedWorkCard({ project, onSelect, className = '' }: WorkRowCardProps) {
  return (
    <article data-projects-card className={`group ${className}`}>
      <button
        type="button"
        onClick={() => onSelect(project)}
        aria-label={`View project case study: ${project.title}`}
        className="w-full text-left block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3D00] rounded-sm"
      >
        {/* Square-editorial media frame matching atlasdesign.framer.ai/projects */}
        <div
          data-projects-frame
          className="relative aspect-[1/1.02] w-full overflow-hidden bg-[#12141A] border border-white/[0.06]"
        >
          <div data-projects-parallax className="w-full h-full will-change-transform">
            <img
              src={project.image}
              alt={project.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
            />
          </div>

          {/* Frosted top-left metric pills matching screenshots 2-4 */}
          <div className="absolute top-4 left-4 right-4 flex flex-wrap gap-2 pointer-events-none">
            {project.metrics.map((metric) => (
              <span
                key={metric}
                className="bg-black/45 backdrop-blur-sm border border-white/15 px-3 py-1.5 text-[11.5px] font-medium tracking-[-0.01em] text-white/95"
              >
                {metric}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom metadata bar */}
        <div className="pt-4 flex items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[12.5px] font-normal text-white/55">{project.category}</div>
            <h2 className="font-display text-lg sm:text-[21px] font-medium tracking-[-0.025em] text-white group-hover:text-[#FF3D00] transition-colors">
              {project.title}
            </h2>
          </div>
          <span className="text-[#FF3D00] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0 pb-0.5">
            <ArrowUpRight className="w-6 h-6" strokeWidth={1.75} />
          </span>
        </div>
      </button>
    </article>
  );
}

export function ProjectsPage({
  projects,
  onSelectProject,
  onOpenContact,
}: ProjectsPageProps) {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !pageRef.current) return;

    const ctx = gsap.context(() => {
      // Hero title & subtitle entrance choreography
      gsap.from('[data-projects-hero]', {
        y: 44,
        opacity: 0,
        duration: 0.95,
        stagger: 0.15,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Row-anchored staggered card entrance (0.15s stagger matching FeaturedWorks)
      const rows = gsap.utils.toArray<HTMLElement>('[data-projects-row]');
      rows.forEach((row, rowIndex) => {
        const rowCards = row.querySelectorAll<HTMLElement>('[data-projects-card]');
        if (!rowCards.length) return;
        gsap.from(rowCards, {
          y: 60,
          opacity: 0,
          scale: 0.975,
          duration: 1.05,
          stagger: 0.15,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: row,
            start: rowIndex === 0 ? 'top 95%' : 'top 86%',
            once: true,
          },
        });
      });

      // Smooth scrubbed inner-image scale & vertical parallax (desktop/tablet >= 768px)
      const mm = gsap.matchMedia();
      mm.add('(min-width: 768px)', () => {
        const frames = gsap.utils.toArray<HTMLElement>('[data-projects-frame]');
        frames.forEach((frame) => {
          const media = frame.querySelector<HTMLElement>('[data-projects-parallax]');
          if (!media) return;
          gsap.fromTo(
            media,
            { scale: 1.14, yPercent: -5 },
            {
              scale: 1.0,
              yPercent: 5,
              ease: 'none',
              scrollTrigger: {
                trigger: frame,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.5,
              },
            }
          );
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const [cloudl, stratus, premiere, lumo, nexa, thread] = projects;

  return (
    <div ref={pageRef} data-testid="projects-page" className="bg-[#0C0E12]">
      <ModernHeroSection
        titleTop="Selected"
        titleAccent="Works."
        subtitle="High-value creative and digital solutions for growing brands. Here’s a look at what we’ve worked on."
        onOpenContact={onOpenContact}
        showComposer={false}
        compact
      />

      {/* Staggered Editorial Showcase matching live atlasdesign.framer.ai/projects */}
      <section aria-label="Selected portfolio works" className="py-16 lg:py-24 bg-[#0C0E12]">
        <div className="atlas-container space-y-16 lg:space-y-24">
          {/* Row 1: Cloudl (Col 1) + Stratus (Col 3) */}
          <div data-projects-row className="grid grid-cols-1 md:grid-cols-3 gap-x-7 gap-y-14">
            {cloudl && <SelectedWorkCard project={cloudl} onSelect={onSelectProject} />}
            <div className="hidden md:block" aria-hidden="true" />
            {stratus && <SelectedWorkCard project={stratus} onSelect={onSelectProject} />}
          </div>

          {/* Row 2: Premiere (Col 2) + Lumo (Col 3) */}
          <div data-projects-row className="grid grid-cols-1 md:grid-cols-3 gap-x-7 gap-y-14">
            <div className="hidden md:block" aria-hidden="true" />
            {premiere && <SelectedWorkCard project={premiere} onSelect={onSelectProject} />}
            {lumo && <SelectedWorkCard project={lumo} onSelect={onSelectProject} />}
          </div>

          {/* Row 3: Nexa (Col 1) + Thread (Col 2) */}
          <div data-projects-row className="grid grid-cols-1 md:grid-cols-3 gap-x-7 gap-y-14">
            {nexa && <SelectedWorkCard project={nexa} onSelect={onSelectProject} />}
            {thread && <SelectedWorkCard project={thread} onSelect={onSelectProject} />}
            <div className="hidden md:block" aria-hidden="true" />
          </div>

          {/* Row 4: Vertex / 7th Project (Col 1) + Remaining Projects */}
          {projects.length > 6 && (
            <div data-projects-row className="grid grid-cols-1 md:grid-cols-3 gap-x-7 gap-y-14">
              {projects.slice(6).map((proj) => (
                <SelectedWorkCard key={proj.slug} project={proj} onSelect={onSelectProject} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Shared Closing CTA Banner matching Screenshot 5 */}
      <FinalCta onOpenContact={onOpenContact} />
    </div>
  );
}
