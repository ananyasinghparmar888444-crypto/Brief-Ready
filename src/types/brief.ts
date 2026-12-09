export type BriefSectionKey =
  | 'projectOverview'
  | 'confirmedScope'
  | 'deliverables'
  | 'features'
  | 'constraints'
  | 'clientResponsibilities'
  | 'timeline'
  | 'definitionOfDone';

export interface ConfirmedItem {
  id: string;
  statement: string;
  evidence: string;
}

export interface UnclearItem {
  id: string;
  statement: string;
  evidence: string;
  reason: string;
}

export interface MissingItem {
  id: string;
  category: string;
  description: string;
  impact: string;
}

export type ProjectBrief = Record<BriefSectionKey, string>;

export interface DeliverableItem {
  id: string;
  title: string;
  evidence: string;
  completed: boolean;
}

export type QuestionPriority = 'High' | 'Medium' | 'Low';

export interface ClientQuestion {
  id: string;
  priority: QuestionPriority;
  topic: string;
  question: string;
}

export interface VagueTerm {
  id: string;
  term: string;
  evidence: string;
  clarificationNeeded: string;
}

export interface BriefAnalysisResult {
  confirmed: ConfirmedItem[];
  unclear: UnclearItem[];
  vagueTerms: VagueTerm[];
  missing: MissingItem[];
  brief: ProjectBrief;
  deliverablesChecklist: DeliverableItem[];
  clientQuestions: ClientQuestion[];
  sourceMode: 'ai' | 'demo';
  modelUsed?: string;
}

export interface ExampleRequest {
  id: string;
  label: string;
  context: string;
  text: string;
}

export const BRIEF_SECTION_META: Array<{
  key: BriefSectionKey;
  title: string;
  description: string;
}> = [
  {
    key: 'projectOverview',
    title: 'Project Overview',
    description: 'Confirmed summary of what the client is asking to build.',
  },
  {
    key: 'confirmedScope',
    title: 'Confirmed Scope',
    description: 'Explicitly stated boundaries, pages, or workstreams.',
  },
  {
    key: 'deliverables',
    title: 'Deliverables',
    description: 'Tangible outputs explicitly requested by the client.',
  },
  {
    key: 'features',
    title: 'Features',
    description: 'Specific functional capabilities explicitly mentioned.',
  },
  {
    key: 'constraints',
    title: 'Constraints',
    description: 'Stated budget caps, technical limits, or compliance rules.',
  },
  {
    key: 'clientResponsibilities',
    title: 'Client Responsibilities',
    description: 'Copy, branding, assets, or approvals the client agreed to supply.',
  },
  {
    key: 'timeline',
    title: 'Timeline',
    description: 'Explicitly confirmed milestones, start dates, or deadlines.',
  },
  {
    key: 'definitionOfDone',
    title: 'Definition of Done',
    description: 'Explicit acceptance criteria or launch conditions.',
  },
];
