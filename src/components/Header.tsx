import React from 'react';
import { Moon, Sun } from 'lucide-react';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenTour: (triggerEl?: HTMLElement | null) => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
  onNavigateSection,
  onOpenTour,
}) => {
  return (
    <header className="relative z-20 w-full">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-6 sm:px-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigateSection('top')}
          className="cursor-pointer border-0 bg-transparent font-display text-lg font-bold uppercase tracking-[0.14em] text-[#f3ead4] whitespace-nowrap shrink-0 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ecd896]"
        >
          BriefReady
        </button>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm text-[#f3ead4]/92"
        >
          <button
            type="button"
            onClick={() => onNavigateSection('examination-desk')}
            className="cursor-pointer border-0 bg-transparent whitespace-nowrap shrink-0 underline-offset-4 hover:underline decoration-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ecd896]"
          >
            Examination
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('how-it-works')}
            className="cursor-pointer border-0 bg-transparent whitespace-nowrap shrink-0 underline-offset-4 hover:underline decoration-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ecd896]"
          >
            Method
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('capabilities')}
            className="cursor-pointer border-0 bg-transparent whitespace-nowrap shrink-0 underline-offset-4 hover:underline decoration-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ecd896]"
          >
            Grounding Rules
          </button>
          <button
            type="button"
            onClick={(e) => onOpenTour(e.currentTarget)}
            className="cursor-pointer border-0 bg-transparent whitespace-nowrap shrink-0 underline-offset-4 hover:underline decoration-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ecd896]"
          >
            The 20-second tour
          </button>
        </nav>

        {/* Zone 3: Theme switch (unboxed text + icon link) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light aged-paper theme' : 'Switch to dark archival theme'}
            className="inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent py-1.5 text-sm text-[#f3ead4] whitespace-nowrap shrink-0 underline-offset-4 hover:underline decoration-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ecd896]"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4" aria-hidden="true" />
                <span>Paper Light</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4" aria-hidden="true" />
                <span>Night Ink</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
