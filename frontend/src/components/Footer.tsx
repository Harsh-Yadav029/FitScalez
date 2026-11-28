import React, { useState } from 'react';
import { ArrowRight, Check, MapPin } from 'lucide-react';
import { AtlasLogoMark, SocialIcon } from './AtlasIcons';
import { submitLeadInquiry } from '../utils/api';
import type { AtlasRoute } from '../utils/atlasLogic';

interface FooterProps {
  onNavigateRoute: (route: AtlasRoute, sectionId?: string) => void;
  onOpenContact: (defaultPlan?: string) => void;
}

function StatusDot() {
  return (
    <span aria-hidden="true" className="relative flex size-2 shrink-0">
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/60 motion-reduce:animate-none" />
      <span className="relative inline-flex size-full rounded-full bg-emerald-500" />
    </span>
  );
}

const SOCIALS: { type: 'instagram' | 'linkedin' | 'dribbble' | 'x'; label: string; url: string }[] = [
  { type: 'instagram', label: 'Instagram', url: 'https://instagram.com/fitscalez' },
  { type: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com/company/fitscalez' },
  { type: 'dribbble', label: 'Website', url: 'https://fitscalez.com' },
  { type: 'x', label: 'X', url: 'https://twitter.com/fitscalez' },
];

export function Footer({ onNavigateRoute, onOpenContact }: FooterProps) {
  const [quickEmail, setQuickEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickEmail.trim()) return;
    try {
      await submitLeadInquiry({
        name: quickEmail.split('@')[0] || 'Newsletter Subscriber',
        email: quickEmail.trim(),
        service: 'Growth',
        message: 'Requested a callback / monthly growth updates from the footer.',
        sourcePath: '/footer',
      });
    } catch {
      // Show confirmation even if backend is offline
    }
    setSubscribed(true);
    setQuickEmail('');
    window.setTimeout(() => setSubscribed(false), 3500);
  };

  return (
    <footer className="relative overflow-hidden bg-[#050505] border-t border-white/[0.06]">
      <div className="atlas-container pt-16 sm:pt-20">
        {/* Top Split: Brand + Callback Form (left) & 4 Nav Columns (right) */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div className="flex max-w-sm flex-col gap-5">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateRoute('home');
              }}
              className="group inline-flex items-center gap-2.5 text-white font-display text-2xl font-semibold tracking-tight w-fit"
            >
              <AtlasLogoMark className="w-6 h-6 text-[#FF3D00] transition-transform duration-500 group-hover:rotate-90" />
              <span>Fitscalez</span>
            </a>

            <p className="text-sm leading-6 text-white/65">
              India&apos;s Web Development &amp; Digital Marketing Agency. Drop your email for a
              free project quote or monthly growth insights.
            </p>

            <form onSubmit={handleQuickSubmit} className="flex gap-2">
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-email"
                type="email"
                required
                value={quickEmail}
                onChange={(e) => setQuickEmail(e.target.value)}
                placeholder="you@company.com"
                autoComplete="email"
                className="h-10 flex-1 min-w-0 rounded-md bg-[#0C0E12] border border-white/[0.1] px-3.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#FF3D00]"
              />
              <button
                type="submit"
                aria-label="Subscribe or request callback"
                className="h-10 w-10 shrink-0 rounded-md bg-[#FF3D00] hover:bg-[#FF521B] text-white inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                {subscribed ? <Check className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            {subscribed && (
              <p className="text-xs text-emerald-400">
                Thanks! Our team will reach out shortly.
              </p>
            )}

            <div className="flex items-start gap-2 text-xs text-white/50 pt-1">
              <MapPin className="w-3.5 h-3.5 text-[#FF3D00] shrink-0 mt-0.5" />
              <span>24, Shri Ram Road, Civil Lines, Delhi - 110054, India</span>
            </div>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-8 sm:grid-cols-4"
          >
            {/* Column 1: Services */}
            <div>
              <h3 className="text-sm font-medium text-white">Services</h3>
              <ul className="mt-4 flex flex-col gap-3 text-sm text-white/60">
                {[
                  'MERN Stack Apps',
                  'Web Design & UI/UX',
                  'SEO Services',
                  'Paid Advertising',
                  'Video Production',
                ].map((label) => (
                  <li key={label}>
                    <button
                      type="button"
                      onClick={() => onNavigateRoute('home', '#services')}
                      className="text-left transition-colors hover:text-[#FF3D00] cursor-pointer"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2: Company */}
            <div>
              <h3 className="text-sm font-medium text-white">Company</h3>
              <ul className="mt-4 flex flex-col gap-3 text-sm text-white/60">
                {[
                  { label: 'About', route: 'home' as AtlasRoute, sectionId: '#about' },
                  { label: 'Projects', route: 'projects' as AtlasRoute },
                  { label: 'Blog', route: 'blogs' as AtlasRoute },
                  { label: 'Careers', route: 'careers' as AtlasRoute },
                  { label: 'Contact', route: 'contact' as AtlasRoute },
                ].map((item) => (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={() => onNavigateRoute(item.route, item.sectionId)}
                      className="text-left transition-colors hover:text-[#FF3D00] cursor-pointer"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Connect */}
            <div>
              <h3 className="text-sm font-medium text-white">Connect</h3>
              <ul className="mt-4 flex flex-col gap-3 text-sm text-white/60">
                <li>
                  <a
                    href="tel:+919599433616"
                    className="transition-colors hover:text-[#FF3D00] tabular-nums"
                  >
                    +91 9599433616
                  </a>
                </li>
                <li>
                  <a
                    href="tel:+919311439493"
                    className="transition-colors hover:text-[#FF3D00] tabular-nums"
                  >
                    +91 9311439493
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:fitscalezofficial@gmail.com"
                    className="transition-colors hover:text-[#FF3D00] break-all"
                  >
                    fitscalezofficial@gmail.com
                  </a>
                </li>
                <li>
                  <a
                    href="https://wa.me/919599433616"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#FF3D00]"
                  >
                    WhatsApp Support
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenContact()}
                    className="text-left transition-colors hover:text-[#FF3D00] cursor-pointer"
                  >
                    Book a Call
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4: Legal */}
            <div>
              <h3 className="text-sm font-medium text-white">Legal</h3>
              <ul className="mt-4 flex flex-col gap-3 text-sm text-white/60">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateRoute('privacy')}
                    className="text-left transition-colors hover:text-[#FF3D00] cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateRoute('terms')}
                    className="text-left transition-colors hover:text-[#FF3D00] cursor-pointer"
                  >
                    Terms of Service
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateRoute('sitemap')}
                    className="text-left transition-colors hover:text-[#FF3D00] cursor-pointer"
                  >
                    Sitemap
                  </button>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        {/* Middle Status, Copyright & Socials Row */}
        <div className="mt-16 flex flex-col-reverse items-start justify-between gap-6 border-t border-white/[0.08] py-8 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-3 text-sm text-white/65 sm:flex-row sm:items-center sm:gap-6">
            <span>
              © 2024 <span className="text-[#FF3D00] font-medium">Fitscalez</span>. All Rights
              Reserved. Built in Delhi, India.
            </span>
            <a
              href="https://wa.me/919599433616"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 transition-colors hover:text-[#FF3D00]"
            >
              <StatusDot />
              <span>24/7 WhatsApp Support</span>
            </a>
          </div>

          <div className="flex items-center gap-1.5">
            {SOCIALS.map(({ type, label, url }) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="inline-flex size-9 items-center justify-center rounded-md text-white/65 transition-colors hover:bg-[#FF3D00]/15 hover:text-[#FF3D00]"
              >
                <SocialIcon type={type} className="size-4" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Giant Gradient Cut-Off Brand Watermark */}
      <div aria-hidden="true" className="atlas-container pointer-events-none select-none">
        <p className="-mb-[0.22em] bg-gradient-to-b from-white/15 to-transparent bg-clip-text text-center font-display text-[clamp(4.5rem,19.5vw,15.5rem)] leading-none font-semibold tracking-tighter text-transparent">
          Fitscalez
        </p>
      </div>
    </footer>
  );
}
