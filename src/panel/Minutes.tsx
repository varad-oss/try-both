import { useId, useState } from 'react';
import { Box, Button, Inline, Label, Stack, Text, Textfield, xcss } from '@forge/react';
import { minutes } from '../engine/read';

/** A time as the design writes it: "45 min", "1 h", "1 h 30". The engine does the writing. */
export const time = (m: number): string => minutes(m, m >= 60);

/** A standard button, so it can take focus and says when it is the chosen one. */
function Chip({ chosen, focus, onClick, children }: { chosen: boolean; focus: boolean; onClick(): void; children: string }) {
  return <Button spacing="compact" isSelected={chosen} autoFocus={focus} onClick={onClick}>{children}</Button>;
}

export interface MinutesProps {
  chips: number[];
  value: number | null;
  /** null while Other is open without a usable number. */
  onChange(minutes: number | null): void;
  hint?: string | undefined;
  label: string;
  /** Takes focus on the chosen chip, or the first one, when this opens after a tap. */
  autoFocus?: boolean;
}

/** Eight chips and Other. Other takes a number with "min" or "h". Times read as the engine writes them. */
export function Minutes({ chips, value, onChange, hint, label, autoFocus = false }: MinutesProps) {
  const [other, setOther] = useState(value !== null && !chips.includes(value));
  const [unit, setUnit] = useState<'min' | 'h'>('min');
  const id = useId();
  const [typed, setTyped] = useState(value !== null && !chips.includes(value) ? String(value) : '');

  const fromTyped = (text: string, u: 'min' | 'h') => {
    setTyped(text);
    const n = Number(text.replace(',', '.'));
    onChange(Number.isFinite(n) && n > 0 ? Math.round(u === 'h' ? n * 60 : n) : null);
  };

  return (
    <Stack space="space.100">
      <Text weight="bold">{label}</Text>
      <Inline space="space.100" shouldWrap>
        {chips.map((m, i) => (
          <Chip key={m} chosen={!other && value === m} focus={autoFocus && !other && (value === m || (i === 0 && (value === null || !chips.includes(value))))}
            onClick={() => { setOther(false); onChange(m); }}>
            {time(m)}
          </Chip>
        ))}
        <Chip chosen={other} focus={false} onClick={() => { setOther(true); fromTyped(typed, unit); }}>Other</Chip>
      </Inline>
      {other && (
        <Inline space="space.100" alignBlock="end">
          <Box xcss={xcss({ width: '96px' })}>
            <Label labelFor={id}>{unit === 'h' ? 'Hours' : 'Minutes'}</Label>
            <Textfield id={id} type="number" min={0} value={typed} autoFocus onChange={(e) => fromTyped(e.target.value, unit)} />
          </Box>
          {(['min', 'h'] as const).map((u) => (
            <Chip key={u} chosen={unit === u} focus={false} onClick={() => { setUnit(u); fromTyped(typed, u); }}>{u}</Chip>
          ))}
        </Inline>
      )}
      {hint && <Text color="color.text.subtle">{hint}</Text>}
    </Stack>
  );
}
