import { describe, expect, it } from 'vitest';
import { demoRepository } from '../features/command-centre/demoRepository';
import { selectWorkspaceRepositories } from '../features/workspace/repositorySelection';

describe('workspace repository selection', () => {
  it('requires explicit demo mode in development', () => {
    expect(selectWorkspaceRepositories({ demoEnabled: false, production: false, demoRepository }).mode).toBe('api-unavailable');
    expect(selectWorkspaceRepositories({ demoEnabled: true, production: false, demoRepository }).mode).toBe('demo');
  });

  it('prevents demo mode from being selected in production', () => {
    expect(() => selectWorkspaceRepositories({ demoEnabled: true, production: true, demoRepository }))
      .toThrow('Demo mode cannot be enabled in a production build.');
  });
});
