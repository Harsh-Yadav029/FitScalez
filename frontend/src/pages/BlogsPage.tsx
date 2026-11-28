import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ModernHeroSection } from '../components/ui/modren-and-stunning-hero-section';
import { FinalCta } from '../sections/FinalCta';
import type { BlogPost } from '../data/atlasData';

gsap.registerPlugin(ScrollTrigger);

interface BlogsPageProps {
  posts: BlogPost[];
  onSelectPost: (post: BlogPost) => void;
  onOpenContact: (defaultPlan?: string) => void;
}

export function BlogsPage({
  posts,
  onSelectPost,
  onOpenContact,
}: BlogsPageProps) {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !pageRef.current) return;

    const ctx = gsap.context(() => {
      // Hero title & subtitle entrance choreography
      gsap.from('[data-blogs-hero]', {
        y: 44,
        opacity: 0,
        duration: 0.95,
        stagger: 0.15,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Staggered article cards entrance
      gsap.from('[data-blogs-card]', {
        y: 52,
        opacity: 0,
        scale: 0.98,
        duration: 0.95,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '[data-blogs-grid]',
          start: 'top 90%',
          once: true,
        },
      });

      // Smooth scrubbed inner-image scale on scroll (desktop/tablet >= 768px)
      const mm = gsap.matchMedia();
      mm.add('(min-width: 768px)', () => {
        const frames = gsap.utils.toArray<HTMLElement>('[data-blogs-frame]');
        frames.forEach((frame) => {
          const media = frame.querySelector<HTMLElement>('[data-blogs-parallax]');
          if (!media) return;
          gsap.fromTo(
            media,
            { scale: 1.1, yPercent: -3.5 },
            {
              scale: 1.0,
              yPercent: 3.5,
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

  return (
    <div ref={pageRef} data-testid="blogs-page" className="bg-[#0C0E12]">
      <ModernHeroSection
        titleTop="Insights"
        titleAccent="for growth."
        subtitle="Explore expert insights on SEO, marketing, web design, development & branding."
        onOpenContact={onOpenContact}
        showComposer={false}
        compact
      />

      {/* 3-Column Editorial Article Grid (3 on row 1, 2 on row 2) matching Screenshots 8-9 */}
      <section aria-label="All insights and articles" className="py-16 lg:py-24 bg-[#0C0E12]">
        <div className="atlas-container">
          <div
            data-blogs-grid
            className="grid grid-cols-1 md:grid-cols-3 gap-x-7 gap-y-12 lg:gap-y-16"
          >
            {posts.map((post) => (
              <article key={post.id} data-blogs-card className="group">
                <button
                  type="button"
                  onClick={() => onSelectPost(post)}
                  aria-label={`Read article: ${post.title}`}
                  className="w-full text-left block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3D00] rounded-sm"
                >
                  <div
                    data-blogs-frame
                    className="aspect-square w-full overflow-hidden bg-[#13151B] border border-white/[0.06] mb-5"
                  >
                    <div data-blogs-parallax className="w-full h-full will-change-transform">
                      <img
                        src={post.image}
                        alt={post.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                      />
                    </div>
                  </div>

                  {/* Clean date • category metadata row */}
                  <div className="flex items-center gap-2 text-[13px] text-white/55 mb-2.5">
                    <span>{post.date}</span>
                    <span aria-hidden="true">•</span>
                    <span>{post.category}</span>
                  </div>

                  <h2 className="font-display text-[19px] sm:text-[21px] font-medium leading-[1.3] tracking-[-0.025em] text-white group-hover:text-[#FF3D00] transition-colors">
                    {post.title}
                  </h2>
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Shared Closing CTA Banner matching Screenshot 10 */}
      <FinalCta onOpenContact={onOpenContact} />
    </div>
  );
}
