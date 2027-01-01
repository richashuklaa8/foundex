import {
  useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes,
  type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes,
} from 'react';

function classes(...values: (string | undefined | false)[]) {
  return values.filter(Boolean).join(' ');
}

export function Button({
  variant = 'secondary', className, type = 'button', ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'quiet' }) {
  return <button type={type} className={classes('button', `button--${variant}`, className)} {...props} />;
}

type FieldProps = { label: string; hint?: string; error?: string };

function FieldMessage({ hint, error, id }: { hint?: string; error?: string; id: string }) {
  if (error) return <p id={id} className="field-error">{error}</p>;
  return hint ? <p id={id} className="text-secondary text-small">{hint}</p> : null;
}

export function Input({ label, hint, error, id, className, ...props }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const generated = useId();
  const fieldId = id ?? generated;
  const messageId = `${fieldId}-message`;
  return <div className="field">
    <label htmlFor={fieldId}>{label}</label>
    <input {...props} id={fieldId} className={classes('control', className)} aria-invalid={error ? true : undefined}
      aria-describedby={hint || error ? messageId : undefined} />
    <FieldMessage hint={hint} error={error} id={messageId} />
  </div>;
}

export function Textarea({ label, hint, error, id, className, ...props }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const generated = useId();
  const fieldId = id ?? generated;
  const messageId = `${fieldId}-message`;
  return <div className="field">
    <label htmlFor={fieldId}>{label}</label>
    <textarea {...props} id={fieldId} className={classes('control', className)} aria-invalid={error ? true : undefined}
      aria-describedby={hint || error ? messageId : undefined} />
    <FieldMessage hint={hint} error={error} id={messageId} />
  </div>;
}

export function Select({ label, hint, error, id, className, children, ...props }: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const generated = useId();
  const fieldId = id ?? generated;
  const messageId = `${fieldId}-message`;
  return <div className="field">
    <label htmlFor={fieldId}>{label}</label>
    <select {...props} id={fieldId} className={classes('control', className)} aria-invalid={error ? true : undefined}
      aria-describedby={hint || error ? messageId : undefined}>{children}</select>
    <FieldMessage hint={hint} error={error} id={messageId} />
  </div>;
}

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return <section className="panel stack" aria-labelledby={id}><h2 id={id}>{title}</h2>{children}</section>;
}

export function Badge({ children, accent = false }: { children: ReactNode; accent?: boolean }) {
  return <span className={classes('badge', accent && 'badge--accent')}>{children}</span>;
}

export function StateMessage({ title, children, kind = 'empty' }: {
  title: string; children: ReactNode; kind?: 'empty' | 'loading' | 'error' | 'unavailable';
}) {
  return <div className="state stack" role={kind === 'error' ? 'alert' : kind === 'loading' ? 'status' : undefined}>
    <h3>{title}</h3><p className="text-secondary">{children}</p>
  </div>;
}

export function DataTable({ caption, headings, rows }: {
  caption: string; headings: string[]; rows: string[][];
}) {
  return <div className="table-scroll" tabIndex={0} role="region" aria-label={caption}>
    <table className="data-table">
      <caption className="text-secondary">{caption}</caption>
      <thead><tr>{headings.map((heading, index) => <th scope="col" key={index}>{heading}</th>)}</tr></thead>
      <tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, column) => <td key={column}>{cell}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

export function Dialog({ open, title, onClose, children, drawer = false, hideClose = false }: {
  open: boolean; title: string; onClose: () => void; children: ReactNode; drawer?: boolean; hideClose?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
    return () => { if (element.open) element.close(); };
  }, [open]);
  return <dialog ref={ref} className={classes('dialog', drawer && 'dialog--drawer')} aria-labelledby={titleId}
    onCancel={(event) => { event.preventDefault(); onClose(); }}>
    <div className="stack">
      <h2 id={titleId}>{title}</h2>
      {children}
      {!hideClose && <div className="cluster"><Button onClick={onClose}>Close</Button></div>}
    </div>
  </dialog>;
}

export function Disclosure({ title, children }: { title: string; children: ReactNode }) {
  return <details className="panel"><summary>{title}</summary><div>{children}</div></details>;
}

export function ConfirmationDialog({ open, title, children, onCancel, onConfirm, confirmLabel }: {
  open: boolean; title: string; children: ReactNode; onCancel: () => void;
  onConfirm: () => void; confirmLabel: string;
}) {
  return <Dialog open={open} title={title} onClose={onCancel} hideClose>
    {children}
    <div className="cluster">
      <Button onClick={onCancel}>Cancel</Button>
      <Button variant="primary" onClick={onConfirm}>{confirmLabel}</Button>
    </div>
  </Dialog>;
}

export function Popover({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  const id = useId();
  const titleId = `${id}-title`;
  return <>
    <button type="button" className="button button--secondary" popoverTarget={id}>{label}</button>
    <div id={id} popover="auto" className="popover" role="dialog" aria-labelledby={titleId}>
      <div className="stack">
        <h2 id={titleId}>{title}</h2>
        {children}
        <button type="button" className="button button--secondary" popoverTarget={id} popoverTargetAction="hide">Close</button>
      </div>
    </div>
  </>;
}
