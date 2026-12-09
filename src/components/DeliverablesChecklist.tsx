import React, { useState } from 'react';
import { Check } from 'lucide-react';
import type { DeliverableItem } from '../types/brief';
import { AtlasFadeSection, SectionHeading } from './AtlasOrnaments';

interface DeliverablesChecklistProps {
  items: DeliverableItem[];
  onToggle: (id: string) => void;
  onEdit: (id: string, title: string) => void;
  onAdd: (title: string) => void;
  onDelete: (id: string) => void;
}

export const DeliverablesChecklist: React.FC<DeliverablesChecklistProps> = ({
  items,
  onToggle,
  onEdit,
  onAdd,
  onDelete,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [newTitle, setNewTitle] = useState('');

  const completedCount = items.filter((item) => item.completed).length;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setNewTitle('');
  };

  const handleSaveEdit = (id: string) => {
    const trimmed = editDraft.trim();
    if (trimmed) {
      onEdit(id, trimmed);
    }
    setEditingId(null);
  };

  return (
    <AtlasFadeSection aria-labelledby="deliverables-heading" className="space-y-10">
      <SectionHeading
        letter="C"
        id="deliverables-heading"
        title="Deliverables"
        subtitle="Only explicitly confirmed deliverables are included. Add or refine items as scope is verified."
        action={
          <span className="text-sm text-[var(--ink-muted)] tabular-nums whitespace-nowrap">
            {completedCount} of {items.length} completed
          </span>
        }
      />

      {items.length === 0 ? (
        <div className="max-w-2xl py-4">
          <p className="font-display text-2xl italic text-[var(--oxblood)]">
            No concrete deliverables were explicitly confirmed in the request.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
            BriefReady never invents deliverables. Add confirmed deliverables below once the client clarifies scope.
          </p>
        </div>
      ) : (
        <ul className="max-w-4xl space-y-6">
          {items.map((item) => {
            const isEditing = editingId === item.id;

            return (
              <li
                key={item.id}
                className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  {/* Round checkbox with generous accessible touch target */}
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={item.completed}
                    onClick={() => onToggle(item.id)}
                    aria-label={
                      item.completed
                        ? `Mark "${item.title}" as pending`
                        : `Mark "${item.title}" as completed`
                    }
                    className="-ml-2 -mt-1.5 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent transition-transform hover:scale-105"
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border-[1.5px] transition-colors ${
                        item.completed
                          ? 'border-[var(--navy)] bg-[var(--navy)] text-[var(--paper)]'
                          : 'border-[var(--heading)] bg-transparent text-[var(--paper)]'
                      }`}
                    >
                      {item.completed && <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />}
                    </span>
                  </button>

                  {isEditing ? (
                    <div className="flex flex-1 flex-wrap items-center gap-4 pt-1">
                      <input
                        type="text"
                        value={editDraft}
                        onChange={(e) => setEditDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveEdit(item.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        aria-label="Edit deliverable item"
                        className="ruled-line-input min-w-[200px] flex-1 text-base text-[var(--ink)]"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(item.id)}
                        className="atlas-pill py-1.5 px-4 text-xs"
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
                  ) : (
                    <div className="min-w-0 pt-0.5">
                      <p
                        className={`text-base leading-snug text-[var(--ink)] transition-opacity ${
                          item.completed ? 'line-through opacity-55' : ''
                        }`}
                      >
                        {item.title}
                      </p>
                      {item.evidence && (
                        <p className="mt-1 font-display text-base italic text-[var(--ink-muted)]">
                          Confirmed by “{item.evidence}”
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {!isEditing && (
                  <div className="flex items-center gap-4 pl-10 text-xs sm:pl-4 sm:pt-1 shrink-0">
                    <span
                      className={`whitespace-nowrap ${
                        item.completed ? 'text-[var(--heading)]' : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {item.completed ? 'Completed' : 'Pending'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setEditDraft(item.title);
                      }}
                      aria-label={`Edit ${item.title}`}
                      className="atlas-link text-xs"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="atlas-link text-xs text-[var(--oxblood)]"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* Add Deliverable Form — single ruled bottom line, zero box */}
      <form
        onSubmit={handleAddSubmit}
        className="flex max-w-3xl flex-col gap-4 pt-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label
            htmlFor="new-deliverable-input"
            className="block text-xs font-bold uppercase tracking-[0.15em] text-[var(--heading)]"
          >
            Add a confirmed deliverable
          </label>
          <input
            id="new-deliverable-input"
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="e.g., Responsive About Page"
            aria-label="New deliverable title"
            className="ruled-line-input mt-1 w-full text-base text-[var(--ink)] placeholder:opacity-55"
          />
        </div>
        <button
          type="submit"
          disabled={!newTitle.trim()}
          className="atlas-pill py-2.5 px-6 text-sm shrink-0"
        >
          Add Deliverable
        </button>
      </form>
    </AtlasFadeSection>
  );
};
