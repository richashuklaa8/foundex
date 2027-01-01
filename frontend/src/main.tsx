import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/inter';
import '@fontsource/ibm-plex-mono/400.css';
import './styles/foundations.css';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, useTheme, type ThemePreference } from './theme/ThemeProvider';
import { Badge, Button, ConfirmationDialog, DataTable, Dialog, Disclosure, Input, Panel, Popover, Select, StateMessage, Textarea } from './components/primitives';

// A standalone specimen for developing the design system.
function DesignSpecimen() {
  const { preference, setPreference } = useTheme();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [value, setValue] = useState('');
  return <main className="container stack" style={{ paddingBlock: 'var(--space-12)' }}>
    <header className="stack">
      <p className="text-mono text-secondary">FOUNDEX / Design system</p>
      <h1 className="text-display">Obsidian × Burgundy</h1>
      <p className="text-secondary">Foundational typography, controls and surface treatments.</p>
      <div style={{ maxWidth: '16rem' }}>
        <Select label="Appearance" value={preference} onChange={(event) => setPreference(event.target.value as ThemePreference)}>
          <option value="system">System</option><option value="dark">Dark</option><option value="light">Light</option>
        </Select>
      </div>
    </header>
    <div className="grid">
      <Panel title="Typography">
        <h3>Space Grotesk heading</h3>
        <p>Inter interface and body text.</p>
        <p className="text-mono">IBM Plex Mono · 012345</p>
        <div className="cluster"><Badge>Neutral</Badge><Badge accent>Accent</Badge></div>
      </Panel>
      <Panel title="Actions">
        <div className="cluster">
          <Button variant="primary" onClick={() => setDialogOpen(true)}>Open dialog</Button>
          <Button onClick={() => setDrawerOpen(true)}>Open drawer</Button>
          <Button onClick={() => setConfirmationOpen(true)}>Confirm example</Button>
          <Button variant="quiet">Quiet action</Button>
          <Button disabled>Disabled</Button>
        </div>
        <Disclosure title="Additional information">Native disclosure content.</Disclosure>
        <div><Popover label="Open popover" title="Context">Supplementary information.</Popover></div>
      </Panel>
      <Panel title="Form controls">
        <Input label="Label" value={value} onChange={(event) => setValue(event.target.value)} hint="A short descriptive label." />
        <Textarea label="Notes" placeholder="Add notes" />
        <Select label="Selection" defaultValue="first"><option value="first">First option</option><option value="second">Second option</option></Select>
        <Input label="Validation example" error="A value is required." />
      </Panel>
      <Panel title="Feedback">
        <StateMessage title="No records yet">Add a record to get started.</StateMessage>
        <StateMessage title="Loading" kind="loading">Please wait while content loads.</StateMessage>
        <StateMessage title="Unavailable" kind="unavailable">This content is currently unavailable.</StateMessage>
      </Panel>
    </div>
    <Panel title="Data presentation">
      <DataTable caption="Example table structure" headings={['Property', 'Value']} rows={[['Text style', 'Monospace'], ['Surface', 'Neutral']]} />
    </Panel>
    <Dialog open={dialogOpen} title="Dialog example" onClose={() => setDialogOpen(false)}>
      <p>Dialog content uses the native modal interaction.</p>
    </Dialog>
    <Dialog open={drawerOpen} title="Drawer example" onClose={() => setDrawerOpen(false)} drawer>
      <p>Drawer content uses the same modal interaction.</p>
    </Dialog>
    <ConfirmationDialog open={confirmationOpen} title="Confirm example" confirmLabel="Confirm"
      onCancel={() => setConfirmationOpen(false)} onConfirm={() => setConfirmationOpen(false)}>
      <p>Confirm this example interaction?</p>
    </ConfirmationDialog>
  </main>;
}

const root = document.getElementById('root');
if (!root) throw new Error('Missing root element');
createRoot(root).render(<StrictMode><ThemeProvider><DesignSpecimen /></ThemeProvider></StrictMode>);
