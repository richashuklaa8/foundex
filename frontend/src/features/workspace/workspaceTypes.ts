export const ventureStages = ['idea', 'validation', 'product', 'launch', 'operations', 'growth'] as const;
export type VentureStage = typeof ventureStages[number];

export interface WorkspaceSummary {
  id: string;
  name: string;
  dataOrigin: 'demo' | 'persisted';
}

export interface VentureSummary {
  id: string;
  workspaceId: string;
  name: string;
  stage: VentureStage;
  dataOrigin: 'demo' | 'persisted';
}
