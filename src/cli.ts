import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import {
  DEFAULT_WPM,
  MAX_WPM,
  MIN_WPM,
  estimateReadingTime,
  formatReadingTime,
  validateWpm,
} from './readtime.ts';

type CliOptions = {
  file: string;
  wpm: number;
  json: boolean;
};

type ParseResult = CliOptions | { help: true };

const USAGE = `Usage: readtime <file.md> [--wpm <number>] [--json]

Options:
  --wpm <number>  Words per minute (${MIN_WPM}-${MAX_WPM}, default ${DEFAULT_WPM})
  --json          Print a JSON object instead of a sentence
  -h, --help      Show this message`;

export function parseCliArgs(argv: string[]): ParseResult {
  let file = '';
  let wpm = DEFAULT_WPM;
  let json = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      return { help: true };
    }
    if (arg === '--json') {
      json = true;
      continue;
    }
    if (arg === '--wpm') {
      const raw = argv[i + 1];
      if (!raw) throw new Error('--wpm requires a value');
      wpm = Number(raw);
      i += 1;
      continue;
    }
    if (arg.startsWith('--wpm=')) {
      wpm = Number(arg.slice(6));
      continue;
    }
    if (arg.startsWith('-')) {
      throw new Error(`unknown option: ${arg}`);
    }
    if (file) {
      throw new Error('only one input file is supported');
    }
    file = arg;
  }

  if (!file) throw new Error('missing input file');
  validateWpm(wpm);
  return { file, wpm, json };
}

export async function runCli(argv: string[]): Promise<number> {
  let parsed: ParseResult;
  try {
    parsed = parseCliArgs(argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`readtime: ${message}`);
    console.error(USAGE);
    return 2;
  }

  if ('help' in parsed) {
    console.log(USAGE);
    return 0;
  }

  try {
    const text = await readFile(parsed.file, 'utf8');
    const result = estimateReadingTime(text, { wpm: parsed.wpm });
    if (parsed.json) {
      console.log(JSON.stringify({ file: parsed.file, ...result }, null, 2));
    } else {
      console.log(`${parsed.file}: ${formatReadingTime(result)}`);
    }
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`readtime: ${message}`);
    return 1;
  }
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(entry).href) {
  runCli(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
