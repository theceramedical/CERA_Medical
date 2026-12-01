'use client';

import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { useId, useState } from 'react';

export function FooterNewsletterForm() {
  const [email, setEmail] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const inputId = useId();
  const statusId = useId();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setNotice(null);
      setError('Please enter your email address.');
      return;
    }

    setPending(true);
    setError(null);
    setNotice(null);

    void fetch('/api/newsletter/subscribe', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: trimmed }),
    })
      .then(async (response) => {
        const payload: unknown = await response.json().catch(() => null);
        const errCode =
          payload !== null && typeof payload === 'object' && 'error' in payload
            ? payload.error
            : null;

        if (!response.ok) {
          const message =
            errCode === 'invalid_email'
              ? 'Please enter a valid email address.'
              : errCode === 'rate_limited'
                ? 'Too many requests. Please try again later.'
                : 'Subscription could not be saved right now. Please try again.';
          throw new Error(message);
        }

        setNotice(
          'Subscribed! You will receive new wellness launches and laboratory research updates.',
        );
        setEmail('');
      })
      .catch((reason: unknown) => {
        setError(
          reason instanceof Error
            ? reason.message
            : 'Subscription could not be saved. Please try again.',
        );
      })
      .finally(() => setPending(false));
  };

  return (
    <div className="space-y-2">
      <form
        onSubmit={handleSubmit}
        className="relative flex items-center"
        aria-describedby={statusId}
      >
        <label htmlFor={inputId} className="sr-only">
          Enter email address
        </label>
        <span aria-hidden="true" className="pointer-events-none absolute left-3.5 text-muted">
          <Mail size={18} />
        </span>
        <input
          id={inputId}
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (error) setError(null);
          }}
          placeholder="Enter email address"
          disabled={pending}
          className="h-11 w-full rounded-l-lg border border-border-control bg-surface-subtle pr-3 pl-10 text-body-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={pending}
          aria-label="Subscribe to newsletter"
          className="flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-r-lg bg-navy-950 px-4 text-on-primary transition-colors hover:bg-primary disabled:opacity-60"
        >
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </form>

      <div id={statusId} aria-live="polite" className="min-h-4">
        {error ? <p className="text-caption font-semibold text-danger">{error}</p> : null}
        {notice ? (
          <p className="flex items-start gap-1.5 text-caption font-semibold text-accent-hover">
            <CheckCircle2 size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{notice}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
