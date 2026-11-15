import { describe, expect, it } from 'vitest';

import {
  emptyContentDraft,
  parseContentDraft,
  contentReady,
  contentBody,
} from './content-draft.ts';

describe('CMS content drafts', () => {
  it('round-trips an incomplete draft but does not publish it', () => {
    const draft = emptyContentDraft('articles', 'test-article', 'Test article');
    expect(parseContentDraft(draft)).toEqual(draft);
    expect(contentReady(draft)).toBe(false);
  });
  it('rejects unsafe slugs, links and unknown content types', () => {
    const draft = emptyContentDraft('projects', 'test-project', 'Test');
    expect(parseContentDraft({ ...draft, slug: '../secret' })).toBeNull();
    expect(parseContentDraft({ ...draft, publicationUrl: 'http://unsafe.example' })).toBeNull();
    expect(parseContentDraft({ ...draft, kind: 'unknown' })).toBeNull();
  });
  it('renders authored headings and paragraphs as text, not HTML', () => {
    const body = contentBody('## Overview\n\n<script>alert(1)</script>');
    expect(body.root.children[0]?.type).toBe('heading');
    expect(JSON.stringify(body)).toContain('<script>');
  });
});
