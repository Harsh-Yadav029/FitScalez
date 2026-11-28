import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { FinalCta } from '../sections/FinalCta';
import { getRelatedBlogPosts } from '../utils/atlasLogic';
import type { BlogPost } from '../data/atlasData';

interface BlogDetailPageProps {
  post: BlogPost;
  allPosts: BlogPost[];
  onSelectPost: (post: BlogPost) => void;
  onOpenContact: (defaultPlan?: string) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

const HERO_TITLE_CONTAINER = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.12,
      staggerChildren: 0.055,
    },
  },
};

const HERO_WORD_VARIANT = {
  hidden: {
    y: '115%',
    opacity: 0,
    filter: 'blur(4px)',
  },
  visible: {
    y: '0%',
    opacity: 1,
    filter: 'blur(0px)',
    transition: {
      duration: 0.78,
      ease: EASE_OUT_EXPO,
    },
  },
};

const HERO_SUBTITLE_CONTAINER = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.42,
      staggerChildren: 0.032,
    },
  },
};

const HERO_SUBTITLE_WORD = {
  hidden: {
    y: 14,
    opacity: 0,
  },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.52,
      ease: EASE_OUT_EXPO,
    },
  },
};

const METADATA_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.28,
      staggerChildren: 0.14,
    },
  },
};

const METADATA_ITEM = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.68,
      ease: EASE_OUT_EXPO,
    },
  },
};

const MORE_HEADING_CONTAINER = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.08,
      staggerChildren: 0.065,
    },
  },
};

function InlineParallaxFigure({ src, alt }: { src: string; alt: string }) {
  const figureRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: figureRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.3,
  });
  const mediaY = useTransform(smoothProgress, [0, 1], ['-5%', '5%']);
  const mediaScale = useTransform(smoothProgress, [0, 1], [1.1, 1.02]);

  return (
    <motion.figure
      ref={figureRef}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.85, ease: EASE_OUT_EXPO }}
      className="my-12 overflow-hidden bg-[#13151B] border border-white/[0.06] aspect-[670/495]"
    >
      <motion.div
        style={prefersReducedMotion ? undefined : { y: mediaY, scale: mediaScale }}
        className="w-full h-full will-change-transform"
      >
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03]"
        />
      </motion.div>
    </motion.figure>
  );
}

function RelatedBlogCard({
  related,
  index,
  onSelectPost,
}: {
  related: BlogPost;
  index: number;
  onSelectPost: (post: BlogPost) => void;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.35,
  });
  const parallaxY = useTransform(smoothProgress, [0, 1], ['-4%', '4%']);
  const parallaxScale = useTransform(smoothProgress, [0, 1], [1.09, 1.0]);

  return (
    <motion.article
      initial={prefersReducedMotion ? false : { opacity: 0, y: 40, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.78,
        delay: prefersReducedMotion ? 0 : index * 0.12,
        ease: EASE_OUT_EXPO,
      }}
      className="group"
    >
      <button
        type="button"
        onClick={() => onSelectPost(related)}
        aria-label={`Read article: ${related.title}`}
        className="w-full text-left block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3D00] rounded-sm"
      >
        <div
          ref={frameRef}
          className="aspect-square w-full overflow-hidden bg-[#13151B] border border-white/[0.06] mb-5"
        >
          <motion.div
            style={prefersReducedMotion ? undefined : { y: parallaxY, scale: parallaxScale }}
            className="w-full h-full will-change-transform"
          >
            <img
              src={related.image}
              alt={related.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
            />
          </motion.div>
        </div>

        <div className="flex items-center gap-2 text-[13px] text-white/55 mb-2.5">
          <span>{related.date}</span>
          <span aria-hidden="true">•</span>
          <span>{related.category}</span>
        </div>

        <h3 className="font-display text-[19px] sm:text-[21px] font-medium leading-[1.3] tracking-[-0.025em] text-white group-hover:text-[#FF3D00] transition-colors">
          {related.title}
        </h3>
      </button>
    </motion.article>
  );
}

export function BlogDetailPage({
  post,
  allPosts,
  onSelectPost,
  onOpenContact,
}: BlogDetailPageProps) {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Spring-smoothed scroll parallax for featured hero image and centered text
  const smoothHeroProgress = useSpring(heroScrollProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
  });
  const heroImageY = useTransform(smoothHeroProgress, [0, 1], ['0%', '18%']);
  const heroImageScale = useTransform(smoothHeroProgress, [0, 1], [1.04, 1.15]);
  const heroTextY = useTransform(smoothHeroProgress, [0, 1], ['0%', '12%']);
  const heroTextOpacity = useTransform(smoothHeroProgress, [0, 0.85], [1, 0.28]);

  const titleWords = post.title.split(' ');
  const subtitleWords = post.subtitle.split(' ');
  const relatedPosts = getRelatedBlogPosts(allPosts, post.slug, 3);

  return (
    <div data-testid="blog-detail-page" className="bg-[#0C0E12]">
      {/* Full-Bleed Editorial Cover Hero matching atlasdesign.framer.ai (691px desktop proportion) */}
      <section
        ref={heroRef}
        className="relative min-h-[580px] lg:h-[76vh] lg:min-h-[680px] lg:max-h-[780px] flex items-end justify-center pt-36 pb-16 sm:pb-20 overflow-hidden border-b border-white/[0.06]"
      >
        {/* Featured cover image with cinematic initial settle + spring-smoothed scroll parallax */}
        <motion.div
          aria-hidden="true"
          data-blog-hero-parallax
          style={prefersReducedMotion ? undefined : { y: heroImageY, scale: heroImageScale }}
          className="absolute inset-0 z-0 will-change-transform"
        >
          <motion.img
            key={`hero-img-${post.slug}`}
            src={post.image}
            alt=""
            referrerPolicy="no-referrer"
            initial={{ scale: 1.1, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.6 }}
            transition={{ duration: 1.15, ease: EASE_OUT_EXPO }}
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Deep editorial vignette overlay for razor-sharp white display typography */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-gradient-to-b from-[#0C0E12]/65 via-[#0C0E12]/38 to-[#0C0E12]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,rgba(12,14,18,0.16)_0%,rgba(12,14,18,0.78)_100%)]"
        />

        <motion.div
          style={prefersReducedMotion ? undefined : { y: heroTextY, opacity: heroTextOpacity }}
          className="atlas-container relative z-10 w-full text-center flex flex-col items-center will-change-transform"
        >
          {/* Word-by-word masked Framer Motion reveal matching atlasdesign.framer.ai */}
          <motion.h1
            aria-label={post.title}
            variants={HERO_TITLE_CONTAINER}
            initial="hidden"
            animate="visible"
            className="font-display text-[clamp(2.35rem,4.9vw,4.375rem)] font-medium leading-[1.04] tracking-[-0.052em] text-white max-w-[920px]"
          >
            {titleWords.map((word, idx) => (
              <React.Fragment key={`${post.slug}-word-${idx}`}>
                <span className="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em]">
                  <motion.span variants={HERO_WORD_VARIANT} className="inline-block">
                    {word}
                  </motion.span>
                </span>
                {idx < titleWords.length - 1 ? ' ' : ''}
              </React.Fragment>
            ))}
          </motion.h1>

          {/* Delayed word-wave reveal on hero subtitle */}
          <motion.p
            aria-label={post.subtitle}
            variants={HERO_SUBTITLE_CONTAINER}
            initial="hidden"
            animate="visible"
            className="mt-5 text-[15.5px] sm:text-[17px] leading-[1.52] text-white/90 max-w-[540px]"
          >
            {subtitleWords.map((word, idx) => (
              <React.Fragment key={`${post.slug}-sub-${idx}`}>
                <motion.span variants={HERO_SUBTITLE_WORD} className="inline-block">
                  {word}
                </motion.span>
                {idx < subtitleWords.length - 1 ? ' ' : ''}
              </React.Fragment>
            ))}
          </motion.p>
        </motion.div>
      </section>

      {/* Main Two-Column Editorial Article with Delayed-Stagger Sticky Left Metadata Rail */}
      <section aria-label="Article content" className="py-16 lg:py-24 bg-[#0C0E12]">
        <div className="atlas-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
            {/* Sticky Left Metadata Column with delayed Framer Motion stagger (Date -> Category -> Author) */}
            <motion.aside
              aria-label="Article metadata"
              data-blog-meta-aside
              variants={METADATA_CONTAINER}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              className="lg:col-span-3 lg:sticky lg:top-28 self-start flex flex-row flex-wrap lg:flex-col gap-x-10 gap-y-7"
            >
              <motion.div variants={METADATA_ITEM} data-blog-meta-item>
                <p className="text-[13.5px] font-medium text-[#FF3D00] mb-1.5">Date</p>
                <p className="text-[16px] text-white">
                  <time>{post.date}</time>
                </p>
              </motion.div>

              <motion.div variants={METADATA_ITEM} data-blog-meta-item>
                <p className="text-[13.5px] font-medium text-[#FF3D00] mb-1.5">Category</p>
                <p className="text-[16px] text-white">{post.category}</p>
              </motion.div>

              <motion.div variants={METADATA_ITEM} data-blog-meta-item>
                <p className="text-[13.5px] font-medium text-[#FF3D00] mb-1.5">Author</p>
                <p className="text-[16px] text-white">{post.author}</p>
              </motion.div>
            </motion.aside>

            {/* Right Editorial Body Column matching exact atlasdesign.framer.ai typography scale */}
            <article className="lg:col-span-7 lg:col-start-6">
              {/* Opening Bold Lead Statement (34px / 1.15 line-height matching live reference) */}
              <motion.p
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.78, ease: EASE_OUT_EXPO }}
                className="font-display text-2xl sm:text-[34px] font-medium leading-[1.18] tracking-[-0.03em] text-white mb-9"
              >
                {post.leadStatement}
              </motion.p>

              {/* Intro Paragraphs (18px / 1.52) */}
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.74, delay: 0.08, ease: EASE_OUT_EXPO }}
                className="space-y-5 text-[16.5px] sm:text-[18px] leading-[1.52] text-white/85"
              >
                {post.introParagraphs.map((paragraph, idx) => (
                  <p key={`${post.slug}-intro-${idx}`}>{paragraph}</p>
                ))}
              </motion.div>

              {/* Inline Editorial Feature Image with scroll-linked parallax (670x495 ratio) */}
              <InlineParallaxFigure src={post.inlineImage} alt={post.inlineImageAlt} />

              {/* Structured Editorial Sections (Headings, Paragraphs, Bullets) */}
              <div className="space-y-6">
                {post.sections.map((section, idx) => (
                  <motion.div
                    key={`${post.slug}-sec-${idx}`}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                  >
                    {section.heading && section.headingLevel === 2 && (
                      <h2 className="font-display text-2xl sm:text-[34px] font-medium leading-[1.18] tracking-[-0.03em] text-white mt-12 mb-4">
                        {section.heading}
                      </h2>
                    )}

                    {section.heading && section.headingLevel === 3 && (
                      <h3 className="font-display text-xl sm:text-[24px] font-medium leading-[1.24] tracking-[-0.025em] text-white mt-8 mb-3.5">
                        {section.heading}
                      </h3>
                    )}

                    {section.paragraphs && section.paragraphs.length > 0 && (
                      <div className="space-y-5 text-[16.5px] sm:text-[18px] leading-[1.52] text-white/85">
                        {section.paragraphs.map((p, pIdx) => (
                          <p key={`${post.slug}-sec-${idx}-p-${pIdx}`}>{p}</p>
                        ))}
                      </div>
                    )}

                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="space-y-2.5 pl-1 mt-3">
                        {section.bullets.map((bullet, bIdx) => (
                          <motion.li
                            key={`${post.slug}-sec-${idx}-b-${bIdx}`}
                            initial={{ opacity: 0, x: -8 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{
                              duration: 0.45,
                              delay: Math.min(bIdx * 0.04, 0.28),
                              ease: EASE_OUT_EXPO,
                            }}
                            className="flex items-start gap-3 text-[16px] sm:text-[17.5px] leading-[1.5] text-white/85"
                          >
                            <span aria-hidden="true" className="text-white/90 select-none mt-[1px]">
                              •
                            </span>
                            <span>{bullet}</span>
                          </motion.li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* More Insights Related Articles Section with Word-Masked Reveal & Parallax Cards */}
      <section
        aria-label="More insights to help you"
        className="border-t border-white/[0.06] py-20 lg:py-28 bg-[#0C0E12]"
      >
        <div className="atlas-container">
          <div className="mb-12 lg:mb-16">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
              className="atlas-kicker block mb-4"
            >
              [OUR BLOG]
            </motion.span>

            <motion.h2
              aria-label="More insights to help you"
              variants={MORE_HEADING_CONTAINER}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.35 }}
              className="font-display text-4xl sm:text-5xl lg:text-[64px] font-medium leading-[1.06] tracking-[-0.04em] text-white"
            >
              {['More', 'insights'].map((word, idx) => (
                <React.Fragment key={`more-l1-${idx}`}>
                  <span className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
                    <motion.span variants={HERO_WORD_VARIANT} className="inline-block">
                      {word}
                    </motion.span>
                  </span>
                  {idx === 0 ? ' ' : ''}
                </React.Fragment>
              ))}
              <br />
              {['to', 'help', 'you'].map((word, idx) => (
                <React.Fragment key={`more-l2-${idx}`}>
                  <span className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
                    <motion.span variants={HERO_WORD_VARIANT} className="inline-block">
                      {word}
                    </motion.span>
                  </span>
                  {idx < 2 ? ' ' : ''}
                </React.Fragment>
              ))}
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-7 gap-y-12">
            {relatedPosts.map((related, idx) => (
              <RelatedBlogCard
                key={related.id}
                related={related}
                index={idx}
                onSelectPost={onSelectPost}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Shared Closing CTA Banner matching Reference Screenshot 8 */}
      <FinalCta onOpenContact={onOpenContact} />
    </div>
  );
}
