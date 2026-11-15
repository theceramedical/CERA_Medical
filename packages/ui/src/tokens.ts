import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseColorTokens, parseRawTokens, parseResolvedTokens } from './tokens-shared.ts';

/**
 * Reads the design tokens out of `theme.css`.
 *
 * Parsed rather than restated. A TypeScript object mirroring the sixty-odd colour values
 * would be a second source of truth, and the failure it produces is the worst kind: the
 * contrast test passes against the copy while the stylesheet ships something else. Nobody
 * finds that by reading the diff, because both files look right on their own.
 *
 * Node only - it touches the filesystem. Used by the contrast test and by the `/dev/design`
 * route, which is a server component and so runs in Node too. No client component imports
 * this.
 *
 * The parsing itself is in `tokens-shared.ts`, which imports nothing from Node. Anything
 * that runs on a Worker - the web manifest - uses that module against the stylesheet text
 * it already has, rather than reaching for a file at request time.
 */

const THEME_PATH = join(dirname(fileURLToPath(import.meta.url)), 'styles', 'theme.css');

/** Tokens as authored, with `var()` references still unresolved. */
export function readRawTokens(source = readFileSync(THEME_PATH, 'utf8')): Map<string, string> {
  return parseRawTokens(source);
}

/**
 * Tokens with every `var()` reference followed to a literal value.
 *
 * The semantic layer is deliberately built from references - `--color-foreground` is
 * `var(--color-navy-900)` - so that the relationship is visible in the stylesheet. Anything
 * measuring a colour needs the value at the end of that chain.
 */
export function readResolvedTokens(source = readFileSync(THEME_PATH, 'utf8')): Map<string, string> {
  return parseResolvedTokens(source);
}

/** Only the tokens that resolve to a single colour, keyed without the `--color-` prefix. */
export function readColorTokens(source = readFileSync(THEME_PATH, 'utf8')): Map<string, string> {
  return parseColorTokens(source);
}
