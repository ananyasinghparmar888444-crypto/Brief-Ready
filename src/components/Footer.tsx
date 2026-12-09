import React from 'react';
import { HandDrawnDivider } from './AtlasOrnaments';

interface FooterProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenTour: (triggerEl?: HTMLElement | null) => void;
}

export const Footer: React.FC<FooterProps> = ({
  theme,
  onToggleTheme,
  onNavigateSection,
  onOpenTour,
}) => {
  return (
    <footer className="pb-14">
      <HandDrawnDivider className="mt-10 mb-10 sm:mt-16 sm:mb-12" />

      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div>
          <p className="font-display text-2xl font-bold uppercase tracking-[0.1em] text-[var(--heading)]">
            BriefReady
          </p>
          <p className="mt-1 font-script text-2xl text-[var(--ink-muted)]">
            Turn vague requests into clear project briefs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <button
            type="button"
            onClick={() => onNavigateSection('examination-desk')}
            className="atlas-link text-xs"
          >
            Examination
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('how-it-works')}
            className="atlas-link text-xs"
          >
            Method
          </button>
          <button
            type="button"
            onClick={(e) => onOpenTour(e.currentTarget)}
            className="atlas-link text-xs"
          >
            The 20-second tour
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="atlas-link text-xs"
          >
            {theme === 'dark' ? 'Paper Light' : 'Night Ink'}
          </button>
          <span className="uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            Team Catalyst
          </span>
        </div>
      </div>
    </footer>
  );
};
