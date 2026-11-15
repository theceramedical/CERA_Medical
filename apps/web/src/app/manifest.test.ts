import { readFileSync } from 'node:fs';

import { describe, expect, it, vi } from 'vitest';

import manifest from './manifest.ts';

vi.mock('@cera/ui/styles/theme.css?raw', () => ({
  default: readFileSync(
    new URL('../../../../packages/ui/src/styles/theme.css', import.meta.url),
    'utf8',
  ),
}));

describe('web manifest', () => {
  it('resolves theme colours without filesystem access', () => {
    const result = manifest();
    expect(result.background_color).toMatch(/^#[0-9a-f]{6}$/i);
    expect(result.theme_color).toMatch(/^#[0-9a-f]{6}$/i);
  });
});
