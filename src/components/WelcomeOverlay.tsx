import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface WelcomeOverlayProps {
  isOpen: boolean;
  onBeginExamination: () => void;
  onSkip: () => void;
}

const SPECIMEN_SENTENCE = 'Build me a modern website, ASAP.';

export const WelcomeOverlay: React.FC<WelcomeOverlayProps> = ({
  isOpen,
  onBeginExamination,
  onSkip,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const beginButtonRef = useRef<HTMLButtonElement | null>(null);

  const [typedCount, setTypedCount] = useState(0);
  const [showHighlights, setShowHighlights] = useState(false);
  const [visibleLines, setVisibleLines] = useState(0);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      beginButtonRef.current?.focus();
    }, 60);

    if (prefersReducedMotion) {
      setTypedCount(SPECIMEN_SENTENCE.length);
      setShowHighlights(true);
      setVisibleLines(3);
      return () => {
        window.clearTimeout(focusTimer);
        document.body.style.overflow = prevOverflow;
      };
    }

    setTypedCount(0);
    setShowHighlights(false);
    setVisibleLines(0);

    const timers: number[] = [];
    const startDelay = 520;
    const charDelay = 48;

    for (let i = 1; i <= SPECIMEN_SENTENCE.length; i++) {
      timers.push(
        window.setTimeout(() => {
          setTypedCount(i);
        }, startDelay + i * charDelay)
      );
    }

    const afterTyping = startDelay + SPECIMEN_SENTENCE.length * charDelay + 420;

    timers.push(
      window.setTimeout(() => {
        setShowHighlights(true);
      }, afterTyping)
    );

    timers.push(window.setTimeout(() => setVisibleLines(1), afterTyping + 650));
    timers.push(window.setTimeout(() => setVisibleLines(2), afterTyping + 1250));
    timers.push(window.setTimeout(() => setVisibleLines(3), afterTyping + 1850));

    return () => {
      window.clearTimeout(focusTimer);
      timers.forEach((t) => window.clearTimeout(t));
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, prefersReducedMotion]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onSkip();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onSkip]);

  if (!isOpen) return null;

  const typedText = SPECIMEN_SENTENCE.slice(0, typedCount);
  const isTypingDone = typedCount >= SPECIMEN_SENTENCE.length;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-atlas-headline"
      className="welcome-watercolour fixed inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto px-6 py-12 text-center text-[#f3ead4]"
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center">
        <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#f3ead4]/85">
          PLATE I — SPECIMEN No. 001
        </p>

        <h1
          id="welcome-atlas-headline"
          className="mt-4 font-display text-[clamp(2.1rem,5.4vw,3.85rem)] font-bold uppercase leading-[0.98] tracking-tight text-[#f3ead4] text-balance"
        >
          Every vague request hides a clear brief.
        </h1>

        <div className="mt-10 min-h-[4.25rem] sm:mt-12" aria-live="polite">
          <p className="font-display text-[clamp(1.65rem,3.8vw,2.65rem)] italic leading-[1.35] text-[#f3ead4]">
            {!showHighlights ? (
              <>
                “{typedText}
                {!isTypingDone && (
                  <span
                    aria-hidden="true"
                    className="ml-0.5 inline-block h-[0.95em] w-[2px] align-middle bg-[#f3ead4]/80"
                  />
                )}
                {isTypingDone ? '”' : ''}
              </>
            ) : (
              <>
                “Build me a{' '}
                <mark className="rounded-xs bg-[#ecd896] px-1.5 py-0.5 not-italic text-[#2c3a4d] transition-all duration-500">
                  modern
                </mark>{' '}
                <mark className="rounded-xs bg-[#d2e2f0]/95 px-1.5 py-0.5 not-italic text-[#23354a] transition-all duration-500">
                  website
                </mark>
                ,{' '}
                <mark className="rounded-xs bg-[#ecd896] px-1.5 py-0.5 not-italic text-[#2c3a4d] transition-all duration-500">
                  ASAP
                </mark>
                .”
              </>
            )}
          </p>
        </div>

        <div className="mt-8 w-full max-w-xl space-y-3 text-left sm:mt-10 sm:text-center">
          <p
            className={`text-base leading-relaxed text-[#f3ead4] transition-all duration-500 sm:text-lg ${
              visibleLines >= 1 ? 'translate-y-0 opacity-100' : 'translate-y-2.5 opacity-0'
            }`}
          >
            <span className="font-bold text-[#cfe0ef]">Confirmed</span> — a website.
          </p>

          <p
            className={`text-base leading-relaxed text-[#f3ead4] transition-all duration-500 sm:text-lg ${
              visibleLines >= 2 ? 'translate-y-0 opacity-100' : 'translate-y-2.5 opacity-0'
            }`}
          >
            <span className="font-bold text-[#ecd896]">Unclear</span> — “Modern” how? “ASAP”, by
            which date?
          </p>

          <p
            className={`text-base leading-relaxed text-[#f3ead4] transition-all duration-500 sm:text-lg ${
              visibleLines >= 3 ? 'translate-y-0 opacity-100' : 'translate-y-2.5 opacity-0'
            }`}
          >
            <span className="font-bold text-[#f1b6bc]">Missing</span> — pages, content, budget,{' '}
            <span className="italic text-[#f4c6cb]">to be confirmed</span>.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 sm:mt-12">
          <button
            ref={beginButtonRef}
            type="button"
            onClick={onBeginExamination}
            className="inline-flex cursor-pointer items-center justify-center rounded-full border-0 bg-[#f3ead4] px-8 py-3.5 text-base font-bold tracking-wide text-[#2c3a4d] whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ecd896]"
          >
            Begin the examination
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="cursor-pointer border-0 bg-transparent py-2 text-sm font-normal text-[#f3ead4] underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ecd896]"
          >
            Skip
          </button>
        </div>
      </div>
    </div>
  );
};
