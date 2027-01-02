import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import { CommandCentrePage } from '../features/command-centre/CommandCentrePage';
import { DEMO_VENTURE_ID, DEMO_WORKSPACE_ID, demoRepository } from '../features/command-centre/demoRepository';
import type { CommandCentreRepository } from '../features/command-centre/repository';
import type { CommandCentreSnapshot } from '../features/command-centre/types';

let root: Root | undefined;
const mounted: HTMLElement[] = [];

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((accept) => { resolve = accept; });
  return { promise, resolve };
}

function renderPage({
  repository = demoRepository,
  workspaceId,
  ventureId,
  workspaceStatus = 'ready',
  workspaceError = null,
  onRetryWorkspace = vi.fn(),
  isDemoMode = false,
  isApiUnavailable = false,
}: {
  repository?: CommandCentreRepository;
  workspaceId?: string;
  ventureId?: string;
  workspaceStatus?: 'loading' | 'ready' | 'empty' | 'error';
  workspaceError?: string | null;
  onRetryWorkspace?: () => void;
  isDemoMode?: boolean;
  isApiUnavailable?: boolean;
} = {}) {
  const host = document.createElement('div');
  document.body.append(host);
  mounted.push(host);
  root = createRoot(host);
  act(() => root!.render(<main><CommandCentrePage
    repository={repository}
    workspaceId={workspaceId}
    ventureId={ventureId}
    workspaceStatus={workspaceStatus}
    workspaceError={workspaceError}
    onRetryWorkspace={onRetryWorkspace}
    isDemoMode={isDemoMode}
    isApiUnavailable={isApiUnavailable}
  /></main>));
  return host;
}

async function settleRequests() {
  await act(async () => { await Promise.resolve(); await Promise.resolve(); });
}

afterEach(() => {
  if (root) act(() => root!.unmount());
  root = undefined;
  for (const host of mounted.splice(0)) host.remove();
});

async function demoSnapshot() {
  return demoRepository.getSnapshot(DEMO_WORKSPACE_ID, DEMO_VENTURE_ID);
}

describe('CommandCentrePage', () => {
  it('presents the venture situation, founder records and unmistakable demo status', async () => {
    const host = renderPage({
      workspaceId: DEMO_WORKSPACE_ID,
      ventureId: DEMO_VENTURE_ID,
      isDemoMode: true,
    });
    await settleRequests();

    expect(host.querySelector('.demo-banner')?.textContent).toContain('Illustrative demo data');
    expect(host.querySelector('.demo-banner')?.textContent).toContain('not saved venture information');
    expect(host.querySelector('h1')?.textContent).toBe('Command Centre');
    expect(host.textContent).toContain('Situation summary');
    expect(host.textContent).toContain('What is known and assumed');
    expect(host.textContent).toContain('Founder priorities');
    expect(host.textContent).toContain('Founder priority');
    expect(host.textContent).toContain('Active experiments');
    expect(host.textContent).toContain('Decisions needing attention');
    expect(host.textContent).toContain('Recent evidence');
    expect(host.textContent).toContain('Next action');
    expect(host.querySelectorAll('.supporting-records summary').length).toBeGreaterThan(0);
  });

  it('states when a source link or next action is unavailable without inventing a replacement', async () => {
    const snapshot = await demoSnapshot();
    const partial: CommandCentreSnapshot = {
      ...snapshot,
      situation: { text: 'A founder-recorded situation.', sourceIds: ['missing-source'] },
      sources: [],
      nextAction: null,
    };
    const host = renderPage({
      repository: { getSnapshot: async () => partial },
      workspaceId: DEMO_WORKSPACE_ID,
      ventureId: DEMO_VENTURE_ID,
    });
    await settleRequests();

    expect(host.textContent).toContain('The linked supporting record is unavailable.');
    expect(host.textContent).toContain('No next action recorded');
    expect(host.textContent).toContain('No next action is recorded for this venture yet.');
    expect(host.querySelector('.next-action a')).toBeNull();
  });

  it('renders loading, snapshot-empty and API-unavailable states distinctly', async () => {
    const loadingHost = renderPage({ workspaceStatus: 'loading' });
    expect(loadingHost.querySelector('[role="status"]')?.textContent).toContain('Loading workspace');
    act(() => root!.unmount());
    root = undefined;
    loadingHost.remove();

    const snapshot = await demoSnapshot();
    const emptySnapshot: CommandCentreSnapshot = {
      ...snapshot,
      situation: { text: '', sourceIds: [] },
      context: [],
      priorities: [],
      experiments: [],
      decisions: [],
      recentEvidence: [],
      sources: [],
      nextAction: null,
    };
    const emptyHost = renderPage({
      repository: { getSnapshot: async () => emptySnapshot },
      workspaceId: DEMO_WORKSPACE_ID,
      ventureId: DEMO_VENTURE_ID,
    });
    await settleRequests();
    expect(emptyHost.textContent).toContain('Your Command Centre is ready for context');
    act(() => root!.unmount());
    root = undefined;
    emptyHost.remove();

    const unavailableRepository: CommandCentreRepository = { getSnapshot: vi.fn() };
    const unavailableHost = renderPage({
      repository: unavailableRepository,
      isApiUnavailable: true,
      workspaceStatus: 'error',
      workspaceError: 'Workspace and Command Centre API services are not connected.',
    });
    expect(unavailableHost.textContent).toContain('Workspace API unavailable');
    expect(unavailableHost.textContent).toContain('No venture data has been loaded');
    expect(unavailableRepository.getSnapshot).not.toHaveBeenCalled();
  });

  it('shows Command Centre loading while the selected venture snapshot is pending', () => {
    const pending = deferred<CommandCentreSnapshot>();
    const host = renderPage({
      repository: { getSnapshot: () => pending.promise },
      workspaceId: DEMO_WORKSPACE_ID,
      ventureId: DEMO_VENTURE_ID,
    });
    expect(host.querySelector('[role="status"]')?.textContent).toContain('Loading Command Centre');
  });

  it('shows request errors and retries them through the existing repository', async () => {
    const snapshot = await demoSnapshot();
    let calls = 0;
    const repository: CommandCentreRepository = {
      getSnapshot: vi.fn(async () => {
        calls++;
        if (calls === 1) throw new Error('Temporary read failure');
        return snapshot;
      }),
    };
    const host = renderPage({
      repository,
      workspaceId: DEMO_WORKSPACE_ID,
      ventureId: DEMO_VENTURE_ID,
    });
    await settleRequests();
    expect(host.querySelector('[role="alert"]')?.textContent).toContain('Temporary read failure');

    const retry = Array.from(host.querySelectorAll('button')).find((button) => button.textContent === 'Retry');
    expect(retry).toBeDefined();
    act(() => retry!.click());
    await settleRequests();
    expect(repository.getSnapshot).toHaveBeenCalledTimes(2);
    expect(host.textContent).toContain('Founder priorities');
  });

  it('keeps the populated experience accessible', async () => {
    const host = renderPage({
      workspaceId: DEMO_WORKSPACE_ID,
      ventureId: DEMO_VENTURE_ID,
      isDemoMode: true,
    });
    await settleRequests();
    const result = await axe.run(host, { rules: { 'color-contrast': { enabled: false } } });
    expect(result.violations.map(({ id }) => id)).toEqual([]);
    expect(host.querySelector('.supporting-records summary')?.tagName).toBe('SUMMARY');
  });
});
