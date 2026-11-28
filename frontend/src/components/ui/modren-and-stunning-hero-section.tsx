import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';

const PEEPS = [
  '381d6479-f5b5-49ca-82f3-474c87c62996',
  '9df39fca-20db-4273-bf7e-488d04a13321',
  '3c8ee64a-67b3-4a2c-84d5-c665c725e7c5',
  '3ccafa92-f479-4885-a6fb-0af92993b7f6',
  '735686b6-9bd5-4ab1-9fe6-59c50b5e2eb0',
  '3f775475-8920-4f55-b7c1-16bf192a0b1f',
  'b56ceaf5-7fb3-40a2-bb1a-d41c547c71ca',
  '4bd0452d-b321-4488-b57a-0c52dc73ceb1',
  '5d3553c5-a46f-4238-bcb5-02ff60b0f907',
  '6669baf9-e6d8-476b-abd4-e3d52517aee8',
  '2a2fffcb-9e4e-4610-a2ec-c2c334e29001',
  '742a5c0b-c77f-4ab3-96eb-dbca387f5ff8',
  'da0b3073-d6fd-46d2-a1f6-747fbfedf2b1',
  'd9738cd5-9685-47c4-9eab-004c4d837776',
  '706557e0-8408-4b07-bcab-2968cf4c493e',
].map((id) => `https://floo.design/api/a/${id}.svg`);

interface ModernHeroProps {
  onOpenContact: (defaultPlan?: string) => void;
  onSeeWork?: () => void;
  titleTop?: string;
  titleAccent?: string;
  subtitle?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  showComposer?: boolean;
  compact?: boolean;
}

export function ModernHeroSection({
  onOpenContact,
  onSeeWork,
  titleTop = 'Design & build what',
  titleAccent = 'actually converts.',
  subtitle = 'Fitscalez engineers high-speed MERN web applications, technical SEO, and performance marketing funnels that turn visitors into qualified revenue.',
  primaryLabel = 'Start your project',
  secondaryLabel = 'See our work',
  showComposer = true,
  compact = false,
}: ModernHeroProps) {
  const crowdRef = useRef<HTMLDivElement>(null);
  const thingRef = useRef<HTMLElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const updateMotion = () => setReducedMotion(media.matches);
    media.addEventListener('change', updateMotion);
    return () => media.removeEventListener('change', updateMotion);
  }, []);

  useEffect(() => {
    const crowd = crowdRef.current;
    const output = thingRef.current;
    if (!crowd || !output) return;

    const things = [
      'MERN web app',
      'SEO growth engine',
      'conversion website',
      'paid ads funnel',
      'brand identity',
      'admin dashboard',
    ];

    let ti = 0;
    let ci = things[0].length;
    let deleting = false;
    output.textContent = things[0];

    let typingInterval: ReturnType<typeof setInterval> | undefined;
    if (!reducedMotion) {
      typingInterval = setInterval(() => {
        const word = things[ti];
        if (!deleting) {
          ci++;
          if (ci > word.length) {
            deleting = true;
            ci = word.length + 8;
          }
        } else {
          ci--;
          if (ci < 0) {
            deleting = false;
            ti = (ti + 1) % things.length;
            ci = 0;
          }
        }
        output.textContent = word.slice(0, Math.max(0, Math.min(ci, word.length)));
      }, 70);
    }

    interface Person {
      wrapper: HTMLDivElement;
      element: HTMLDivElement;
      image: HTMLImageElement;
      t: number;
      dir: number;
      speed: number;
      x: number;
      depth: number;
    }

    const people: Person[] = [];
    let mx = 0;
    let tx = 0;
    let last = performance.now();
    let frame = 0;

    const place = (person: Person, anywhere = false) => {
      person.t = 31 + Math.random() * 54;
      const width = 146 + (person.t - 31.8) * 2.62;
      person.dir = Math.random() < 0.5 ? 1 : -1;
      person.speed = 108 / (9 + Math.random() * 27);
      person.x = anywhere ? -5 + Math.random() * 110 : person.dir > 0 ? -5 : 104;
      person.depth = (person.t - 31) / 54;

      person.wrapper.style.cssText = `
        top:${person.t.toFixed(2)}%;
        width:${width.toFixed(1)}px;
        height:${(width * 1.35).toFixed(1)}px;
        z-index:${Math.floor(person.t)};
      `;
      person.image.src = PEEPS[Math.floor(Math.random() * PEEPS.length)];
      person.image.style.filter = `blur(${Math.max(0.04, (78 - person.t) * 0.05).toFixed(2)}px)`;
      person.image.style.transform = `scaleX(${person.dir})`;
    };

    for (let i = 0; i < 64; i++) {
      const wrapper = document.createElement('div');
      wrapper.className = 'absolute left-0 will-change-transform';
      const element = document.createElement('div');
      element.className = 'h-full w-full will-change-transform [backface-visibility:hidden]';
      const img = document.createElement('img');
      img.alt = '';
      img.draggable = false;
      img.decoding = 'async';
      img.className = 'block h-full w-full';

      element.appendChild(img);
      wrapper.appendChild(element);
      crowd.appendChild(wrapper);

      const person: Person = {
        wrapper,
        element,
        image: img,
        t: 50,
        dir: 1,
        speed: 5,
        x: 0,
        depth: 0.5,
      };
      place(person, true);
      people.push(person);
    }

    const handlePointerMove = (event: PointerEvent) => {
      tx = event.clientX / window.innerWidth - 0.5;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      mx += (tx - mx) * 0.06;

      people.forEach((person) => {
        if (!reducedMotion) {
          person.x += person.dir * person.speed * dt;
          if (person.x > 104 || person.x < -6) {
            place(person);
          }
        }
        person.element.style.transform = `translate3d(calc(-50% + ${person.x.toFixed(2)}vw), -50%, 0)`;
        person.wrapper.style.transform = `translate3d(${(-mx * person.depth * 3).toFixed(2)}vw, 0, 0)`;
      });

      if (!reducedMotion) {
        frame = requestAnimationFrame(animate);
      }
    };

    if (!reducedMotion) {
      frame = requestAnimationFrame(animate);
    }

    return () => {
      if (typingInterval) clearInterval(typingInterval);
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', handlePointerMove);
      crowd.innerHTML = '';
    };
  }, [reducedMotion]);

  return (
    <section
      id="top"
      className={`relative isolate w-full overflow-hidden bg-[#0A0A0D] font-sans text-white antialiased border-b border-white/[0.06] ${
        compact ? 'min-h-[540px] lg:min-h-[600px]' : 'min-h-[100svh]'
      }`}
    >
      {/* Fitscalez Vermilion-Crimson Spinning Orb Glow */}
      <div className="pointer-events-none absolute left-1/2 top-[-260px] -ml-[450px] h-[760px] w-[900px] animate-orb-spin rounded-full bg-[conic-gradient(from_0deg,#FF3D00,#B80000,#FF6B3D,#FF3D00)] opacity-[0.26] blur-[150px]" />

      {/* Hero Content (separate from Navbar) */}
      <div
        className={`relative z-[5] px-5 text-center ${
          compact ? 'pb-16 pt-[128px] sm:pt-[144px]' : 'pb-24 pt-[128px] sm:pt-[144px]'
        }`}
      >
        <h1 className="animate-rise font-display text-[clamp(44px,6.4vw,82px)] font-bold leading-[0.98] tracking-[-0.045em] text-white">
          {titleTop}
          <br />
          <span className="relative inline-block">
            {titleAccent}
            <svg
              viewBox="0 0 520 22"
              preserveAspectRatio="none"
              className="absolute -bottom-[14px] left-[-1%] h-[22px] w-[102%] overflow-visible"
            >
              <defs>
                <linearGradient id="fitscalez-underline-gradient" x1="0" x2="1">
                  <stop stopColor="#FF7A45" />
                  <stop offset=".55" stopColor="#FF3D00" />
                  <stop offset="1" stopColor="#B80000" />
                </linearGradient>
              </defs>
              <path
                pathLength="1"
                d="M6 14C120 4 300 3 514 12"
                className="animate-underline-draw fill-none stroke-[5] [stroke:url(#fitscalez-underline-gradient)] [stroke-linecap:round] [stroke-dasharray:1] [stroke-dashoffset:1]"
              />
            </svg>
          </span>
        </h1>

        <p className="mx-auto mt-[34px] max-w-[720px] animate-rise text-[17px] sm:text-[19px] leading-[1.55] text-white/65">
          {subtitle}
        </p>

        {/* CTA buttons */}
        <div className="mt-[30px] flex animate-rise flex-col justify-center gap-3 sm:flex-row sm:gap-5">
          <button
            type="button"
            onClick={() => onOpenContact()}
            className="group relative inline-flex h-14 items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-b from-[#FF521B] to-[#FF3D00] px-[34px] text-[17px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_0_0_1px_rgba(255,61,0,.6),0_16px_40px_-12px_rgba(255,61,0,.75)] cursor-pointer"
          >
            <span className="absolute inset-y-0 -left-[60%] w-[40%] skew-x-[-20deg] animate-button-sweep bg-gradient-to-r from-transparent via-white/45 to-transparent" />
            <span className="relative">{primaryLabel}</span>
            <ArrowRight className="relative h-[18px] w-[18px] transition-transform group-hover:translate-x-[3px]" />
          </button>

          {onSeeWork && (
            <button
              type="button"
              onClick={onSeeWork}
              className="inline-flex h-14 items-center justify-center gap-2.5 rounded-xl border border-white/[0.14] bg-white/[0.04] px-[30px] text-[17px] font-bold text-white transition hover:bg-white/[0.08] cursor-pointer"
            >
              <Play className="h-4 w-4 fill-[#FF3D00] text-[#FF3D00]" />
              {secondaryLabel}
            </button>
          )}
        </div>

        {/* Interactive Composer */}
        {showComposer && (
          <div className="relative mx-auto mt-[34px] w-full max-w-[640px] animate-rise">
          <div className="absolute -inset-x-[140px] -inset-y-[30px] -z-10 bg-[radial-gradient(closest-side,rgba(0,0,0,.85),transparent)]" />

          <h2 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.02em] text-white">
            Scope your next growth build.
          </h2>

          <p className="mb-4 mt-1.5 text-[14px] text-white/55">
            Custom websites from ₹25,000 • Full-stack MERN apps from ₹49,000
          </p>

          <div className="relative rounded-2xl bg-[#121215] p-3 pl-[18px] text-left shadow-[0_30px_60px_-20px_rgba(0,0,0,.95)]">
            <div className="pointer-events-none absolute -inset-px rounded-[17px] border-gradient-animated" />

            <div className="flex items-center gap-2.5">
              <div className="min-w-0 flex-1 text-[16px] sm:text-[17px] text-white/55">
                Let&apos;s build a{' '}
                <b ref={thingRef} className="font-medium text-white">
                  MERN web app
                </b>
                <i className="ml-0.5 inline-block h-[19px] w-0.5 animate-caret-blink bg-[#FF3D00] align-[-3px]" />
              </div>

              <button
                type="button"
                onClick={() => onOpenContact()}
                className="inline-flex h-[42px] shrink-0 items-center gap-2 rounded-[10px] bg-white px-[18px] text-[15px] font-semibold text-black transition hover:bg-white/90 cursor-pointer"
              >
                Start <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
        )}
      </div>

      {/* Animated walking characters */}
      <div
        ref={crowdRef}
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-[3] h-[40vh] overflow-hidden"
        aria-hidden="true"
      />
    </section>
  );
}
