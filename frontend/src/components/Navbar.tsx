import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AtlasLogoMark } from './AtlasIcons';
import { PillButton } from './PillButton';

import { ATLAS_EASE } from './AtlasMotion';
import type { AtlasRoute } from '../utils/atlasLogic';

interface NavbarProps {
  activeRoute: AtlasRoute;
  onNavigateRoute: (route: AtlasRoute, sectionId?: string) => void;
  onOpenContact: (defaultPlan?: string) => void;
}

const NAV_LINKS: { label: string; route: AtlasRoute; sectionId?: string }[] = [
  { label: 'HOME', route: 'home' },
  { label: 'ABOUT', route: 'home', sectionId: '#about' },
  { label: 'PROJECTS', route: 'projects' },
  { label: 'BLOGS', route: 'blogs' },
  { label: 'CAREERS', route: 'careers' },
];

export function Navbar({ activeRoute, onNavigateRoute, onOpenContact }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileOpen]);

  const handleLinkClick = (route: AtlasRoute, sectionId?: string) => {
    setMobileOpen(false);
    onNavigateRoute(route, sectionId);
  };

  return (
    <motion.header
      initial={prefersReducedMotion ? false : { opacity: 0.001, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.45, ease: ATLAS_EASE }
      }
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        scrolled
          ? 'bg-[#0C0E12]/92 backdrop-blur-md border-b border-white/[0.06]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="atlas-container h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="inline-flex items-center gap-1.5 text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3D00] rounded"
        >
          <AtlasLogoMark className="w-[23px] h-[23px] text-white" />
          <span className="font-display text-[26px] sm:text-[30px] font-medium leading-[1.08] tracking-[-0.05em]">
            Fitscalez
          </span>
        </a>

        {/* Zone 2: 4 clean single-line navigation links with vertical roll-up hover */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((item) => {
            const isCurrent =
              !item.sectionId &&
              (activeRoute === item.route ||
                (item.route === 'projects' && activeRoute === 'project-detail') ||
                (item.route === 'blogs' && activeRoute === 'blog-detail'));

            return (
              <button
                key={item.label}
                type="button"
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => handleLinkClick(item.route, item.sectionId)}
                className={`group text-[17px] font-normal leading-[1.35] tracking-[-0.02em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer relative py-1 ${
                  isCurrent ? 'text-white' : 'text-white/85 hover:text-white'
                }`}
              >
                <span className="relative block h-[1.3em] overflow-hidden leading-[1.3]">
                  <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
                    {item.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`block absolute inset-0 translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 ${
                      scrolled ? 'text-[#FF3D00]' : 'text-white'
                    }`}
                  >
                    {item.label}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="hidden md:flex items-center shrink-0">
          <PillButton
            label="Contact us"
            variant="white"
            size="sm"
            onClick={() => onOpenContact()}
          />
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: prefersReducedMotion ? 0.05 : 0.2 }}
            className="md:hidden bg-[#0C0E12]/98 backdrop-blur-md border-b border-white/10 px-6 pb-6 pt-3"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-3 mb-5">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleLinkClick(item.route, item.sectionId)}
                  className="text-left py-2.5 text-sm font-semibold tracking-[0.1em] uppercase text-white/90 hover:text-[#FF3D00] transition-colors border-b border-white/[0.06] cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </nav>
            <PillButton
              label="Contact us"
              variant="white"
              fullWidth
              onClick={() => {
                setMobileOpen(false);
                onOpenContact();
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
