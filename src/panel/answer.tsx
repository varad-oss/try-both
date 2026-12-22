import { useState } from 'react';
import { Heading, RadioGroup, Stack, Text } from '@forge/react';
import type { Use } from '../core/model';
import { Main, Small, type Acts } from './states';
import { Minutes } from './Minutes';
import type { PanelView } from '../core/panel';

type Of<S extends PanelView['state']> = Extract<PanelView, { state: S }> & Acts;

const USES: { value: Use; label: string }[] = [
  { value: 'asis', label: 'Yes, as it was' },
  { value: 'fixed', label: 'After small fixes' },
  { value: 'redone', label: 'I had to redo it' },
];

/** The next person's one question. Never says which way the piece was made. */
export function AnswerForm({ intro, chips, acts, onBack, blind = true }: { intro: string; chips: number[]; acts: Acts; onBack?(): void; blind?: boolean }) {
  const [use, setUse] = useState<Use | null>(null);
  const [fixing, setFixing] = useState<number | null>(null);
  const ready = use === 'asis' || (use !== null && fixing !== null);
  return (
    <Stack space="space.150">
      <Text>{intro}</Text>
      <Text weight="bold">Could you use it as it was?</Text>
      <RadioGroup name="use" options={USES} value={use} onChange={(e) => setUse(e.target.value as Use)} />
      {use !== null && use !== 'asis' && <Minutes label="How long did that take you?" chips={chips} value={fixing} onChange={setFixing} />}
      <Main name="answer" busy={acts.busy} ready={ready} onClick={() => void acts.act('answer', { use, minutes: use === 'asis' ? 0 : fixing })}>Send my answer</Main>
      {onBack && <Small busy={acts.busy} onClick={onBack}>Go back</Small>}
      {/* In the sample the person who answers drew it too, so this would not be true. */}
      {blind && <Text color="color.text.subtle">You are not told which way it was made. That keeps your answer fair.</Text>}
    </Stack>
  );
}

export function Answer(v: Of<'answer'>) {
  const intro = v.note ? `You handed this ${v.one} to yourself. ${v.note}` : `${v.from} handed you this ${v.one}.`;
  return <AnswerForm intro={intro} chips={v.chips} acts={v} blind={!v.sample} />;
}

export function Done(v: Of<'done'>) {
  return (
    <Stack space="space.150">
      <Text weight="bold">
        {v.cancelled ? `This ${v.one} was cancelled. It stays in the test.` : `Thank you. ${v.finished} of ${v.planned} ${v.many} finished.`}
      </Text>
      {v.drew && <Text>This one drew: {v.drew.name}</Text>}
      <Small busy={v.busy} first={v.focus} onClick={() => v.goTest(v.testId)}>See where the test stands</Small>
    </Stack>
  );
}

export function SomeoneElses(v: Of<'someoneElses'>) {
  return (
    <Stack space="space.150">
      <Text>{v.maker} is working on this {v.one}. Its way stays hidden until the test ends.</Text>
      {v.canTakeOver && <Small busy={v.busy} first={v.focus} onClick={() => void v.act('takeOver')}>I have taken this over</Small>}
    </Stack>
  );
}

function Chosen({ many, name, how }: { many: string; name: string; how: string }) {
  return (
    <>
      <Text color="color.text.subtle">How we do {many} here</Text>
      <Heading size="small">{name}</Heading>
      <Text>{how}</Text>
    </>
  );
}

export function Over(v: Of<'over'>) {
  return (
    <Stack space="space.150">
      <Text weight="bold">The test has ended. You can stop counting.</Text>
      {v.drew && <Text>This one drew: {v.drew.name}</Text>}
      {v.chosen && <Chosen many={v.many} {...v.chosen} />}
    </Stack>
  );
}

/** A chosen way on a new item. The sentence is the engine's, word for word. */
export function Tip(v: Of<'tip'>) {
  return (
    <Stack space="space.150">
      <Chosen many={v.many} name={v.name} how={v.how} />
      <Text color="color.text.subtle">{v.sentence}</Text>
      <Small busy={v.busy} first={v.focus} onClick={() => v.goTest(v.testId)}>See the test</Small>
    </Stack>
  );
}
