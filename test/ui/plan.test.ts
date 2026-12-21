import { describe, expect, it } from 'vitest';
import { aiHint, paceLine, PRESETS, sizeLine, wordsFor } from '../../ui/src/parts/plan';

describe('planning a test', () => {
  it('names the pieces after the work type, in the plural rules of English', () => {
    expect(wordsFor('Brief')).toEqual({ one: 'brief', many: 'briefs' });
    expect(wordsFor('Story')).toEqual({ one: 'story', many: 'stories' });
    expect(wordsFor('Fix')).toEqual({ one: 'fix', many: 'fixes' });
    expect(wordsFor('Day')).toEqual({ one: 'day', many: 'days' });
    expect(wordsFor('Job ad')).toEqual({ one: 'job ad', many: 'job ads' });
  });
  it('says the team’s own pace, and when the work is too rare for a test', () => {
    expect(paceLine(56, { one: 'brief', many: 'briefs' })).toEqual({ good: true, text: 'This project started 56 briefs in the last 4 weeks. That is about 14 a week.' });
    expect(paceLine(5, { one: 'brief', many: 'briefs' })).toEqual({ good: true, text: 'This project started 5 briefs in the last 4 weeks. That is about 1 a week.' });
    expect(paceLine(3, { one: 'brief', many: 'briefs' })).toEqual({ good: false, text: 'This project started 3 briefs in the last 4 weeks. That is too few for a test. Pick work you do more often.' });
    expect(paceLine(1, { one: 'brief', many: 'briefs' })).toEqual({ good: false, text: 'This project started 1 brief in the last 4 weeks. That is too few for a test. Pick work you do more often.' });
  });
  it('gives each size its weeks at that pace and how often the better way ends ahead', () => {
    expect(sizeLine(40, 56, 'briefs')).toEqual({ title: '40 briefs, about 3 weeks', text: 'If one way really saves 30%, it is ahead at the end 92 times in 100.' });
    expect(sizeLine(24, 56, 'briefs').title).toBe('24 briefs, about 2 weeks');
    expect(sizeLine(24, 100, 'briefs').title).toBe('24 briefs, about 1 week');
    expect(sizeLine(80, 0, 'briefs').title).toBe('80 briefs');
  });
  it('gives the hint about “with” and “without” only when a way leaves AI out', () => {
    expect(aiHint({ A: { name: 'Rovo drafts', how: '' }, B: { name: 'We outline', how: '' } })).toBe(false);
    expect(aiHint({ A: { name: 'With Rovo', how: '' }, B: { name: 'Without AI', how: '' } })).toBe(true);
    expect(aiHint({ A: { name: 'Rovo', how: '' }, B: { name: 'Old way', how: 'All by hand.' } })).toBe(true);
    expect(aiHint({ A: { name: 'Rovo', how: '' }, B: { name: 'No AI at all', how: '' } })).toBe(true);
  });
  it('offers the four starting points of document 02', () => {
    expect(PRESETS.map((p) => [p.label, p.ways.A.name, p.ways.B.name])).toEqual([
      ['Two ways of using Rovo', 'Rovo drafts, we fix it', 'We outline, Rovo fills it in'],
      ['With and without a checklist', 'With the checklist', 'From memory'],
      ['One reviewer or two', 'One reviewer', 'Two reviewers'],
      ['Start from nothing', '', ''],
    ]);
  });
});
