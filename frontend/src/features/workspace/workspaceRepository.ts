import type { VentureSummary, WorkspaceSummary } from './workspaceTypes';

export interface WorkspaceRepository {
  listWorkspaces(signal?: AbortSignal): Promise<WorkspaceSummary[]>;
  listVentures(workspaceId: string, signal?: AbortSignal): Promise<VentureSummary[]>;
}
