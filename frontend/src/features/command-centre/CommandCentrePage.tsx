import { Badge, Button, Panel, StateMessage } from '../../components/primitives';
import type { CommandCentreRepository } from './repository';
import type { CommandCentreSnapshot } from './types';
import { useCommandCentre } from './useCommandCentre';
import type { WorkspaceStatus } from '../workspace/WorkspaceProvider';

function SupportingRecords({ snapshot, ids }: { snapshot: CommandCentreSnapshot; ids: string[] }) {
  const records = ids.map((id) => snapshot.sources.find((record) => record.id === id)).filter((record) => record !== undefined);
  if (ids.length === 0) return <p className="text-secondary text-small">No supporting records are linked yet.</p>;
  if (records.length === 0) return <p className="text-secondary text-small">The linked supporting record is unavailable.</p>;
  return <details className="supporting-records">
    <summary>Supporting records ({records.length})</summary>
    {records.length < ids.length && <p className="text-secondary text-small">Some linked supporting records are unavailable.</p>}
    <ul>
      {records.map((record) => <li key={record.id}>
        <strong>{record.title}</strong>
        <span className="text-secondary">{record.detail}</span>
        <span className="record-status">{record.verification.replaceAll('-', ' ')}</span>
      </li>)}
    </ul>
  </details>;
}

function WorkspaceState({ status, error, onRetry }: {
  status: WorkspaceStatus; error: string | null; onRetry: () => void;
}) {
  if (status === 'loading') {
    return <StateMessage kind="loading" title="Loading workspace">Checking the selected workspace and venture.</StateMessage>;
  }
  if (status === 'error') {
    return <div className="stack">
      <StateMessage kind="error" title="Workspace unavailable">{error ?? 'Workspace data could not be loaded.'}</StateMessage>
      <div><Button onClick={onRetry}>Retry</Button></div>
    </div>;
  }
  if (status === 'empty') {
    return <StateMessage title="No venture selected">
      Choose a workspace with a venture to see its Command Centre. Workspace and venture setup is not connected here yet.
    </StateMessage>;
  }
  return null;
}

export function CommandCentrePage({ repository, workspaceId, ventureId, workspaceStatus, workspaceError, onRetryWorkspace, isDemoMode, isApiUnavailable }: {
  repository: CommandCentreRepository;
  workspaceId?: string;
  ventureId?: string;
  workspaceStatus: WorkspaceStatus;
  workspaceError: string | null;
  onRetryWorkspace: () => void;
  isDemoMode: boolean;
  isApiUnavailable: boolean;
}) {
  const state = useCommandCentre(repository, workspaceId, ventureId);

  return <div className="page-content command-centre">
    <header className="page-heading">
      <div className="heading-copy">
        <p className="page-eyebrow"><span className="eyebrow-line" />Workspace / Command Centre</p>
        <h1>Command Centre</h1>
        <p className="page-description">Understand the venture, see what needs attention and choose a grounded next step.</p>
      </div>
    </header>
    {isDemoMode && <aside className="demo-banner" aria-label="Demo data notice">
      <Badge accent>Illustrative demo data</Badge>
      <p>This sample workspace and its records are examples. They are not saved venture information or real research.</p>
    </aside>}
    {isApiUnavailable
      ? <StateMessage kind="unavailable" title="Workspace API unavailable">
          The authenticated workspace and Command Centre APIs are not connected in this preview. No venture data has been loaded.
        </StateMessage>
      : <WorkspaceState status={workspaceStatus} error={workspaceError} onRetry={onRetryWorkspace} />}
    {!isApiUnavailable && workspaceStatus === 'ready' && state.status === 'loading' &&
      <StateMessage kind="loading" title="Loading Command Centre">Loading records for the selected venture.</StateMessage>}
    {!isApiUnavailable && workspaceStatus === 'ready' && state.status === 'error' &&
      <div className="stack">
        <StateMessage kind="error" title="Command Centre unavailable">{state.error ?? 'Command Centre data could not be loaded.'}</StateMessage>
        <div><Button onClick={state.reload}>Retry</Button></div>
      </div>}
    {!isApiUnavailable && workspaceStatus === 'ready' && state.status === 'empty' &&
      <StateMessage title="Your Command Centre is ready for context">
        There are no situation details, priorities, experiments, decisions or evidence records for this venture yet.
      </StateMessage>}
    {!isApiUnavailable && workspaceStatus === 'ready' && state.status === 'populated' && state.snapshot &&
      <PopulatedCommandCentre snapshot={state.snapshot} />}
  </div>;
}

function PopulatedCommandCentre({ snapshot }: { snapshot: CommandCentreSnapshot }) {
  const { venture, situation, context, priorities, experiments, decisions, recentEvidence, sources, nextAction } = snapshot;
  return <>
    <section className="cc-overview" aria-label="Active venture">
      <div><p className="shell-label">Active venture</p><h2>{venture.name}</h2></div>
      <Badge>{venture.stage}</Badge>
    </section>
    <section className="cc-summary-grid" aria-label="Situation and venture context">
      <Panel title="Situation summary">
        <p>{situation.text || 'No situation summary has been recorded.'}</p>
        <SupportingRecords snapshot={snapshot} ids={situation.sourceIds} />
      </Panel>
      <Panel title="What is known and assumed">
        {context.length === 0 ? <p className="text-secondary">No confirmed context or assumptions have been recorded.</p> :
          <ul className="cc-context-list">{context.map((item) => <li key={item.id}>
            <Badge accent={item.kind === 'assumed'}>{item.kind === 'known' ? 'Recorded context' : 'Assumption'}</Badge>
            <p>{item.text}</p>
            <SupportingRecords snapshot={snapshot} ids={item.sourceIds} />
          </li>)}</ul>}
      </Panel>
    </section>
    {nextAction ? <section className="next-action" aria-labelledby="next-action-title">
      <div className="next-action-copy">
        <p className="shell-label">Next action</p>
        <h2 id="next-action-title">{nextAction.label}</h2>
        <p>{nextAction.reason}</p>
        <SupportingRecords snapshot={snapshot} ids={nextAction.sourceIds} />
      </div>
      <a className="button button--primary" href={`#/${nextAction.destination}`}>Open related section</a>
    </section> : <section className="next-action next-action--empty" aria-labelledby="next-action-title">
      <div className="next-action-copy">
        <p className="shell-label">Next step</p>
        <h2 id="next-action-title">No next action recorded</h2>
        <p>No next action is recorded for this venture yet.</p>
      </div>
    </section>}
    <section className="cc-record-grid" aria-label="Current work and records">
      <Panel title="Founder priorities">
        {priorities.length === 0 ? <p className="text-secondary">No founder-authored priorities are recorded.</p> :
          <ul className="cc-record-list">{priorities.map((priority) => <li key={priority.id}>
            <div className="cc-record-heading"><h3>{priority.title}</h3><Badge accent>Founder priority</Badge></div>
            <p>{priority.rationale}</p>
            <SupportingRecords snapshot={snapshot} ids={priority.sourceIds} />
          </li>)}</ul>}
      </Panel>
      <Panel title="Active experiments">
        {experiments.length === 0 ? <p className="text-secondary">No active or committed experiments are recorded.</p> :
          <ul className="cc-record-list">{experiments.map((experiment) => <li key={experiment.id}>
            <div className="cc-record-heading"><h3>{experiment.title}</h3><Badge>{experiment.stage}</Badge></div>
            <SupportingRecords snapshot={snapshot} ids={experiment.sourceIds} />
          </li>)}</ul>}
      </Panel>
      <Panel title="Decisions needing attention">
        {decisions.length === 0 ? <p className="text-secondary">No pending decisions are recorded.</p> :
          <ul className="cc-record-list">{decisions.map((decision) => <li key={decision.id}>
            <h3>{decision.title}</h3><p>{decision.context}</p>
            <SupportingRecords snapshot={snapshot} ids={decision.sourceIds} />
          </li>)}</ul>}
      </Panel>
      <Panel title="Recent evidence">
        {recentEvidence.length === 0 ? <p className="text-secondary">No evidence records are available.</p> :
          <ul className="cc-record-list">{recentEvidence.map((item) => <li key={item.id}>
            <div className="cc-record-heading"><h3>{item.title}</h3><Badge>{item.verification.replaceAll('-', ' ')}</Badge></div>
            <p>{item.description}</p><p className="text-secondary text-small">{item.timingLabel}</p>
            <SupportingRecords snapshot={snapshot} ids={item.sourceIds} />
          </li>)}</ul>}
      </Panel>
    </section>
    <p className="page-note">This view reflects the records returned for the selected venture. It does not calculate traction or a business health score.</p>
  </>;
}
