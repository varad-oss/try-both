import { useState } from 'react';
import type { TestList as Listed } from '../../src/core/page';
import { call } from './bridge';
import { useLoad } from './load';
import { FirstVisit } from './screens/FirstVisit';
import { NewTest } from './screens/NewTest';
import { Sample } from './screens/Sample';
import { Failed, Loading } from './screens/States';
import { TestList } from './screens/TestList';
import { TestPage } from './screens/TestPage';
import { WhatWorks } from './screens/WhatWorks';
import { SAY } from './words';

type Tab = 'tests' | 'works';
/** What the Tests tab shows: chosen by the app at first (`auto`), then by the person. */
export type Shown = { kind: 'auto' } | { kind: 'list' } | { kind: 'test'; id: string } | { kind: 'plan'; draftId?: string } | { kind: 'sample' };

export function App() {
  const [tab, setTab] = useState<Tab>('tests');
  const [shown, setShown] = useState<Shown>({ kind: 'auto' });
  const list = useLoad(() => call('listTests', {}), SAY.cantLoad);

  return (
    <>
      <nav className="tabs" aria-label="Try Both">
        {(['tests', 'works'] as const).map((t) => (
          <button key={t} type="button" aria-current={tab === t ? 'page' : undefined} onClick={() => { setTab(t); setShown({ kind: 'list' }); }}>
            {t === 'tests' ? SAY.tests : SAY.works}
          </button>
        ))}
      </nav>
      <main>
        {list.kind !== 'ok' && <h1 className="visually-hidden">Try Both</h1>}
        {list.kind === 'loading' && <Loading slow={list.slow} label={SAY.tests} />}
        {list.kind === 'error' && <Failed say={list.say} onRetry={list.reload} />}
        {list.kind === 'ok' && tab === 'works' && (
          <WhatWorks list={list.data} onChanged={list.refresh}
            onNew={() => { setTab('tests'); setShown({ kind: 'plan' }); }}
            onDraft={(id) => { setTab('tests'); setShown({ kind: 'plan', draftId: id }); }} />
        )}
        {list.kind === 'ok' && tab === 'tests' && (
          <Tests list={list.data} shown={shown} show={setShown} changed={list.refresh} saved={(id, started) => { list.refresh(); setShown(started ? { kind: 'test', id } : { kind: 'list' }); }} />
        )}
      </main>
    </>
  );
}

/** At first, one started test opens at once; several show as a list; none shows the first visit. */
function Tests({ list, shown, show, saved, changed }: { list: Listed; shown: Shown; show: (s: Shown) => void; saved: (id: string, started: boolean) => void; changed: () => void }) {
  const rows = list.tests;
  const toList = () => show({ kind: 'list' });
  if (shown.kind === 'plan') {
    const plan = (draft?: Parameters<typeof NewTest>[0]['draft']) => (
      <NewTest may={list.may} rows={rows} onDone={saved} onSaved={changed} onOpen={(id) => show({ kind: 'test', id })} {...(draft && { draft })} />
    );
    return (
      <>
        <p className="back"><button type="button" className="link" onClick={toList}>{SAY.back}</button></p>
        {shown.draftId ? <Draft id={shown.draftId} render={plan} /> : plan()}
      </>
    );
  }
  // A test just started may not be in the list yet: Forge's listing can lag a few seconds.
  if (shown.kind === 'test' && !rows.some((r) => r.id === shown.id)) return <TestPage key={shown.id} id={shown.id} onBack={toList} onChanged={changed} />;
  if (shown.kind === 'sample') return <Sample onGone={toList} />;
  if (rows.length === 0) return <FirstVisit mayCreate={list.may.create} onPlan={() => show({ kind: 'plan' })} onSample={() => show({ kind: 'sample' })} />;
  const first = shown.kind === 'auto' && rows.length === 1 && rows[0]!.status !== 'draft' ? rows[0] : undefined;
  const row = shown.kind === 'test' ? rows.find((r) => r.id === shown.id) : first;
  if (row && row.status !== 'draft') return <TestPage key={row.id} id={row.id} question={row.question} onBack={toList} onChanged={changed} />;
  // Someone who may not plan can do nothing with a draft, so drafts are not offered to them.
  return <TestList rows={list.may.create ? rows : rows.filter((r) => r.status !== 'draft')} mayCreate={list.may.create} onNew={() => show({ kind: 'plan' })} onSample={() => show({ kind: 'sample' })}
    onOpen={(id) => show(rows.find((r) => r.id === id)?.status === 'draft' ? { kind: 'plan', draftId: id } : { kind: 'test', id })} />;
}

function Draft({ id, render }: { id: string; render: (draft: Parameters<typeof NewTest>[0]['draft']) => JSX.Element }) {
  const draft = useLoad(() => call('getDraft', { testId: id }), SAY.cantLoadTest);
  if (draft.kind === 'loading') return <Loading slow={draft.slow} label="Draft test" />;
  if (draft.kind === 'error') return <Failed say={draft.say} onRetry={draft.reload} />;
  return render(draft.data);
}
