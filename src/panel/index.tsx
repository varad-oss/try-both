import React, { useCallback, useEffect, useRef, useState } from 'react';
import ForgeReconciler, { Button, SectionMessage, Spinner, Stack, Text, useProductContext } from '@forge/react';
import { invoke, router } from '@forge/bridge';
import type { PanelView } from '../core/panel';
import { FIXING_CHIPS } from '../core/time';
import { Answer, AnswerForm, Done, Over, SomeoneElses, Tip } from './answer';
import { Guess, LeftOut, Start, Waiting, Yours, type Acts } from './states';

type Result<T> = { ok: true; data: T; note?: string } | { ok: false; say: string };
type Call = { name: string; payload?: Record<string, unknown>; label?: string };

/** We never ask for metadata, so the answer is the resolver's own result. */
const server = async (name: string, payload?: Record<string, unknown>) => (await invoke(name, payload)) as Result<PanelView>;

const FAILED = "Couldn't save that. Your tap is still here.";
const NOT_LOADED = "Couldn't load this. Nothing is lost.";

function State({ view, acts }: { view: PanelView; acts: Acts }) {
  const [instead, setInstead] = useState(false);
  const [back, setBack] = useState(false);
  switch (view.state) {
    case 'none': return null;
    case 'guess': return <Guess {...view} {...acts} />;
    case 'start': return <Start {...view} {...acts} />;
    case 'leftOut': return <LeftOut {...view} {...acts} />;
    case 'yours': return <Yours {...view} {...acts} />;
    case 'waiting':
      if (instead && !view.maker) return <AnswerForm intro={`You used this ${view.one} instead of ${view.to}.`} chips={[...FIXING_CHIPS]} acts={acts} onBack={() => { setInstead(false); setBack(true); }} />;
      return <Waiting {...view} {...acts} focus={acts.focus || back} onInstead={() => setInstead(true)} />;
    case 'answer': return <Answer {...view} {...acts} />;
    case 'done': return <Done {...view} {...acts} />;
    case 'someoneElses': return <SomeoneElses {...view} {...acts} />;
    case 'over': return <Over {...view} {...acts} />;
    case 'tip': return <Tip {...view} {...acts} />;
  }
}

const App = () => {
  const context = useProductContext();
  const [view, setView] = useState<PanelView | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [slow, setSlow] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  /** Counts successful answers, so a state opens fresh after each one. After an error it stays as it was. */
  const [shown, setShown] = useState(0);
  const last = useRef<Call | null>(null);
  /** Set at once on a tap, before React draws again, so a quick second tap is ignored. */
  const inFlight = useRef(false);
  const [note, setNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    setFailed(null);
    try {
      const r = await server('getPanel');
      if (r.ok) setView(r.data);
      else setFailed(r.say);
    } catch {
      setFailed(NOT_LOADED);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 1000);
    void load();
    return () => clearTimeout(timer);
  }, [load]);

  const act = async (name: string, payload?: Record<string, unknown>, label?: string): Promise<boolean> => {
    if (inFlight.current) return false;
    inFlight.current = true;
    last.current = { name, ...(payload && { payload }), ...(label && { label }) };
    setBusy(label ?? name);
    setFailed(null);
    setNote(null);
    try {
      const r = await server(name, payload);
      if (r.ok) {
        setView(r.data);
        setShown((n) => n + 1);
        setNote(r.note ?? null);
        return true;
      }
      setFailed(r.say);
      // The item may have moved on (taken over, cancelled). Read it again; a state that stays keeps the choices.
      const fresh = await server('getPanel').catch(() => null);
      if (fresh?.ok) setView(fresh.data);
      return false;
    } catch {
      setFailed(FAILED);
      return false;
    } finally {
      inFlight.current = false;
      setBusy(null);
    }
  };

  const projectKey = context?.extension?.project?.key as string | undefined;
  const goTest = () => {
    if (projectKey) void router.navigate({ target: 'module', moduleKey: 'tests', projectKey });
  };
  const again = () => {
    const c = last.current;
    if (c) void act(c.name, c.payload, c.label);
    else void load();
  };

  if (view === null && failed === null) return slow ? <Spinner label="Loading" /> : null;
  return (
    <Stack space="space.200">
      {failed && (
        <SectionMessage appearance="warning">
          <Stack space="space.100">
            <Text>{failed}</Text>
            {(failed === FAILED || failed === NOT_LOADED) && <Button onClick={again}>Try again</Button>}
          </Stack>
        </SectionMessage>
      )}
      {note && <SectionMessage appearance="information"><Text>{note}</Text></SectionMessage>}
      {view?.sample && <Text weight="bold">Sample. You can play both roles.</Text>}
      {view && <State key={`${view.state}:${shown}`} view={view} acts={{ act, busy, goTest, focus: shown > 0 }} />}
    </Stack>
  );
};

ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);
