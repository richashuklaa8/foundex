import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { WorkspaceRepository } from './workspaceRepository';
import type { VentureSummary, WorkspaceSummary } from './workspaceTypes';

export type WorkspaceStatus = 'loading' | 'ready' | 'empty' | 'error';

interface WorkspaceContextValue {
  workspaces: WorkspaceSummary[];
  ventures: VentureSummary[];
  selectedWorkspace: WorkspaceSummary | null;
  selectedVenture: VentureSummary | null;
  status: WorkspaceStatus;
  error: string | null;
  selectWorkspace: (workspaceId: string) => void;
  selectVenture: (ventureId: string) => void;
  reload: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(undefined);

export function WorkspaceProvider({ repository, children }: {
  repository: WorkspaceRepository;
  children: ReactNode;
}) {
  const [workspaces, setWorkspaces] = useState<WorkspaceSummary[]>([]);
  const [ventures, setVentures] = useState<VentureSummary[]>([]);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string>();
  const [selectedVentureId, setSelectedVentureId] = useState<string>();
  const [workspaceStatus, setWorkspaceStatus] = useState<WorkspaceStatus>('loading');
  const [ventureStatus, setVentureStatus] = useState<WorkspaceStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const workspaceRequest = useRef(0);
  const ventureRequest = useRef(0);
  const workspaceLoadComplete = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    const requestId = ++workspaceRequest.current;
    workspaceLoadComplete.current = false;
    setWorkspaceStatus('loading');
    setVentureStatus('loading');
    setError(null);

    void repository.listWorkspaces(controller.signal).then((records) => {
      if (controller.signal.aborted || requestId !== workspaceRequest.current) return;
      setWorkspaces(records);
      workspaceLoadComplete.current = true;
      if (records.length === 0) {
        setSelectedWorkspaceId(undefined);
        setSelectedVentureId(undefined);
        setVentures([]);
        setWorkspaceStatus('empty');
        setVentureStatus('empty');
        return;
      }
      setWorkspaceStatus('ready');
      setSelectedWorkspaceId((current) => records.some(({ id }) => id === current) ? current : records[0].id);
    }).catch((reason: unknown) => {
      if (controller.signal.aborted || requestId !== workspaceRequest.current) return;
      workspaceLoadComplete.current = true;
      setError(reason instanceof Error ? reason.message : 'Workspace data could not be loaded.');
      setWorkspaceStatus('error');
      setVentureStatus('error');
    });

    return () => {
      controller.abort();
      workspaceRequest.current++;
    };
  }, [repository, refreshKey]);

  useEffect(() => {
    if (!workspaceLoadComplete.current || workspaceStatus === 'error') return;
    const requestId = ++ventureRequest.current;
    const controller = new AbortController();
    setVentures([]);
    setSelectedVentureId(undefined);
    setError(null);

    if (!selectedWorkspaceId) {
      setVentureStatus('empty');
      return () => {
        controller.abort();
        ventureRequest.current++;
      };
    }

    setVentureStatus('loading');
    void repository.listVentures(selectedWorkspaceId, controller.signal).then((records) => {
      if (controller.signal.aborted || requestId !== ventureRequest.current) return;
      const scopedRecords = records.filter((record) => record.workspaceId === selectedWorkspaceId);
      setVentures(scopedRecords);
      if (scopedRecords.length === 0) {
        setVentureStatus('empty');
        return;
      }
      setSelectedVentureId(scopedRecords[0].id);
      setVentureStatus('ready');
    }).catch((reason: unknown) => {
      if (controller.signal.aborted || requestId !== ventureRequest.current) return;
      setError(reason instanceof Error ? reason.message : 'Venture data could not be loaded.');
      setVentureStatus('error');
    });

    return () => {
      controller.abort();
      ventureRequest.current++;
    };
  }, [repository, refreshKey, selectedWorkspaceId, workspaceStatus]);

  const selectedWorkspace = workspaces.find(({ id }) => id === selectedWorkspaceId) ?? null;
  const selectedVenture = ventures.find(({ id }) => id === selectedVentureId) ?? null;
  const status: WorkspaceStatus = workspaceStatus === 'loading' || ventureStatus === 'loading'
    ? 'loading'
    : workspaceStatus === 'error' || ventureStatus === 'error'
      ? 'error'
      : workspaceStatus === 'empty' || ventureStatus === 'empty'
        ? 'empty'
        : 'ready';

  const selectWorkspace = useCallback((workspaceId: string) => {
    if (!workspaces.some(({ id }) => id === workspaceId) || workspaceId === selectedWorkspaceId) return;
    setSelectedVentureId(undefined);
    setVentures([]);
    setError(null);
    setVentureStatus('loading');
    setSelectedWorkspaceId(workspaceId);
  }, [selectedWorkspaceId, workspaces]);

  const selectVenture = useCallback((ventureId: string) => {
    if (ventures.some((venture) => venture.id === ventureId && venture.workspaceId === selectedWorkspaceId)) {
      setSelectedVentureId(ventureId);
    }
  }, [selectedWorkspaceId, ventures]);

  const reload = useCallback(() => setRefreshKey((value) => value + 1), []);

  const value = useMemo<WorkspaceContextValue>(() => ({
    workspaces, ventures, selectedWorkspace, selectedVenture, status, error,
    selectWorkspace, selectVenture, reload,
  }), [workspaces, ventures, selectedWorkspace, selectedVenture, status, error, selectWorkspace, selectVenture, reload]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error('useWorkspace must be used within WorkspaceProvider');
  return context;
}
