import React, { useState } from 'react';
import {
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Globe,
  GraduationCap,
  HeartHandshake,
  IndianRupee,
  MapPin,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ModernHeroSection } from '../components/ui/modren-and-stunning-hero-section';
import { PillButton } from '../components/PillButton';
import { ATLAS_EASE, AtlasRevealBlock, AtlasWordReveal } from '../components/AtlasMotion';
import { FinalCta } from '../sections/FinalCta';
import { submitCareerApplication } from '../utils/api';

interface CareerPageProps {
  onOpenContact: (defaultPlan?: string) => void;
}

interface PerkItem {
  title: string;
  description: string;
  icon: React.ReactNode;
}

interface RoleItem {
  id: string;
  title: string;
  location: string;
  type: string;
  compensation: string;
  experience: string;
  description: string;
  tags: string[];
}

const PERKS: PerkItem[] = [
  {
    title: 'Rapid Career Growth',
    description:
      'Fast-track promotions based on real ownership and impact. High-performing team members grow 2–3x faster.',
    icon: <TrendingUp className="w-6 h-6 text-[#FF3D00]" />,
  },
  {
    title: 'Flexible Hybrid Work',
    description:
      'Work from our Civil Lines, Delhi studio or remotely. We measure outcomes and craft, not attendance.',
    icon: <Globe className="w-6 h-6 text-[#FF3D00]" />,
  },
  {
    title: 'Continuous Learning',
    description:
      'Access to premium engineering courses, design workshops, certifications, and industry conferences.',
    icon: <GraduationCap className="w-6 h-6 text-[#FF3D00]" />,
  },
  {
    title: 'Competitive Compensation',
    description:
      'Above-market salaries paired with performance bonuses, annual hikes, and project delivery incentives.',
    icon: <IndianRupee className="w-6 h-6 text-[#FF3D00]" />,
  },
  {
    title: 'Collaborative Culture',
    description:
      'A tight-knit crew of engineers, designers, and strategists who ship ambitiously and celebrate wins together.',
    icon: <HeartHandshake className="w-6 h-6 text-[#FF3D00]" />,
  },
  {
    title: 'Real-World Impact',
    description:
      'Build flagship platforms and growth engines that genuinely scale ambitious Indian and global brands.',
    icon: <Sparkles className="w-6 h-6 text-[#FF3D00]" />,
  },
];

const OPEN_ROLES: RoleItem[] = [
  {
    id: 'mern-dev',
    title: 'Full Stack Web Developer (MERN)',
    location: 'Delhi (Hybrid)',
    type: 'Full-Time',
    compensation: '₹3.5L – ₹7L / year',
    experience: '1–3 Years',
    description:
      'Build and maintain high-performance web applications using React.js, Node.js, Express, and MongoDB. Collaborate with designers and clients to ship pixel-perfect products.',
    tags: ['React.js', 'Node.js', 'Express.js', 'MongoDB'],
  },
  {
    id: 'digital-marketing',
    title: 'Digital Marketing Specialist',
    location: 'Delhi (Hybrid)',
    type: 'Full-Time',
    compensation: '₹2.5L – ₹5L / year',
    experience: '1–2 Years',
    description:
      'Manage SEO campaigns, social media growth, and paid advertising across 10+ client accounts with a strong analytical and performance mindset.',
    tags: ['Google Ads', 'Meta Ads', 'Analytics', 'Growth'],
  },
  {
    id: 'seo-content',
    title: 'SEO & Content Marketing Specialist',
    location: 'Remote / Delhi',
    type: 'Full-Time',
    compensation: '₹2L – ₹4L / year',
    experience: '1+ Year',
    description:
      'Drive organic growth through keyword research, technical & on-page SEO, link building, and high-converting editorial content.',
    tags: ['Technical SEO', 'Ahrefs / SEMrush', 'Content Strategy'],
  },
  {
    id: 'ui-ux-designer',
    title: 'UI/UX Designer',
    location: 'Delhi (Hybrid)',
    type: 'Full-Time',
    compensation: '₹2.5L – ₹5L / year',
    experience: '1–3 Years',
    description:
      'Craft conversion-focused user interfaces and scalable Figma design systems across web platforms and mobile applications.',
    tags: ['Figma', 'Design Systems', 'Prototyping', 'Web & Mobile'],
  },
  {
    id: 'video-editor',
    title: 'Video Editor & Content Creator',
    location: 'Delhi / Remote',
    type: 'Full-Time / Freelance',
    compensation: '₹1.8L – ₹4L / year',
    experience: 'Fresher / Experienced',
    description:
      'Edit engaging brand films, short-form reels, and commercial product videos with crisp pacing and motion graphics.',
    tags: ['Premiere Pro', 'After Effects', 'Reels & Shorts'],
  },
  {
    id: 'bde',
    title: 'Business Development Executive',
    location: 'Delhi',
    type: 'Full-Time',
    compensation: '₹2L – ₹5L + Commission',
    experience: '0–2 Years',
    description:
      'Partner with founders and marketing leaders to scope high-impact web engineering, SEO, and growth retainers.',
    tags: ['B2B Sales', 'Client Discovery', 'Proposals'],
  },
];

export function CareerPage({ onOpenContact }: CareerPageProps) {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const openModal = (roleTitle: string) => {
    setSelectedRole(roleTitle);
    setSubmitted(false);
    setErrorMsg('');
  };

  const closeModal = () => {
    setSelectedRole(null);
    setSubmitted(false);
    setErrorMsg('');
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      await submitCareerApplication({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role: selectedRole,
        portfolioUrl: portfolioUrl.trim(),
        coverNote: coverNote.trim(),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setPortfolioUrl('');
      setCoverNote('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div data-testid="careers-page" className="bg-[#0C0E12]">
      <ModernHeroSection
        titleTop="Careers at"
        titleAccent="Fitscalez."
        subtitle="Join a team of builders, designers, and growth strategists crafting digital products that move metrics."
        primaryLabel="Apply now"
        onOpenContact={() => openModal('General Application')}
        showComposer={false}
        compact
      />

      {/* Culture & Perks Section */}
      <section className="py-20 lg:py-28 bg-[#0A0A0D] border-b border-white/[0.06]">
        <div className="atlas-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
            <div className="lg:col-span-7 space-y-4">
              <AtlasRevealBlock y={20} duration={0.6} ease={ATLAS_EASE}>
                <span className="atlas-kicker block">[WHY FITSCALEZ]</span>
              </AtlasRevealBlock>
              <AtlasWordReveal
                as="h2"
                lines={['A workplace where', 'you actually grow']}
                className="font-display text-[clamp(2.3rem,4.5vw,3.9rem)] font-medium leading-[1.06] tracking-[-0.04em] text-white"
              />
            </div>
            <AtlasRevealBlock delay={0.1} className="lg:col-span-4 lg:col-start-9">
              <p className="text-sm leading-relaxed text-white/65 max-w-[300px]">
                High ownership, direct client impact, and an environment built for rapid skill
                acceleration.
              </p>
            </AtlasRevealBlock>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border border-white/[0.06] bg-[#111318]">
            {PERKS.map((perk, idx) => (
              <div
                key={perk.title}
                className={`group relative p-8 sm:p-9 space-y-5 border-white/[0.06] transition-all duration-300 hover:bg-[#FF3D00] ${
                  idx < 3 ? 'border-b' : 'border-b lg:border-b-0'
                } ${idx % 3 !== 2 ? 'lg:border-r' : ''} ${idx % 2 === 0 ? 'md:border-r' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded bg-[#FF3D00]/10 border border-[#FF3D00]/25 group-hover:bg-white group-hover:border-white group-hover:scale-105 transition-all duration-300 flex items-center justify-center">
                    {perk.icon}
                  </div>
                  <span className="font-mono text-xs text-white/20 group-hover:text-white/90 transition-colors duration-300">
                    [0{idx + 1}]
                  </span>
                </div>
                <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-white transition-transform duration-300 group-hover:translate-x-0.5">
                  {perk.title}
                </h3>
                <p className="text-sm leading-relaxed text-white/65 group-hover:text-white/95 transition-colors duration-300">
                  {perk.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Roles Section */}
      <section className="py-20 lg:py-28 bg-[#0C0E12]">
        <div className="atlas-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
            <div className="lg:col-span-7 space-y-4">
              <AtlasRevealBlock y={20} duration={0.6} ease={ATLAS_EASE}>
                <span className="atlas-kicker block">[OPEN ROLES]</span>
              </AtlasRevealBlock>
              <AtlasWordReveal
                as="h2"
                lines={["We're hiring", 'ambitious talent']}
                className="font-display text-[clamp(2.3rem,4.5vw,3.9rem)] font-medium leading-[1.06] tracking-[-0.04em] text-white"
              />
            </div>
            <AtlasRevealBlock delay={0.1} className="lg:col-span-4 lg:col-start-9">
              <PillButton
                label="Send general resume"
                variant="orange"
                onClick={() => openModal('General Application')}
              />
            </AtlasRevealBlock>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {OPEN_ROLES.map((role) => (
              <article
                key={role.id}
                className="bg-[#111318] border border-white/[0.06] hover:border-[#FF3D00]/60 hover:bg-[#14171E] hover:-translate-y-1 transition-all duration-300 p-7 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Hiring
                    </span>
                    <span className="text-xs text-white/55">{role.experience}</span>
                  </div>

                  <h3 className="font-display text-2xl font-medium tracking-[-0.025em] text-white">
                    {role.title}
                  </h3>

                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/70">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#FF3D00]" />
                      {role.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-[#FF3D00]" />
                      {role.type}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#FF3D00]" />
                      {role.compensation}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-white/70">{role.description}</p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {role.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-full text-[11px] font-medium text-white/80 bg-[#0C0E12] border border-white/[0.08]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => openModal(role.title)}
                    className="group inline-flex items-center gap-2 text-sm font-medium text-[#FF3D00] hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Apply for this position</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FinalCta onOpenContact={onOpenContact} />

      {/* Application Modal */}
      <AnimatePresence>
        {selectedRole && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80"
            onClick={closeModal}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: ATLAS_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#0F0F13] border border-white/10 rounded-lg p-6 sm:p-8 shadow-2xl"
            >
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close application form"
                className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 inline-flex items-center justify-center text-white/75 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {submitted ? (
                <div className="py-8 text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-[#FF3D00] mx-auto" />
                  <h3 className="font-display text-2xl font-medium text-white">
                    Application Received
                  </h3>
                  <p className="text-sm text-white/70 max-w-sm mx-auto">
                    Thank you for applying for <strong>{selectedRole}</strong>. Our team will review
                    your profile and reach out shortly.
                  </p>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="mt-2 px-6 py-2.5 bg-[#FF3D00] text-white text-sm font-medium cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <>
                  <span className="atlas-kicker block mb-2">[APPLY NOW]</span>
                  <h2 className="font-display text-2xl font-medium text-white mb-6 pr-8">
                    {selectedRole}
                  </h2>

                  <form onSubmit={handleApply} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-white/65 mb-1.5">Full Name *</label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your full name"
                          className="w-full h-11 px-3.5 rounded bg-[#15151A] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF3D00]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-white/65 mb-1.5">Email *</label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@email.com"
                          className="w-full h-11 px-3.5 rounded bg-[#15151A] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF3D00]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-white/65 mb-1.5">Phone *</label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 99999 99999"
                          className="w-full h-11 px-3.5 rounded bg-[#15151A] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF3D00]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-white/65 mb-1.5">
                          LinkedIn / Portfolio URL
                        </label>
                        <input
                          type="url"
                          value={portfolioUrl}
                          onChange={(e) => setPortfolioUrl(e.target.value)}
                          placeholder="https://linkedin.com/in/..."
                          className="w-full h-11 px-3.5 rounded bg-[#15151A] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF3D00]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-white/65 mb-1.5">
                        Tell us about yourself &amp; your work *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={coverNote}
                        onChange={(e) => setCoverNote(e.target.value)}
                        placeholder="Share your experience, key projects, and why you'd be a great fit..."
                        className="w-full p-3.5 rounded bg-[#15151A] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF3D00]"
                      />
                    </div>

                    {errorMsg && <p className="text-xs text-[#FF3D00]">{errorMsg}</p>}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full h-11 bg-[#FF3D00] hover:bg-[#FF521B] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {submitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
