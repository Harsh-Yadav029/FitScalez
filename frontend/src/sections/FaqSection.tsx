import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ATLAS_EASE, AtlasRevealBlock, AtlasWordReveal } from '../components/AtlasMotion';

interface FaqSectionProps {
  onOpenContact: (defaultPlan?: string) => void;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FITSCALEZ_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'What web development and digital marketing services does Fitscalez offer in Delhi?',
    answer:
      'Fitscalez offers full-stack MERN (MongoDB, Express, React, Node.js) web development, custom business websites, search engine optimization (SEO), social media marketing, paid ads (Google Ads & Meta Ads), video production, and business growth consulting for Indian and international businesses.',
  },
  {
    id: 'faq-2',
    question: 'How much does a custom website cost with Fitscalez?',
    answer:
      'Our custom business websites start at ₹25,000 for a 5–7 page modern responsive website with basic SEO. Full-stack MERN web applications with database architecture, user authentication, and admin dashboards start from ₹49,000. Contact Divyansh at +91 9599433616 for a transparent quote.',
  },
  {
    id: 'faq-3',
    question: 'Why is MERN Stack the best choice for web development?',
    answer:
      'MERN Stack (MongoDB, Express.js, React.js, Node.js) offers unmatched rendering speed, rock-solid security, and modular scalability. Unlike sluggish CMS templates, custom MERN applications load instantly, deliver superior user experience, and rank significantly higher on Google Core Web Vitals.',
  },
  {
    id: 'faq-4',
    question: 'Can Fitscalez help my business rank on Page 1 of Google?',
    answer:
      "Yes! We implement comprehensive on-page SEO, high-authority link acquisition, and technical optimization tailored for Google's latest algorithms. Our clients typically achieve a 200% to 400% surge in qualified organic search traffic within 3 to 6 months.",
  },
  {
    id: 'faq-5',
    question: 'How do I contact Fitscalez or hire Divyansh for a web development project?',
    answer:
      'You can directly call or WhatsApp Lead Web Developer Divyansh at +91 9599433616, email us at fitscalezofficial@gmail.com, or fill out our online inquiry form. We provide free consultations and project estimates within 24 hours.',
  },
  {
    id: 'faq-6',
    question: 'Does Fitscalez work with clients outside Delhi?',
    answer:
      'Absolutely! While our head office is located in Civil Lines, Delhi, we successfully serve clients across PAN-India (Mumbai, Bengaluru, Pune, Hyderabad, Jaipur) and globally through seamless remote collaboration, video meetings, and WhatsApp updates.',
  },
];

export function BlurredStagger({ text }: { text: string }) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <p className="text-sm sm:text-[15px] leading-[1.7] text-white/75">{text}</p>;
  }

  const words = text.split(' ');

  return (
    <motion.p
      variants={{
        hidden: { opacity: 0 },
        show: {
          opacity: 1,
          transition: { staggerChildren: 0.008 },
        },
      }}
      initial="hidden"
      animate="show"
      className="text-sm sm:text-[15px] leading-[1.7] text-white/75"
    >
      {words.map((word, wIdx) => (
        <React.Fragment key={`${word}-${wIdx}`}>
          <span className="inline-block whitespace-nowrap">
            {word.split('').map((char, cIdx) => (
              <motion.span
                key={`${wIdx}-${cIdx}`}
                variants={{
                  hidden: { opacity: 0, filter: 'blur(10px)' },
                  show: { opacity: 1, filter: 'blur(0px)' },
                }}
                transition={{ duration: 0.28 }}
                className="inline-block"
              >
                {char}
              </motion.span>
            ))}
          </span>
          {wIdx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </motion.p>
  );
}

export function FaqSection({ onOpenContact }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>('faq-1');

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="py-24 lg:py-32 bg-[#0A0A0D] border-t border-white/[0.06]"
    >
      <div className="atlas-container">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 md:gap-12">
          {/* Left Column (2/5) */}
          <div className="md:col-span-2 space-y-5">
            <AtlasRevealBlock y={20} duration={0.6} ease={ATLAS_EASE}>
              <span className="atlas-kicker block">[FAQS]</span>
            </AtlasRevealBlock>

            <AtlasWordReveal
              as="h2"
              lines={['Frequently Asked', 'Questions']}
              className="font-display text-[clamp(2.3rem,4.4vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.04em] text-white"
            />

            <p className="text-base text-white/65 max-w-[340px] leading-relaxed">
              Everything you need to know about Fitscalez web engineering, SEO &amp; growth
              services.
            </p>

            <p className="text-sm text-white/60 hidden md:block pt-2">
              Can&apos;t find what you&apos;re looking for? Reach out to our{' '}
              <button
                type="button"
                onClick={() => onOpenContact()}
                className="text-[#FF3D00] font-medium hover:underline cursor-pointer"
              >
                Fitscalez support team
              </button>{' '}
              for assistance.
            </p>
          </div>

          {/* Right Column Accordion (3/5) */}
          <div className="md:col-span-3">
            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {FITSCALEZ_FAQS.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div key={item.id} className="py-5 sm:py-6">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleItem(item.id)}
                      className="group w-full flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3D00] rounded-sm"
                    >
                      <span
                        className={`font-display text-base sm:text-lg font-medium tracking-[-0.015em] transition-colors ${
                          isOpen ? 'text-[#FF3D00]' : 'text-white group-hover:text-[#FF3D00]'
                        }`}
                      >
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-[#FF3D00]' : 'text-white/50 group-hover:text-white'
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: ATLAS_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="pt-4 pr-6">
                            <BlurredStagger text={item.answer} />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-sm text-white/60 md:hidden">
            Can&apos;t find what you&apos;re looking for? Contact our{' '}
            <button
              type="button"
              onClick={() => onOpenContact()}
              className="text-[#FF3D00] font-medium hover:underline cursor-pointer"
            >
              Fitscalez support team
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
