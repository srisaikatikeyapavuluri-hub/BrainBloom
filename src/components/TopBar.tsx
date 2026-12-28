import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppRoute, InstitutionType } from '../types/student';
import { BrainBloomLogo } from './BrainBloomLogo';

interface TopBarProps {
  route: AppRoute;
  curriculumTrack: InstitutionType;
  isAuthenticated: boolean;
  onNavigate: (next: AppRoute) => void;
  onOpenCurriculumTrack: (track: InstitutionType) => void;
  onSignOut: () => void;
}

export function TopBar({
  route,
  curriculumTrack,
  isAuthenticated,
  onNavigate,
  onOpenCurriculumTrack,
  onSignOut,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigateAndClose = (next: AppRoute) => {
    setMobileMenuOpen(false);
    onNavigate(next);
  };

  const openTrackAndClose = (track: InstitutionType) => {
    setMobileMenuOpen(false);
    onOpenCurriculumTrack(track);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE1F7] bg-white/95 backdrop-blur-sm shadow-[0_1px_10px_rgba(24,59,115,0.05)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 xl:gap-6">
        {/* Zone 1: BrainBloom logo & tagline */}
        <button
          type="button"
          onClick={() => navigateAndClose(isAuthenticated ? 'dashboard' : 'signin')}
          aria-label="BrainBloom — Learn Today. Grow Tomorrow."
          className="inline-flex items-center rounded-lg py-0.5 transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7955C7]"
        >
          <BrainBloomLogo size="sm" showTagline />
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-6 text-sm font-medium">
          <button
            type="button"
            onClick={() => navigateAndClose('pyq')}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              route === 'pyq'
                ? 'border-[#7955C7] text-[#183B73] font-semibold'
                : 'border-transparent text-[#1E293B]/75 hover:border-[#C5C2F7] hover:text-[#183B73]'
            }`}
          >
            PYQs
          </button>

          <button
            type="button"
            onClick={() => navigateAndClose('progress')}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              route === 'progress'
                ? 'border-[#7955C7] text-[#183B73] font-semibold'
                : 'border-transparent text-[#1E293B]/75 hover:border-[#C5C2F7] hover:text-[#183B73]'
            }`}
          >
            Progress
          </button>

          <button
            type="button"
            onClick={() => navigateAndClose('solved')}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              route === 'solved'
                ? 'border-[#7955C7] text-[#183B73] font-semibold'
                : 'border-transparent text-[#1E293B]/75 hover:border-[#C5C2F7] hover:text-[#183B73]'
            }`}
          >
            Solved Problems
          </button>

          <button
            type="button"
            onClick={() => navigateAndClose('tests')}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              route === 'tests'
                ? 'border-[#7955C7] text-[#183B73] font-semibold'
                : 'border-transparent text-[#1E293B]/75 hover:border-[#C5C2F7] hover:text-[#183B73]'
            }`}
          >
            Tests
          </button>

          <button
            type="button"
            onClick={() => navigateAndClose('resources')}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              route === 'resources'
                ? 'border-[#7955C7] text-[#183B73] font-semibold'
                : 'border-transparent text-[#1E293B]/75 hover:border-[#C5C2F7] hover:text-[#183B73]'
            }`}
          >
            Resources
          </button>

          <button
            type="button"
            onClick={() => openTrackAndClose('school')}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              route === 'curriculum' && curriculumTrack === 'school'
                ? 'border-[#7955C7] text-[#183B73] font-semibold'
                : 'border-transparent text-[#1E293B]/75 hover:border-[#C5C2F7] hover:text-[#183B73]'
            }`}
          >
            School (6–10)
          </button>

          <button
            type="button"
            onClick={() => openTrackAndClose('intermediate')}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              route === 'curriculum' && curriculumTrack === 'intermediate'
                ? 'border-[#7955C7] text-[#183B73] font-semibold'
                : 'border-transparent text-[#1E293B]/75 hover:border-[#C5C2F7] hover:text-[#183B73]'
            }`}
          >
            Intermediate
          </button>

          {isAuthenticated && (
            <button
              type="button"
              onClick={() => navigateAndClose('dashboard')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                route === 'dashboard'
                  ? 'border-blue-700 text-blue-700'
                  : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              Dashboard
            </button>
          )}
        </nav>

        {/* Zone 3: One primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onSignOut();
              }}
              className="hidden xl:inline-flex items-center justify-center rounded-lg border border-[#DCE1F7] bg-white px-4 py-2 text-sm font-medium text-[#183B73] transition-colors hover:border-[#7955C7]/50 hover:bg-[#E9E9FF] whitespace-nowrap shrink-0"
            >
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigateAndClose(route === 'register' ? 'signin' : 'register')}
              className="hidden xl:inline-flex items-center justify-center rounded-lg bg-[#3159C9] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#183B73] whitespace-nowrap shrink-0"
            >
              {route === 'register' ? 'Sign In' : 'Create Account'}
            </button>
          )}

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#183B73] transition-colors hover:bg-[#E9E9FF] xl:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#DCE1F7] bg-white px-4 pb-4 pt-2 xl:hidden"
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => navigateAndClose('pyq')}
              className={`min-h-[44px] rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                route === 'pyq' ? 'bg-[#E9E9FF] text-[#183B73] font-semibold' : 'text-[#1E293B] hover:bg-[#F3F5FF]'
              }`}
            >
              Previous Year Papers
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose('progress')}
              className={`min-h-[44px] rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                route === 'progress' ? 'bg-[#E9E9FF] text-[#183B73] font-semibold' : 'text-[#1E293B] hover:bg-[#F3F5FF]'
              }`}
            >
              Learning Progress
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose('solved')}
              className={`min-h-[44px] rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                route === 'solved' ? 'bg-[#E9E9FF] text-[#183B73] font-semibold' : 'text-[#1E293B] hover:bg-[#F3F5FF]'
              }`}
            >
              Solved Problems
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose('tests')}
              className={`min-h-[44px] rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                route === 'tests' ? 'bg-[#E9E9FF] text-[#183B73] font-semibold' : 'text-[#1E293B] hover:bg-[#F3F5FF]'
              }`}
            >
              Practice Tests
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose('resources')}
              className={`min-h-[44px] rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                route === 'resources' ? 'bg-[#E9E9FF] text-[#183B73] font-semibold' : 'text-[#1E293B] hover:bg-[#F3F5FF]'
              }`}
            >
              Web Resources
            </button>
            <button
              type="button"
              onClick={() => openTrackAndClose('school')}
              className={`min-h-[44px] rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                route === 'curriculum' && curriculumTrack === 'school'
                  ? 'bg-[#E9E9FF] text-[#183B73] font-semibold'
                  : 'text-[#1E293B] hover:bg-[#F3F5FF]'
              }`}
            >
              School (Classes 6–10)
            </button>
            <button
              type="button"
              onClick={() => openTrackAndClose('intermediate')}
              className={`min-h-[44px] rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                route === 'curriculum' && curriculumTrack === 'intermediate'
                  ? 'bg-[#E9E9FF] text-[#183B73] font-semibold'
                  : 'text-[#1E293B] hover:bg-[#F3F5FF]'
              }`}
            >
              Intermediate (MPC &amp; BiPC)
            </button>

            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => navigateAndClose('dashboard')}
                  className={`min-h-[44px] rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                    route === 'dashboard' ? 'bg-[#E9E9FF] text-[#183B73] font-semibold' : 'text-[#1E293B] hover:bg-[#F3F5FF]'
                  }`}
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignOut();
                  }}
                  className="mt-2 min-h-[44px] rounded-lg border border-[#DCE1F7] px-3 text-center text-sm font-medium text-[#183B73] hover:bg-[#E9E9FF]"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigateAndClose('signin')}
                  className={`min-h-[44px] rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                    route === 'signin' ? 'bg-[#E9E9FF] text-[#183B73] font-semibold' : 'text-[#1E293B] hover:bg-[#F3F5FF]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => navigateAndClose('register')}
                  className="mt-2 min-h-[44px] rounded-lg bg-[#3159C9] px-4 text-center text-sm font-semibold text-white hover:bg-[#183B73]"
                >
                  Create Account
                </button>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
