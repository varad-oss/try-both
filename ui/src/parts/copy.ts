import type { TestView } from '../../../src/core/page';

/** The result as plain text: the question, then the engine's words and core's checks, unchanged. */
export function resultText(v: TestView): string {
  const say = [v.reading.detail, v.reading.why].filter((t) => t).join(' ');
  const lines = [v.test.question, '', v.reading.sentence, ...(say ? [say] : []), ...(v.stopped ? [v.stopped] : [])];
  if (v.checks.length > 0) lines.push('', 'How sure is this?', ...v.checks.map((c) => `- ${c.text}`));
  return lines.join('\n');
}

/** Copies text, with the old way as a fallback where the frame may not use the clipboard. */
export async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}
