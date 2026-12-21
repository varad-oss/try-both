/**
 * Checks that the app's words are honest, on made-up teams.
 * Run with Node 22.18 or later: node simulate.ts <honest|sizes|nothing|early|forecast|shading|missing> [runs]
 */
import { analyse, drawLots, judge, read, type Finished, type Missing, type Reading, type Way } from '../engine/index.ts';
import { randomFrom } from '../engine/random.ts';
import { bell, Team, type World } from './team.ts';

const [, , what = 'honest', runsText = '1000'] = process.argv;
const runs = Number(runsText);
const words = (planned: number) => ({ names: { A: 'A', B: 'B' }, one: 'piece', many: 'pieces', planned, closed: true });
const share = (k: number, n: number) => `${((k / Math.max(1, n)) * 100).toFixed(1)}%`.padStart(7);

/** Teams drawn at random: differences, spread, team size and habits all vary. */
const plain = (r: () => number): World => ({
  effect: 0.35 * bell(r),
  noise: 0.6 * Math.exp(0.3 * bell(r)),
  makers: 2 + Math.floor(r() * 6),
  makerSpread: 0.3,
  taste: 0.1,
});
const worlds: Record<string, (r: () => number) => World> = {
  'ordinary teams': plain,
  'real differences half as big': (r) => ({ ...plain(r), effect: 0.175 * bell(r) }),
  'one way is more of a gamble': (r) => ({ ...plain(r), noiseA: 0.9, noiseB: 0.5 }),
  'one way has rare disasters': (r) => ({ ...plain(r), disasters: true }),
  'extreme pieces are common': (r) => ({ ...plain(r), heavy: true }),
  'people differ a lot': (r) => ({ ...plain(r), makerSpread: 0.6, taste: 0.2 }),
  'people learn B on the way': (r) => ({ ...plain(r), learning: 0.2 }),
  'everyone gets 30% faster': (r) => ({ ...plain(r), drift: -0.36 }),
};

function run(seed: string, world: World, n: number): Finished[] {
  const team = new Team(seed, world);
  return drawLots(seed, n).map((way, i) => team.piece(i, n, way));
}
const said = (r: Reading) => (r.sentence.match(/about (.*) sure/)?.[1] ?? r.verdict);

if (what === 'honest') {
  console.log(`How often the named way really was better. ${runs} made-up teams per row group, tests of 24, 40 and 80 pieces.`);
  const all = new Map<string, [number, number]>();
  for (const [name, make] of Object.entries(worlds)) {
    const tally = new Map<string, [number, number]>();
    let inside = 0;
    let total = 0;
    for (let s = 0; s < runs; s++) {
      for (const n of [24, 40, 80]) {
        const world = make(randomFrom(`${name}${s}`));
        const a = analyse(run(`${name}${s}/${n}`, world, n));
        const r = read(a, words(n));
        const truth = Math.exp(world.effect) - 1;
        if (truth >= a.range80[0] && truth <= a.range80[1]) inside++;
        total++;
        const better: Way = world.effect < 0 ? 'B' : 'A';
        for (const m of [tally, all]) {
          const t = m.get(said(r)) ?? [0, 0];
          t[0]++;
          if (r.leader === better) t[1]++;
          m.set(said(r), t);
        }
      }
    }
    console.log(`\n${name}. The stated range held the truth ${share(inside, total).trim()} of the time.`);
    for (const k of ['3 in 4', '8 in 10', '9 in 10', '19 in 20']) {
      const t = tally.get(k);
      if (t) console.log(`  says "about ${k}"`.padEnd(26), 'right', share(t[1], t[0]), `  (${t[0]} tests)`);
    }
    const rest = [...tally].filter(([k]) => !/ in /.test(k)).map(([k, t]) => `${k} ${share(t[0], total).trim()}`);
    console.log(`  names no winner: ${rest.join(', ')}`);
  }
  console.log('\nAll of them together');
  for (const k of ['3 in 4', '8 in 10', '9 in 10', '19 in 20']) {
    const t = all.get(k)!;
    console.log(`  says "about ${k}"`.padEnd(26), 'right', share(t[1], t[0]), `  (${t[0]} tests)`);
  }
}

const usual = { noise: 0.64, makers: 4, makerSpread: 0.3, taste: 0.1 };
if (what === 'sizes') {
  console.log(`What a test of each size can tell. ${runs} made-up teams per row, spread 0.64 as in METR's tasks.`);
  console.log('pieces  B saves | better way ahead | names the better way | names the worse way | names none');
  for (const n of [16, 24, 40, 60, 80, 120]) {
    for (const saving of [0, 0.1, 0.2, 0.3, 0.4]) {
      let ahead = 0, right = 0, wrong = 0;
      for (let s = 0; s < runs; s++) {
        const a = analyse(run(`size${n}/${saving}/${s}`, { ...usual, effect: Math.log(1 - saving) }, n));
        const r = read(a, words(n));
        if (a.chanceB > 0.5) ahead++;
        if (r.leader === 'B') right++;
        if (r.leader === 'A') wrong++;
      }
      console.log(String(n).padStart(6), `${saving * 100}%`.padStart(8), '|', share(ahead, runs).padStart(16), '|', share(right, runs).padStart(20), '|', share(wrong, runs).padStart(19), '|', share(runs - right - wrong, runs).padStart(10));
    }
  }
}

if (what === 'nothing') {
  console.log(`What the app says when the two ways are exactly as good. ${runs} made-up teams per size.`);
  for (const n of [24, 40, 80]) {
    const tally = new Map<string, number>();
    for (let s = 0; s < runs; s++) {
      const k = said(read(analyse(run(`none${n}/${s}`, { ...usual, effect: 0 }, n)), words(n)));
      tally.set(k, (tally.get(k) ?? 0) + 1);
    }
    const order = ['too-close', 'no-difference', '3 in 4', '8 in 10', '9 in 10', '19 in 20'];
    console.log(`${n} pieces: ${order.map((k) => `${k} ${share(tally.get(k) ?? 0, runs).trim()}`).join(', ')}`);
  }
}

if (what === 'early') {
  console.log(`Looking after every finished piece and stopping at the first offer. ${runs} made-up teams per row.`);
  const none = (r: () => number) => ({ ...plain(r), effect: 0 });
  for (const n of [40, 80]) {
    for (const [name, make] of [['ordinary teams', plain], ['real differences half as big', worlds['real differences half as big']!], ['no difference at all', none]] as const) {
      let stops = 0, right = 0, at = 0;
      for (let s = 0; s < runs; s++) {
        const world = make(randomFrom(`early${name}${s}`));
        const rows = run(`early${name}${s}/${n}`, world, n);
        for (let k = 20; k <= n; k++) {
          const r = read(analyse(rows.slice(0, k)), words(n));
          if (r.canStop && r.leader) {
            stops++;
            at += k;
            if (r.leader === (world.effect < 0 ? 'B' : 'A')) right++;
            break;
          }
        }
      }
      console.log(`planned ${n}, ${name}: offers to stop early in ${share(stops, runs).trim()}, after ${(at / Math.max(1, stops)).toFixed(0)} pieces on average; right ${name.startsWith('no') ? 'does not apply' : share(right, stops).trim()}`);
    }
  }
}

if (what === 'forecast') {
  console.log(`What the tap before the draw is worth. 40 pieces, ${runs} made-up teams per row.`);
  for (const saving of [0.2, 0.3]) {
    for (const forecast of [true, false]) {
      let ahead = 0, named = 0;
      for (let s = 0; s < runs; s++) {
        const a = analyse(run(`tap${saving}/${s}`, { ...usual, effect: Math.log(1 - saving), forecast }, 40));
        if (a.chanceB > 0.5) ahead++;
        if (read(a, words(40)).leader === 'B') named++;
      }
      console.log(`B saves ${saving * 100}%, ${forecast ? 'with   ' : 'without'} the tap: better way ahead ${share(ahead, runs)}, named ${share(named, runs)}`);
    }
  }
}

if (what === 'shading') {
  console.log(`If people report less time than they spent on the way they like. No real difference. ${runs} made-up teams per row.`);
  for (const n of [40, 80]) for (const shading of [0, 0.1, 0.2, 0.3]) {
    let b = 0, a = 0;
    for (let s = 0; s < runs; s++) {
      const r = read(analyse(run(`shade${n}/${shading}/${s}`, { ...usual, effect: 0, shading }, n)), words(n));
      if (r.leader === 'B') b++;
      if (r.leader === 'A') a++;
    }
    console.log(`${n} pieces, ${shading * 100}% too little for B: names B ${share(b, runs)}, names A ${share(a, runs)}`);
  }
}

if (what === 'missing') {
  console.log(`What happens to the pieces that look like trouble. 40 finished or drawn, ${runs} made-up teams per row.`);
  console.log('"vanish": nobody ever reports them. "other way": done the B way, but still counted for A, as the app asks.');
  const cut: Record<number, number> = { 0: Infinity, 0.15: 0.663 - 0.205, 0.3: 0.336 - 0.205 };
  for (const saving of [0, 0.3]) for (const quit of [0, 0.15, 0.3]) for (const how of quit ? ['vanish', 'other way'] : ['-']) {
    const tally = { plain: { A: 0, B: 0 }, judged: { A: 0, B: 0 } };
    let gone = 0;
    for (let s = 0; s < runs; s++) {
      const seed = `gone${saving}/${quit}/${s}`;
      const team = new Team(seed, { ...usual, effect: Math.log(1 - saving) });
      const rows: Finished[] = [];
      const missing: Missing[] = [];
      for (const [i, way] of drawLots(seed, 40).entries()) {
        const p = team.piece(i, 40, way);
        if (way === 'A' && p.trouble > cut[quit]!) {
          gone++;
          if (how === 'vanish') missing.push(p);
          else rows.push({ ...p, making: p.making * (1 - saving), fixing: p.fixing * (1 - saving) });
        } else rows.push(p);
      }
      const plainly = read(analyse(rows), words(40)).leader;
      const judged = judge(rows, missing, words(40)).leader;
      if (plainly) tally.plain[plainly]++;
      if (judged) tally.judged[judged]++;
    }
    console.log(
      `B saves ${saving * 100}%, trouble in ${quit * 100}% of A (${(gone / runs).toFixed(1)} a test), ${how}:`.padEnd(64),
      `without the rule names A ${share(tally.plain.A, runs)} B ${share(tally.plain.B, runs)} | with it A ${share(tally.judged.A, runs)} B ${share(tally.judged.B, runs)}`,
    );
  }
  for (const saving of [0, 0.3]) {
    const tally = { A: 0, B: 0 };
    for (let s = 0; s < runs; s++) {
      const seed = `chance${saving}/${s}`;
      const team = new Team(seed, { ...usual, effect: Math.log(1 - saving) });
      const rows: Finished[] = [];
      const missing: Missing[] = [];
      for (const [i, way] of drawLots(seed, 40).entries()) {
        const p = team.piece(i, 40, way);
        (team.random() < 0.08 ? missing : rows).push(p);
      }
      const judged = judge(rows, missing, words(40)).leader;
      if (judged) tally[judged]++;
    }
    console.log(`B saves ${saving * 100}%, 8% vanish for no reason: names A ${share(tally.A, runs)} B ${share(tally.B, runs)}`);
  }
}
