import { describe, expect, it } from 'vitest';
import { checkDraft, checkMinutes, newId } from '../../src/core/model';

const good = {
  question: 'Should Rovo write the first draft of our campaign briefs?',
  workType: { id: '10042', name: 'Brief' }, label: '', one: 'brief', many: 'briefs', planned: 40,
  ways: { A: { name: 'Rovo drafts, we fix it', how: 'Ask Rovo for a full first draft.' },
          B: { name: 'We outline, Rovo fills it in', how: 'Write the outline yourself.' } },
};

describe('checkDraft', () => {
  it('accepts a good draft and trims it', () => {
    expect(checkDraft({ ...good, one: ' brief ' })).toEqual({ ok: true, value: good });
  });
  it.each([
    [{ question: 'AI?' }, 'question', 'Use at least 5 characters.'],
    [{ question: 'x'.repeat(161) }, 'question', 'Use at most 160 characters.'],
    [{ planned: 41 }, 'planned', 'Choose 24, 40 or 80.'],
    [{ label: 'two words' }, 'label', 'A label has no spaces or quotes.'],
    [{ ways: { ...good.ways, B: good.ways.A } }, 'ways.B.name', 'Give the two ways different names.'],
    [{ ways: { ...good.ways, A: { name: '', how: 'x' } } }, 'ways.A.name', 'Give this way a short name.'],
    [{ ways: { ...good.ways, A: { name: 'x'.repeat(41), how: 'x' } } }, 'ways.A.name', 'Use at most 40 characters.'],
    [{ ways: { ...good.ways, A: { name: 'Fast', how: 'x'.repeat(201) } } }, 'ways.A.how', 'Use at most 200 characters.'],
    [{ ways: { ...good.ways, A: { name: 'Fast', how: ' ' } } }, 'ways.A.how', 'Say in a sentence how to work this way.'],
    [{ one: '' }, 'one', 'Say what one piece is called.'],
    [{ many: 'x'.repeat(31) }, 'many', 'Use at most 30 characters.'],
    [{ workType: { id: '', name: 'Brief' } }, 'workType', 'Choose a work type.'],
    [{ label: 'say"hi' }, 'label', 'A label has no spaces or quotes.'],
  ])('explains what is wrong: %j', (change, field, text) => {
    const r = checkDraft({ ...good, ...change });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors[field]).toBe(text);
  });
  it('names every field that is missing when the input is not a draft at all', () => {
    const r = checkDraft(null);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors)).toEqual(expect.arrayContaining(['question', 'workType', 'planned', 'ways.A.name', 'ways.B.name']));
  });
  it('keeps text as typed: quotes, emoji and tags are data', () => {
    const odd = { ...good, question: 'Is <b>"bold"</b> 🎯 better?', ways: { ...good.ways, A: { name: 'Ünïcode 🎯', how: '<script>x</script>' } } };
    expect(checkDraft(odd)).toEqual({ ok: true, value: odd });
  });
  it('drops fields it does not know', () => {
    const r = checkDraft({ ...good, seed: 'abc', status: 'running' });
    expect(r).toEqual({ ok: true, value: good });
  });
});

describe('checkMinutes', () => {
  it('takes only sensible minutes', () => {
    for (const bad of [0, -5, 6001, 1.5, '30', null, NaN, Infinity]) expect(checkMinutes(bad).ok).toBe(false);
    expect(checkMinutes(90)).toEqual({ ok: true, value: 90 });
    expect(checkMinutes(1)).toEqual({ ok: true, value: 1 });
    expect(checkMinutes(6000)).toEqual({ ok: true, value: 6000 });
  });
});

describe('newId', () => {
  it('makes a prefix and that many letters and digits', () => {
    let i = 0;
    const id = newId('t', 12, () => (i++ % 36) / 36);
    expect(id).toBe('t0123456789ab');
    expect(newId('', 32, Math.random)).toMatch(/^[0-9a-z]{32}$/);
  });
});
