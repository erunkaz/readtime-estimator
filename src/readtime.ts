export const DEFAULT_WPM = 200;
export const MIN_WPM = 50;
export const MAX_WPM = 1000;

export type ReadTimeOptions = {
  wpm?: number;
};

export type ReadTimeResult = {
  words: number;
  wpm: number;
  seconds: number;
};

const FRONT_MATTER = /^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/;

export function stripFrontMatter(markdown: string): string {
  return markdown.replace(FRONT_MATTER, '');
}

export function stripFencedCode(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  const kept: string[] = [];
  let fence: string | null = null;

  for (const line of lines) {
    const match = line.match(/^\s*(`{3,}|~{3,})/);
    if (match) {
      const marker = match[1];
      if (fence === null) {
        fence = marker;
        continue;
      }
      if (marker[0] === fence[0] && marker.length >= fence.length) {
        fence = null;
        continue;
      }
    }
    if (fence === null) {
      kept.push(line);
    }
  }

  return kept.join('\n');
}

export function stripHtmlComments(markdown: string): string {
  return markdown.replace(/<!--[\s\S]*?-->/g, ' ');
}

export function stripImageTargets(markdown: string): string {
  return markdown.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ');
}

export function unwrapLinks(markdown: string): string {
  return markdown.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
}

export function countWords(markdown: string): number {
  const cleaned = unwrapLinks(
    stripImageTargets(
      stripHtmlComments(stripFencedCode(stripFrontMatter(markdown))),
    ),
  );
  const matches = cleaned.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu);
  return matches?.length ?? 0;
}

export function validateWpm(value: number): number {
  if (!Number.isInteger(value) || value < MIN_WPM || value > MAX_WPM) {
    throw new RangeError(`wpm must be an integer from ${MIN_WPM} to ${MAX_WPM}`);
  }
  return value;
}

export function estimateReadingTime(
  markdown: string,
  options: ReadTimeOptions = {},
): ReadTimeResult {
  const wpm = validateWpm(options.wpm ?? DEFAULT_WPM);
  const words = countWords(markdown);
  const seconds = words === 0 ? 0 : Math.ceil((words / wpm) * 60);
  return { words, wpm, seconds };
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return remainder === 0 ? `${minutes}m` : `${minutes}m ${remainder}s`;
}

export function formatReadingTime(result: ReadTimeResult): string {
  return `${formatDuration(result.seconds)} (${result.words} words at ${result.wpm} wpm)`;
}
