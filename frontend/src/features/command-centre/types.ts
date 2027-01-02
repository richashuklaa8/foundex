import type { VentureStage } from '../workspace/workspaceTypes';

export type RecordKind =
  | 'founder-statement'
  | 'source-evidence'
  | 'assumption'
  | 'experiment'
  | 'decision'
  | 'venture-profile';

export interface SourceRecord {
  id: string;
  kind: RecordKind;
  title: string;
  detail: string;
  verification: 'founder-confirmed' | 'unverified' | 'source-recorded';
}

export interface SituationSummary {
  text: string;
  sourceIds: string[];
}

export interface ContextStatement {
  id: string;
  kind: 'known' | 'assumed';
  text: string;
  sourceIds: string[];
}

export interface FounderPriority {
  id: string;
  title: string;
  rationale: string;
  sourceIds: string[];
  authorship: 'founder';
  status: 'active';
}

export interface ActiveExperimentSummary {
  id: string;
  title: string;
  stage: 'committed' | 'active';
  sourceIds: string[];
}

export interface PendingDecisionSummary {
  id: string;
  title: string;
  context: string;
  sourceIds: string[];
}

export interface RecentEvidenceSummary {
  id: string;
  title: string;
  description: string;
  timingLabel: string;
  verification: 'founder-confirmed' | 'unverified' | 'source-recorded';
  sourceIds: string[];
}

export interface NextAction {
  label: string;
  reason: string;
  destination: 'experiments' | 'intelligence' | 'venture-space';
  sourceIds: string[];
}

export interface CommandCentreSnapshot {
  dataOrigin: 'demo' | 'persisted';
  workspace: { id: string; name: string };
  venture: { id: string; workspaceId: string; name: string; stage: VentureStage };
  situation: SituationSummary;
  context: ContextStatement[];
  priorities: FounderPriority[];
  experiments: ActiveExperimentSummary[];
  decisions: PendingDecisionSummary[];
  recentEvidence: RecentEvidenceSummary[];
  sources: SourceRecord[];
  nextAction: NextAction | null;
}
