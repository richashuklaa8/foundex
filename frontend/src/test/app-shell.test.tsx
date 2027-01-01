import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import { AppShell } from '../shell/AppShell';
import { sections, sectionFromHash, sectionHref } from '../shell/sections';
import { ThemeProvider } from '../theme/ThemeProvider';

let root: Root | undefined;

function renderShell() {
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => root!.render(<ThemeProvider><AppShell /></ThemeProvider>));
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

  it('updates the page and current navigation when the hash changes', () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    renderShell();
    const navigation = document.querySelector('nav[aria-label="Primary navigation"]')!;
    expect(navigation.querySelectorAll('a')).toHaveLength(5);
    expect(navigation.querySelector('[aria-current="page"]')?.textContent).toBe('Command Centre');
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

  it('supports the navigation disclosure and Escape', () => {
    renderShell();
    const button = document.querySelector<HTMLButtonElement>('[aria-controls="primary-navigation"]')!;
    act(() => button.click());
    expect(button.getAttribute('aria-expanded')).toBe('true');
    act(() => document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(button);
  });

  it('has accessible landmarks and control names', async () => {
    renderShell();
    const result = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false } } });
    expect(result.violations.map(({ id }) => id)).toEqual([]);
  });
});
