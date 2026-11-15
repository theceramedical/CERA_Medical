import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { PendingSubmitButton } from './pending-submit-button.tsx';

import type * as ReactDOM from 'react-dom';

const status = vi.hoisted(() => ({ pending: false, data: null as FormData | null }));
vi.mock('react-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof ReactDOM>()),
  useFormStatus: () => status,
}));

describe('PendingSubmitButton', () => {
  it('shows the submitted action and disables both buttons while saving', () => {
    status.pending = true;
    status.data = new FormData();
    status.data.set('intent', 'publish');
    const publish = renderToStaticMarkup(
      createElement(
        PendingSubmitButton,
        {
          name: 'intent',
          value: 'publish',
          pendingLabel: 'Publishing…',
        },
        'Publish',
      ),
    );
    const draft = renderToStaticMarkup(
      createElement(
        PendingSubmitButton,
        {
          name: 'intent',
          value: 'draft',
          pendingLabel: 'Saving…',
        },
        'Save draft',
      ),
    );
    expect(publish).toContain('Publishing…');
    expect(publish).toContain('disabled');
    expect(draft).toContain('Save draft');
    expect(draft).toContain('disabled');
  });
});
