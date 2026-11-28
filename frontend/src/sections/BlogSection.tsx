import React from 'react';
import { PillButton } from '../components/PillButton';
import { ATLAS_EASE, AtlasRevealBlock, AtlasWordReveal } from '../components/AtlasMotion';
import type { BlogPost } from '../data/atlasData';

interface BlogSectionProps {
  posts: BlogPost[];
  onSelectPost: (post: BlogPost) => void;
  onSeeAllBlogs: () => void;
}

export function BlogSection({ posts, onSelectPost, onSeeAllBlogs }: BlogSectionProps) {
  return (
    <section
      id="blog"
      className="py-24 lg:py-32 bg-[#0A0A0D] border-t border-white/[0.06]"
    >
      <div className="atlas-container">
        {/* Header Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14 lg:mb-16">
          <div className="lg:col-span-7 space-y-4">
            <AtlasRevealBlock y={20} duration={0.6} ease={ATLAS_EASE}>
              <span className="atlas-kicker block">[OUR BLOG]</span>
            </AtlasRevealBlock>
            <AtlasWordReveal
              as="h2"
              lines={['Insights for', 'modern brands']}
              className="font-display text-[clamp(2.5rem,5vw,4.35rem)] font-medium leading-[1.06] tracking-[-0.04em] text-white"
            />
          </div>

          <AtlasRevealBlock delay={0.1} className="lg:col-span-4 lg:col-start-9">
            <div className="space-y-5">
              <p className="text-sm leading-relaxed text-white/65 max-w-[290px]">
                Explore expert insights on SEO, marketing, design &amp; branding
              </p>
              <PillButton
                label="See all blog"
                variant="orange"
                onClick={onSeeAllBlogs}
              />
            </div>
          </AtlasRevealBlock>
        </div>

        {/* 3-Column Editorial Article Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {posts.slice(0, 3).map((post, idx) => (
            <AtlasRevealBlock key={post.id} delay={idx * 0.12}>
              <article className="group h-full">
                <button
                  type="button"
                  onClick={() => onSelectPost(post)}
                  aria-label={`Read article: ${post.title}`}
                  className="w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3D00] rounded-sm"
                >
                  <div className="aspect-[4/3.6] w-full overflow-hidden bg-[#131317] border border-white/[0.06] mb-5">
                    <img
                      src={post.image}
                      alt={post.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>

                  {/* Clean unboxed metadata with dot separator */}
                  <div className="flex items-center gap-2 text-xs text-white/55 mb-2.5">
                    <span>{post.date}</span>
                    <span aria-hidden="true">•</span>
                    <span>{post.category}</span>
                  </div>

                  <h3 className="font-display text-lg sm:text-[19px] font-medium leading-[1.35] tracking-[-0.02em] text-white group-hover:text-[#FF3D00] transition-colors">
                    {post.title}
                  </h3>
                </button>
              </article>
            </AtlasRevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
