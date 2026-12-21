import { useState } from 'react';
import type { TestList as Listed } from '../../src/core/page';
import { call } from './bridge';
import { useLoad } from './load';
import { FirstVisit } from './screens/FirstVisit';
import { Failed, Loading } from './screens/States';
import { TestList } from './screens/TestList';
import { TestPage } from './screens/TestPage';
import { WhatWorks } from './screens/WhatWorks';
import { SAY } from './words';

type Tab = 'tests' | 'works';

export function App() {
  const [tab, setTab] = useState<Tab>('tests');
  const [open, setOpen] = useState<string | null>(null);
  const list = useLoad(() => call('listTests', {}), SAY.cantLoad);

  return (
    <>
      <nav className="tabs" aria-label="Try Both">
        {(['tests', 'works'] as const).map((t) => (
          <button key={t} type="button" aria-current={tab === t ? 'page' : undefined} onClick={() => { setTab(t); setOpen(null); }}>
            {t === 'tests' ? SAY.tests : SAY.works}
          </button>
        ))}
      </nav>
      <main>
        {list.kind !== 'ok' && <h1 className="visually-hidden">Try Both</h1>}
        {list.kind === 'loading' && <Loading slow={list.slow} label={SAY.tests} />}
        {list.kind === 'error' && <Failed say={list.say} onRetry={list.reload} />}
        {list.kind === 'ok' && tab === 'works' && <WhatWorks rows={list.data.tests} />}
        {list.kind === 'ok' && tab === 'tests' && <Tests list={list.data} open={open} setOpen={setOpen} />}
      </main>
    </>
  );
}

/** One started test opens at once; several show as a list; none shows the first visit. */
function Tests({ list, open, setOpen }: { list: Listed; open: string | null; setOpen: (id: string | null) => void }) {
  const rows = list.tests;
  if (rows.length === 0) return <FirstVisit mayCreate={list.may.create} onPlan={() => undefined} onSample={() => undefined} />;
  const only = rows.length === 1 && rows[0]!.status !== 'draft' ? rows[0]! : undefined;
  const shown = rows.find((r) => r.id === open) ?? only;
  if (shown) return <TestPage key={shown.id} row={shown} {...(rows.length > 1 && { onBack: () => setOpen(null) })} />;
  return <TestList rows={rows} onOpen={setOpen} />;
}
