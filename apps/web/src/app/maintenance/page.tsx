import { Text } from '@cera/ui/typography';
import { Wordmark } from '@cera/ui/wordmark';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Under Maintenance',
  description: 'CERA Medical is currently under maintenance and will be back online shortly.',
  robots: { index: false, follow: false },
};

export default function MaintenancePage() {
  return (
    <main
      id="main"
      className="relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-linear-to-br from-surface-tint via-surface to-surface-tint-2 px-6 py-16 text-center text-foreground md:px-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-32 -z-10 size-[26rem] rounded-full border border-primary/10 sm:size-[36rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-28 -z-10 size-[22rem] rounded-full border border-accent/15 sm:size-[30rem]"
      />

      <div className="mx-auto flex w-full max-w-3xl flex-col items-center rounded-2xl border border-border bg-surface/95 px-8 py-14 shadow-xl backdrop-blur-sm sm:px-14 sm:py-20">
        <Wordmark />

        <div className="mt-10 inline-flex items-center gap-2.5 rounded-full border border-border bg-surface-subtle px-4 py-1.5 text-caption font-semibold tracking-[0.14em] text-accent uppercase">
          <span aria-hidden="true" className="size-2 rounded-full bg-accent animate-pulse" />
          <span>Scheduled Update</span>
        </div>

        <h1 className="mt-6 text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
          Under Maintenance
        </h1>

        <Text size="body-lg" tone="muted" measure className="mt-5 max-w-lg">
          CERA Medical is currently offline for scheduled updates. We will be back shortly.
        </Text>
      </div>
    </main>
  );
}
