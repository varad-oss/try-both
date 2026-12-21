// THROWAWAY CODE for the Task 10 check. Lives only on phase2-check-draw.
import { invoke } from '@forge/bridge';

const out = document.getElementById('out')!;
const log = (line: string) => { out.textContent += `${line}\n`; };
type Res<T> = { ok: true; data: T } | { ok: false; say: string; errors?: unknown };
let state: { testId?: string; itemIds: string[] } = { itemIds: [] };

document.getElementById('run')!.onclick = async () => {
  out.textContent = '';
  const types = (await invoke('workTypes')) as Res<{ id: string; name: string }[]>;
  const task = types.ok ? types.data.find((t) => t.name === 'Task') : undefined;
  if (!task) return log(`No Task work type: ${JSON.stringify(types)}`);
  log(`Work type Task = ${task.id}`);
  const draft = { question: 'Check: do twenty draws at once each get their own place?', workType: task, label: '', one: 'task', many: 'tasks', planned: 24,
    ways: { A: { name: 'First way', how: 'Do it the first way.' }, B: { name: 'Second way', how: 'Do it the second way.' } } };
  const saved = (await invoke('saveDraft', { draft })) as Res<{ id: string }>;
  if (!saved.ok) return log(`Save failed: ${JSON.stringify(saved)}`);
  const started = (await invoke('startTest', { testId: saved.data.id })) as Res<{ id: string; status: string }>;
  log(`Test ${saved.data.id}: ${JSON.stringify(started.ok ? started.data.status : started)}`);
  if (!started.ok) return;
  state = { testId: saved.data.id, itemIds: [] };
  const made = (await invoke('checkMakeItems', { count: 20, workTypeId: task.id })) as ({ id: string; key: string } | null)[];
  state.itemIds = made.filter((m): m is { id: string; key: string } => m !== null).map((m) => m.id);
  log(`Made ${state.itemIds.length} items: ${made.map((m) => m?.key).join(' ')}`);
  const t0 = performance.now();
  const draws = (await Promise.all(state.itemIds.map((itemId) => invoke('checkDraw', { itemId })))) as { ok: boolean; n?: number; say?: string; took: number }[];
  log(`20 draws, sent together, all answered after ${Math.round(performance.now() - t0)} ms`);
  log(`Places: ${JSON.stringify(draws.map((d) => (d.ok ? d.n : d.say)))}`);
  log(`Server time per draw (ms): ${draws.map((d) => d.took).join(' ')}`);
  const places = (await invoke('checkPlaces', { testId: state.testId, itemIds: state.itemIds })) as { marks: (number | null)[]; pieces: (string | null)[] };
  const ns = draws.filter((d) => d.ok).map((d) => d.n!).sort((a, b) => a - b);
  log(`Sorted places: ${ns.join(',')}`);
  log(`Each of 0 to 19 once: ${ns.length === 20 && ns.every((n, i) => n === i)}`);
  log(`Item keys hold: ${JSON.stringify(places.marks)}`);
  log(`Piece keys 0..29 point to: ${JSON.stringify(places.pieces.map((p) => (p ? state.itemIds.indexOf(p) : null)))}`);
};

document.getElementById('clean')!.onclick = async () => {
  if (!state.testId) return log('Nothing to clean');
  log(`Clean up: ${JSON.stringify(await invoke('checkCleanup', state))}`);
};

const tid = () => (document.getElementById('tid') as HTMLInputElement).value.trim();
document.getElementById('start')!.onclick = async () => log(`Start ${tid()}: ${JSON.stringify(await invoke('startTest', { testId: tid() }))}`);
document.getElementById('del')!.onclick = async () => log(`Delete ${tid()}: ${JSON.stringify(await invoke('deleteTest', { testId: tid() }))}`);

document.getElementById('new')!.onclick = async () => {
  const types = (await invoke('workTypes')) as Res<{ id: string; name: string }[]>;
  const task = types.ok ? types.data.find((t) => t.name === 'Task') : undefined;
  if (!task) return log('No Task work type');
  const draft = { question: 'Should we write the checklist before the task or after?', workType: task, label: '', one: 'task', many: 'tasks', planned: 24,
    ways: { A: { name: 'Checklist first', how: 'Write a short checklist before you start, then work through it.' }, B: { name: 'Straight in', how: 'Start the task at once and check it at the end.' } } };
  const saved = (await invoke('saveDraft', { draft })) as Res<{ id: string }>;
  if (!saved.ok) return log(`Save failed: ${JSON.stringify(saved)}`);
  (document.getElementById('tid') as HTMLInputElement).value = saved.data.id;
  log(`Start ${saved.data.id}: ${JSON.stringify(await invoke('startTest', { testId: saved.data.id }))}`);
};
document.getElementById('stop')!.onclick = async () => log(`Stop ${tid()}: ${JSON.stringify(await invoke('stopTest', { testId: tid() }))}`);
document.getElementById('decideA')!.onclick = async () => log(`Decide ${tid()}: ${JSON.stringify(await invoke('decide', { testId: tid(), choice: 'A', showOnNew: true }))}`);
