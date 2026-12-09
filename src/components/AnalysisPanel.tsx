import React, { useMemo, useState } from 'react';
import type { BriefAnalysisResult } from '../types/brief';
import { AtlasFadeSection, DiamondBullet, SectionHeading } from './AtlasOrnaments';

interface AnalysisPanelProps {
  originalRequest: string;
  analysis: BriefAnalysisResult;
}

type FilterTab = 'all' | 'confirmed' | 'unclear' | 'vague' | 'missing';

interface HighlightSegment {
  text: string;
  kind: 'normal' | 'confirmed' | 'unclear';
  isActive: boolean;
}

function buildHighlightedSegments(
  text: string,
  confirmedQuotes: string[],
  unclearQuotes: string[],
  activeEvidence: string | null
): HighlightSegment[] {
  if (!text) return [];

  interface Span {
    start: number;
    end: number;
    kind: 'confirmed' | 'unclear';
    quote: string;
  }

  const lowerText = text.toLowerCase();
  const spans: Span[] = [];

  const collectSpans = (quotes: string[], kind: 'confirmed' | 'unclear') => {
    for (const q of quotes) {
      const clean = q.trim();
      if (clean.length < 2) continue;
      const lowerQ = clean.toLowerCase();
      let idx = lowerText.indexOf(lowerQ);
      while (idx !== -1) {
        spans.push({
          start: idx,
          end: idx + clean.length,
          kind,
          quote: clean,
        });
        idx = lowerText.indexOf(lowerQ, idx + clean.length);
      }
    }
  };

  collectSpans(confirmedQuotes, 'confirmed');
  collectSpans(unclearQuotes, 'unclear');

  spans.sort((a, b) => {
    const aActive = activeEvidence && a.quote.toLowerCase() === activeEvidence.toLowerCase() ? 1 : 0;
    const bActive = activeEvidence && b.quote.toLowerCase() === activeEvidence.toLowerCase() ? 1 : 0;
    if (aActive !== bActive) return bActive - aActive;
    if (a.start !== b.start) return a.start - b.start;
    return b.end - a.end;
  });

  const nonOverlapping: Span[] = [];
  for (const span of spans) {
    const overlaps = nonOverlapping.some(
      (existing) => span.start < existing.end && span.end > existing.start
    );
    if (!overlaps) {
      nonOverlapping.push(span);
    }
  }

  nonOverlapping.sort((a, b) => a.start - b.start);

  const segments: HighlightSegment[] = [];
  let cursor = 0;

  for (const span of nonOverlapping) {
    if (span.start > cursor) {
      segments.push({
        text: text.slice(cursor, span.start),
        kind: 'normal',
        isActive: false,
      });
    }
    const isActive =
      Boolean(activeEvidence) &&
      span.quote.toLowerCase() === activeEvidence!.trim().toLowerCase();
    segments.push({
      text: text.slice(span.start, span.end),
      kind: span.kind,
      isActive,
    });
    cursor = span.end;
  }

  if (cursor < text.length) {
    segments.push({
      text: text.slice(cursor),
      kind: 'normal',
      isActive: false,
    });
  }

  return segments;
}

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({
  originalRequest,
  analysis,
}) => {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [activeEvidence, setActiveEvidence] = useState<string | null>(null);
  const [showAllHighlights, setShowAllHighlights] = useState(true);

  const vagueTerms = analysis.vagueTerms ?? [];

  const segments = useMemo(() => {
    if (!showAllHighlights && !activeEvidence) {
      return [{ text: originalRequest, kind: 'normal' as const, isActive: false }];
    }
    const unclearQuotes = [
      ...analysis.unclear.map((u) => u.evidence),
      ...vagueTerms.map((v) => v.evidence),
    ];
    return buildHighlightedSegments(
      originalRequest,
      showAllHighlights ? analysis.confirmed.map((c) => c.evidence) : [],
      showAllHighlights ? unclearQuotes : [],
      activeEvidence
    );
  }, [originalRequest, analysis.confirmed, analysis.unclear, vagueTerms, activeEvidence, showAllHighlights]);

  const showConfirmed = filter === 'all' || filter === 'confirmed';
  const showUnclear = filter === 'all' || filter === 'unclear';
  const showVague = filter === 'all' || filter === 'vague';
  const showMissing = filter === 'all' || filter === 'missing';

  const isStaggeredTriColumn = filter === 'all';
  const clientRespValue = analysis.brief.clientResponsibilities || 'To be confirmed';
  const isClientRespTbc = clientRespValue.trim().toLowerCase() === 'to be confirmed';

  return (
    <AtlasFadeSection aria-labelledby="analysis-heading" className="space-y-12">
      <SectionHeading
        letter="A"
        id="analysis-heading"
        title="The Examination"
        subtitle="The original request as source of truth, followed by confirmed facts, unclear statements, and missing scope."
        action={
          <button
            type="button"
            onClick={() => setShowAllHighlights((prev) => !prev)}
            className="atlas-link text-sm whitespace-nowrap shrink-0"
          >
            {showAllHighlights ? 'Hide highlights' : 'Show highlights'}
          </button>
        }
      />

      {/* Original Request — large italic serif text on a soft watercolour wash */}
      <div className="wash-blue px-1 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--heading)]">
            Original Request — Source of Truth
          </p>
          <p className="text-xs text-[var(--ink-muted)]">
            Hover or click any finding below to locate its source phrase
          </p>
        </div>

        <div className="mt-5 whitespace-pre-wrap font-display text-[clamp(1.35rem,2.6vw,1.9rem)] italic leading-[1.65] text-[var(--ink)]">
          {segments.map((seg, idx) => {
            if (seg.kind === 'normal') {
              return <span key={idx}>{seg.text}</span>;
            }
            if (seg.kind === 'confirmed') {
              return (
                <mark
                  key={idx}
                  className={seg.isActive ? 'hl-confirmed-active' : 'hl-confirmed'}
                >
                  {seg.text}
                </mark>
              );
            }
            return (
              <mark
                key={idx}
                className={seg.isActive ? 'hl-unclear-active' : 'hl-unclear'}
              >
                {seg.text}
              </mark>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--ink-muted)]">
          <span>
            <span className="hl-confirmed font-bold">Blue stroke</span> — confirmed phrase
          </span>
          <span>
            <span className="hl-unclear font-bold">Ochre stroke</span> — unclear phrase
          </span>
        </div>
      </div>

      {/* Category Filter Links — unboxed plain text with thin solid underline for active */}
      <div
        role="tablist"
        aria-label="Filter analysis categories"
        className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm tabular-nums"
      >
        {(
          [
            {
              id: 'all',
              label: `All (${
                analysis.confirmed.length +
                analysis.unclear.length +
                vagueTerms.length +
                analysis.missing.length
              })`,
            },
            { id: 'confirmed', label: `Confirmed (${analysis.confirmed.length})` },
            { id: 'unclear', label: `Unclear (${analysis.unclear.length})` },
            { id: 'vague', label: `Vague Terms (${vagueTerms.length})` },
            { id: 'missing', label: `Missing (${analysis.missing.length})` },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={`cursor-pointer border-0 bg-transparent py-1 whitespace-nowrap shrink-0 transition-opacity hover:opacity-75 ${
                active
                  ? 'font-bold text-[var(--navy)] underline decoration-[1.5px] underline-offset-[6px]'
                  : 'font-normal text-[var(--ink-muted)] no-underline'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Findings: Staggered 3 columns on desktop when showing all, stacked on mobile */}
      <div
        className={
          isStaggeredTriColumn
            ? 'grid grid-cols-1 gap-x-10 gap-y-12 lg:grid-cols-3 lg:items-start'
            : 'max-w-3xl space-y-12'
        }
      >
        {/* Column 1: Confirmed Requirements */}
        {showConfirmed && (
          <div className={isStaggeredTriColumn ? 'lg:mt-0' : ''}>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-display text-3xl font-bold uppercase leading-[0.96] tracking-tight text-[var(--heading)]">
                Confirmed
              </h3>
              <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                {analysis.confirmed.length} verified
              </span>
            </div>

            {analysis.confirmed.length === 0 ? (
              <p className="mt-5 text-sm leading-relaxed text-[var(--ink-muted)]">
                No explicit, unambiguous requirements were confirmed in this request.
              </p>
            ) : (
              <ul className="mt-6 space-y-6">
                {analysis.confirmed.map((item) => {
                  const isSelected = activeEvidence === item.evidence;
                  return (
                    <li
                      key={item.id}
                      onMouseEnter={() => setActiveEvidence(item.evidence)}
                      onMouseLeave={() => setActiveEvidence(null)}
                      onClick={() =>
                        setActiveEvidence((prev) =>
                          prev === item.evidence ? null : item.evidence
                        )
                      }
                      className={`flex cursor-pointer items-start gap-3 transition-colors ${
                        isSelected ? 'wash-blue' : ''
                      }`}
                    >
                      <DiamondBullet colorClass="text-[var(--heading)]" />
                      <div className="min-w-0 flex-1">
                        <p className="text-base leading-snug text-[var(--ink)]">
                          {item.statement}
                        </p>
                        <p className="mt-1.5 font-display text-base italic text-[var(--ink-muted)]">
                          <span className="hl-confirmed">“{item.evidence}”</span>
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* Column 2 (staggered lower on desktop): Unclear Requirements & Vague Terms */}
        {(showUnclear || showVague) && (
          <div className={isStaggeredTriColumn ? 'space-y-12 lg:mt-12' : 'space-y-12'}>
            {showUnclear && (
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-3xl font-bold uppercase leading-[0.96] tracking-tight text-[var(--heading)]">
                    Unclear
                  </h3>
                  <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                    {analysis.unclear.length} ambiguous
                  </span>
                </div>

                {analysis.unclear.length === 0 ? (
                  <p className="mt-5 text-sm leading-relaxed text-[var(--ink-muted)]">
                    No vague or subjective statements were detected in this request.
                  </p>
                ) : (
                  <ul className="mt-6 space-y-6">
                    {analysis.unclear.map((item) => {
                      const isSelected = activeEvidence === item.evidence;
                      return (
                        <li
                          key={item.id}
                          onMouseEnter={() => setActiveEvidence(item.evidence)}
                          onMouseLeave={() => setActiveEvidence(null)}
                          onClick={() =>
                            setActiveEvidence((prev) =>
                              prev === item.evidence ? null : item.evidence
                            )
                          }
                          className={`flex cursor-pointer items-start gap-3 transition-colors ${
                            isSelected ? 'wash-ochre' : ''
                          }`}
                        >
                          <DiamondBullet colorClass="text-[var(--dusty-dark)]" />
                          <div className="min-w-0 flex-1">
                            <p className="text-base leading-snug text-[var(--ink)]">
                              {item.statement}
                            </p>
                            <p className="mt-1.5 font-display text-base italic text-[var(--ink)]">
                              <span className="hl-unclear">“{item.evidence}”</span>
                            </p>
                            <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                              {item.reason}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}

            {showVague && (
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-2xl font-bold uppercase leading-none tracking-tight text-[var(--heading)]">
                    Vague Terms
                  </h3>
                  <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                    {vagueTerms.length} flagged
                  </span>
                </div>

                {vagueTerms.length === 0 ? (
                  <p className="mt-4 text-sm leading-relaxed text-[var(--ink-muted)]">
                    No subjective or unbounded buzzwords were flagged in this request.
                  </p>
                ) : (
                  <ul className="mt-5 space-y-5">
                    {vagueTerms.map((item) => {
                      const isSelected = activeEvidence === item.evidence;
                      return (
                        <li
                          key={item.id}
                          onMouseEnter={() => setActiveEvidence(item.evidence)}
                          onMouseLeave={() => setActiveEvidence(null)}
                          onClick={() =>
                            setActiveEvidence((prev) =>
                              prev === item.evidence ? null : item.evidence
                            )
                          }
                          className={`flex cursor-pointer items-start gap-3 transition-colors ${
                            isSelected ? 'wash-ochre' : ''
                          }`}
                        >
                          <DiamondBullet colorClass="text-[var(--dusty-dark)]" />
                          <div className="min-w-0 flex-1">
                            <p className="font-display text-lg font-bold italic text-[var(--navy)]">
                              <span className="hl-unclear">“{item.term}”</span>
                            </p>
                            <p className="mt-1 text-sm leading-relaxed text-[var(--ink-muted)]">
                              {item.clarificationNeeded}
                            </p>
                            {item.evidence !== item.term && (
                              <p className="mt-1 font-display text-sm italic text-[var(--ink-muted)]">
                                Evidence: “{item.evidence}”
                              </p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}

        {/* Column 3 (staggered deepest on desktop): Missing Information */}
        {showMissing && (
          <div className={isStaggeredTriColumn ? 'lg:mt-24' : ''}>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-display text-3xl font-bold uppercase leading-[0.96] tracking-tight text-[var(--oxblood)]">
                Missing
              </h3>
              <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                {analysis.missing.length} gaps
              </span>
            </div>

            {analysis.missing.length === 0 ? (
              <p className="mt-5 text-sm leading-relaxed text-[var(--ink-muted)]">
                All core planning dimensions were addressed in the original request.
              </p>
            ) : (
              <ul className="mt-6 space-y-6">
                {analysis.missing.map((item) => (
                  <li key={item.id} className="flex items-start gap-3">
                    <DiamondBullet colorClass="text-[var(--oxblood)]" />
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-bold leading-snug text-[var(--navy)]">
                        {item.category}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--ink)]">
                        {item.description}
                      </p>
                      <p className="mt-1 text-sm italic leading-relaxed text-[var(--oxblood)]">
                        Risk: {item.impact}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Client Responsibilities — unboxed note directly on the paper */}
      {filter === 'all' && (
        <div className="pt-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--heading)]">
            Client Responsibilities — Assets, Copy &amp; Approvals
          </p>
          {isClientRespTbc ? (
            <p className="mt-2 font-display text-xl italic text-[var(--oxblood)]">
              To be confirmed
            </p>
          ) : (
            <p className="mt-2 max-w-3xl whitespace-pre-line text-base leading-relaxed text-[var(--ink)]">
              {clientRespValue}
            </p>
          )}
        </div>
      )}
    </AtlasFadeSection>
  );
};
