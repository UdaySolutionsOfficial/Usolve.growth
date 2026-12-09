'use client';

import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { BrandLogo } from '@/components/shared/brand-logo';
import { Mail, ShieldCheck, ArrowUpRight, Sparkles } from 'lucide-react';

const Putty = dynamic(() => import('@/components/ui/putty'), {
  ssr: false,
  loading: () => (
    <div className="w-40 h-40 rounded-full bg-cyan-500/5 animate-pulse flex items-center justify-center">
      <div className="text-cyan-400/60 text-xs font-mono">Loading...</div>
    </div>
  ),
});

// Crisp SVG social icons with hover glow and active click animations
function InstagramIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function WhatsAppIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

function GitHubIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

export function PublicFooter() {
  const pathname = usePathname();
  const isHomePage = pathname === '/' || pathname === '';
  const sectionHref = (hash: string) => (isHomePage ? hash : `/${hash}`);

  const socialLinks = [
    {
      name: 'Instagram',
      href: 'https://www.instagram.com/usolve_official/',
      icon: InstagramIcon,
      hoverStyles:
        'hover:text-pink-400 hover:border-pink-500/50 hover:bg-pink-500/10 hover:shadow-[0_0_16px_rgba(244,114,182,0.35)]',
    },
    {
      name: 'WhatsApp',
      href: 'https://wa.me/919492439986',
      icon: WhatsAppIcon,
      hoverStyles:
        'hover:text-emerald-400 hover:border-emerald-500/50 hover:bg-emerald-500/10 hover:shadow-[0_0_16px_rgba(52,211,153,0.35)]',
    },
    {
      name: 'GitHub',
      href: 'https://www.instagram.com/usolve_official/',
      icon: GitHubIcon,
      hoverStyles:
        'hover:text-cyan-400 hover:border-cyan-500/50 hover:bg-cyan-500/10 hover:shadow-[0_0_16px_rgba(6,182,212,0.35)]',
    },
  ];

  return (
    <footer className="relative border-t border-white/[0.08] bg-[#050608] text-slate-300 overflow-hidden mt-auto transition-colors duration-300">
      <div className="container relative z-10 mx-auto max-w-7xl 2xl:max-w-[1600px] 3xl:max-w-[1800px] px-4 pt-16 sm:px-6 lg:px-8 2xl:px-12">
        {/* Main Content Grid: Integrated Putty Mascot living seamlessly beside the footer links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 2xl:gap-12 items-center pb-12 border-b border-white/[0.06]">
          {/* Column 1: Brand, Overview & Social Links (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo variant="public" size="lg" />
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              USolve is India’s premier commercial technology network. We turn everyday business introductions into guaranteed weekly direct bank deposits for partners and associates nationwide.
            </p>
            
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <a
                href="mailto:contact@usolve.in"
                className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-cyan-400" />
                <span>contact@usolve.in</span>
              </a>
              <span className="text-slate-600">•</span>
              <span className="text-[11px] text-emerald-400/90 flex items-center gap-1.5 font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                100% Free Forever
              </span>
            </div>

            {/* Social Icons with Smooth Hover & Active Click Animations */}
            <div className="pt-2 flex items-center gap-2.5">
              {socialLinks.map((item) => {
                const IconComponent = item.icon;
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.name}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.02] text-slate-400 transition-all duration-300 hover:scale-110 active:scale-90 select-none ${item.hoverStyles}`}
                  >
                    <IconComponent className="h-4 w-4 transition-transform duration-300" />
                  </a>
                );
              })}
            </div>

            <div className="pt-1">
              <a
                href="https://usolve.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-[11px] font-medium text-cyan-300 transition-all duration-300 hover:border-cyan-400/60 hover:bg-cyan-500/20 hover:text-white"
              >
                <span>Visit Main Website (usolve.in)</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Column 2: Platform Essential Links (lg:col-span-2) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-cyan-400" />
              Platform
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <a href={sectionHref('#credential')} className="hover:text-white transition-colors">
                  Associate ID Pass
                </a>
              </li>
              <li>
                <a href={sectionHref('#timeline')} className="hover:text-white transition-colors">
                  Journey Timeline
                </a>
              </li>
              <li>
                <a href={sectionHref('#commission-math')} className="hover:text-white transition-colors">
                  Commission Math
                </a>
              </li>
              <li>
                <a href={sectionHref('#associate-program')} className="hover:text-white transition-colors">
                  Services
                </a>
              </li>
              <li>
                <a href={sectionHref('#reviews')} className="hover:text-white transition-colors">
                  Reviews
                </a>
              </li>
              <li>
                <a href={sectionHref('#faq')} className="hover:text-white transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: The Integrated Putty Mascot (lg:col-span-3, clean and standing seamlessly) */}
          <div className="lg:col-span-3 flex items-center justify-center text-center">
            <div className="relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center">
              <Putty
                color="#00D2FE"
                faceColor="#FFFFFF"
                background="transparent"
                tracking="page"
                curiosity={85}
                dozeAfter={16}
                showCaption={false}
                className="w-full h-full"
              />
            </div>
          </div>

          {/* Column 4: Associate Portals & Trust (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-3 lg:pl-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Portals & Legal
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link
                  href="/join-us"
                  prefetch={true}
                  className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 transition-colors"
                >
                  Become an Associate
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </li>
              <li>
                <Link href="/portal" className="hover:text-white transition-colors">
                  Associate Portal Dashboard
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Partner Sign In
                </Link>
              </li>
              <li>
                <Link href="/associate-terms" className="hover:text-white transition-colors">
                  Associate Protocol Agreement
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Middle Meta Bar */}
        <div className="pt-6 pb-2 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} USolve Growth Platform. All rights reserved.</p>
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Guaranteed Automated Friday Bank Settlements (UPI / NEFT)</span>
          </div>
        </div>
      </div>

      {/* Full-Width Edge-to-Edge Cinematic Giant Typography & Seamless Aurora Glow (Zero Edge Gaps) */}
      <div className="relative w-full overflow-hidden flex flex-col items-center justify-end select-none pointer-events-none mt-6 sm:mt-10">
        {/* Full-width Aurora Flare extending completely across 100% of the screen width */}
        <div className="absolute -bottom-10 left-0 right-0 w-full h-44 sm:h-56 bg-[radial-gradient(ellipse_100%_90%_at_50%_100%,rgba(0,210,254,0.32),rgba(59,130,246,0.22),rgba(99,102,241,0.15),transparent_80%)] blur-2xl pointer-events-none" />

        <h2 className="relative w-full text-[19vw] sm:text-[20vw] font-black tracking-[-0.035em] leading-[0.76] uppercase text-transparent bg-clip-text bg-gradient-to-b from-white/[0.25] via-white/[0.08] to-cyan-400/[0.04] text-center drop-shadow-[0_0_55px_rgba(0,210,254,0.22)]">
          USOLVE
        </h2>
      </div>
    </footer>
  );
}
