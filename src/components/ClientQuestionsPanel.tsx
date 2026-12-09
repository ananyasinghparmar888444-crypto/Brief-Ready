import React, { useState } from 'react';
import type { ClientQuestion, QuestionPriority } from '../types/brief';
import { AtlasFadeSection, DiamondBullet, SectionHeading } from './AtlasOrnaments';

interface ClientQuestionsPanelProps {
  questions: ClientQuestion[];
  onEditQuestion: (id: string, text: string) => void;
  onAddQuestion: (topic: string, question: string, priority: QuestionPriority) => void;
  onDeleteQuestion: (id: string) => void;
}

export const ClientQuestionsPanel: React.FC<ClientQuestionsPanelProps> = ({
  questions,
  onEditQuestion,
  onAddQuestion,
  onDeleteQuestion,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [newQuestion, setNewQuestion] = useState('');
  const [newPriority, setNewPriority] = useState<QuestionPriority>('High');

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2000);
  };

  const handleCopyAll = () => {
    const formatted = questions
      .map((q, i) => `${i + 1}. [${q.topic}] ${q.question}`)
      .join('\n');
    copyText(
      `Hi! Before we finalize the project brief and timeline, could you please clarify a few quick details?\n\n${formatted}`,
      'all-questions'
    );
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    onAddQuestion(newTopic.trim() || 'Scope Clarification', newQuestion.trim(), newPriority);
    setNewTopic('');
    setNewQuestion('');
    setNewPriority('High');
  };

  const priorityColorClass = (priority: QuestionPriority) => {
    if (priority === 'High') return 'text-[var(--oxblood)]';
    if (priority === 'Medium') return 'text-[var(--heading)]';
    return 'text-[var(--ink-muted)]';
  };

  return (
    <AtlasFadeSection aria-labelledby="client-questions-heading" className="space-y-10">
      <SectionHeading
        letter="D"
        id="client-questions-heading"
        title="Client Questions"
        subtitle="Prioritized inquiries tied directly to the missing and unclear items discovered above."
        action={
          <button
            type="button"
            onClick={handleCopyAll}
            disabled={questions.length === 0}
            className="atlas-link text-sm font-bold whitespace-nowrap shrink-0"
          >
            {copiedId === 'all-questions' ? 'Copied All Questions' : 'Copy Client Questions'}
          </button>
        }
      />

      {questions.length === 0 ? (
        <p className="max-w-2xl py-4 text-base leading-relaxed text-[var(--ink-muted)]">
          No clarifying questions are currently listed. Add a custom inquiry below if needed.
        </p>
      ) : (
        <ol className="max-w-4xl space-y-8">
          {questions.map((q, idx) => {
            const isEditing = editingId === q.id;
            const pColor = priorityColorClass(q.priority);
            return (
              <li
                key={q.id}
                className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  <DiamondBullet colorClass={pColor} />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)] tabular-nums">
                      <span className="font-bold text-[var(--heading)]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-bold ${pColor}`}>
                        {q.priority} priority
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{q.topic}</span>
                    </div>

                    {isEditing ? (
                      <div className="mt-3 space-y-4">
                        <textarea
                          value={editDraft}
                          onChange={(e) => setEditDraft(e.target.value)}
                          rows={2}
                          aria-label="Edit client question"
                          className="ruled-paper-textarea w-full text-base text-[var(--ink)]"
                        />
                        <div className="flex items-center gap-5">
                          <button
                            type="button"
                            onClick={() => {
                              if (editDraft.trim()) {
                                onEditQuestion(q.id, editDraft.trim());
                              }
                              setEditingId(null);
                            }}
                            className="atlas-pill py-1.5 px-5 text-xs"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="atlas-link text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-1.5 text-base leading-relaxed text-[var(--ink)]">
                        {q.question}
                      </p>
                    )}
                  </div>
                </div>

                {!isEditing && (
                  <div className="flex items-center gap-4 pl-6 text-xs sm:pl-4 sm:pt-5 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyText(q.question, q.id)}
                      aria-label={`Copy question ${idx + 1}`}
                      className="atlas-link text-xs"
                    >
                      {copiedId === q.id ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(q.id);
                        setEditDraft(q.question);
                      }}
                      aria-label={`Edit question ${idx + 1}`}
                      className="atlas-link text-xs"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteQuestion(q.id)}
                      aria-label={`Delete question ${idx + 1}`}
                      className="atlas-link text-xs text-[var(--oxblood)]"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {/* Add Custom Question — bottom-ruled lines only, zero boxed borders */}
      <form
        onSubmit={handleAdd}
        className="grid max-w-4xl gap-6 pt-6 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-3">
          <label
            htmlFor="new-question-topic"
            className="block text-xs font-bold uppercase tracking-[0.15em] text-[var(--heading)]"
          >
            Topic
          </label>
          <input
            id="new-question-topic"
            type="text"
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
            placeholder="e.g., Hosting"
            aria-label="Question topic"
            className="ruled-line-input mt-1 w-full text-sm text-[var(--ink)] placeholder:opacity-55"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="new-question-priority"
            className="block text-xs font-bold uppercase tracking-[0.15em] text-[var(--heading)]"
          >
            Priority
          </label>
          <select
            id="new-question-priority"
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value as QuestionPriority)}
            aria-label="Question priority"
            className="ruled-line-input mt-1 w-full bg-[var(--paper)] text-sm text-[var(--ink)]"
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <div className="sm:col-span-5">
          <label
            htmlFor="new-question-text"
            className="block text-xs font-bold uppercase tracking-[0.15em] text-[var(--heading)]"
          >
            Custom Question
          </label>
          <input
            id="new-question-text"
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Write a clarifying question for the client..."
            aria-label="Custom question text"
            className="ruled-line-input mt-1 w-full text-sm text-[var(--ink)] placeholder:opacity-55"
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={!newQuestion.trim()}
            className="atlas-pill w-full py-2.5 px-5 text-xs"
          >
            Add Question
          </button>
        </div>
      </form>
    </AtlasFadeSection>
  );
};
