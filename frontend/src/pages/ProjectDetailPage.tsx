import React, { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ShaderBackdrop } from '../components/ShaderBackdrop';
import { FinalCta } from '../sections/FinalCta';
import { getRelatedProjects } from '../utils/atlasLogic';
import type { ProjectItem } from '../data/atlasData';

interface ProjectDetailPageProps {
  project: ProjectItem;
  allProjects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
  onOpenContact: (defaultPlan?: string) => void;
}

const EASE_ATLAS = [0.22, 1, 0.36, 1] as const;

function AtlasQuoteIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M2.5 4.5H13.5V15.5H4.5V4.5H2.5ZM13.5 15.5V21.5C13.5 23.1569 12.1569 24.5 10.5 24.5H6.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M20.5 4.5H31.5V15.5H22.5V4.5H20.5ZM31.5 15.5V21.5C31.5 23.1569 30.1569 24.5 28.5 24.5H24.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

interface ParallaxFrameProps {
  src: string;
  alt: string;
  aspectClass?: string;
  priority?: boolean;
  delay?: number;
}

function ParallaxCaseImage({
  src,
  alt,
  aspectClass = 'aspect-[16/10.5]',
  priority = false,
  delay = 0,
}: ParallaxFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.25,
  });

  const mediaY = useTransform(smoothProgress, [0, 1], ['-5%', '5%']);
  const mediaScale = useTransform(smoothProgress, [0, 0.5, 1], [1.1, 1.04, 1.0]);

  return (
    <motion.div
      ref={frameRef}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.85, delay, ease: EASE_ATLAS }}
      className={`relative ${aspectClass} w-full overflow-hidden bg-[#12141A] border border-white/[0.06]`}
    >
      <motion.img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        style={
          prefersReducedMotion
            ? undefined
            : { y: mediaY, scale: mediaScale }
        }
        className="w-full h-full object-cover will-change-transform"
      />
    </motion.div>
  );
}

export function ProjectDetailPage({
  project,
  allProjects,
  onSelectProject,
  onOpenContact,
}: ProjectDetailPageProps) {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const titleWords = project.title.split(' ');
  const relatedProjects = getRelatedProjects(allProjects, project.slug, 2);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothHero = useSpring(heroProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.25,
  });
  const heroTitleY = useTransform(smoothHero, [0, 1], [0, -24]);
  const heroTitleOpacity = useTransform(smoothHero, [0, 0.9], [1, 0.6]);

  const metadataItems = [
    { label: 'Category', value: project.category },
    { label: 'Company', value: project.client },
    { label: 'Industry', value: project.industry },
    { label: 'Date', value: project.date },
  ];

  const sectionReveal = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 22 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.18 },
          transition: { duration: 0.7, delay, ease: EASE_ATLAS },
        };

  return (
    <div
      data-testid="project-detail-page"
      data-project-slug={project.slug}
      className="bg-[#0C0E12]"
    >
      {/* Volumetric Subpage Hero Banner matching atlasdesign.framer.ai/projects/:slug */}
      <section
        ref={heroRef}
        className="relative min-h-[420px] lg:min-h-[490px] flex items-end pt-36 pb-14 lg:pb-16 overflow-hidden border-b border-white/[0.07]"
      >
        <ShaderBackdrop variant="subpage" />

        <div className="atlas-container relative z-10 w-full">
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { y: heroTitleY, opacity: heroTitleOpacity }
            }
            className="max-w-[680px]"
          >
            <h1
              aria-label={project.title}
              className="font-display text-[clamp(2.85rem,5.2vw,4.45rem)] font-normal leading-[1.03] tracking-[-0.045em] text-white"
            >
              {titleWords.map((word, idx) => (
                <React.Fragment key={`${word}-${idx}`}>
                  <span className="inline-block overflow-hidden align-bottom pb-[0.06em]">
                    <motion.span
                      className="inline-block"
                      initial={prefersReducedMotion ? false : { y: '108%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{
                        duration: 0.72,
                        delay: prefersReducedMotion ? 0 : 0.06 + idx * 0.065,
                        ease: EASE_ATLAS,
                      }}
                    >
                      {word}
                    </motion.span>
                  </span>
                  {idx < titleWords.length - 1 ? ' ' : ''}
                </React.Fragment>
              ))}
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Main Two-Column Case Study Layout: Sticky Metadata & Testimonial Rail + Right Editorial Showcase */}
      <section className="py-16 lg:py-24 bg-[#0C0E12]">
        <div className="atlas-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
            {/* Left Sticky Rail: 2x2 Metadata + Client Quote Card */}
            <aside
              aria-label="Project metadata and client testimonial"
              className="lg:col-span-4 lg:sticky lg:top-28 self-start"
            >
              {/* 2x2 Metadata Grid with delayed Framer Motion stagger */}
              <dl className="grid grid-cols-2 gap-x-8 gap-y-8 mb-11 max-w-[340px]">
                {metadataItems.map((item, idx) => (
                  <motion.div
                    key={item.label}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.6,
                      delay: prefersReducedMotion ? 0 : 0.22 + idx * 0.075,
                      ease: EASE_ATLAS,
                    }}
                  >
                    <dt className="text-[13.5px] font-normal text-[#FF3D00] tracking-[-0.01em] mb-1.5">
                      {item.label}
                    </dt>
                    <dd className="text-[16px] sm:text-[17px] font-normal text-white leading-[1.35] tracking-[-0.015em]">
                      {item.value}
                    </dd>
                  </motion.div>
                ))}
              </dl>

              {/* Client Testimonial Card matching reference */}
              <motion.blockquote
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.72,
                  delay: prefersReducedMotion ? 0 : 0.5,
                  ease: EASE_ATLAS,
                }}
                className="bg-[#0B0D11] border border-white/[0.08] p-7 sm:p-8 flex flex-col justify-between min-h-[275px] max-w-[335px]"
              >
                <AtlasQuoteIcon className="w-7 h-7 text-[#FF3D00]" />

                <p className="text-[15.5px] sm:text-[16.5px] font-normal leading-[1.52] tracking-[-0.01em] text-white/90 mt-14 mb-8">
                  {project.testimonial.quote}
                </p>

                <footer>
                  <div className="text-[15px] font-normal text-white leading-snug">
                    {project.testimonial.author}
                  </div>
                  <div className="text-[13.5px] font-normal text-white/50 mt-0.5">
                    {project.testimonial.role}
                  </div>
                </footer>
              </motion.blockquote>
            </aside>

            {/* Right Column: Hero Case Study Visual, Narrative Sections, Stacked Gallery, Outcome KPIs */}
            <div className="lg:col-span-7 lg:col-start-6 space-y-12 lg:space-y-16">
              {/* Primary Project Visual with Scroll Parallax */}
              <ParallaxCaseImage
                src={project.image}
                alt={project.title}
                aspectClass="aspect-[16/10.5]"
                priority
                delay={0.14}
              />

              {/* Lead Overview Statement */}
              <motion.p
                {...sectionReveal(0.05)}
                className="text-[18px] sm:text-[19.5px] font-normal leading-[1.55] tracking-[-0.015em] text-white/95"
              >
                {project.overview}
              </motion.p>

              {/* The problem */}
              <motion.div {...sectionReveal(0.06)} className="space-y-5 pt-2">
                <h2 className="font-display text-[25px] sm:text-[28px] font-normal tracking-[-0.025em] text-white">
                  The problem
                </h2>
                <div className="space-y-5 text-[16px] sm:text-[17px] leading-[1.68] text-white/78">
                  {project.problemParagraphs.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </motion.div>

              {/* What we did */}
              <motion.div {...sectionReveal(0.06)} className="space-y-5 pt-2">
                <h2 className="font-display text-[25px] sm:text-[28px] font-normal tracking-[-0.025em] text-white">
                  What we did
                </h2>
                <div className="space-y-5 text-[16px] sm:text-[17px] leading-[1.68] text-white/78">
                  {project.whatWeDidParagraphs.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </motion.div>

              {/* Two Stacked Editorial Showcase Visuals matching live project pages */}
              <div className="space-y-7 pt-2">
                {project.galleryImages.map((img, idx) => (
                  <ParallaxCaseImage
                    key={`${project.id}-gallery-${idx}`}
                    src={img.src}
                    alt={img.alt}
                    aspectClass="aspect-[16/11]"
                    delay={idx * 0.08}
                  />
                ))}
              </div>

              {/* The outcome */}
              <motion.div {...sectionReveal(0.06)} className="space-y-5 pt-2">
                <h2 className="font-display text-[25px] sm:text-[28px] font-normal tracking-[-0.025em] text-white">
                  The outcome
                </h2>
                <div className="space-y-5 text-[16px] sm:text-[17px] leading-[1.68] text-white/78">
                  {project.outcomeParagraphs.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </motion.div>

              {/* 3-Column Bordered Outcome Metric Box matching live reference */}
              <motion.div
                {...sectionReveal(0.08)}
                aria-label="Project outcomes"
                className="border border-white/[0.1] bg-[#0B0D11]/85 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.1]"
              >
                {project.outcomeMetrics.map((metric, idx) => (
                  <motion.div
                    key={metric}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                      duration: 0.55,
                      delay: prefersReducedMotion ? 0 : 0.08 + idx * 0.08,
                      ease: EASE_ATLAS,
                    }}
                    className="px-6 py-10 sm:py-12 flex items-center justify-center text-center"
                  >
                    <span className="font-display text-[20px] sm:text-[22px] font-normal leading-[1.28] tracking-[-0.02em] text-white tabular-nums">
                      {metric}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* [OUR WORK] More of our works — 2 wide-spaced related project cards matching live site */}
      <section
        aria-label="More of our works"
        className="py-20 lg:py-28 bg-[#0C0E12] border-t border-white/[0.07]"
      >
        <div className="atlas-container">
          <motion.div {...sectionReveal(0)} className="mb-14 lg:mb-16">
            <span className="atlas-kicker block mb-4">[OUR WORK]</span>
            <h2 className="font-display text-[clamp(2.8rem,5.2vw,4.45rem)] font-normal leading-[1.02] tracking-[-0.045em]">
              <span className="block text-white">More of</span>
              <span className="block text-white/75">our works</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-y-14 md:gap-x-8 items-start">
            {relatedProjects.map((rel, idx) => (
              <motion.article
                key={rel.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{
                  duration: 0.78,
                  delay: prefersReducedMotion ? 0 : idx * 0.15,
                  ease: EASE_ATLAS,
                }}
                className={`group ${
                  idx === 0 ? 'md:col-span-5' : 'md:col-span-5 md:col-start-8'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(rel)}
                  aria-label={`View project case study: ${rel.title}`}
                  className="w-full text-left block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3D00] rounded-sm"
                >
                  <div className="relative aspect-[1/1.02] w-full overflow-hidden bg-[#12141A] border border-white/[0.06]">
                    <img
                      src={rel.image}
                      alt={rel.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />

                    {/* Top-left frosted metric badges matching live site */}
                    <div className="absolute top-4 left-4 right-4 flex flex-wrap gap-2 pointer-events-none">
                      {rel.metrics.map((metric) => (
                        <span
                          key={metric}
                          className="bg-black/45 backdrop-blur-sm border border-white/15 px-3 py-1.5 text-[11.5px] font-medium tracking-[-0.01em] text-white/95"
                        >
                          {metric}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 flex items-end justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-[12.5px] font-normal text-white/55">
                        {rel.category}
                      </div>
                      <h3 className="font-display text-lg sm:text-[21px] font-medium tracking-[-0.025em] text-white group-hover:text-[#FF3D00] transition-colors">
                        {rel.title}
                      </h3>
                    </div>
                    <span
                      aria-hidden="true"
                      className="text-[#FF3D00] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0 pb-0.5"
                    >
                      <ArrowUpRight className="w-6 h-6" strokeWidth={1.75} />
                    </span>
                  </div>
                </button>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Shared Closing CTA Banner matching live reference */}
      <FinalCta onOpenContact={onOpenContact} />
    </div>
  );
}
