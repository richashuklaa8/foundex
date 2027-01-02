import type { WorkspaceRepository } from '../workspace/workspaceRepository';
import type { VentureStage, VentureSummary, WorkspaceSummary } from '../workspace/workspaceTypes';
import type { CommandCentreRepository } from './repository';
import type { CommandCentreSnapshot } from './types';

export const DEMO_WORKSPACE_ID = 'demo-workspace-foundex';
export const DEMO_VENTURE_ID = 'demo-venture-orbit';

const workspaces: WorkspaceSummary[] = [
  { id: DEMO_WORKSPACE_ID, name: 'Illustrative workspace', dataOrigin: 'demo' },
];

const ventures: VentureSummary[] = [
  {
    id: DEMO_VENTURE_ID,
    workspaceId: DEMO_WORKSPACE_ID,
    name: 'Orbit (illustrative venture)',
    stage: 'product',
    dataOrigin: 'demo',
  },
];

const snapshot: CommandCentreSnapshot = {
  dataOrigin: 'demo',
  workspace: { id: DEMO_WORKSPACE_ID, name: 'Illustrative workspace' },
  venture: {
    id: DEMO_VENTURE_ID,
    workspaceId: DEMO_WORKSPACE_ID,
    name: 'Orbit (illustrative venture)',
    stage: 'product' satisfies VentureStage,
  },
  situation: {
    text: 'This sample situation is an interface example. It contains no real venture findings or customer research.',
    sourceIds: ['source-profile-context'],
  },
  context: [
    {
      id: 'context-known-stage',
      kind: 'known',
      text: 'The sample profile labels this venture stage as product.',
      sourceIds: ['source-profile-context'],
    },
    {
      id: 'context-assumed-channel',
      kind: 'assumed',
      text: 'A direct founder interview may be a useful way to explore the stated customer question.',
      sourceIds: ['source-founder-challenge'],
    },
  ],
  priorities: [
    {
      id: 'priority-interview-guide',
      title: 'Prepare a short customer interview guide',
      rationale: 'The sample founder marked this as a current priority while describing an unanswered customer question.',
      sourceIds: ['source-founder-challenge'],
      authorship: 'founder',
      status: 'active',
    },
  ],
  experiments: [
    {
      id: 'experiment-interview-outline',
      title: 'Outline a customer interview',
      stage: 'active',
      sourceIds: ['source-experiment-commitment'],
    },
  ],
  decisions: [
    {
      id: 'decision-question-scope',
      title: 'Choose which customer question to explore first',
      context: 'The sample decision is awaiting founder review.',
      sourceIds: ['source-founder-challenge', 'source-experiment-commitment'],
    },
  ],
  recentEvidence: [
    {
      id: 'evidence-notes-placeholder',
      title: 'Sample research record placeholder',
      description: 'Illustrative source record only. No customer statement or research result is represented.',
      timingLabel: 'Illustrative recent item',
      verification: 'unverified',
      sourceIds: ['source-research-placeholder'],
    },
  ],
  sources: [
    {
      id: 'source-profile-context',
      kind: 'venture-profile',
      title: 'Sample venture profile',
      detail: 'Illustrative profile record. The content is not a real founder submission.',
      verification: 'unverified',
    },
    {
      id: 'source-founder-challenge',
      kind: 'founder-statement',
      title: 'Sample founder statement',
      detail: 'Illustrative question and priority context. No real founder statement is represented.',
      verification: 'unverified',
    },
    {
      id: 'source-experiment-commitment',
      kind: 'experiment',
      title: 'Sample experiment commitment',
      detail: 'Illustrative read-only experiment summary for the interface preview.',
      verification: 'unverified',
    },
    {
      id: 'source-research-placeholder',
      kind: 'source-evidence',
      title: 'Sample evidence placeholder',
      detail: 'Placeholder only. No sourced evidence or customer feedback is represented.',
      verification: 'unverified',
    },
  ],
  nextAction: {
    label: 'Review the interview question',
    reason: 'This sample action follows the founder-authored priority and links to the related records.',
    destination: 'experiments',
    sourceIds: ['source-founder-challenge', 'source-experiment-commitment'],
  },
};

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException('The request was cancelled.', 'AbortError');
}

export const demoRepository: WorkspaceRepository & CommandCentreRepository = {
  async listWorkspaces(signal) {
    throwIfAborted(signal);
    return workspaces.map((workspace) => ({ ...workspace }));
  },

  async listVentures(workspaceId, signal) {
    throwIfAborted(signal);
    return ventures.filter((venture) => venture.workspaceId === workspaceId).map((venture) => ({ ...venture }));
  },

  async getSnapshot(workspaceId, ventureId, signal) {
    throwIfAborted(signal);
    if (workspaceId !== snapshot.workspace.id || ventureId !== snapshot.venture.id) {
      throw new Error('The requested sample workspace and venture were not found.');
    }
    return structuredClone(snapshot);
  },
};
