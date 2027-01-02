import type { CommandCentreSnapshot } from './types';

export interface CommandCentreRepository {
  getSnapshot(
    workspaceId: string,
    ventureId: string,
    signal?: AbortSignal,
  ): Promise<CommandCentreSnapshot>;
}

export class SnapshotScopeError extends Error {
  constructor(message = 'The Command Centre response did not match the selected workspace and venture.') {
    super(message);
    this.name = 'SnapshotScopeError';
  }
}

export function assertSnapshotScope(
  snapshot: CommandCentreSnapshot,
  workspaceId: string,
  ventureId: string,
): CommandCentreSnapshot {
  if (snapshot.workspace.id !== workspaceId ||
      snapshot.venture.workspaceId !== workspaceId ||
      snapshot.venture.id !== ventureId) {
    throw new SnapshotScopeError();
  }
  return snapshot;
}
