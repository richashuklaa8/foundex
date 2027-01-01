import { useState, type FormEvent } from 'react';
import { Button, Input, Select, Textarea } from '../../components/primitives';

export const ventureStages = ['idea', 'validation', 'product', 'launch', 'operations', 'growth'] as const;
export type VentureStage = typeof ventureStages[number];
export type VentureValues = {
  name: string;
  stage: VentureStage;
  problem: string;
  customer: string;
  product: string;
  situation: string;
};

type Props = {
  initial: VentureValues;
  onSave: (values: VentureValues) => Promise<void>;
  onCancel: () => void;
};

export function VentureEditor({ initial, onSave, onCancel }: Props) {
  const [values, setValues] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values.name.trim() || saving) return;
    setSaving(true);
    setError(undefined);
    try {
      await onSave({ ...values, name: values.name.trim() });
    } catch {
      setError('The venture could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return <form className="stack" onSubmit={submit}>
    <Input label="Venture name" required maxLength={120} value={values.name}
      onChange={(event) => setValues({ ...values, name: event.target.value })} />
    <Select label="Stage" value={values.stage}
      onChange={(event) => setValues({ ...values, stage: event.target.value as VentureStage })}>
      {ventureStages.map((stage) => <option key={stage} value={stage}>{stage[0].toUpperCase() + stage.slice(1)}</option>)}
    </Select>
    {(['problem', 'customer', 'product', 'situation'] as const).map((field) => <Textarea key={field}
      label={field[0].toUpperCase() + field.slice(1)} maxLength={10000} value={values[field]}
      onChange={(event) => setValues({ ...values, [field]: event.target.value })} />)}
    {error && <p role="alert" className="field-error">{error}</p>}
    <div className="cluster">
      <Button type="submit" variant="primary" disabled={saving || !values.name.trim()}>{saving ? 'Saving…' : 'Save venture'}</Button>
      <Button onClick={onCancel} disabled={saving}>Cancel</Button>
    </div>
  </form>;
}
