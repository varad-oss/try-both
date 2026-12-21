import { useEffect, useRef, useState } from 'react';
import type { DraftView } from '../../../src/core/functions';
import { checkDraft, type Way, type WayText } from '../../../src/core/model';
import type { TestRow } from '../../../src/core/page';
import { SIZES, type Size } from '../../../src/engine/index';
import { call } from '../bridge';
import { Field } from '../parts/Field';
import { PanelPreview } from '../parts/PanelPreview';
import { AI_HINT, aiHint, paceLine, PRESETS, sizeLine, wordsFor, type Words } from '../parts/plan';
import { useLoad } from '../load';
import { SAY } from '../words';
import { SAY as SERVER } from '../../../src/core/words';

interface Form { question: string; typeId: string; label: string; words: Words | null; planned: Size; ways: Record<Way, WayText> }

const EMPTY: Form = { question: '', typeId: '', label: '', words: null, planned: 40, ways: PRESETS[3]!.ways };
const keyFor = (id?: string) => `try-both:plan:${id ?? 'new'}`;

/** Typed text survives a failed save, a reload and a trip to another tab. */
function kept(draft?: DraftView): Form {
  try {
    const saved = sessionStorage.getItem(keyFor(draft?.id));
    if (saved) return JSON.parse(saved) as Form;
  } catch { /* No storage in this frame: the form starts from the draft. */ }
  if (!draft) return EMPTY;
  return { question: draft.question, typeId: draft.workType.id, label: draft.label, words: { one: draft.one, many: draft.many },
    planned: (SIZES.find((s) => s === draft.planned) ?? 40), ways: { A: { ...draft.ways.A }, B: { ...draft.ways.B } } };
}

export function NewTest({ may, draft, rows, onDone, onOpen, onSaved }: {
  may: { manage: boolean; create: boolean }; draft?: DraftView; rows: TestRow[];
  onDone: (id: string, started: boolean) => void; onOpen: (id: string) => void; onSaved: () => void;
}) {
  const [form, setFormNow] = useState<Form>(() => kept(draft));
  // The id once this form was saved, so a later save changes that draft instead of making another.
  const [savedId, setSavedId] = useState(draft?.id);
  const [edited, setEdited] = useState(false);
  const setForm = (f: (old: Form) => Form) => { setEdited(true); setFormNow(f); };
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [said, setSaid] = useState<{ text: string; open?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [undo, setUndo] = useState<Record<Way, WayText> | null>(null);
  const [wordsOpen, setWordsOpen] = useState(false);
  const types = useLoad(() => call('workTypes', {}), "Couldn't load the work types. Nothing is lost.");
  const [count, setCount] = useState<number | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLDivElement>(null);

  useEffect(() => { first.current?.querySelector('input')?.focus(); }, []);

  // Kept only once someone typed: a copy made on opening could later hide another admin's edit.
  useEffect(() => { if (edited) try { sessionStorage.setItem(keyFor(draft?.id), JSON.stringify(form)); } catch { /* Kept in memory only. */ } }, [form, draft?.id, edited]);

  const type = types.kind === 'ok' ? types.data.find((t) => t.id === form.typeId) : undefined;
  const words = form.words ?? (type ? wordsFor(type.name) : { one: 'piece', many: 'pieces' });

  useEffect(() => {
    if (!form.typeId) { setCount(null); return; }
    let live = true;
    const wait = setTimeout(() => {
      call('countRecent', { workTypeId: form.typeId, label: form.label.trim() }).then((r) => { if (live) setCount(r.ok ? r.data.count : null); }, () => undefined);
    }, 400);
    return () => { live = false; clearTimeout(wait); };
  }, [form.typeId, form.label]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const setWay = (w: Way, part: keyof WayText, v: string) => setForm((f) => ({ ...f, ways: { ...f.ways, [w]: { ...f.ways[w], [part]: v } } }));
  const start = (ways: Record<Way, WayText>) => {
    const typed = Object.values(form.ways).some((w) => w.name.trim() || w.how.trim());
    setUndo(typed ? form.ways : null);
    set('ways', ways);
  };

  const payload = () => ({ question: form.question, workType: { id: form.typeId, name: type?.name ?? '' }, label: form.label, one: words.one, many: words.many, planned: form.planned, ways: form.ways });

  async function submit(andStart: boolean) {
    setSaid(null);
    const local = checkDraft(payload());
    if (!local.ok) return show(local.errors);
    setBusy(true);
    try {
      const saved = await call('saveDraft', { draft: local.value, ...(savedId && { testId: savedId }) });
      if (!saved.ok) return show(saved.errors ?? {}, saved.say);
      setSavedId(saved.data.id);
      onSaved();
      if (andStart) {
        const started = await call('startTest', { testId: saved.data.id }).catch(() => ({ ok: false as const, say: SAY.savedNotStarted }));
        if (!started.ok) {
          const other = rows.find((r) => r.status === 'running' && r.workTypeId === form.typeId && r.id !== saved.data.id);
          return show({}, started.say, other?.id);
        }
      }
      try { sessionStorage.removeItem(keyFor(draft?.id)); } catch { /* Nothing kept. */ }
      onDone(saved.data.id, andStart);
    } catch {
      show({}, SAY.failedSave);
    } finally {
      setBusy(false);
    }
  }

  function show(errs: Record<string, string>, text?: string, open?: string) {
    setErrors(errs);
    if (errs.one || errs.many) setWordsOpen(true);
    setSaid(text ? { text, ...(open && { open }) } : Object.keys(errs).length > 0 ? { text: SERVER.checkFields } : null);
    requestAnimationFrame(() => (summary.current ?? top.current)?.focus());
  }

  const pace = count === null ? null : paceLine(count, words);

  return (
    <>
      <div className="top" ref={top} tabIndex={-1}><h1>{draft ? 'Draft test' : SAY.newTest}</h1></div>
      {said && (
        <div className="careline summary" role="alert" tabIndex={-1} ref={summary}>
          <p>{said.text} {said.open && <button type="button" className="link" onClick={() => onOpen(said.open!)}>Open it</button>}</p>
          {Object.keys(errors).length > 0 && (
            <ul>
              {Object.entries(errors).map(([field, words]) => (
                <li key={field}><a href={`#${fieldId(field)}`} onClick={(e) => { e.preventDefault(); document.getElementById(fieldId(field))?.focus(); }}>{NAMES[field] ?? field}: {words}</a></li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div className="setup">
        <div className="form">
          <section ref={first}>
            <h2>1. What do you want to find out?</h2>
            <Field id="question" label="Question" value={form.question} onChange={(v) => set('question', v)} error={errors.question} />
          </section>

          <section>
            <h2>2. Which work?</h2>
            <div className="row">
              <div className="labelled">
                <label htmlFor="workType">Work type</label>
                <select id="workType" className="select" value={form.typeId} aria-invalid={errors.workType ? true : undefined}
                  aria-describedby={errors.workType ? 'workType-error' : undefined}
                  onChange={(e) => setForm((f) => ({ ...f, typeId: e.target.value, words: wordsOpen ? f.words : null }))}>
                  <option value="">{types.kind === 'loading' ? 'Loading…' : 'Choose a work type'}</option>
                  {types.kind === 'ok' && types.data.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                {types.kind === 'error' && <p className="error">{types.say} <button type="button" className="link" onClick={types.reload}>{SAY.tryAgain}</button></p>}
                {errors.workType && <p id="workType-error" className="error">{errors.workType}</p>}
              </div>
              <Field id="label" label="Label, if you want only some" placeholder="Any label" value={form.label} onChange={(v) => set('label', v)} error={errors.label} />
            </div>
            {pace && <p className={pace.good ? 'quiet' : 'careline'}>{pace.text}</p>}
            {form.typeId && (
              <p className="quiet">
                One is called “{words.one}”, several “{words.many}”.{' '}
                <button type="button" className="link" aria-expanded={wordsOpen} onClick={() => setWordsOpen((o) => !o)}>Change the words</button>
              </p>
            )}
            {wordsOpen && (
              <div className="row">
                <Field id="one" label="One is called" value={words.one} onChange={(v) => set('words', { ...words, one: v })} error={errors.one} />
                <Field id="many" label="Several are called" value={words.many} onChange={(v) => set('words', { ...words, many: v })} error={errors.many} />
              </div>
            )}
          </section>

          <section>
            <h2>3. The two ways</h2>
            <div className="starts" role="group" aria-label="Start from">
            <span className="quiet">Start from:</span>
              {PRESETS.map((p) => <button key={p.label} type="button" className="plain" onClick={() => start(p.ways)}>{p.label}</button>)}
              {undo && <button type="button" className="link" onClick={() => { set('ways', undo); setUndo(null); }}>Undo</button>}
            </div>
            {aiHint(form.ways) && <p className="quiet">{AI_HINT}</p>}
            <div className="row">
              {(['A', 'B'] as const).map((w) => (
                <div className="way labelled" key={w}>
                  <Field id={`ways.${w}.name`} label={w === 'A' ? 'One way' : 'The other way'} value={form.ways[w].name} onChange={(v) => setWay(w, 'name', v)} error={errors[`ways.${w}.name`]} />
                  <Field id={`ways.${w}.how`} label="What to do" area value={form.ways[w].how} onChange={(v) => setWay(w, 'how', v)} error={errors[`ways.${w}.how`]} />
                </div>
              ))}
            </div>
          </section>

          <fieldset>
            <legend>4. How many?</legend>
            {SIZES.map((s) => {
              const line = sizeLine(s, count ?? 0, words.many);
              return (
                <label className="pick" key={s}>
                  <input type="radio" name="planned" id={`planned-${s}`} aria-describedby={errors.planned ? 'planned-error' : undefined} checked={form.planned === s} onChange={() => set('planned', s)} />
                  <span><b>{line.title}</b><br />{line.text}</span>
                </label>
              );
            })}
            {errors.planned && <p id="planned-error" className="error">{errors.planned}</p>}
          </fieldset>

          <div className="buttons">
            {may.manage && <button type="button" className="go" disabled={busy} onClick={() => void submit(true)}>{busy ? 'Saving…' : 'Start the test'}</button>}
            <button type="button" className={may.manage ? '' : 'go'} disabled={busy} onClick={() => void submit(false)}>Save as a draft</button>
          </div>
          <p className="quiet notice">
            {may.manage ? `Everyone in this project will see a short panel on each new ${words.one}. Nobody sees anyone else’s times.` : SAY.onlyAdminsStart}
          </p>
        </div>
        <PanelPreview question={form.question.trim()} one={words.one} />
      </div>
    </>
  );
}

/** The element a server field name points at. A radio group points at its first choice. */
function fieldId(field: string): string {
  return field === 'planned' ? 'planned-24' : field;
}

/** What each field is called in the list of things to look at. */
const NAMES: Record<string, string> = {
  question: 'Question', workType: 'Work type', label: 'Label', one: 'One is called', many: 'Several are called',
  'ways.A.name': 'One way', 'ways.A.how': 'One way, what to do', 'ways.B.name': 'The other way', 'ways.B.how': 'The other way, what to do',
  planned: 'How many',
};
