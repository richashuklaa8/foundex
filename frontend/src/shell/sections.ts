import type { IconName } from './icons';

export type SectionId = 'command-centre' | 'ai-partner' | 'experiments' | 'intelligence' | 'venture-space';
type Section = {
  id: SectionId;
  title: string;
  icon: IconName;
  description: string;
  introduction: string;
  areas: { title: string; description: string; icon: IconName }[];
  related: SectionId;
};

export const sections: Section[] = [
  {
    id: 'command-centre', title: 'Command Centre', icon: 'command',
    description: 'Your venture’s central view for priorities, decisions and progress.',
    introduction: 'A grounded view of your venture will bring its current situation and next steps together. No venture has been configured yet.',
    related: 'venture-space',
    areas: [
      { title: 'Situation summary', description: 'A concise overview based on the selected venture’s profile and recorded evidence.', icon: 'layers' },
      { title: 'Active experiments', description: 'Committed work and its current stage will appear here when experiments are available.', icon: 'experiments' },
      { title: 'Decisions and evidence', description: 'Review pending decisions alongside recent source records as they are added.', icon: 'checklist' },
    ],
  },
  {
    id: 'ai-partner', title: 'AI Partner', icon: 'partner',
    description: 'A single venture-aware partner for questions, reflection and proposals.',
    introduction: 'The partner interface is planned for a later milestone. Conversations and AI responses are currently unavailable.',
    related: 'intelligence',
    areas: [
      { title: 'Ask', description: 'Explore questions using the selected venture’s context and source records.', icon: 'partner' },
      { title: 'Think', description: 'Compare options and examine assumptions with clear explanations.', icon: 'target' },
      { title: 'Action', description: 'Review structured proposals before any record changes are made.', icon: 'checklist' },
    ],
  },
  {
    id: 'experiments', title: 'Experiments', icon: 'experiments',
    description: 'Plan measurable tests and evaluate outcomes against commitments.',
    introduction: 'The experiment workspace will support guided and manual planning. Creation and evaluation are not available in this foundation.',
    related: 'intelligence',
    areas: [
      { title: 'Planning', description: 'Define the question, audience, action, success measure and deadline.', icon: 'target' },
      { title: 'Commitment', description: 'Preserve the original prediction and record later changes as revisions.', icon: 'document' },
      { title: 'Evaluation', description: 'Compare observed results with the original prediction and supporting evidence.', icon: 'activity' },
    ],
  },
  {
    id: 'intelligence', title: 'Intelligence', icon: 'intelligence',
    description: 'Organise evidence, assumptions and decisions around your venture.',
    introduction: 'This space will connect source records with interpretations and founder-confirmed decisions. Records are not available yet.',
    related: 'experiments',
    areas: [
      { title: 'Evidence ledger', description: 'Record sources, dates and verification status for observations.', icon: 'document' },
      { title: 'Assumptions', description: 'Track beliefs and the evidence that supports or challenges them.', icon: 'layers' },
      { title: 'Decisions and insights', description: 'Keep rationale, derived insights and contradictions connected to their sources.', icon: 'checklist' },
    ],
  },
  {
    id: 'venture-space', title: 'Venture Space', icon: 'venture',
    description: 'The home for your venture profile, resources and goals.',
    introduction: 'Venture profiles provide shared workspace context. Venture creation and editing are unavailable until workspace access is connected.',
    related: 'command-centre',
    areas: [
      { title: 'Venture profile', description: 'Describe the product, problem, target customers and current stage.', icon: 'venture' },
      { title: 'Resources and goals', description: 'Capture available skills, time, budget and intended outcomes.', icon: 'target' },
      { title: 'Documents', description: 'Organise supporting material alongside the venture profile.', icon: 'document' },
    ],
  },
];

export function sectionFromHash(hash: string): Section | undefined {
  if (!hash || hash === '#' || hash === '#/') return sections[0];
  return sections.find((section) => hash === `#/${section.id}`);
}

export function sectionHref(id: SectionId) {
  return `#/${id}`;
}
