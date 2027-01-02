import { useEffect, useRef, useState } from 'react';
import { Badge, Button } from '../components/primitives';
import { useTheme, type ThemePreference } from '../theme/ThemeProvider';
import { BrandMark, Icon } from './icons';
import { sections, sectionFromHash, sectionHref } from './sections';
import { useServiceStatus } from '../features/workspace/useServiceStatus';
import { useWorkspace } from '../features/workspace/WorkspaceProvider';
import type { CommandCentreRepository } from '../features/command-centre/repository';
import { CommandCentrePage } from '../features/command-centre/CommandCentrePage';

function SectionArtwork() {
  return <svg className="section-art" viewBox="0 0 250 170" fill="none" aria-hidden="true">
    <defs>
      <pattern id="art-grid" width="16" height="16" patternUnits="userSpaceOnUse">
        <path d="M16 0H0V16" fill="none" stroke="currentColor" strokeOpacity=".14" />
      </pattern>
    </defs>
    <rect width="250" height="170" fill="url(#art-grid)" />
    <g stroke="currentColor" strokeWidth="1.2">
      <path d="m125 18 88 42v50l-88 43-88-43V60z" />
      <path d="m125 31 72 35v38l-72 35-72-35V66z" />
      <path d="m125 44 56 27v27l-56 27-56-27V71z" />
      <path d="m125 57 40 20v15l-40 19-40-19V77z" />
      <path d="m37 60 88 43 88-43M125 103v50" />
    </g>
  </svg>;
}

export function AppShell({ commandCentreRepository, isDemoMode, isApiUnavailable }: {
  commandCentreRepository: CommandCentreRepository;
  isDemoMode: boolean;
  isApiUnavailable: boolean;
}) {
  const [hash, setHash] = useState(() => window.location.hash);
  const [menuOpen, setMenuOpen] = useState(false);
  const { preference, setPreference } = useTheme();
  const { status, retry } = useServiceStatus();
  const workspace = useWorkspace();
  const heading = useRef<HTMLHeadingElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  const section = sectionFromHash(hash);

  useEffect(() => {
    const change = () => {
      setHash(window.location.hash);
      setMenuOpen(false);
      requestAnimationFrame(() => heading.current?.focus());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);

  useEffect(() => {
    document.title = `${section?.title ?? 'Page not found'} · FOUNDEX`;
  }, [section]);

  useEffect(() => {
    if (menuOpen) nav.current?.querySelector('a')?.focus();
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
    menuButton.current?.focus();
  }

  function onNavigate(target: string) {
    if (target === window.location.hash) {
      setMenuOpen(false);
      heading.current?.focus();
    }
  }

  const related = sections.find((item) => item.id === section?.related);

  return <div className="app-shell" onKeyDown={(event) => {
    if (event.key === 'Escape' && menuOpen) closeMenu();
  }}>
    <a className="skip-link" href="#main-content" onClick={(event) => {
      event.preventDefault();
      document.getElementById('main-content')?.focus();
    }}>Skip to content</a>
    <aside className={`shell-sidebar ${menuOpen ? 'is-open' : ''}`}>
      <div className="shell-brand">
        <BrandMark />
        <div><div className="brand-name">FOUNDEX</div><div className="brand-caption">Founder workspace</div></div>
      </div>
      <div className="sidebar-context">
        <details className="context-details">
          <summary>
            <span className="context-icon"><Icon name="workspace" /></span>
            <span className="context-copy"><span className="shell-label">Workspace</span>
              <strong>{workspace.selectedWorkspace?.name ?? (workspace.status === 'loading' ? 'Loading workspace…' : 'No workspace selected')}</strong>
            </span>
            <Icon name="chevron" className="context-chevron" />
          </summary>
          <div className="context-content">
            {isApiUnavailable && workspace.status === 'error' && <p role="status">
              The authenticated workspace and Command Centre APIs are not connected in this preview. No venture data has been loaded.
            </p>}
            {!isApiUnavailable && workspace.status === 'error' && <p role="alert">{workspace.error ?? 'Workspace data is unavailable.'}</p>}
            {workspace.status === 'loading' && <p role="status">Loading workspaces and ventures…</p>}
            {workspace.status === 'empty' && <p>No workspace or venture is available.</p>}
            {workspace.workspaces.length > 0 && <label className="field">Workspace
              <select className="control" aria-label="Select workspace" value={workspace.selectedWorkspace?.id ?? ''}
                onChange={(event) => workspace.selectWorkspace(event.target.value)}>
                {workspace.workspaces.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>}
            {workspace.selectedWorkspace && workspace.ventures.length > 0 && <label className="field">Venture
              <select className="control" aria-label="Select venture" value={workspace.selectedVenture?.id ?? ''}
                onChange={(event) => workspace.selectVenture(event.target.value)}>
                {workspace.ventures.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>}
            {!isApiUnavailable && workspace.status === 'error' && <Button onClick={workspace.reload}>Retry workspace loading</Button>}
            <a href={sectionHref('venture-space')} onClick={() => onNavigate(sectionHref('venture-space'))}>View Venture Space</a>
          </div>
        </details>
      </div>
      <nav ref={nav} id="primary-navigation" className="shell-nav" aria-label="Primary navigation">
        <p className="shell-label">Workspace sections</p>
        {sections.map((item) => <a key={item.id} className="nav-link" href={sectionHref(item.id)}
          aria-current={section?.id === item.id ? 'page' : undefined} onClick={() => onNavigate(sectionHref(item.id))}>
          <Icon name={item.icon} /><span>{item.title}</span>
        </a>)}
      </nav>
      <div className="sidebar-footer"><span className="footer-rule" /><p>From idea to enterprise.</p></div>
    </aside>
    <header className="shell-header">
      <div className="header-context">
        <button ref={menuButton} type="button" className="shell-icon-button mobile-menu" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => menuOpen ? closeMenu() : setMenuOpen(true)}>
          <Icon name={menuOpen ? 'close' : 'menu'} />
        </button>
        <span className="header-context-icon"><Icon name="workspace" /></span>
        <span className="mobile-brand"><BrandMark /><span className="sr-only">FOUNDEX</span></span>
        <div><p className="shell-label">{workspace.selectedWorkspace?.name ?? 'Workspace'}</p>
          <p className="header-context-name">{workspace.selectedVenture?.name ?? (workspace.status === 'loading' ? 'Loading venture…' : 'No venture selected')}</p>
        </div>
      </div>
      <div className="header-tools">
        <label className="theme-control"><Icon name="sun" /><span className="theme-label">Theme</span>
          <select aria-label="Theme" value={preference} onChange={(event) => setPreference(event.target.value as ThemePreference)}>
            <option value="system">System</option><option value="dark">Dark</option><option value="light">Light</option>
          </select>
        </label>
        <details className="profile-details">
          <summary><span className="profile-icon"><Icon name="user" /></span><span className="profile-label">Profile</span><Icon name="chevron" /></summary>
          <div className="profile-content"><strong>Profile unavailable</strong><p>Account details will appear when a profile is configured.</p></div>
        </details>
      </div>
    </header>
    <main id="main-content" className="shell-main" tabIndex={-1}>
      {section?.id === 'command-centre' ? <CommandCentrePage
        repository={commandCentreRepository}
        workspaceId={workspace.selectedWorkspace?.id}
        ventureId={workspace.selectedVenture?.id}
        workspaceStatus={workspace.status}
        workspaceError={workspace.error}
        onRetryWorkspace={workspace.reload}
        isDemoMode={isDemoMode}
        isApiUnavailable={isApiUnavailable}
      /> : section ? <div className="page-content">
        <header className="page-heading">
          <div className="heading-copy">
            <p className="page-eyebrow"><span className="eyebrow-line" />Workspace / {section.title}</p>
            <h1 ref={heading} tabIndex={-1}>{section.title}</h1>
            <p className="page-description">{section.description}</p>
          </div>
          {related && <a className="button button--secondary heading-action" href={sectionHref(related.id)}
            onClick={() => onNavigate(sectionHref(related.id))}>View {related.title}<Icon name="arrow" /></a>}
        </header>
        <section className="foundation-feature" aria-labelledby="foundation-title">
          <div className="feature-copy">
            <Badge accent>Section foundation</Badge>
            <h2 id="foundation-title">{section.title} overview</h2>
            <p>{section.introduction}</p>
          </div>
          <SectionArtwork />
        </section>
        {section.id === 'venture-space' && <section className="panel stack" aria-labelledby="connection-title">
          <h2 id="connection-title">Workspace connection</h2>
          <p role="status" className="text-secondary">
            {status === 'loading' ? 'Checking service availability…' :
              status === 'ready' ? 'Database service is ready. Workspace access is not connected.' :
                'The database service is unavailable. Check the backend connection and try again.'}
          </p>
          {status === 'unavailable' && <div><Button onClick={retry}>Retry connection</Button></div>}
        </section>}
        <section className="planned-section" aria-labelledby="planned-title">
          <div className="section-heading"><div><p className="shell-label">Scope</p><h2 id="planned-title">Planned areas</h2></div></div>
          <div className="area-grid">
            {section.areas.map((area) => <article className="area-card" key={area.title}>
              <span className="area-icon"><Icon name={area.icon} /></span>
              <h3>{area.title}</h3><p>{area.description}</p>
            </article>)}
          </div>
        </section>
        <p className="page-note"><Icon name="layers" />Foundation preview · Content and actions will be connected in later milestones.</p>
      </div> : <div className="page-content">
        <h1 ref={heading} tabIndex={-1}>Page not found</h1>
        <p>This workspace section could not be found.</p>
        <a className="feature-link" href={sectionHref('command-centre')}>Go to Command Centre <Icon name="arrow" /></a>
      </div>}
    </main>
  </div>;
}
