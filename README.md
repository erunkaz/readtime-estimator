# readtime-estimator

Reading time estimator for Markdown notes. It counts prose words, skips fenced code blocks, front matter, HTML comments, and image targets, then divides by a configurable words-per-minute rate.

## Motivation

A short note and a long tutorial should not show the same estimate. This tool keeps estimation local and inspectable: no parser dependency, no network, no hidden heuristics.

## Behavior

- Front matter between opening `---` lines is ignored.
- Fenced code blocks using backticks or tildes are excluded.
- HTML comments and image targets do not inflate the count.
- Markdown link labels are counted; link destinations are not.
- `--wpm` accepts integers from 50 to 1000. Default is 200.
- Output is rounded up to whole seconds.

## Usage

```sh
node --experimental-strip-types src/cli.ts post.md --wpm 220
```

Sample output:

```text
post.md: 4m 12s (924 words at 220 wpm)
```

JSON output for scripts:

```sh
node --experimental-strip-types src/cli.ts post.md --json
```

## Caveats

Word boundaries are Latin-oriented (`\p{L}` and `\p{N}` with apostrophes and hyphens). Fenced blocks are skipped even when they contain prose-like text; inline code is counted as prose. Tables and block quotes are counted as prose. The estimator does not detect language or adjust for technical density.

## Tests

```sh
node --test --experimental-strip-types tests/*.test.ts
```
