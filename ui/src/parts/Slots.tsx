import type { TestView } from '../../../src/core/page';

/**
 * The planned pieces as a strip of slots: finished, missing, being worked on, still to draw. Built from
 * counts only, in that order, so no slot stands for a particular piece.
 */
export function Slots({ p, planned, many }: { p: TestView['progress']; planned: number; many: string }) {
  const kinds: [string, number][] = [['done', p.finished], ['missing', p.missing], ['open', p.open]];
  const used = p.finished + p.missing + p.open;
  kinds.push(['todo', Math.max(0, planned - used)]);
  const label = `${p.finished} ${many} finished, ${p.missing} missing, ${p.open} being worked on, ${Math.max(0, planned - used)} still to draw.`;
  return (
    <div className="slots" role="img" aria-label={label}>
      {kinds.flatMap(([kind, n]) => Array.from({ length: n }, (_, k) => <i key={`${kind}${k}`} className={kind} />))}
    </div>
  );
}
