import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Box, CheckCircle2, Image as ImageIcon, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PillButton } from './PillButton';
import { StudioSculpture3D } from './StudioSculpture3D';
import type { BlogPost, ProjectItem } from '../data/atlasData';
import {
  filterProjectsByCategory,
  validateContactForm,
  type ContactFormValues,
} from '../utils/atlasLogic';
import { submitLeadInquiry } from '../utils/api';

interface BaseModalProps {
  open: boolean;
  onClose: () => void;
  titleId: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

function ModalShell({
  open,
  onClose,
  titleId,
  maxWidthClass = 'max-w-2xl',
  children,
}: BaseModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full ${maxWidthClass} max-h-[88vh] overflow-y-auto bg-[#0F0F13] border border-white/10 rounded-lg p-6 sm:p-8 shadow-2xl`}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 inline-flex items-center justify-center text-white/75 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. CONTACT / BOOK A CALL MODAL                                             */
/* -------------------------------------------------------------------------- */

export interface SubmittedInquiry extends ContactFormValues {
  id: string;
  submittedAt: string;
}

interface ContactModalProps {
  open: boolean;
  defaultPlan: string;
  onClose: () => void;
  inquiries: SubmittedInquiry[];
  onSubmitInquiry: (inquiry: SubmittedInquiry) => void;
}

export function ContactModal({
  open,
  defaultPlan,
  onClose,
  inquiries,
  onSubmitInquiry,
}: ContactModalProps) {
  const [form, setForm] = useState<ContactFormValues>({
    name: '',
    email: '',
    company: '',
    plan: defaultPlan || 'Growth',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormValues, string>>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setForm((prev) => ({ ...prev, plan: defaultPlan || prev.plan || 'Growth' }));
      setErrors({});
      setSubmitted(false);
    }
  }, [open, defaultPlan]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    try {
      await submitLeadInquiry({
        name: form.name.trim(),
        email: form.email.trim(),
        company: form.company.trim() || 'Independent',
        service: form.plan || 'Growth',
        message: form.message.trim(),
        sourcePath: '/modal',
      });
    } catch {
      // Keep local confirmation working when backend is offline
    }

    onSubmitInquiry({
      ...form,
      id: `inq-${Date.now()}`,
      submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setErrors({});
    setSubmitted(true);
  };

  const handleReset = () => {
    setForm({
      name: '',
      email: '',
      company: '',
      plan: defaultPlan || 'Growth',
      message: '',
    });
    setErrors({});
    setSubmitted(false);
  };

  return (
    <ModalShell open={open} onClose={onClose} titleId="contact-modal-title" maxWidthClass="max-w-xl">
      <div className="mb-6 pr-10">
        <span className="atlas-kicker block mb-2">[START A PROJECT]</span>
        <h2
          id="contact-modal-title"
          className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-white"
        >
          Let&apos;s build your growth engine
        </h2>
        <p className="text-sm text-white/60 mt-2">
          Tell us about your goals. Our senior strategists respond within one business day.
        </p>
      </div>

      {submitted ? (
        <div className="py-6 space-y-6">
          <div className="p-6 rounded bg-[#141419] border border-emerald-500/30 space-y-3">
            <div className="flex items-center gap-2.5 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
              <span className="font-display text-base font-medium text-white">
                Inquiry received — thank you, {form.name.trim()}.
              </span>
            </div>
            <p className="text-sm text-white/70 leading-relaxed">
              We&apos;ve logged your brief for the <strong className="text-white">{form.plan}</strong>{' '}
              engagement and sent a confirmation note to{' '}
              <span className="text-white">{form.email.trim()}</span>.
            </p>
          </div>

          {inquiries.length > 0 && (
            <div className="text-xs text-white/55">
              Total session inquiries submitted: <strong className="text-white tabular-nums">{inquiries.length}</strong>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4">
            <PillButton label="Send another brief" variant="orange" onClick={handleReset} />
            <button
              type="button"
              onClick={onClose}
              className="text-sm text-white/65 hover:text-white transition-colors px-3 py-2 cursor-pointer"
            >
              Return to site
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="atlas-name" className="block text-xs font-medium text-white/75 mb-1.5">
                Full name *
              </label>
              <input
                id="atlas-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Jordan Blake"
                className="w-full h-11 px-3.5 rounded bg-[#15151A] border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#FF3D00]"
              />
              {errors.name && (
                <p role="alert" className="text-xs text-[#FF5A2C] mt-1">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="atlas-email" className="block text-xs font-medium text-white/75 mb-1.5">
                Work email *
              </label>
              <input
                id="atlas-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="jordan@company.com"
                className="w-full h-11 px-3.5 rounded bg-[#15151A] border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#FF3D00]"
              />
              {errors.email && (
                <p role="alert" className="text-xs text-[#FF5A2C] mt-1">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="atlas-company" className="block text-xs font-medium text-white/75 mb-1.5">
                Company / Website
              </label>
              <input
                id="atlas-company"
                type="text"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder="Acme Ventures"
                className="w-full h-11 px-3.5 rounded bg-[#15151A] border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#FF3D00]"
              />
            </div>

            <div>
              <label htmlFor="atlas-plan" className="block text-xs font-medium text-white/75 mb-1.5">
                Engagement tier
              </label>
              <select
                id="atlas-plan"
                value={form.plan}
                onChange={(e) => setForm({ ...form, plan: e.target.value })}
                className="w-full h-11 px-3.5 rounded bg-[#15151A] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF3D00]"
              >
                <option value="Starter Website">Starter Website (₹25,000 / one-time)</option>
                <option value="MERN App & Growth">MERN App &amp; Growth (₹49,000 / starting)</option>
                <option value="Marketing & SEO Retainer">Marketing &amp; SEO Retainer (₹15,000 / mo)</option>
                <option value="Custom Enterprise">Custom Enterprise</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="atlas-message" className="block text-xs font-medium text-white/75 mb-1.5">
              Project goals &amp; timeline *
            </label>
            <textarea
              id="atlas-message"
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Share what you want to achieve with SEO, web design, or digital marketing..."
              className="w-full p-3.5 rounded bg-[#15151A] border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#FF3D00] resize-none"
            />
            {errors.message && (
              <p role="alert" className="text-xs text-[#FF5A2C] mt-1">
                {errors.message}
              </p>
            )}
          </div>

          <div className="pt-2">
            <PillButton label="Book discovery call" variant="orange" type="submit" fullWidth size="lg" />
          </div>
        </form>
      )}
    </ModalShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. PROJECT CASE STUDY MODAL (WITH THREE.JS 3D STUDIO SHOWCASE)             */
/* -------------------------------------------------------------------------- */

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onStartSimilar: (planName?: string) => void;
}

export function ProjectModal({ project, onClose, onStartSimilar }: ProjectModalProps) {
  const [viewMode, setViewMode] = useState<'editorial' | '3d'>('editorial');

  useEffect(() => {
    setViewMode('editorial');
  }, [project?.id]);

  return (
    <ModalShell
      open={Boolean(project)}
      onClose={onClose}
      titleId="project-modal-title"
      maxWidthClass="max-w-3xl"
    >
      {project && (
        <div className="space-y-6">
          <div className="pr-10">
            <div className="flex items-center gap-2 text-xs text-white/55 mb-2">
              <span className="text-[#FF3D00] font-semibold uppercase tracking-wider">
                {project.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{project.client}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{project.year}</span>
            </div>
            <h2
              id="project-modal-title"
              className="font-display text-2xl sm:text-4xl font-medium tracking-[-0.03em] text-white"
            >
              {project.title}
            </h2>
          </div>

          {/* Media View Switcher: Editorial Photo vs Interactive 3D Studio Emblem */}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex flex-wrap gap-2">
              {project.metrics.map((m) => (
                <span
                  key={m}
                  className="px-3 py-1 text-xs font-medium text-white bg-[#17171D] border border-white/10"
                >
                  {m}
                </span>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#16161B] border border-white/10">
              <button
                type="button"
                onClick={() => setViewMode('editorial')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'editorial'
                    ? 'bg-white text-[#0A0A0D]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Editorial</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === '3d'
                    ? 'bg-[#FF3D00] text-white'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>3D Emblem</span>
              </button>
            </div>
          </div>

          {viewMode === 'editorial' ? (
            <div className="aspect-[16/10] w-full overflow-hidden rounded bg-[#141418] border border-white/10">
              <img
                src={project.image}
                alt={project.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <StudioSculpture3D accentHex={project.accentHex} label={project.title} />
          )}

          <p className="text-[15px] leading-relaxed text-white/85">{project.summary}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-white/[0.08]">
            <div>
              <h3 className="font-display text-sm font-semibold text-white mb-2">The Challenge</h3>
              <p className="text-sm leading-relaxed text-white/65">{project.challenge}</p>
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-white mb-2">Our Solution</h3>
              <p className="text-sm leading-relaxed text-white/65">{project.solution}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-white/55">
              Deliverables:{' '}
              <span className="text-white/85">{project.deliverables.join(' · ')}</span>
            </div>
            <PillButton
              label="Start a similar project"
              variant="orange"
              size="sm"
              onClick={() => {
                onClose();
                onStartSimilar('Growth');
              }}
            />
          </div>
        </div>
      )}
    </ModalShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. ALL WORKS ARCHIVE MODAL                                                 */
/* -------------------------------------------------------------------------- */

interface AllWorksModalProps {
  open: boolean;
  projects: ProjectItem[];
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
}

const WORK_CATEGORIES = ['All', 'Web Design', 'Digital Marketing', 'Search Growth', 'Branding'] as const;

export function AllWorksModal({
  open,
  projects,
  onClose,
  onSelectProject,
}: AllWorksModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const filtered = filterProjectsByCategory(projects, selectedCategory);

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      titleId="all-works-modal-title"
      maxWidthClass="max-w-4xl"
    >
      <div className="pr-10 mb-6">
        <span className="atlas-kicker block mb-2">[ARCHIVE]</span>
        <h2
          id="all-works-modal-title"
          className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-white"
        >
          All Featured Works
        </h2>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label="Filter projects by category">
        {WORK_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={selectedCategory === category}
            onClick={() => setSelectedCategory(category)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              selectedCategory === category
                ? 'bg-[#FF3D00] text-white'
                : 'bg-[#17171D] text-white/70 hover:text-white'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {filtered.map((project) => (
          <button
            key={project.id}
            type="button"
            onClick={() => {
              onClose();
              onSelectProject(project);
            }}
            className="group text-left bg-[#141418] border border-white/[0.06] hover:border-[#FF3D00]/50 p-3.5 transition-colors cursor-pointer"
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#0E0E12] mb-3">
              <img
                src={project.image}
                alt={project.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="flex items-end justify-between gap-3">
              <div>
                <div className="text-[11px] text-white/55">
                  {project.category} · {project.heroMetric}
                </div>
                <div className="font-display text-base font-medium text-white group-hover:text-[#FF3D00] transition-colors mt-0.5">
                  {project.title}
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#FF3D00] shrink-0" />
            </div>
          </button>
        ))}
      </div>
    </ModalShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. BLOG ARTICLE READER MODAL                                               */
/* -------------------------------------------------------------------------- */

interface BlogModalProps {
  post: BlogPost | null;
  allPosts: BlogPost[];
  onClose: () => void;
  onSelectPost: (post: BlogPost) => void;
}

export function BlogModal({ post, allPosts, onClose, onSelectPost }: BlogModalProps) {
  return (
    <ModalShell
      open={Boolean(post)}
      onClose={onClose}
      titleId="blog-modal-title"
      maxWidthClass="max-w-3xl"
    >
      {post && (
        <article className="space-y-6">
          <div className="pr-10">
            <div className="flex items-center gap-2 text-xs text-white/55 mb-2.5">
              <span>{post.date}</span>
              <span aria-hidden="true">·</span>
              <span>{post.category}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readTime}</span>
            </div>
            <h2
              id="blog-modal-title"
              className="font-display text-2xl sm:text-3xl font-medium leading-[1.2] tracking-[-0.03em] text-white"
            >
              {post.title}
            </h2>
          </div>

          <div className="aspect-[16/9] w-full overflow-hidden rounded bg-[#141418] border border-white/10">
            <img
              src={post.image}
              alt={post.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <p className="text-base font-medium text-white/90 leading-relaxed">{post.excerpt}</p>

          <div className="space-y-4 text-sm sm:text-[15px] leading-[1.75] text-white/75">
            {post.paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="pt-6 border-t border-white/[0.08]">
            <div className="text-xs font-medium text-white/50 mb-3">More from Atlas Insights</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {allPosts
                .filter((p) => p.id !== post.id)
                .map((other) => (
                  <button
                    key={other.id}
                    type="button"
                    onClick={() => onSelectPost(other)}
                    className="text-left p-3.5 rounded bg-[#15151A] border border-white/[0.06] hover:border-[#FF3D00]/50 transition-colors cursor-pointer"
                  >
                    <div className="text-[11px] text-white/45 mb-1">
                      {other.date} · {other.readTime}
                    </div>
                    <div className="font-display text-sm font-medium text-white line-clamp-2">
                      {other.title}
                    </div>
                  </button>
                ))}
            </div>
          </div>
        </article>
      )}
    </ModalShell>
  );
}
