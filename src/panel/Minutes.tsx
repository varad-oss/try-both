import { useId, useState } from 'react';
import { Box, Inline, Label, Pressable, Stack, Text, Textfield, xcss } from '@forge/react';
import { minutes as say } from '../engine/read';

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
  onChange(minutes: number): void;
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
    if (Number.isFinite(n) && n > 0) onChange(Math.round(u === 'h' ? n * 60 : n));
  };

  return (
    <Stack space="space.100">
      <Text weight="bold">{label}</Text>
      <Inline space="space.100" shouldWrap>
        {chips.map((m) => (
          <Pressable key={m} xcss={!other && value === m ? chosen : chip} onClick={() => { setOther(false); onChange(m); }}>
            {say(m, m >= 60)}
          </Pressable>
        ))}
        <Pressable xcss={other ? chosen : chip} onClick={() => setOther(true)}>Other</Pressable>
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
