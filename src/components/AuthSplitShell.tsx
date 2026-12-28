import type { ReactNode } from 'react';
import { BrainBloomLogo } from './BrainBloomLogo';

interface AuthSplitShellProps {
  heading: string;
  subheading: string;
  children: ReactNode;
}

const HERO_IMAGE_SRC = '/src/assets/images/hero_auth_campus_1798377125730.jpg';

export function AuthSplitShell({ heading, subheading, children }: AuthSplitShellProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
        {/* Left editorial academic visual panel */}
        <aside className="relative hidden overflow-hidden rounded-2xl border border-[#DCE1F7] bg-gradient-to-br from-[#183B73] via-[#2B4AA0] to-[#4A3087] shadow-card lg:sticky lg:top-24 lg:col-span-5 lg:flex lg:min-h-[600px] lg:flex-col lg:justify-end">
          <img
            src={HERO_IMAGE_SRC}
            alt="Student studying in a sunlit modern library with blue and white notebooks"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0F234A]/95 via-[#183B73]/65 to-[#4A3087]/20"
          />

          <div className="relative z-10 p-8 xl:p-10 text-white">
            <div className="mb-5">
              <BrainBloomLogo variant="inverted" size="md" showTagline />
            </div>
            <h2 className="text-2xl font-bold leading-snug tracking-tight text-white">
              One clear learning portal for Classes 6 through 12
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#E9E9FF]/95">
              Tailored subject plans for CBSE, ICSE, and State Board schools, plus Intermediate First and Second Year MPC &amp; BiPC tracks.
            </p>
            <div className="mt-6 pt-5 border-t border-white/20 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#E9E9FF]">
              <span>Classes 6–10</span>
              <span aria-hidden="true">·</span>
              <span>CBSE / ICSE / State Board</span>
              <span aria-hidden="true">·</span>
              <span>MPC &amp; BiPC</span>
            </div>
          </div>
        </aside>

        {/* Right form panel */}
        <section className="rounded-2xl border border-[#DCE1F7] bg-white p-6 shadow-card sm:p-10 lg:col-span-7 xl:p-11">
          <div className="mx-auto max-w-xl">
            <div className="mb-5 lg:hidden">
              <BrainBloomLogo size="sm" showTagline />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#183B73] sm:text-3xl">
              {heading}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#1E293B]/75">{subheading}</p>
            <div className="mt-7">{children}</div>
          </div>
        </section>
      </div>
    </div>
  );
}
