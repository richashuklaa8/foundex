import type { ReactNode, SVGProps } from 'react';

export type IconName = 'command' | 'partner' | 'experiments' | 'intelligence' | 'venture' |
  'menu' | 'close' | 'chevron' | 'user' | 'arrow' | 'layers' | 'document' | 'target' |
  'activity' | 'checklist' | 'sun' | 'workspace';

const paths: Record<IconName, ReactNode> = {
  command: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  partner: <><path d="M4 5.5h16v11H9l-5 4z" /><path d="M8 10h8M8 13h5" /></>,
  experiments: <><path d="M9 3h6M10 3v7l-6 9a1.3 1.3 0 0 0 1 2h14a1.3 1.3 0 0 0 1-2l-6-9V3" /><path d="M7 16h10" /></>,
  intelligence: <><path d="M4 18V9l8-5 8 5v9l-8 3z" /><path d="m4 9 8 5 8-5M12 14v7" /></>,
  venture: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" /></>,
  menu: <path d="M3 6h18M3 12h18M3 18h18" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2" /></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  layers: <><path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5" /></>,
  document: <path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7M9 17h7" />,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
  activity: <path d="M2 12h5l3-7 4 14 3-7h5" />,
  checklist: <><path d="m3 7 2 2 4-4M12 7h9m-18 9 2 2 4-4m3 2h9" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m12 12 2 2M5 19l2-2M19 5l-2 2" /></>,
  workspace: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M8 4v16M12 9h5M12 13h5" /></>,
};

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>
    {paths[name]}
  </svg>;
}

export function BrandMark() {
  return <svg className="brand-mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <rect width="40" height="40" rx="10" fill="var(--brand)" />
    <path d="M11 29V11h19v4H16v4h11v4H16v6z" fill="#fff" />
  </svg>;
}
