import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  MapPin,
  MessageCircle,
  PhoneCall,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from 'motion/react';
import { ModernHeroSection } from '../components/ui/modren-and-stunning-hero-section';
import { TEAM_BANNER_IMAGE } from '../data/atlasData';
import { validateContactForm, type ContactFormValues } from '../utils/atlasLogic';
import { submitLeadInquiry } from '../utils/api';
import type { SubmittedInquiry } from '../components/Modals';

interface ContactPageProps {
  defaultService?: string;
  inquiries: SubmittedInquiry[];
  onSubmitInquiry: (inquiry: SubmittedInquiry) => void;
}

const SERVICE_OPTIONS = [
  'Branding',
  'Web design',
  'Web development',
  'Digital marketing',
  'Search optimization',
  'General Inquiry',
] as const;

interface ContactChannelItem {
  id: string;
  title: string;
  description: string;
  actionLabel: string;
  copyValue: string;
  feedbackText: string;
  icon: 'phone' | 'email' | 'location';
}

const CONTACT_CHANNELS: ContactChannelItem[] = [
  {
    id: 'call',
    title: 'Call us',
    description:
      'Call us at +91 9599433616 for direct support. Our team is available Monday through Saturday.',
    actionLabel: 'Get started',
    copyValue: '+91 9599433616',
    feedbackText: 'Phone number copied: +91 9599433616',
    icon: 'phone',
  },
  {
    id: 'email',
    title: 'Email us',
    description:
      'Reach us at fitscalezofficial@gmail.com for detailed consultations or service requests.',
    actionLabel: 'Get started',
    copyValue: 'fitscalezofficial@gmail.com',
    feedbackText: 'Email copied: fitscalezofficial@gmail.com',
    icon: 'email',
  },
  {
    id: 'office',
    title: 'Office Address',
    description:
      'Visit our main office at 24, Shri Ram Road, Civil Lines, Delhi - 110054, India.',
    actionLabel: 'Get started',
    copyValue: '24, Shri Ram Road, Civil Lines, Delhi - 110054, India',
    feedbackText: 'Address copied to clipboard',
    icon: 'location',
  },
];

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface InteractiveChannelCardProps {
  channel: ContactChannelItem;
  index: number;
  onActivate: (channel: ContactChannelItem) => void;
  copiedId: string | null;
}

function InteractiveChannelCard({
  channel,
  index,
  onActivate,
  copiedId,
}: InteractiveChannelCardProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);

  const rawX = useMotionValue(180);
  const rawY = useMotionValue(96);
  const springX = useSpring(rawX, { stiffness: 320, damping: 26, mass: 0.45 });
  const springY = useSpring(rawY, { stiffness: 320, damping: 26, mass: 0.45 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    rawX.set(e.clientX - rect.left - 28);
    rawY.set(e.clientY - rect.top - 28);
  };

  const renderIcon = () => {
    if (channel.icon === 'phone') {
      return <PhoneCall className="w-8 h-8 text-white" strokeWidth={1.65} />;
    }
    if (channel.icon === 'email') {
      return <MessageCircle className="w-8 h-8 text-white" strokeWidth={1.65} />;
    }
    return <MapPin className="w-8 h-8 text-white" strokeWidth={1.65} />;
  };

  const isCopied = copiedId === channel.id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.75, delay: index * 0.12, ease: EASE_OUT_EXPO }}
      className="h-full"
    >
      <button
        ref={cardRef}
        type="button"
        data-contact-channel-card
        onMouseEnter={(e) => {
          handleMouseMove(e);
          setHovered(true);
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHovered(false)}
        onClick={() => onActivate(channel)}
        className={`group relative w-full h-[320px] sm:h-[340px] p-9 sm:p-10 text-left flex flex-col justify-between overflow-hidden border transition-colors duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3D00] ${hovered
            ? 'bg-[#FF3D00] border-[#FF3D00] text-white'
            : 'bg-[#101216] border-white/[0.05] text-white'
          }`}
      >
        {/* Framer Motion spring-tracked floating white circular arrow badge (matches Screenshot 4) */}
        <motion.div
          aria-hidden="true"
          style={{ x: springX, y: springY }}
          initial={false}
          animate={{
            opacity: hovered ? 1 : 0,
            scale: hovered ? 1 : 0.45,
          }}
          transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
          className="pointer-events-none absolute top-0 left-0 z-20 w-14 h-14 rounded-full bg-white text-[#0C0E12] shadow-[0_12px_30px_rgba(0,0,0,0.35)] hidden md:flex items-center justify-center"
        >
          <ArrowUpRight className="w-5 h-5" strokeWidth={2} />
        </motion.div>

        {/* Top icon */}
        <div className="relative z-10">{renderIcon()}</div>

        {/* Middle copy — uniform top spacing so titles align horizontally across all 3 cards */}
        <div className="relative z-10 space-y-3 mt-12">
          <h3 className="font-display text-2xl sm:text-[27px] font-medium tracking-[-0.03em] text-white">
            {channel.title}
          </h3>
          <p
            className={`text-[14.5px] leading-[1.6] max-w-[300px] transition-colors duration-300 ${hovered ? 'text-white/95' : 'text-white/75'
              }`}
          >
            {channel.description}
          </p>
        </div>

        {/* Bottom action row */}
        <div className="relative z-10 mt-auto pt-6 inline-flex items-center gap-2 text-[15px] font-medium text-white">
          <span>{isCopied ? 'Copied!' : channel.actionLabel}</span>
          <ArrowUpRight
            className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={2}
          />
        </div>
      </button>
    </motion.div>
  );
}

export function ContactPage({
  defaultService = '',
  inquiries,
  onSubmitInquiry,
}: ContactPageProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const mapInitialService = (val: string) => {
    const match = SERVICE_OPTIONS.find(
      (opt) => opt.toLowerCase() === val.toLowerCase()
    );
    return match || '';
  };

  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    company: '',
    plan: mapInitialService(defaultService),
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormValues, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [copiedChannelId, setCopiedChannelId] = useState<string | null>(null);
  const [channelNotice, setChannelNotice] = useState<string | null>(null);

  useEffect(() => {
    const mapped = mapInitialService(defaultService);
    if (mapped) {
      setValues((prev) => ({ ...prev, plan: mapped }));
    }
  }, [defaultService]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    const cleanPayload = {
      name: values.name.trim(),
      email: values.email.trim(),
      company: values.company.trim() || 'Independent',
      service: values.plan || 'General Inquiry',
      message: values.message.trim(),
      sourcePath: '/contact',
    };

    try {
      await submitLeadInquiry(cleanPayload);
    } catch {
      // Keep local inquiry confirmation working even when backend is offline
    }

    onSubmitInquiry({
      id: `inq-${Date.now()}`,
      name: cleanPayload.name,
      email: cleanPayload.email,
      company: cleanPayload.company,
      plan: cleanPayload.service,
      message: cleanPayload.message,
      submittedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    });
    setSubmitted(true);
  };

  const handleReset = () => {
    setValues({
      name: '',
      email: '',
      company: '',
      plan: '',
      message: '',
    });
    setErrors({});
    setSubmitted(false);
  };

  const handleChannelActivate = (channel: ContactChannelItem) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(channel.copyValue).catch(() => { });
    }
    setCopiedChannelId(channel.id);
    setChannelNotice(channel.feedbackText);
    window.setTimeout(() => {
      setCopiedChannelId((prev) => (prev === channel.id ? null : prev));
    }, 2400);

    // Smoothly bring the inquiry form into view for quick follow-up
    if (channel.id === 'email') {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => nameInputRef.current?.focus(), 450);
    }
  };

  return (
    <div data-testid="contact-page" className="bg-[#0C0E12]">
      {/* Volumetric Hero Banner matching Screenshot 1 */}
      <ModernHeroSection
        titleTop="Let's build"
        titleAccent="together."
        subtitle="Tell us about your goals, and we'll create a strategy tailored to your business."
        primaryLabel="Book a call"
        onOpenContact={() => {
          formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          window.setTimeout(() => nameInputRef.current?.focus(), 400);
        }}
        showComposer={false}
        compact
      />

      {/* Main Split Two-Column Inquiry Grid matching Screenshots 2 & 3 */}
      <section aria-label="Project inquiry form" className="py-20 lg:py-28 bg-[#0C0E12]">
        <div className="atlas-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-stretch">
            {/* Left Column: Editorial Intro + Monochrome Studio Team Image */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-12">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
                className="space-y-4 pt-2"
              >
                <h2 className="font-display text-3xl sm:text-[38px] font-medium leading-[1.12] tracking-[-0.035em] text-white">
                  Let&apos;s build something great
                </h2>
                <p className="text-[15px] leading-[1.6] text-white/65 max-w-[350px]">
                  We&apos;d love to learn about your business, understand your objectives, and
                  explore how Fitscalez can help you accelerate growth online.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 36, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.85, delay: 0.1, ease: EASE_OUT_EXPO }}
                className="overflow-hidden border border-white/[0.06] bg-[#12141A] aspect-[16/10.5] w-full max-w-[490px]"
              >
                <img
                  src={TEAM_BANNER_IMAGE}
                  alt="Fitscalez creative team collaborating around studio workstations"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover grayscale contrast-110 transition-transform duration-700 ease-out hover:scale-105"
                />
              </motion.div>
            </div>

            {/* Right Column: Dark Matte Contact Form Card */}
            <motion.div
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="lg:col-span-6 lg:col-start-7 bg-[#101216] border border-white/[0.06] p-7 sm:p-10"
            >
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="contact-success"
                    initial={{ opacity: 0, y: 18, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                    className="h-full min-h-[480px] flex flex-col items-center justify-center text-center py-8"
                  >
                    <motion.div
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 280, damping: 20, delay: 0.08 }}
                      className="w-16 h-16 rounded-full bg-[#FF3D00]/15 border border-[#FF3D00]/40 flex items-center justify-center text-[#FF3D00] mb-6"
                    >
                      <CheckCircle2 className="w-8 h-8" />
                    </motion.div>
                    <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-white mb-3">
                      Message received
                    </h3>
                    <p className="text-[15px] text-white/70 max-w-md leading-relaxed mb-8">
                      Thank you, <span className="text-white font-medium">{values.name}</span>.
                      Our strategy team will respond to{' '}
                      <span className="text-white font-medium">{values.email}</span> within one
                      business day.
                    </p>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleReset}
                      className="px-7 py-3 rounded-full bg-[#FF3D00] hover:bg-[#FF521B] text-white text-sm font-medium transition-colors cursor-pointer"
                    >
                      Send another message
                    </motion.button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="contact-form"
                    ref={formRef}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-6"
                  >
                    {/* Name */}
                    <div>
                      <label
                        htmlFor="contact-page-name"
                        className="block text-[14px] font-medium text-white mb-2.5"
                      >
                        Name
                      </label>
                      <input
                        ref={nameInputRef}
                        id="contact-page-name"
                        type="text"
                        placeholder="Jane Campo"
                        value={values.name}
                        onChange={(e) => {
                          setValues((prev) => ({ ...prev, name: e.target.value }));
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        className="w-full h-[50px] rounded-[4px] bg-[#16181D] border border-white/[0.04] px-4 text-[14.5px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#FF3D00]/70 focus:bg-[#191B22] transition-colors"
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs text-[#FF6B42]">{errors.name}</p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label
                        htmlFor="contact-page-email"
                        className="block text-[14px] font-medium text-white mb-2.5"
                      >
                        Email
                      </label>
                      <input
                        id="contact-page-email"
                        type="email"
                        placeholder="Jane@framer.com"
                        value={values.email}
                        onChange={(e) => {
                          setValues((prev) => ({ ...prev, email: e.target.value }));
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        className="w-full h-[50px] rounded-[4px] bg-[#16181D] border border-white/[0.04] px-4 text-[14.5px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#FF3D00]/70 focus:bg-[#191B22] transition-colors"
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs text-[#FF6B42]">{errors.email}</p>
                      )}
                    </div>

                    {/* Company + Service needed (2-column row matching Screenshot 2) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="contact-page-company"
                          className="block text-[14px] font-medium text-white mb-2.5"
                        >
                          Company
                        </label>
                        <input
                          id="contact-page-company"
                          type="text"
                          placeholder="Framer Inc."
                          value={values.company}
                          onChange={(e) =>
                            setValues((prev) => ({ ...prev, company: e.target.value }))
                          }
                          className="w-full h-[50px] rounded-[4px] bg-[#16181D] border border-white/[0.04] px-4 text-[14.5px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#FF3D00]/70 focus:bg-[#191B22] transition-colors"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-page-service"
                          className="block text-[14px] font-medium text-white mb-2.5"
                        >
                          Service needed
                        </label>
                        <div className="relative">
                          <select
                            id="contact-page-service"
                            value={values.plan}
                            onChange={(e) =>
                              setValues((prev) => ({ ...prev, plan: e.target.value }))
                            }
                            className={`w-full h-[50px] appearance-none rounded-[4px] bg-[#16181D] border border-white/[0.04] pl-4 pr-10 text-[14.5px] focus:outline-none focus:border-[#FF3D00]/70 focus:bg-[#191B22] transition-colors cursor-pointer ${values.plan ? 'text-white' : 'text-white/35'
                              }`}
                          >
                            <option value="" disabled className="bg-[#12141A] text-white/50">
                              Select...
                            </option>
                            {SERVICE_OPTIONS.map((service) => (
                              <option
                                key={service}
                                value={service}
                                className="bg-[#12141A] text-white"
                              >
                                {service}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            aria-hidden="true"
                            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Message */}
                    <div>
                      <label
                        htmlFor="contact-page-message"
                        className="block text-[14px] font-medium text-white mb-2.5"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-page-message"
                        rows={6}
                        placeholder="Leave your message"
                        value={values.message}
                        onChange={(e) => {
                          setValues((prev) => ({ ...prev, message: e.target.value }));
                          if (errors.message) {
                            setErrors((prev) => ({ ...prev, message: undefined }));
                          }
                        }}
                        className="w-full rounded-[4px] bg-[#16181D] border border-white/[0.04] p-4 text-[14.5px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#FF3D00]/70 focus:bg-[#191B22] transition-colors resize-y min-h-[168px]"
                      />
                      {errors.message && (
                        <p className="mt-1.5 text-xs text-[#FF6B42]">{errors.message}</p>
                      )}
                    </div>

                    {/* Full-width orange pill submit button matching Screenshot 3 */}
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      transition={{ duration: 0.18 }}
                      className="w-full h-[50px] rounded-full bg-[#C9360C] hover:bg-[#FF3D00] text-white text-[15px] font-medium tracking-[-0.01em] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3D00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101216]"
                    >
                      Send message
                    </motion.button>

                    {inquiries.length > 0 && (
                      <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-white/50">
                        <span>Latest inquiry sent at {inquiries[0].submittedAt}</span>
                        <span className="text-[#FF3D00]">{inquiries[0].plan}</span>
                      </div>
                    )}
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3-Column Interactive Contact Channels matching Screenshots 4 & 5 */}
      <section aria-label="Direct contact channels" className="pb-16 lg:pb-20 bg-[#0C0E12]">
        <div className="atlas-container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {CONTACT_CHANNELS.map((channel, index) => (
              <InteractiveChannelCard
                key={channel.id}
                channel={channel}
                index={index}
                copiedId={copiedChannelId}
                onActivate={handleChannelActivate}
              />
            ))}
          </div>

          <AnimatePresence>
            {channelNotice && (
              <motion.div
                key={channelNotice}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mt-5 text-center text-xs text-white/60"
              >
                {channelNotice}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
