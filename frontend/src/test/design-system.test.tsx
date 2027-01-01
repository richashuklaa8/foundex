import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import { Badge, Button, DataTable, Dialog, Input, Panel, Select, StateMessage, Textarea } from '../components/primitives';
import { ThemeProvider, useTheme } from '../theme/ThemeProvider';
import { readFileSync } from 'node:fs';

const tokens = readFileSync('src/styles/tokens.css', 'utf8');

function mount(content: React.ReactNode): Root {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  act(() => root.render(content));
  return root;
}

function ThemeControl() {
  const { preference, setPreference } = useTheme();
  return <Select label="Theme" value={preference} onChange={(event) => setPreference(event.target.value as 'system' | 'dark' | 'light')}>
    <option value="system">System</option><option value="dark">Dark</option><option value="light">Light</option>
  </Select>;
}

describe('design foundations', () => {
  it('supports explicit and system theme preferences', () => {
    const listeners = new Set<() => void>();
    const media = {
      matches: true,
      addEventListener: (_: string, fn: () => void) => listeners.add(fn),
      removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
    };
    vi.stubGlobal('matchMedia', () => media);
    const root = mount(<ThemeProvider><ThemeControl /></ThemeProvider>);
    expect(document.documentElement.dataset.theme).toBe('dark');
    const select = document.querySelector('select')!;
    act(() => { select.value = 'light'; select.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('foundex.theme')).toBe('light');
    act(() => { select.value = 'system'; select.dispatchEvent(new Event('change', { bubbles: true })); });
    media.matches = false;
    act(() => listeners.forEach((listener) => listener()));
    expect(document.documentElement.dataset.theme).toBe('light');
    media.matches = true;
    act(() => listeners.forEach((listener) => listener()));
    expect(document.documentElement.dataset.theme).toBe('dark');
    act(() => root.unmount());
    expect(listeners.size).toBe(0);
    vi.unstubAllGlobals();
  });

  it('has accessible names, labels and structure for representative primitives', async () => {
    const root = mount(<main>
      <h1>Design system test</h1>
      <Panel title="Controls">
        <Input label="Name" hint="Enter a name" />
        <Textarea label="Notes" error="Required" />
        <Select label="Option"><option>One</option></Select>
        <Button variant="primary">Save</Button><Button disabled>Unavailable</Button>
        <Badge accent>Pending</Badge>
        <StateMessage title="Empty">No items yet.</StateMessage>
        <DataTable caption="Example" headings={['Name']} rows={[['Item']]} />
      </Panel>
      <Dialog open={false} title="Example dialog" onClose={() => {}}>Content</Dialog>
    </main>);
    expect(document.querySelector('textarea')?.getAttribute('aria-invalid')).toBe('true');
    const result = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false } } });
    expect(result.violations.map(({ id }) => id)).toEqual([]);
    act(() => root.unmount());
  });

  it('meets AA contrast for text and control boundaries in both themes', () => {
    function luminance(hex: string) {
      const channels = hex.match(/[\da-f]{2}/gi)!.map((part) => parseInt(part, 16) / 255)
        .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
      return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    }
    function contrast(a: string, b: string) {
      const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (values[0] + 0.05) / (values[1] + 0.05);
    }
    const normalizedTokens = tokens.replace(/\r/g, '');
    for (const theme of [':root,\n[data-theme=\'dark\']', "[data-theme='light']"]) {
      const start = normalizedTokens.indexOf(theme);
      expect(start).toBeGreaterThanOrEqual(0);
      const block = normalizedTokens.slice(start, normalizedTokens.indexOf('}', start));
      const values = Object.fromEntries([...block.matchAll(/--([\w-]+):\s*#([\da-f]{6});/gi)].map((match) => [match[1], match[2]]));
      for (const surface of ['background', 'surface', 'surface-elevated']) {
        for (const text of ['text-primary', 'text-secondary', 'accent', 'danger']) {
          expect(contrast(values[text], values[surface]), `${theme}: ${text} on ${surface}`).toBeGreaterThanOrEqual(4.5);
        }
      }
      expect(contrast(values['control-border'], values.surface)).toBeGreaterThanOrEqual(3);
      expect(contrast(values.focus, values.surface)).toBeGreaterThanOrEqual(3);
      expect(contrast('ffffff', values.brand)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
