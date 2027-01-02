import { act, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WorkspaceProvider, useWorkspace } from '../features/workspace/WorkspaceProvider';
import type { WorkspaceRepository } from '../features/workspace/workspaceRepository';

let root: Root | undefined;
const mounted: HTMLElement[] = [];

function render(repository: WorkspaceRepository) {
  const host = document.createElement('div');
  document.body.append(host);
  mounted.push(host);
  root = createRoot(host);
  act(() => root!.render(<WorkspaceProvider repository={repository}><SelectionView /></WorkspaceProvider>));
  return host;
}

function SelectionView() {
  const state = useWorkspace();
  return <div>
    <output data-testid="status">{state.status}</output>
    <output data-testid="workspace">{state.selectedWorkspace?.id ?? ''}</output>
    <output data-testid="workspace-list">{state.workspaces.map(({ id }) => id).join(',')}</output>
    <output data-testid="venture">{state.selectedVenture?.id ?? ''}</output>
    <output data-testid="error">{state.error ?? ''}</output>
    <button onClick={() => state.selectWorkspace('workspace-b')}>Select workspace B</button>
    <button onClick={() => state.selectVenture('venture-b')}>Select venture B</button>
    <button onClick={state.reload}>Retry</button>
  </div>;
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

const workspaces = [
  { id: 'workspace-a', name: 'Workspace A', dataOrigin: 'demo' as const },
  { id: 'workspace-b', name: 'Workspace B', dataOrigin: 'demo' as const },
];

describe('WorkspaceProvider', () => {
  it('aborts and ignores the replayed StrictMode workspace read (the harmless duplicate development read is accepted)', async () => {
    const replayedRead = deferred<Awaited<ReturnType<WorkspaceRepository['listWorkspaces']>>>();
    const activeRead = deferred<Awaited<ReturnType<WorkspaceRepository['listWorkspaces']>>>();
    const signals: AbortSignal[] = [];
    let call = 0;
    const repository: WorkspaceRepository = {
      listWorkspaces: (_signal) => {
        signals.push(_signal!);
        return call++ === 0 ? replayedRead.promise : activeRead.promise;
      },
      listVentures: async (workspaceId) => [
        { id: 'venture-b', workspaceId, name: 'Venture B', stage: 'idea', dataOrigin: 'demo' },
      ],
    };
    const host = document.createElement('div');
    document.body.append(host);
    mounted.push(host);
    root = createRoot(host);
    act(() => root!.render(<StrictMode><WorkspaceProvider repository={repository}><SelectionView /></WorkspaceProvider></StrictMode>));

    expect(signals).toHaveLength(2);
    expect(signals[0].aborted).toBe(true);
    expect(signals[1].aborted).toBe(false);

    await act(async () => {
      replayedRead.resolve([workspaces[0]]);
      await replayedRead.promise;
      await Promise.resolve();
    });
    expect(host.querySelector('[data-testid="status"]')?.textContent).toBe('loading');
    expect(host.querySelector('[data-testid="workspace-list"]')?.textContent).toBe('');
    expect(host.querySelector('[data-testid="error"]')?.textContent).toBe('');

    await act(async () => {
      activeRead.resolve([workspaces[1]]);
      await activeRead.promise;
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(host.querySelector('[data-testid="status"]')?.textContent).toBe('ready');
    expect(host.querySelector('[data-testid="workspace-list"]')?.textContent).toBe('workspace-b');
    expect(host.querySelector('[data-testid="workspace"]')?.textContent).toBe('workspace-b');
    expect(host.querySelector('[data-testid="venture"]')?.textContent).toBe('venture-b');
    expect(host.querySelector('[data-testid="error"]')?.textContent).toBe('');
  });

  it('ignores a rejected StrictMode replay after the active workspace read succeeds', async () => {
    const replayedRead = deferred<Awaited<ReturnType<WorkspaceRepository['listWorkspaces']>>>();
    const activeRead = deferred<Awaited<ReturnType<WorkspaceRepository['listWorkspaces']>>>();
    let call = 0;
    const repository: WorkspaceRepository = {
      listWorkspaces: () => call++ === 0 ? replayedRead.promise : activeRead.promise,
      listVentures: async () => [],
    };
    const host = document.createElement('div');
    document.body.append(host);
    mounted.push(host);
    root = createRoot(host);
    act(() => root!.render(<StrictMode><WorkspaceProvider repository={repository}><SelectionView /></WorkspaceProvider></StrictMode>));

    await act(async () => {
      activeRead.resolve([workspaces[1]]);
      await activeRead.promise;
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(host.querySelector('[data-testid="workspace-list"]')?.textContent).toBe('workspace-b');

    await act(async () => {
      replayedRead.reject(new Error('Aborted replayed request'));
      await replayedRead.promise.catch(() => undefined);
      await Promise.resolve();
    });
    expect(host.querySelector('[data-testid="workspace-list"]')?.textContent).toBe('workspace-b');
    expect(host.querySelector('[data-testid="status"]')?.textContent).toBe('empty');
    expect(host.querySelector('[data-testid="error"]')?.textContent).toBe('');
  });

  it('keeps workspace and venture selection scoped while switching workspaces', async () => {
    const secondWorkspaceVentures = deferred<Awaited<ReturnType<WorkspaceRepository['listVentures']>>>();
    const workspaceASignals: AbortSignal[] = [];
    const repository: WorkspaceRepository = {
      listWorkspaces: async () => workspaces,
      listVentures: async (workspaceId, signal) => {
        if (workspaceId === 'workspace-a') {
          workspaceASignals.push(signal!);
          return [{ id: 'venture-a', workspaceId, name: 'Venture A', stage: 'idea', dataOrigin: 'demo' }];
        }
        return secondWorkspaceVentures.promise;
      },
    };
    const host = render(repository);
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    expect(host.querySelector('[data-testid="status"]')?.textContent).toBe('ready');
    expect(host.querySelector('[data-testid="workspace"]')?.textContent).toBe('workspace-a');
    expect(host.querySelector('[data-testid="venture"]')?.textContent).toBe('venture-a');

    act(() => host.querySelectorAll('button')[0].click());
    expect(workspaceASignals[0].aborted).toBe(true);
    expect(host.querySelector('[data-testid="workspace"]')?.textContent).toBe('workspace-b');
    expect(host.querySelector('[data-testid="venture"]')?.textContent).toBe('');
    await act(async () => {
      secondWorkspaceVentures.resolve([
        { id: 'venture-b', workspaceId: 'workspace-b', name: 'Venture B', stage: 'product', dataOrigin: 'demo' },
      ]);
      await secondWorkspaceVentures.promise;
    });
    expect(host.querySelector('[data-testid="status"]')?.textContent).toBe('ready');
    expect(host.querySelector('[data-testid="venture"]')?.textContent).toBe('venture-b');
  });

  it('ignores ventures returned for another workspace and shows empty state', async () => {
    const repository: WorkspaceRepository = {
      listWorkspaces: async () => [workspaces[0]],
      listVentures: async () => [
        { id: 'wrong-venture', workspaceId: 'workspace-b', name: 'Wrong', stage: 'idea', dataOrigin: 'demo' },
      ],
    };
    const host = render(repository);
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    expect(host.querySelector('[data-testid="status"]')?.textContent).toBe('empty');
    expect(host.querySelector('[data-testid="venture"]')?.textContent).toBe('');
  });

  it('exposes repository errors and supports retry', async () => {
    const listWorkspaces = vi.fn<WorkspaceRepository['listWorkspaces']>()
      .mockRejectedValueOnce(new Error('Offline'))
      .mockResolvedValueOnce([workspaces[0]]);
    const repository: WorkspaceRepository = {
      listWorkspaces,
      listVentures: async (workspaceId) => [
        { id: 'venture-a', workspaceId, name: 'Venture A', stage: 'idea', dataOrigin: 'demo' },
      ],
    };
    const host = render(repository);
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    expect(host.querySelector('[data-testid="status"]')?.textContent).toBe('error');
    act(() => host.querySelectorAll('button')[2].click());
    await act(async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); });
    expect(host.querySelector('[data-testid="status"]')?.textContent).toBe('ready');
  });
});
