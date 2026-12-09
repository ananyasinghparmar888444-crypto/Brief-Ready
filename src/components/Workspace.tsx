import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { EXAMPLE_REQUESTS, analyzeLocally } from '../data/examples';
import type {
  BriefAnalysisResult,
  BriefSectionKey,
  QuestionPriority,
} from '../types/brief';
import { AnalysisPanel } from './AnalysisPanel';
import { ProjectBriefPanel } from './ProjectBriefPanel';
import { DeliverablesChecklist } from './DeliverablesChecklist';
import { ClientQuestionsPanel } from './ClientQuestionsPanel';
import {
  AtlasFadeSection,
  HandDrawnDivider,
  SectionHeading,
} from './AtlasOrnaments';

interface WorkspaceProps {
  initialExampleId?: string | null;
  onClearInitialExample?: () => void;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
}

type ResultTab = 'all' | 'analysis' | 'brief' | 'deliverables' | 'questions';

export const Workspace: React.FC<WorkspaceProps> = ({
  initialExampleId,
  onClearInitialExample,
  inputRef,
}) => {
  const [requestText, setRequestText] = useState('');
  const [analyzedSourceText, setAnalyzedSourceText] = useState('');
  const [analysis, setAnalysis] = useState<BriefAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<{
    code?: string;
    message: string;
    details?: string[];
  } | null>(null);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<ResultTab>('all');

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => res.json())
      .then((data: { aiConfigured?: boolean }) => {
        if (active) {
          setAiConfigured(Boolean(data?.aiConfigured));
        }
      })
      .catch(() => {
        if (active) setAiConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (initialExampleId) {
      const found = EXAMPLE_REQUESTS.find((ex) => ex.id === initialExampleId);
      if (found) {
        setRequestText(found.text);
        setValidationError(null);
        setApiError(null);
      }
      onClearInitialExample?.();
    }
  }, [initialExampleId, onClearInitialExample]);

  const wordCount = requestText.trim()
    ? requestText.trim().split(/\s+/).length
    : 0;

  const runAiAnalysis = async () => {
    const trimmed = requestText.trim();
    if (!trimmed) {
      setValidationError('Please paste a client project request or load an example before analyzing.');
      return;
    }

    setValidationError(null);
    setApiError(null);
    setAnalysis(null);
    setAnalyzedSourceText('');
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestText: trimmed }),
      });

      const data = await response.json();

      if (!response.ok) {
        setApiError({
          code: data?.error,
          message:
            data?.message || `AI analysis failed with HTTP ${response.status}.`,
          details: Array.isArray(data?.details) ? data.details : undefined,
        });
        return;
      }

      setAnalysis(data as BriefAnalysisResult);
      setAnalyzedSourceText(trimmed);
      setActiveTab('all');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error while contacting the analysis server.';
      setApiError({
        code: 'NETWORK_ERROR',
        message: `Could not reach /api/analyze: ${msg}`,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const runDemoAnalysis = () => {
    const trimmed = requestText.trim();
    if (!trimmed) {
      setValidationError('Please paste a client project request or load an example before analyzing.');
      return;
    }
    setValidationError(null);
    setApiError(null);
    const result = analyzeLocally(trimmed);
    setAnalysis(result);
    setAnalyzedSourceText(trimmed);
    setActiveTab('all');
  };

  const handleLoadExample = (text: string) => {
    setRequestText(text);
    setValidationError(null);
    setApiError(null);
  };

  const handleResetWorkspace = () => {
    setRequestText('');
    setAnalyzedSourceText('');
    setAnalysis(null);
    setValidationError(null);
    setApiError(null);
    setActiveTab('all');
  };

  const handleUpdateBriefSection = (key: BriefSectionKey, value: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        brief: {
          ...prev.brief,
          [key]: value,
        },
      };
    });
  };

  const handleToggleDeliverable = (id: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        deliverablesChecklist: prev.deliverablesChecklist.map((item) =>
          item.id === id ? { ...item, completed: !item.completed } : item
        ),
      };
    });
  };

  const handleEditDeliverable = (id: string, title: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        deliverablesChecklist: prev.deliverablesChecklist.map((item) =>
          item.id === id ? { ...item, title } : item
        ),
      };
    });
  };

  const handleAddDeliverable = (title: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        deliverablesChecklist: [
          ...prev.deliverablesChecklist,
          {
            id: `deliv-${Date.now()}`,
            title,
            evidence: 'Added manually in workspace',
            completed: false,
          },
        ],
      };
    });
  };

  const handleDeleteDeliverable = (id: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        deliverablesChecklist: prev.deliverablesChecklist.filter((item) => item.id !== id),
      };
    });
  };

  const handleEditQuestion = (id: string, question: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        clientQuestions: prev.clientQuestions.map((q) =>
          q.id === id ? { ...q, question } : q
        ),
      };
    });
  };

  const handleAddQuestion = (
    topic: string,
    question: string,
    priority: QuestionPriority
  ) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        clientQuestions: [
          ...prev.clientQuestions,
          {
            id: `q-${Date.now()}`,
            topic,
            question,
            priority,
          },
        ],
      };
    });
  };

  const handleDeleteQuestion = (id: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        clientQuestions: prev.clientQuestions.filter((q) => q.id !== id),
      };
    });
  };

  return (
    <main id="examination-desk" className="mx-auto max-w-5xl px-4 pt-10 pb-8 sm:px-8 sm:pt-14">
      {/* Section I: Client Project Request Input directly on aged ruled paper */}
      <AtlasFadeSection aria-labelledby="request-input-heading">
        <SectionHeading
          letter="I"
          id="request-input-heading"
          title="Client Request"
          subtitle="Paste a client email, chat message, or discovery note onto the sheet below."
          action={
            (requestText || analysis) && (
              <button
                type="button"
                onClick={handleResetWorkspace}
                className="atlas-link text-sm whitespace-nowrap shrink-0"
              >
                Reset sheet
              </button>
            )
          }
        />

        {/* Sample request links — plain underlined text, zero chips/boxes */}
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--ink-muted)]">
          <span>Load a sample:</span>
          {EXAMPLE_REQUESTS.map((example, idx) => (
            <React.Fragment key={example.id}>
              {idx > 0 && <span aria-hidden="true">·</span>}
              <button
                type="button"
                onClick={() => handleLoadExample(example.text)}
                className="atlas-link text-sm whitespace-nowrap"
              >
                {example.label}
              </button>
            </React.Fragment>
          ))}
        </div>

        {/* Ruled-paper textarea — horizontal lines only, zero border box */}
        <div className="mt-6">
          <label htmlFor="client-request-input" className="sr-only">
            Client Project Request
          </label>
          <textarea
            ref={inputRef}
            id="client-request-input"
            value={requestText}
            onChange={(e) => {
              setRequestText(e.target.value);
              if (validationError) setValidationError(null);
            }}
            rows={6}
            placeholder="Paste an email, Slack message, or discovery note from your client here..."
            className="ruled-paper-textarea w-full text-base text-[var(--ink)] placeholder:italic placeholder:opacity-55 sm:text-lg"
          />
        </div>

        {/* Validation Error — unboxed oxblood text on subtle wash */}
        {validationError && (
          <div
            role="alert"
            className="wash-oxblood mt-4 py-3 px-2 text-sm font-bold text-[var(--oxblood)]"
          >
            {validationError}
          </div>
        )}

        {/* API Error — unboxed wash with upstream details and Demo Mode pill */}
        {apiError && (
          <div
            role="alert"
            className="wash-oxblood mt-5 flex flex-col gap-4 py-5 px-3 text-sm sm:flex-row sm:items-start sm:justify-between sm:px-5"
          >
            <div className="min-w-0 space-y-1.5">
              <p className="font-bold text-[var(--oxblood)]">
                AI Analysis Failed{apiError.code ? ` (${apiError.code})` : ''}
              </p>
              <p className="break-words text-[var(--ink)]">{apiError.message}</p>
              {apiError.details && apiError.details.length > 0 && (
                <details className="pt-1">
                  <summary className="cursor-pointer text-xs text-[var(--oxblood)] underline decoration-1 underline-offset-4">
                    View upstream model attempt details
                  </summary>
                  <ul className="mt-2 space-y-1 text-xs text-[var(--ink-muted)]">
                    {apiError.details.map((detail, idx) => (
                      <li key={idx}>{detail}</li>
                    ))}
                  </ul>
                </details>
              )}
            </div>

            <button
              type="button"
              onClick={runDemoAnalysis}
              className="atlas-pill py-2.5 px-5 text-xs shrink-0"
            >
              Run Demo Mode Instead
            </button>
          </div>
        )}

        {/* Controls row: quiet metadata on left, plain text link + soft pill on right */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ink-muted)] tabular-nums">
            <span>{wordCount} words</span>
            <span aria-hidden="true">·</span>
            <span>{requestText.length} characters</span>
            {aiConfigured === false && (
              <>
                <span aria-hidden="true">·</span>
                <span>AI key not configured — Demo Mode ready</span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={runDemoAnalysis}
              disabled={isAnalyzing}
              className="atlas-link text-sm whitespace-nowrap"
            >
              Demo Mode Analyze
            </button>
            <button
              type="button"
              onClick={runAiAnalysis}
              disabled={isAnalyzing}
              className="atlas-pill"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Analyzing Request…</span>
                </>
              ) : (
                <span>Analyze Request</span>
              )}
            </button>
          </div>
        </div>
      </AtlasFadeSection>

      {/* Loading Indicator — soft watercolour wash, zero card/box */}
      {isAnalyzing && (
        <div className="wash-blue mt-12 py-10 text-center" aria-busy="true">
          <Loader2
            className="mx-auto h-6 w-6 animate-spin text-[var(--heading)]"
            aria-hidden="true"
          />
          <p className="mt-4 font-display text-2xl font-bold uppercase tracking-tight text-[var(--heading)]">
            Examining the specimen…
          </p>
          <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
            Separating confirmed facts, vague language, missing scope, deliverables, and client questions.
          </p>
        </div>
      )}

      {/* Analysis Output Sections flowing continuously down the aged paper */}
      {analysis && !isAnalyzing && (
        <div className="mt-12">
          {/* Unboxed Results Summary & Section View Links */}
          <div className="flex flex-wrap items-baseline justify-between gap-4 py-4 text-sm text-[var(--ink-muted)] tabular-nums">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span className="font-bold text-[var(--navy)]">
                {analysis.sourceMode === 'ai'
                  ? `AI Brief Analysis${analysis.modelUsed ? ` (${analysis.modelUsed})` : ''}`
                  : 'Local Demo Analysis'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--heading)]">
                {analysis.confirmed.length} Confirmed
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--ink)]">
                {analysis.unclear.length} Unclear
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--ink-muted)]">
                {(analysis.vagueTerms ?? []).length} Vague Terms
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--oxblood)]">
                {analysis.missing.length} Missing
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
              {(
                [
                  { id: 'all', label: 'All Plates' },
                  { id: 'analysis', label: 'A. Examination' },
                  { id: 'brief', label: 'B. Brief' },
                  { id: 'deliverables', label: 'C. Deliverables' },
                  { id: 'questions', label: 'D. Questions' },
                ] as const
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`cursor-pointer border-0 bg-transparent py-1 whitespace-nowrap shrink-0 transition-opacity hover:opacity-75 ${
                      isActive
                        ? 'font-bold text-[var(--navy)] underline decoration-[1.5px] underline-offset-[5px]'
                        : 'font-normal text-[var(--ink-muted)] no-underline'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {(activeTab === 'all' || activeTab === 'analysis') && (
            <>
              <HandDrawnDivider />
              <AnalysisPanel
                originalRequest={analyzedSourceText}
                analysis={analysis}
              />
            </>
          )}

          {(activeTab === 'all' || activeTab === 'brief') && (
            <>
              <HandDrawnDivider />
              <ProjectBriefPanel
                brief={analysis.brief}
                onUpdateSection={handleUpdateBriefSection}
              />
            </>
          )}

          {(activeTab === 'all' || activeTab === 'deliverables') && (
            <>
              <HandDrawnDivider />
              <DeliverablesChecklist
                items={analysis.deliverablesChecklist}
                onToggle={handleToggleDeliverable}
                onEdit={handleEditDeliverable}
                onAdd={handleAddDeliverable}
                onDelete={handleDeleteDeliverable}
              />
            </>
          )}

          {(activeTab === 'all' || activeTab === 'questions') && (
            <>
              <HandDrawnDivider />
              <ClientQuestionsPanel
                questions={analysis.clientQuestions}
                onEditQuestion={handleEditQuestion}
                onAddQuestion={handleAddQuestion}
                onDeleteQuestion={handleDeleteQuestion}
              />
            </>
          )}
        </div>
      )}
    </main>
  );
};
