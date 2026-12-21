import type { ReactNode } from 'react';

/** A labelled text field with its error beside it. The error is read out with the field. */
export function Field({ id, label, value, onChange, error, hint, area, placeholder }: {
  id: string; label: ReactNode; value: string; onChange: (v: string) => void;
  error?: string | undefined; hint?: ReactNode; area?: boolean; placeholder?: string;
}) {
  const described = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;
  const common = { id, value, placeholder, className: 'field', 'aria-invalid': error ? true : undefined, 'aria-describedby': described, onChange: (e: { target: { value: string } }) => onChange(e.target.value) };
  return (
    <div className="labelled">
      <label htmlFor={id}>{label}</label>
      {area ? <textarea rows={3} {...common} /> : <input type="text" {...common} />}
      {hint && <p id={`${id}-hint`} className="quiet">{hint}</p>}
      {error && <p id={`${id}-error`} className="error">{error}</p>}
    </div>
  );
}
