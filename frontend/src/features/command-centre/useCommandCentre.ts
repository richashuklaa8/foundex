import { useCallback, useEffect, useRef, useState } from 'react';
import { assertSnapshotScope, type CommandCentreRepository } from './repository';
import type { CommandCentreSnapshot } from './types';

export type CommandCentreStatus = 'loading' | 'populated' | 'empty' | 'error';

interface CommandCentreState {
  status: CommandCentreStatus;
  snapshot: CommandCentreSnapshot | null;
  error: string | null;
  workspaceId?: string;
  ventureId?: string;
}

function isEmpty(snapshot: CommandCentreSnapshot) {
  return snapshot.situation.text.trim() === '' &&
    snapshot.context.length === 0 &&
    snapshot.priorities.length === 0 &&
    snapshot.experiments.length === 0 &&
    snapshot.decisions.length === 0 &&
    snapshot.recentEvidence.length === 0 &&
    snapshot.nextAction === null;
}

export function useCommandCentre(
  repository: CommandCentreRepository,
  workspaceId?: string,
  ventureId?: string,
) {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<CommandCentreState>({
    status: 'loading', snapshot: null, error: null,
  });
  const requestSequence = useRef(0);

  useEffect(() => {
    const requestId = ++requestSequence.current;
    const controller = new AbortController();

    if (!workspaceId || !ventureId) {
      setState({ status: 'empty', snapshot: null, error: null, workspaceId, ventureId });
      return () => {
        controller.abort();
        requestSequence.current++;
      };
    }

    setState({ status: 'loading', snapshot: null, error: null, workspaceId, ventureId });
    void repository.getSnapshot(workspaceId, ventureId, controller.signal).then((response) => {
      if (controller.signal.aborted || requestId !== requestSequence.current) return;
      const snapshot = assertSnapshotScope(response, workspaceId, ventureId);
      setState({ status: isEmpty(snapshot) ? 'empty' : 'populated', snapshot, error: null, workspaceId, ventureId });
    }).catch((reason: unknown) => {
      if (controller.signal.aborted || requestId !== requestSequence.current) return;
      setState({
        status: 'error',
        snapshot: null,
        error: reason instanceof Error ? reason.message : 'Command Centre data could not be loaded.',
        workspaceId,
        ventureId,
      });
    });

    return () => {
      controller.abort();
      requestSequence.current++;
    };
  }, [repository, workspaceId, ventureId, reloadKey]);

  const reload = useCallback(() => setReloadKey((value) => value + 1), []);
  const matchesCurrentScope = state.workspaceId === workspaceId && state.ventureId === ventureId;
  const visibleState = matchesCurrentScope
    ? state
    : { status: workspaceId && ventureId ? 'loading' as const : 'empty' as const, snapshot: null, error: null };
  return { ...visibleState, reload };
}
