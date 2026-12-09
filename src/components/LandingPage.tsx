import React from 'react';
import {
  AtlasFadeSection,
  DiamondBullet,
  HandDrawnDivider,
  HeroWaveEdge,
  NeuronIllustration,
  SectionHeading,
} from './AtlasOrnaments';
import { Header } from './Header';

interface AtlasHeroProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenTour: (triggerEl?: HTMLElement | null) => void;
  onStartReviewing: () => void;
  onTryExample: () => void;
}

export const AtlasHero: React.FC<AtlasHeroProps> = ({
  theme,
  onToggleTheme,
  onNavigateSection,
  onOpenTour,
  onStartReviewing,
  onTryExample,
}) => {
  return (
    <div id="top" className="hero-watercolour relative overflow-hidden">
      <Header
        theme={theme}
        onToggleTheme={onToggleTheme}
        onNavigateSection={onNavigateSection}
        onOpenTour={onOpenTour}
      />

      <div className="relative mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-8 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Left / Main Typography */}
          <div className="relative z-10 lg:col-span-7">
            <h1 className="font-display text-[clamp(3.1rem,9.6vw,7.25rem)] font-bold uppercase leading-[0.88] tracking-[0.02em] text-[#f3ead4]">
              BRIEFREADY
            </h1>

            <p className="mt-4 font-script text-[clamp(1.85rem,3.8vw,2.95rem)] leading-[1.2] text-[#f3ead4] text-balance sm:mt-5">
              Turn vague requests into clear project briefs.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 sm:mt-10">
              <button
                type="button"
                onClick={onStartReviewing}
                className="inline-flex cursor-pointer items-center justify-center rounded-full border-0 bg-[#f3ead4] px-7 py-3 text-sm font-bold tracking-wide text-[#2c3a4d] whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ecd896]"
              >
                Begin Examination
              </button>

              <button
                type="button"
                onClick={(e) => onOpenTour(e.currentTarget)}
                className="cursor-pointer border-0 bg-transparent py-1.5 text-sm text-[#f3ead4] underline decoration-1 underline-offset-4 whitespace-nowrap transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ecd896]"
              >
                The 20-second tour
              </button>

              <button
                type="button"
                onClick={onTryExample}
                className="cursor-pointer border-0 bg-transparent py-1.5 text-sm text-[#f3ead4]/90 underline decoration-1 underline-offset-4 whitespace-nowrap transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ecd896]"
              >
                Load a sample request
              </button>
            </div>
          </div>

          {/* Right / Swaying Line-Art Neuron Illustration */}
          <div className="relative flex items-center justify-center lg:col-span-5 lg:justify-end">
            <NeuronIllustration className="h-56 w-56 opacity-90 sm:h-72 sm:w-72 lg:h-80 lg:w-80" />
          </div>
        </div>

        {/* Bottom-right small credit */}
        <p className="mt-6 text-right text-xs uppercase tracking-[0.16em] text-[#f3ead4]/85 sm:mt-4">
          Team Catalyst
        </p>
      </div>

      {/* Wavy bottom edge melting seamlessly into the aged paper */}
      <HeroWaveEdge />
    </div>
  );
};

interface LandingPageProps {
  onStartReviewing: () => void;
  onTryExample: () => void;
}

/**
 * Editorial Method & Grounding Rules section resting directly on the
 * continuous aged-paper sheet below the examination workspace.
 */
export const LandingPage: React.FC<LandingPageProps> = ({
  onStartReviewing,
  onTryExample,
}) => {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-10 sm:px-8">
      <HandDrawnDivider />

      {/* Section II: The Method */}
      <AtlasFadeSection id="how-it-works" aria-labelledby="method-heading">
        <SectionHeading
          letter="II"
          id="method-heading"
          title="The Method"
          subtitle="From scattered client notes to a grounded, editable project brief in three deliberate observations."
        />

        {/* Staggered 3 columns on desktop, stacked on mobile — zero boxes */}
        <div className="mt-12 grid gap-10 lg:grid-cols-3 lg:gap-12">
          <div className="lg:mt-0">
            <p className="font-display text-3xl font-bold text-[var(--heading)] tabular-nums">
              01
            </p>
            <h3 className="mt-2 font-display text-2xl font-bold uppercase leading-[1.05] tracking-tight text-[var(--navy)]">
              Paste the Request
            </h3>
            <p className="mt-3 text-base leading-relaxed text-[var(--ink)]">
              Drop in an email, chat message, or discovery call note directly onto the ruled paper. Load one of three built-in client requests to inspect the workflow immediately.
            </p>
          </div>

          <div className="lg:mt-10">
            <p className="font-display text-3xl font-bold text-[var(--heading)] tabular-nums">
              02
            </p>
            <h3 className="mt-2 font-display text-2xl font-bold uppercase leading-[1.05] tracking-tight text-[var(--navy)]">
              Separate Fact From Fog
            </h3>
            <p className="mt-3 text-base leading-relaxed text-[var(--ink)]">
              Every confirmed detail is anchored to a verbatim phrase in blue; every vague or subjective phrase is marked in soft ochre, alongside an 8-point audit of missing scope.
            </p>
          </div>

          <div className="lg:mt-20">
            <p className="font-display text-3xl font-bold text-[var(--heading)] tabular-nums">
              03
            </p>
            <h3 className="mt-2 font-display text-2xl font-bold uppercase leading-[1.05] tracking-tight text-[var(--navy)]">
              Refine &amp; Share
            </h3>
            <p className="mt-3 text-base leading-relaxed text-[var(--ink)]">
              Edit all eight brief sections, check off confirmed deliverables as scope settles, and copy prioritized clarifying questions directly to send back to your client.
            </p>
          </div>
        </div>

        {/* Annotated specimen preview directly on a soft watercolour paper wash */}
        <div className="wash-blue mt-16 px-2 py-10 sm:px-8 sm:py-12">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--heading)]">
            Annotated Specimen Excerpt
          </p>
          <blockquote className="mt-4 max-w-3xl font-display text-[clamp(1.45rem,3vw,2.15rem)] italic leading-[1.55] text-[var(--ink)]">
            “We need a <span className="hl-unclear">modern, user-friendly</span> website with a{' '}
            <span className="hl-confirmed">homepage, pricing page, and contact form</span>. Hoping to
            launch <span className="hl-unclear">ASAP</span>.”
          </blockquote>

          <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-2 text-sm text-[var(--ink-muted)]">
            <span>
              <span className="hl-confirmed font-bold">Confirmed</span> — homepage, pricing page, contact form
            </span>
            <span>
              <span className="hl-unclear font-bold">Unclear</span> — “modern, user-friendly”, “ASAP”
            </span>
            <span>
              <span className="font-bold text-[var(--oxblood)]">Missing</span> — budget, audience,
              content owner, deadline
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onTryExample}
              className="atlas-link text-sm font-bold"
            >
              Load this sample into the examination
            </button>
            <button
              type="button"
              onClick={onStartReviewing}
              className="atlas-link text-sm"
            >
              Return to the input desk
            </button>
          </div>
        </div>
      </AtlasFadeSection>

      <HandDrawnDivider />

      {/* Section III: Grounding Rules / What It Checks */}
      <AtlasFadeSection id="capabilities" aria-labelledby="grounding-heading">
        <SectionHeading
          letter="III"
          id="grounding-heading"
          title="Grounding Rules"
          subtitle="BriefReady never invents requirements. Every claim stays anchored to the client’s exact words, and every unverified section reads To be confirmed."
        />

        <ul className="mt-12 grid gap-x-14 gap-y-10 md:grid-cols-2">
          <li className="flex items-start gap-3.5">
            <DiamondBullet colorClass="text-[var(--heading)]" />
            <div>
              <h3 className="font-display text-2xl font-bold uppercase leading-[1.05] tracking-tight text-[var(--navy)]">
                Confirmed Evidence Audit
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[var(--ink)]">
                Extracts only explicitly stated pages, features, budgets, and client-supplied assets paired with their exact verbatim quotes.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3.5">
            <DiamondBullet colorClass="text-[var(--dusty-dark)]" />
            <div>
              <h3 className="font-display text-2xl font-bold uppercase leading-[1.05] tracking-tight text-[var(--navy)]">
                Vague Language Detection
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[var(--ink)]">
                Flags subjective phrasing such as “modern”, “simple”, “user-friendly”, and “ASAP” before ambiguity turns into unpaid revisions.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3.5">
            <DiamondBullet colorClass="text-[var(--oxblood)]" />
            <div>
              <h3 className="font-display text-2xl font-bold uppercase leading-[1.05] tracking-tight text-[var(--navy)]">
                8-Point Missing Info Check
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[var(--ink)]">
                Audits page count, required features, target audience, content ownership, budget, deadline, technology preferences, and definition of done.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3.5">
            <DiamondBullet colorClass="text-[var(--heading)]" />
            <div>
              <h3 className="font-display text-2xl font-bold uppercase leading-[1.05] tracking-tight text-[var(--navy)]">
                Client-Ready Follow-Up Questions
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[var(--ink)]">
                Compiles a prioritized list of targeted questions tied directly to discovered gaps—ready to edit or copy in a single click.
              </p>
            </div>
          </li>
        </ul>
      </AtlasFadeSection>
    </div>
  );
};
