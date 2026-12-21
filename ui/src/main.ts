// THROWAWAY CODE for checks 1, 2, 4 and 9 of docs/06. Deleted before phase 1 ends.
import { invoke, router, view } from '@forge/bridge';

const started = performance.now();
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const show = (value: unknown) => { $('out').textContent = JSON.stringify(value, null, 2); };
const call = async (name: string, payload?: Record<string, unknown>) => {
  show(`calling ${name}...`);
  try { show(await invoke(name, payload)); } catch (e) { show({ failed: String(e) }); }
};

void view.theme.enable().then(() => {
  $('mode').textContent = document.documentElement.getAttribute('data-color-mode') ?? 'unknown';
});

void invoke('whoami').then((r) => {
  $('timing').textContent = `Script started ${Math.round(started)} ms after navigation; first call answered ${Math.round(performance.now())} ms after navigation.`;
  show(r);
}, (e: unknown) => show({ failed: String(e) }));

$('whoami').onclick = () => call('whoami');
$('kvs').onclick = () => call('kvsCheck');
$('types').onclick = async () => {
  const r = (await invoke('workTypes')) as { types: { id: string; name: string }[] };
  const task = r.types.find((t) => t.name === 'Task') ?? r.types[0];
  if (task) $<HTMLInputElement>('type').value = task.id;
  show(r);
};
const typeId = () => $<HTMLInputElement>('type').value.trim();
const label = () => $<HTMLInputElement>('label').value.trim();
$('publish').onclick = () => call('publishKinds', { typeId: typeId(), label: label() });
$('publishText').onclick = () => call('publishKinds', { typeId: typeId(), label: label(), asText: true });
$('clear').onclick = () => call('publishKinds', { clear: true });
$('count').onclick = () => call('countRecent', { typeId: typeId() });
$('open').onclick = () => {
  const key = $<HTMLInputElement>('key').value.trim();
  if (/^[A-Z][A-Z0-9]+-\d+$/.test(key)) void router.open(`/browse/${key}`);
  else show('Type a key like TB-1');
};
$('nav').onclick = () => {
  const key = $<HTMLInputElement>('key').value.trim();
  if (/^[A-Z][A-Z0-9]+-\d+$/.test(key)) void router.navigate(`/browse/${key}`);
  else show('Type a key like TB-1');
};
