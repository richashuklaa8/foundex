import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEMO_VENTURE_ID, DEMO_WORKSPACE_ID, demoRepository } from '../features/command-centre/demoRepository';
import type { CommandCentreRepository } from '../features/command-centre/repository';
import type { CommandCentreSnapshot } from '../features/command-centre/types';
import { useCommandCentre } from '../features/command-centre/useCommandCentre';

let root: Root | undefined;
const mounted: HTMLElement[] = [];

function render(repository: CommandCentreRepository, workspaceId?: string, ventureId?: string) {
  const host = document.createElement('div');
  document.body.append(host);
  mounted.push(host);
  root = createRoot(host);
  act(() => root!.render(<HookView repository={repository} workspaceId={workspaceId} ventureId={ventureId} />));
  return host;
}

function HookView({ repository, workspaceId, ventureId }: {
  repository: CommandCentreRepository; workspaceId?: string; ventureId?: string;
}) {
  const state = useCommandCentre(repository, workspaceId, ventureId);
  return <div><output data-testid="status">{state.status}</output><output data-testid="error">{state.error ?? ''}</output></div>;
}

afterEach(() => {
  if (root) act(() => root!.unmount());
  root = undefined;
  for (const host of mounted.splice(0)) host.remove();
});

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((accept, fail) => { resolve = accept; reject = fail; });
  return { promise, resolve, reject };
}

describe('useCommandCentre', () => {
  it('rejects responses with a mismatched workspace or venture', async () => {
    const valid = await demoRepository.getSnapshot(DEMO_WORKSPACE_ID, DEMO_VENTURE_ID);
    for (const response of [
      { ...valid, workspace: { ...valid.workspace, id: 'other-workspace' } },
      { ...valid, venture: { ...valid.venture, id: 'other-venture' } },
      { ...valid, venture: { ...valid.venture, workspaceId: 'other-workspace' } },
    ]) {
      const repository: CommandCentreRepository = { getSnapshot: async () => response };
      const host = render(repository, DEMO_WORKSPACE_ID, DEMO_VENTURE_ID);
      await act(async () => { await Promise.resolve(); });
      expect(host.querySelector('[data-testid="status"]')?.textContent).toBe('error');
      act(() => root!.unmount());
      root = undefined;
      host.remove();
    }
  });

  it('ignores stale responses when venture selection changes rapidly, even if the adapter ignores abort', async () => {
    const first = deferred<CommandCentreSnapshot>();
    const second = deferred<CommandCentreSnapshot>();
    const signals: AbortSignal[] = [];
    const repository: CommandCentreRepository = {
      getSnapshot: vi.fn((workspaceId, ventureId, signal) => {
        if (ventureId === 'venture-a') {
          signals.push(signal!);
          return first.promise;
        }
        return second.promise;
      }),
    };
    const host = document.createElement('div');
    document.body.append(host);
    mounted.push(host);
    root = createRoot(host);
    await act(async () => {
      root!.render(<HookView repository={repository} workspaceId={DEMO_WORKSPACE_ID} ventureId="venture-a" />);
    });
    await act(async () => {
      root!.render(<HookView repository={repository} workspaceId={DEMO_WORKSPACE_ID} ventureId="venture-b" />);
    });
    expect(signals).toHaveLength(1);
    expect(signals[0].aborted).toBe(true);
    expect(host.querySelector('[data-testid="status"]')?.textContent).toBe('loading');

    const firstSnapshot = await demoRepository.getSnapshot(DEMO_WORKSPACE_ID, DEMO_VENTURE_ID);
    const secondSnapshot = { ...firstSnapshot, venture: { ...firstSnapshot.venture, id: 'venture-b' } };
    await act(async () => { second.resolve(secondSnapshot); await second.promise; });
    expect(host.querySelector('[data-testid="status"]')?.textContent).toBe('populated');
    await act(async () => { first.resolve(firstSnapshot); await first.promise; });
    expect(host.querySelector('[data-testid="status"]')?.textContent).toBe('populated');
  });

  it('passes cancellation through to the repository when the hook unmounts', async () => {
    let receivedSignal: AbortSignal | undefined;
    const pending = deferred<CommandCentreSnapshot>();
    const repository: CommandCentreRepository = {
      getSnapshot: (_workspaceId, _ventureId, signal) => { receivedSignal = signal; return pending.promise; },
    };
    render(repository, DEMO_WORKSPACE_ID, DEMO_VENTURE_ID);
    expect(receivedSignal).toBeDefined();
    act(() => root!.unmount());
    root = undefined;
    expect(receivedSignal?.aborted).toBe(true);
  });

  it('distinguishes empty snapshots and repository errors', async () => {
    const valid = await demoRepository.getSnapshot(DEMO_WORKSPACE_ID, DEMO_VENTURE_ID);
    const empty: CommandCentreSnapshot = {
      ...valid,
      situation: { text: '', sourceIds: [] },
      context: [], priorities: [], experiments: [], decisions: [], recentEvidence: [], nextAction: null,
    };
    const emptyHost = render({ getSnapshot: async () => empty }, DEMO_WORKSPACE_ID, DEMO_VENTURE_ID);
    await act(async () => { await Promise.resolve(); });
    expect(emptyHost.querySelector('[data-testid="status"]')?.textContent).toBe('empty');
    act(() => root!.unmount());
    root = undefined;
    emptyHost.remove();

    const errorHost = render({ getSnapshot: async () => { throw new Error('Offline'); } }, DEMO_WORKSPACE_ID, DEMO_VENTURE_ID);
    await act(async () => { await Promise.resolve(); });
    expect(errorHost.querySelector('[data-testid="status"]')?.textContent).toBe('error');
    expect(errorHost.querySelector('[data-testid="error"]')?.textContent).toBe('Offline');
  });
});
