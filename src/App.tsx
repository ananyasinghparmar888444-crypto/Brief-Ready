/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AtlasHero, LandingPage } from './components/LandingPage';
import { Workspace } from './components/Workspace';
import { Footer } from './components/Footer';
import { WelcomeOverlay } from './components/WelcomeOverlay';

const WELCOME_SESSION_KEY = 'briefready_welcome_seen';
const THEME_STORAGE_KEY = 'briefready-theme';

export default function App() {
  const [initialExampleId, setInitialExampleId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [isWelcomeOpen, setIsWelcomeOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(WELCOME_SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const requestInputRef = useRef<HTMLTextAreaElement | null>(null);
  const lastTourTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const markWelcomeSeen = useCallback(() => {
    try {
      window.sessionStorage.setItem(WELCOME_SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  const scrollAndFocusInput = useCallback(() => {
    const el = requestInputRef.current;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => {
        el.focus({ preventScroll: true });
      }, 220);
    } else {
      const desk = document.getElementById('examination-desk');
      desk?.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleBeginFromWelcome = useCallback(() => {
    markWelcomeSeen();
    setIsWelcomeOpen(false);
    window.requestAnimationFrame(() => {
      scrollAndFocusInput();
    });
  }, [markWelcomeSeen, scrollAndFocusInput]);

  const handleSkipWelcome = useCallback(() => {
    markWelcomeSeen();
    setIsWelcomeOpen(false);
    const trigger = lastTourTriggerRef.current;
    lastTourTriggerRef.current = null;
    window.requestAnimationFrame(() => {
      if (trigger && document.contains(trigger)) {
        trigger.focus();
      }
    });
  }, [markWelcomeSeen]);

  const handleOpenTour = useCallback((triggerEl?: HTMLElement | null) => {
    lastTourTriggerRef.current =
      triggerEl ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setIsWelcomeOpen(true);
  }, []);

  const handleNavigateSection = useCallback((sectionId: string) => {
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(sectionId);
    el?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleStartReviewing = useCallback(() => {
    scrollAndFocusInput();
  }, [scrollAndFocusInput]);

  const handleTryExample = useCallback(() => {
    setInitialExampleId('saas-marketing');
    window.requestAnimationFrame(() => {
      scrollAndFocusInput();
    });
  }, [scrollAndFocusInput]);

  return (
    <div className="atlas-paper flex min-h-screen flex-col">
      <AtlasHero
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigateSection={handleNavigateSection}
        onOpenTour={handleOpenTour}
        onStartReviewing={handleStartReviewing}
        onTryExample={handleTryExample}
      />

      <div className="flex-1">
        <Workspace
          initialExampleId={initialExampleId}
          onClearInitialExample={() => setInitialExampleId(null)}
          inputRef={requestInputRef}
        />

        <LandingPage
          onStartReviewing={handleStartReviewing}
          onTryExample={handleTryExample}
        />
      </div>

      <Footer
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigateSection={handleNavigateSection}
        onOpenTour={handleOpenTour}
      />

      <WelcomeOverlay
        isOpen={isWelcomeOpen}
        onBeginExamination={handleBeginFromWelcome}
        onSkip={handleSkipWelcome}
      />
    </div>
  );
}
