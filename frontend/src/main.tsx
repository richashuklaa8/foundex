import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/inter';
import '@fontsource/ibm-plex-mono/400.css';
import './styles/foundations.css';
import './styles/shell.css';
import './styles/command-centre.css';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from './theme/ThemeProvider';
import { AppShell } from './shell/AppShell';
import { StateMessage } from './components/primitives';
import { WorkspaceProvider } from './features/workspace/WorkspaceProvider';
import { createWorkspaceRepositories, type WorkspaceRepositories } from './features/workspace/repositorySelection';

const root = document.getElementById('root');
if (!root) throw new Error('Missing root element');

function Application() {
  const [repositories, setRepositories] = useState<WorkspaceRepositories>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    let current = true;
    void createWorkspaceRepositories().then((value) => {
      if (current) setRepositories(value);
    }).catch((reason: unknown) => {
      if (current) setError(reason instanceof Error ? reason.message : 'Workspace services could not be configured.');
    });
    return () => { current = false; };
  }, []);

  if (error) return <main className="container" style={{ paddingBlock: 'var(--space-12)' }}>
    <StateMessage kind="error" title="Workspace configuration error">{error}</StateMessage>
  </main>;
  if (!repositories) return <main className="container" style={{ paddingBlock: 'var(--space-12)' }}>
    <StateMessage kind="loading" title="Preparing FOUNDEX">Loading workspace services.</StateMessage>
  </main>;

  return <WorkspaceProvider repository={repositories.workspace}>
    <AppShell
      commandCentreRepository={repositories.commandCentre}
      isDemoMode={repositories.mode === 'demo'}
      isApiUnavailable={repositories.mode === 'api-unavailable'}
    />
  </WorkspaceProvider>;
}

createRoot(root).render(<StrictMode><ThemeProvider><Application /></ThemeProvider></StrictMode>);
