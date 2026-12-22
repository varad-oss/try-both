import { useState } from 'react';
import { Box, Button, Heading, LoadingButton, Stack, Text, Textfield, UserPicker } from '@forge/react';
import type { PanelView } from '../core/panel';
import { sentence } from '../core/words';
import { isUnusual, MAKING_CHIPS } from '../core/time';
import { Minutes, time as say } from './Minutes';

/** What every state may do: call the server as the person, and say what is under way. */
export interface Acts {
  /** `label` names the button that shows it is working, when two buttons call the same function. */
  act(name: string, payload?: Record<string, unknown>, label?: string): Promise<boolean>;
  busy: string | null;
  goTest(testId?: string): void;
  /** True when this view came after a tap, so its first control takes focus. Never on first load. */
  focus: boolean;
}
type Of<S extends PanelView['state']> = Extract<PanelView, { state: S }> & Acts;

export const clock = (ms: number): string => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

/** The one main action of a state. It shows that it is working and cannot be pressed twice. */
export function Main({ name, busy, ready = true, first = false, onClick, children }: { name: string; busy: string | null; ready?: boolean; first?: boolean; onClick(): void; children: string }) {
  return <LoadingButton appearance="primary" shouldFitContainer autoFocus={first} isLoading={busy === name} isDisabled={busy !== null || !ready} onClick={onClick}>{children}</LoadingButton>;
}
/** A small, quiet action. A standard button, so focus can move to it. */
export function Small({ busy, first = false, onClick, children }: { busy: string | null; first?: boolean; onClick(): void; children: string }) {
  return <Box><Button appearance="subtle" spacing="compact" autoFocus={first} isDisabled={busy !== null} onClick={onClick}>{children}</Button></Box>;
}

/** A short reason, asked before leaving a piece out or working another way. */
function Why({ label, button, name, acts, onBack }: { label: string; button: string; name: string; acts: Acts; onBack(): void }) {
  const [why, setWhy] = useState('');
  return (
    <Stack space="space.100">
      <Text weight="bold">{label}</Text>
      <Textfield value={why} maxLength={200} autoFocus onChange={(e) => setWhy(e.target.value)} />
      <Main name={name} busy={acts.busy} ready={why.trim().length > 0} onClick={() => void acts.act(name, { reason: why.trim() })}>{button}</Main>
      <Small busy={acts.busy} onClick={onBack}>Go back</Small>
    </Stack>
  );
}

export function Guess(v: Of<'guess'>) {
  return (
    <Stack space="space.150">
      <Text>{v.question}</Text>
      <Text weight="bold">Which way will be quicker for the whole team, fixing included?</Text>
      {(['A', 'B'] as const).map((w) => (
        <LoadingButton key={w} shouldFitContainer autoFocus={v.focus && w === 'A'} isLoading={v.busy === `guess${w}`} isDisabled={v.busy !== null} onClick={() => void v.act('guess', { testId: v.testId, way: w }, `guess${w}`)}>{v.ways[w]}</LoadingButton>
      ))}
      <Small busy={v.busy} onClick={() => void v.act('guess', { testId: v.testId, way: null })}>Skip</Small>
      <Text color="color.text.subtle">Nobody sees your guess. When the test ends, everyone sees the totals.</Text>
    </Stack>
  );
}

export function Start(v: Of<'start'>) {
  const [expected, setExpected] = useState<number | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [back, setBack] = useState(false);
  if (leaving) return <Why label="Why leave this one out?" button="Leave it out" name="leaveOut" acts={v} onBack={() => { setLeaving(false); setBack(true); }} />;
  return (
    <Stack space="space.150">
      <Text>This {v.one} is part of a test: {v.question}</Text>
      {v.canDraw ? (
        <>
          <Minutes label="How long should this one take, until it is ready to use?" chips={v.chips} value={expected} onChange={setExpected} autoFocus={v.focus || back} />
          <Main name="draw" busy={v.busy} ready={expected !== null} onClick={() => void v.act('draw', { expected })}>Draw my way</Main>
          <Small busy={v.busy} onClick={() => setLeaving(true)}>Leave this one out</Small>
        </>
      ) : (
        <Text color="color.text.subtle">Only people who can edit this item can draw its way.</Text>
      )}
    </Stack>
  );
}

export function LeftOut(v: Of<'leftOut'>) {
  return (
    <Stack space="space.150">
      <Text>This {v.one} was left out of the test: {sentence(v.reason)}</Text>
      {v.canPutBack && <Small busy={v.busy} first={v.focus} onClick={() => void v.act('putBack')}>Put it back in</Small>}
    </Stack>
  );
}

export function Yours(v: Of<'yours'>) {
  const [mode, setModeNow] = useState<'way' | 'hand' | 'another' | 'cancel'>('way');
  const [moved, setMoved] = useState(false);
  const setMode = (m: typeof mode) => { setModeNow(m); setMoved(true); };
  if (mode === 'hand') return <HandOver {...v} onBack={() => setMode('way')} />;
  if (mode === 'another') return <Why label="Why another way? A few words." button="Do it another way" name="anotherWay" acts={v} onBack={() => setMode('way')} />;
  if (mode === 'cancel') {
    return (
      <Stack space="space.150">
        <Text>Cancel this {v.one}? It stays in the test as cancelled, with the way it drew.</Text>
        <Main name="cancel" busy={v.busy} first onClick={() => void v.act('cancel')}>{`Cancel this ${v.one}`}</Main>
        <Small busy={v.busy} onClick={() => setMode('way')}>Go back</Small>
      </Stack>
    );
  }
  return (
    <Stack space="space.150">
      <Text color="color.text.subtle">This one drew</Text>
      <Heading size="small">{v.name}</Heading>
      <Text>{v.how}</Text>
      {v.otherWay !== null && <Text>You are doing this one another way. It still counts for the way it drew. That keeps the test fair.</Text>}
      <Main name="hand" busy={v.busy} first={v.focus || moved} onClick={() => setMode('hand')}>Hand over</Main>
      {v.otherWay === null && <Small busy={v.busy} onClick={() => setMode('another')}>I will do it another way</Small>}
      <Small busy={v.busy} onClick={() => setMode('cancel')}>This one was cancelled</Small>
      <Text color="color.text.subtle">Started at {clock(v.drawnAt)}</Text>
    </Stack>
  );
}

/** Asks once when a time is far from what was expected. */
export function useUnusual(expected: number) {
  const [asked, setAsked] = useState<number | null>(null);
  return {
    check: (m: number) => (isUnusual(m, expected) && asked !== m ? (setAsked(m), false) : true),
    question: (m: number | null) => (m !== null && asked === m ? `You expected ${say(expected)}. Is ${say(m)} right?` : null),
    clear: () => setAsked(null),
  };
}

function HandOver(v: Of<'yours'> & { onBack(): void }) {
  const [spent, setSpent] = useState<number | null>(v.suggest?.chip ?? null);
  // In the sample the maker is the next person too; the server sends it to them whatever is picked.
  const [to, setTo] = useState<{ id: string; name: string } | null>(v.sample ? { id: 'me', name: 'yourself' } : null);
  const [comment, setComment] = useState(!v.sample);
  const unusual = useUnusual(v.expected);
  const send = () => {
    if (spent === null || to === null || !unusual.check(spent)) return;
    void v.act('handOver', { minutes: spent, to: to.id, comment });
  };
  const question = unusual.question(spent);
  return (
    <Stack space="space.150">
      <Minutes label="How long did you spend?" chips={v.chips} value={spent} onChange={(m) => { setSpent(m); unusual.clear(); }}
        hint={v.suggest ? `About ${say(v.suggest.clock)} since ${clock(v.drawnAt)}.` : undefined} autoFocus />
      {!v.sample && <UserPicker label="Who gets it next?" name="next" placeholder="Choose a person" onChange={(u) => setTo(u ? { id: u.id, name: u.name } : null)} />}
      {question ? (
        <Stack space="space.100">
          <Text weight="bold">{question}</Text>
          <Main name="handOver" busy={v.busy} first ready={to !== null} onClick={send}>{`Yes, ${say(spent ?? 0)}`}</Main>
          <Small busy={v.busy} onClick={unusual.clear}>Change it</Small>
        </Stack>
      ) : (
        <Main name="handOver" busy={v.busy} ready={spent !== null && to !== null} onClick={send}>{to ? `Hand over to ${to.name}` : 'Hand over'}</Main>
      )}
      {v.sample ? <Text color="color.text.subtle">In the sample you are the next person too. No comment is added.</Text> : <Text color="color.text.subtle">
        {comment ? `${to?.name ?? 'They'} get${to ? 's' : ''} a comment with one question: could you use it as it was?` : `No comment is added. Tell ${to?.name ?? 'them'} yourself.`}
      </Text>}
      {!v.sample && <Small busy={v.busy} onClick={() => setComment(!comment)}>{comment ? "Don't add a comment" : 'Add the comment'}</Small>}
      <Small busy={v.busy} onClick={v.onBack}>Go back</Small>
    </Stack>
  );
}

export function Waiting(v: Of<'waiting'> & { onInstead(): void }) {
  const [changing, setChangingNow] = useState(false);
  const [moved, setMoved] = useState(false);
  const setChanging = (c: boolean) => { setChangingNow(c); setMoved(true); };
  const [m, setM] = useState<number | null>(v.maker ? v.minutes : null);
  const unusual = useUnusual(v.maker ? v.expected : 0);
  const question = unusual.question(m);
  const save = () => { if (m !== null && unusual.check(m)) void v.act('changeTime', { minutes: m }); };
  return (
    <Stack space="space.150">
      <Text>Handed to {v.to} at {clock(v.at)}. One answer from {v.to} completes this {v.one}.</Text>
      {v.maker && !changing && <Small busy={v.busy} first={v.focus || moved} onClick={() => setChanging(true)}>Change my time</Small>}
      {v.maker && changing && (
        <>
          <Minutes label="How long did you spend?" chips={[...MAKING_CHIPS]} value={m} onChange={(x) => { setM(x); unusual.clear(); }} autoFocus />
          {question && <Text weight="bold">{question}</Text>}
          <Main name="changeTime" busy={v.busy} ready={m !== null} onClick={save}>{question ? `Yes, ${say(m ?? 0)}` : 'Save my time'}</Main>
          <Small busy={v.busy} onClick={() => setChanging(false)}>Go back</Small>
        </>
      )}
      {!v.maker && v.canAnswer && <Small busy={v.busy} first={v.focus} onClick={v.onInstead}>{`I used it instead of ${v.to}`}</Small>}
    </Stack>
  );
}
