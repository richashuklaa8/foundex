import type { CommandCentreRepository } from '../command-centre/repository';
import type { WorkspaceRepository } from './workspaceRepository';

export class WorkspaceServiceUnavailableError extends Error {
  constructor() {
    super('Workspace and Command Centre API services are not connected.');
    this.name = 'WorkspaceServiceUnavailableError';
  }
}

export interface WorkspaceRepositories {
  workspace: WorkspaceRepository;
  commandCentre: CommandCentreRepository;
  mode: 'demo' | 'api-unavailable';
}

const unavailableRepository: WorkspaceRepository & CommandCentreRepository = {
  async listWorkspaces(signal) {
    if (signal?.aborted) throw new DOMException('The request was cancelled.', 'AbortError');
    throw new WorkspaceServiceUnavailableError();
  },
  async listVentures(_workspaceId, signal) {
    if (signal?.aborted) throw new DOMException('The request was cancelled.', 'AbortError');
    throw new WorkspaceServiceUnavailableError();
  },
  async getSnapshot(_workspaceId, _ventureId, signal) {
    if (signal?.aborted) throw new DOMException('The request was cancelled.', 'AbortError');
    throw new WorkspaceServiceUnavailableError();
  },
};

export function selectWorkspaceRepositories({
  demoEnabled,
  production,
  demoRepository,
}: {
  demoEnabled: boolean;
  production: boolean;
  demoRepository?: WorkspaceRepository & CommandCentreRepository;
}): WorkspaceRepositories {
  if (demoEnabled && production) {
    throw new Error('Demo mode cannot be enabled in a production build.');
  }
  if (!demoEnabled) {
    return { workspace: unavailableRepository, commandCentre: unavailableRepository, mode: 'api-unavailable' };
  }
  if (!demoRepository) throw new Error('Demo mode was enabled without a demo repository.');
  return { workspace: demoRepository, commandCentre: demoRepository, mode: 'demo' };
}

export async function createWorkspaceRepositories(): Promise<WorkspaceRepositories> {
  const demoEnabled = import.meta.env.VITE_FOUNDEX_DEMO_MODE === 'true';
  if (!demoEnabled) return selectWorkspaceRepositories({ demoEnabled, production: import.meta.env.PROD });
  if (import.meta.env.PROD) {
    throw new Error('Demo mode cannot be enabled in a production build.');
  }
  const { demoRepository } = await import('../command-centre/demoRepository');
  return selectWorkspaceRepositories({
    demoEnabled,
    production: import.meta.env.PROD,
    demoRepository,
  });
}
