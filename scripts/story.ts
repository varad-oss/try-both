/**
 * Plays the sample team (made-up data) through the real services and prints what the app would say
 * after every fifth brief. Run with `npx tsx scripts/story.ts`.
 */
import { summary } from '../src/service/results';
import { sample, world } from '../test/helpers';

console.log('Sample team. Made-up people and numbers, run through the real engine.\n');
console.log(`Question: ${sample.test.question}`);
console.log(`Ways: “${sample.test.ways.A.name}” and “${sample.test.ways.B.name}”\n`);
for (let drawn = 5; drawn <= 40; drawn += 5) {
  const w = world();
  const testId = await w.playSample(drawn);
  const s = await summary(w.as('mina'), testId);
  const { finished, open, missing } = s.progress;
  console.log(`After ${drawn} drawn (${finished} finished, ${open} open, ${missing} missing):`);
  console.log(`  ${s.judgement.sentence}`);
  if (s.judgement.detail) console.log(`  ${s.judgement.detail}`);
  if (s.judgement.why) console.log(`  ${s.judgement.why}`);
  console.log('');
}
