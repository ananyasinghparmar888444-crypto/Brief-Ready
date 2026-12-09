import React, { useState } from 'react';
import { BRIEF_SECTION_META, type BriefSectionKey, type ProjectBrief } from '../types/brief';
import { AtlasFadeSection, SectionHeading } from './AtlasOrnaments';

interface ProjectBriefPanelProps {
  brief: ProjectBrief;
  onUpdateSection: (key: BriefSectionKey, value: string) => void;
}

export const ProjectBriefPanel: React.FC<ProjectBriefPanelProps> = ({
  brief,
  onUpdateSection,
}) => {
  const [editingKey, setEditingKey] = useState<BriefSectionKey | null>(null);
  const [draftValue, setDraftValue] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(id);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedKey(id);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === id ? null : prev));
      }, 2000);
    }
  };

  const handleCopyCompleteBrief = () => {
    const formatted = BRIEF_SECTION_META.map(
      (section) => `## ${section.title}\n${brief[section.key] || 'To be confirmed'}`
    ).join('\n\n');
    handleCopy(`# Project Brief\n\n${formatted}`, 'all-brief');
  };

  const startEditing = (key: BriefSectionKey) => {
    setEditingKey(key);
    setDraftValue(brief[key]);
  };

  const saveEdit = (key: BriefSectionKey) => {
    const trimmed = draftValue.trim();
    onUpdateSection(key, trimmed.length > 0 ? trimmed : 'To be confirmed');
    setEditingKey(null);
  };

  return (
    <AtlasFadeSection aria-labelledby="project-brief-heading" className="space-y-12">
      <SectionHeading
        letter="B"
        id="project-brief-heading"
        title="Project Brief"
        subtitle="Strictly grounded in confirmed facts. Edit any section directly on the sheet; unconfirmed fields remain clearly marked."
        action={
          <button
            type="button"
            onClick={handleCopyCompleteBrief}
            className="atlas-link text-sm font-bold whitespace-nowrap shrink-0"
          >
            {copiedKey === 'all-brief' ? 'Copied Complete Brief' : 'Copy Complete Brief'}
          </button>
        }
      />

      {/* Open editorial 2-column spread directly on the paper — zero cards or borders */}
      <div className="grid grid-cols-1 gap-x-16 gap-y-12 md:grid-cols-2">
        {BRIEF_SECTION_META.map((section) => {
          const value = brief[section.key] || 'To be confirmed';
          const isTbc = value.trim().toLowerCase() === 'to be confirmed';
          const isEditing = editingKey === section.key;

          return (
            <div key={section.key} className="min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="font-display text-2xl font-bold uppercase leading-none tracking-tight text-[var(--heading)]">
                  {section.title}
                </h3>

                <div className="flex items-center gap-4 shrink-0 text-xs">
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => startEditing(section.key)}
                      aria-label={`Edit ${section.title}`}
                      className="atlas-link text-xs"
                    >
                      Edit
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(`${section.title}\n${value}`, `sec-${section.key}`)
                    }
                    aria-label={`Copy ${section.title}`}
                    className="atlas-link text-xs"
                  >
                    {copiedKey === `sec-${section.key}` ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                {section.description}
              </p>

              {isEditing ? (
                <div className="mt-4 space-y-4">
                  <textarea
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    rows={4}
                    aria-label={`Edit ${section.title} content`}
                    className="ruled-paper-textarea w-full text-base text-[var(--ink)]"
                  />
                  <div className="flex items-center gap-5">
                    <button
                      type="button"
                      onClick={() => saveEdit(section.key)}
                      className="atlas-pill py-2 px-5 text-xs"
                    >
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingKey(null)}
                      className="atlas-link text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-3.5">
                  {isTbc ? (
                    <p className="font-display text-xl italic text-[var(--oxblood)]">
                      To be confirmed
                    </p>
                  ) : (
                    <p className="whitespace-pre-line text-base leading-relaxed text-[var(--ink)]">
                      {value}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AtlasFadeSection>
  );
};
