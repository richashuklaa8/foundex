import { describe, expect, it } from 'vitest';
import { DEMO_VENTURE_ID, DEMO_WORKSPACE_ID, demoRepository } from '../features/command-centre/demoRepository';
import { assertSnapshotScope, SnapshotScopeError } from '../features/command-centre/repository';

describe('demo Command Centre repository', () => {
  it('keeps sample content explicitly identified and isolated behind the repository', async () => {
    const [workspace] = await demoRepository.listWorkspaces();
    expect(workspace.dataOrigin).toBe('demo');
    const ventures = await demoRepository.listVentures(workspace.id);
    expect(ventures.map(({ id }) => id)).toEqual([DEMO_VENTURE_ID]);
    expect(ventures[0].dataOrigin).toBe('demo');

    const snapshot = await demoRepository.getSnapshot(workspace.id, DEMO_VENTURE_ID);
    expect(snapshot.dataOrigin).toBe('demo');
    expect(snapshot.venture.workspaceId).toBe(workspace.id);
  });

  it('provides record links for summary, founder priority and next action', async () => {
    const snapshot = await demoRepository.getSnapshot(DEMO_WORKSPACE_ID, DEMO_VENTURE_ID);
    const sourceIds = new Set(snapshot.sources.map(({ id }) => id));
    const referencedIds = [
      ...snapshot.situation.sourceIds,
      ...snapshot.context.flatMap(({ sourceIds: ids }) => ids),
      ...snapshot.priorities.flatMap(({ sourceIds: ids }) => ids),
      ...snapshot.experiments.flatMap(({ sourceIds: ids }) => ids),
      ...snapshot.decisions.flatMap(({ sourceIds: ids }) => ids),
      ...snapshot.recentEvidence.flatMap(({ sourceIds: ids }) => ids),
      ...(snapshot.nextAction?.sourceIds ?? []),
    ];
    expect(referencedIds.length).toBeGreaterThan(0);
    expect(referencedIds.every((id) => sourceIds.has(id))).toBe(true);
    expect(snapshot.priorities.every(({ authorship }) => authorship === 'founder')).toBe(true);
  });

  it('returns an isolated copy and rejects unknown venture ids', async () => {
    const first = await demoRepository.getSnapshot(DEMO_WORKSPACE_ID, DEMO_VENTURE_ID);
    first.priorities[0].title = 'Changed by caller';
    const second = await demoRepository.getSnapshot(DEMO_WORKSPACE_ID, DEMO_VENTURE_ID);
    expect(second.priorities[0].title).not.toBe('Changed by caller');
    await expect(demoRepository.getSnapshot(DEMO_WORKSPACE_ID, 'another-venture')).rejects.toThrow('not found');
  });

  it('rejects response scope mismatches for workspace and venture ids', async () => {
    const snapshot = await demoRepository.getSnapshot(DEMO_WORKSPACE_ID, DEMO_VENTURE_ID);
    expect(() => assertSnapshotScope(snapshot, 'another-workspace', DEMO_VENTURE_ID)).toThrow(SnapshotScopeError);
    expect(() => assertSnapshotScope(snapshot, DEMO_WORKSPACE_ID, 'another-venture')).toThrow(SnapshotScopeError);
    expect(() => assertSnapshotScope(snapshot, DEMO_WORKSPACE_ID, DEMO_VENTURE_ID)).not.toThrow();
  });

  it('honors aborted repository requests', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(demoRepository.getSnapshot(DEMO_WORKSPACE_ID, DEMO_VENTURE_ID, controller.signal))
      .rejects.toMatchObject({ name: 'AbortError' });
  });
});
