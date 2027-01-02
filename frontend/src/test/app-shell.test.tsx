import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import { AppShell } from '../shell/AppShell';
import { sections, sectionFromHash, sectionHref } from '../shell/sections';
import { ThemeProvider } from '../theme/ThemeProvider';
import { WorkspaceProvider } from '../features/workspace/WorkspaceProvider';
import type { WorkspaceRepository } from '../features/workspace/workspaceRepository';
import { demoRepository } from '../features/command-centre/demoRepository';

let root: Root | undefined;

async function renderShell({
  workspaceRepository = demoRepository,
  isDemoMode = true,
  isApiUnavailable = false,
}: {
  workspaceRepository?: WorkspaceRepository;
  isDemoMode?: boolean;
  isApiUnavailable?: boolean;
} = {}) {
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => root!.render(<ThemeProvider><WorkspaceProvider repository={workspaceRepository}>
    <AppShell commandCentreRepository={demoRepository} isDemoMode={isDemoMode} isApiUnavailable={isApiUnavailable} />
  </WorkspaceProvider></ThemeProvider>));
  await act(async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); });
}

afterEach(() => {
  if (root) act(() => root!.unmount());
  root = undefined;
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

describe('application shell', () => {
  it('provides a distinct route for every primary section', () => {
    expect(sectionFromHash('')?.id).toBe('command-centre');
    for (const section of sections) expect(sectionFromHash(sectionHref(section.id))?.id).toBe(section.id);
    expect(sectionFromHash('#/unknown')).toBeUndefined();
  });

  it('updates the page and current navigation when the hash changes', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    await renderShell();
    const navigation = document.querySelector('nav[aria-label="Primary navigation"]')!;
    expect(navigation.querySelectorAll('a')).toHaveLength(5);
    expect(navigation.querySelector('[aria-current="page"]')?.textContent).toBe('Command Centre');
    for (const item of sections.filter(({ id }) => id !== 'command-centre')) {
      act(() => {
        window.history.replaceState(null, '', sectionHref(item.id));
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });
      expect(document.querySelector('#foundation-title')?.textContent).toBe(`${item.title} overview`);
    }
    act(() => {
      window.history.replaceState(null, '', '#/experiments');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(document.querySelector('h1')?.textContent).toBe('Experiments');
    expect(navigation.querySelector('[aria-current="page"]')?.textContent).toBe('Experiments');
    expect(document.title).toBe('Experiments · FOUNDEX');
    act(() => {
      window.history.replaceState(null, '', '#/missing');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(document.querySelector('h1')?.textContent).toBe('Page not found');
    expect(navigation.querySelector('[aria-current="page"]')).toBeNull();
  });

  it('supports the navigation disclosure and Escape', async () => {
    await renderShell();
    const button = document.querySelector<HTMLButtonElement>('[aria-controls="primary-navigation"]')!;
    act(() => button.click());
    expect(button.getAttribute('aria-expanded')).toBe('true');
    act(() => document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(button);
  });

  it('has accessible landmarks and control names', async () => {
    await renderShell();
    const result = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false } } });
    expect(result.violations.map(({ id }) => id)).toEqual([]);
  });

  it('shows API unavailability consistently without a retry action', async () => {
    const repository: WorkspaceRepository = {
      listWorkspaces: async () => { throw new Error('Workspace and Command Centre API services are not connected.'); },
      listVentures: async () => [],
    };
    await renderShell({ workspaceRepository: repository, isDemoMode: false, isApiUnavailable: true });

    const sidebar = document.querySelector('.context-content')!;
    const unavailableCopy = 'The authenticated workspace and Command Centre APIs are not connected in this preview. No venture data has been loaded.';
    expect(sidebar.textContent).toContain(unavailableCopy);
    expect(document.querySelector('.command-centre')?.textContent).toContain(unavailableCopy);
    expect(sidebar.querySelector('button')).toBeNull();
  });

  it('keeps sidebar retry available for a genuine workspace request error', async () => {
    const repository: WorkspaceRepository = {
      listWorkspaces: async () => { throw new Error('Temporary workspace request failure'); },
      listVentures: async () => [],
    };
    await renderShell({ workspaceRepository: repository, isDemoMode: false, isApiUnavailable: false });

    const sidebar = document.querySelector('.context-content')!;
    expect(sidebar.textContent).toContain('Temporary workspace request failure');
    expect(sidebar.querySelector('button')?.textContent).toBe('Retry workspace loading');
  });
});
