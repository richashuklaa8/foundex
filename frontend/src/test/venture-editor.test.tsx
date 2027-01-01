import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { VentureEditor } from '../features/ventures/VentureEditor';
import { useServiceStatus } from '../features/workspace/useServiceStatus';

describe('venture foundation UI', () => {
  it('submits the supplied venture values through the editor callback', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    const initial = { name: '  Project  ', stage: 'idea' as const, problem: '', customer: '', product: '', situation: '' };
    const save = vi.fn(async () => {});
    act(() => root.render(<VentureEditor initial={initial} onSave={save} onCancel={() => {}} />));
    await act(async () => {
      host.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(save).toHaveBeenCalledWith({ ...initial, name: 'Project' });
    act(() => root.unmount());
  });

  it('reports service readiness from the response', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ status: 'ready' }) })));
    function Status() {
      return <p>{useServiceStatus().status}</p>;
    }
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    await act(async () => { root.render(<Status />); });
    expect(host.textContent).toBe('ready');
    act(() => root.unmount());
    vi.unstubAllGlobals();
  });
});
