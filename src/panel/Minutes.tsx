import { useId, useState } from 'react';
import { Box, Inline, Label, Pressable, Stack, Text, Textfield, xcss } from '@forge/react';
import { minutes } from '../engine/read';

/** A time as the design writes it: "45 min", "1 h", "1 h 30". The engine does the writing. */
export const time = (m: number): string => minutes(m, m >= 60);

const base = {
  borderStyle: 'solid',
  borderRadius: 'border.radius',
  paddingInline: 'space.150',
  paddingBlock: 'space.075',
} as const;
const chip = xcss({
  ...base,
  borderColor: 'color.border',
  borderWidth: 'border.width',
  backgroundColor: 'color.background.neutral.subtle',
  ':hover': { backgroundColor: 'color.background.neutral.subtle.hovered' },
});
const chosen = xcss({
  ...base,
  borderColor: 'color.border.selected',
  borderWidth: 'border.width.selected',
  backgroundColor: 'color.background.selected',
});

export interface MinutesProps {
  chips: number[];
  value: number | null;
  /** null while Other is open without a usable number. */
  onChange(minutes: number | null): void;
  hint?: string | undefined;
  label: string;
}

/** Eight chips and Other. Other takes a number with "min" or "h". Times read as the engine writes them. */
export function Minutes({ chips, value, onChange, hint, label }: MinutesProps) {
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
        {chips.map((m) => (
          <Pressable key={m} xcss={!other && value === m ? chosen : chip} onClick={() => { setOther(false); onChange(m); }}>
            {time(m)}
          </Pressable>
        ))}
        <Pressable xcss={other ? chosen : chip} onClick={() => { setOther(true); fromTyped(typed, unit); }}>Other</Pressable>
      </Inline>
      {other && (
        <Inline space="space.100" alignBlock="end">
          <Box xcss={xcss({ width: '96px' })}>
            <Label labelFor={id}>{unit === 'h' ? 'Hours' : 'Minutes'}</Label>
            <Textfield id={id} type="number" min={0} value={typed} autoFocus onChange={(e) => fromTyped(e.target.value, unit)} />
          </Box>
          {(['min', 'h'] as const).map((u) => (
            <Pressable key={u} xcss={unit === u ? chosen : chip} onClick={() => { setUnit(u); fromTyped(typed, u); }}>{u}</Pressable>
          ))}
        </Inline>
      )}
      {hint && <Text color="color.text.subtle">{hint}</Text>}
    </Stack>
  );
}
