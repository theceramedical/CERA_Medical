import { Icon } from '@cera/ui/icon';
import { Heading, Text } from '@cera/ui/typography';
import { Wordmark } from '@cera/ui/wordmark';
import { ArrowUpRight, FlaskConical, Mail, MessageCircle, ShieldCheck } from 'lucide-react';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Scheduled Maintenance',
  description:
    'CERA Medical is currently undergoing scheduled maintenance and will return online shortly.',
  robots: { index: false, follow: false },
};

function whatsappHref(): string {
  const raw = process.env.CERA_WHATSAPP_NUMBER ?? '923409052244';
  const digits = raw.replace(/\D/g, '') || '923409052244';
  return `https://wa.me/${digits}`;
}

const TRUST_TAGS = ['SECP', 'IAEC', 'BSL-2', 'GMP'] as const;

export default function MaintenancePage() {
  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-linear-to-br from-surface-tint via-surface to-surface text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-32 -z-10 size-[28rem] rounded-full border border-primary/10 sm:size-[36rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-28 -z-10 size-[24rem] rounded-full bg-surface-tint-2/70 blur-3xl"
      />

      <header className="border-b border-border bg-surface/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-site items-center justify-between gap-4 px-6 py-4 md:px-10">
          <Wordmark />
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-subtle px-3.5 py-1.5 text-caption font-semibold text-foreground">
            <span aria-hidden="true" className="size-2 rounded-full bg-accent animate-pulse" />
            <span>Scheduled Maintenance</span>
          </div>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-site flex-1 items-center px-6 py-12 md:px-10 lg:py-16"
      >
        <div className="grid w-full items-center gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:gap-14">
          <section aria-labelledby="maintenance-heading">
            <Text
              as="p"
              size="eyebrow"
              className="inline-flex items-center gap-2 border-s-2 border-accent ps-3 font-semibold uppercase tracking-[0.16em] text-accent"
            >
              Platform Update in Progress
            </Text>

            <Heading
              id="maintenance-heading"
              level={1}
              size="display-1"
              className="mt-5 max-w-2xl text-balance"
            >
              Refining our digital laboratory &amp; storefront.
            </Heading>

            <Text size="body-lg" tone="muted" measure className="mt-5 leading-relaxed">
              The CERA Medical public website is temporarily offline while we deploy scheduled
              catalogue and platform improvements. Normal service will resume shortly.
            </Text>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-3 rounded-xl border border-primary bg-primary p-5 text-on-primary no-underline shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-on-primary/15 text-on-primary">
                    <Icon icon={MessageCircle} size="md" />
                  </span>
                  <div>
                    <span className="block text-body font-bold text-on-primary">
                      WhatsApp Support
                    </span>
                    <span className="mt-0.5 block text-caption text-on-primary/85">
                      +92 340 9052244 • Direct desk
                    </span>
                  </div>
                </div>
                <Icon
                  icon={ArrowUpRight}
                  size="sm"
                  className="mt-1 shrink-0 text-on-primary/80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>

              <a
                href="mailto:contact@ceramedical.org"
                className="group flex items-start justify-between gap-3 rounded-xl border border-border-control bg-surface p-5 text-foreground no-underline shadow-xs transition-colors hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-tint text-primary">
                    <Icon icon={Mail} size="md" />
                  </span>
                  <div>
                    <span className="block text-body font-bold text-foreground">Email Team</span>
                    <span className="mt-0.5 block text-caption text-muted">
                      contact@ceramedical.org
                    </span>
                  </div>
                </div>
                <Icon
                  icon={ArrowUpRight}
                  size="sm"
                  className="mt-1 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
            </div>

            <dl className="mt-8 grid grid-cols-1 gap-3 border-t border-border pt-6 sm:grid-cols-3">
              <div className="rounded-lg border border-border bg-surface/80 px-4 py-3">
                <dt className="text-caption text-muted">Public Website</dt>
                <dd className="mt-1 text-body-sm font-bold text-foreground">Updating Now</dd>
              </div>
              <div className="rounded-lg border border-border bg-surface/80 px-4 py-3">
                <dt className="text-caption text-muted">Lab &amp; Research Ops</dt>
                <dd className="mt-1 text-body-sm font-bold text-accent-hover">Active</dd>
              </div>
              <div className="rounded-lg border border-border bg-surface/80 px-4 py-3">
                <dt className="text-caption text-muted">Order &amp; Study Desk</dt>
                <dd className="mt-1 text-body-sm font-bold text-foreground">Reachable</dd>
              </div>
            </dl>
          </section>

          <aside className="relative">
            <div className="relative overflow-hidden rounded-2xl border border-border bg-navy-950 shadow-xl">
              <img
                src="/images/facility/confocal-stellaris.jpg"
                alt="CERA Medical confocal and biomedical research laboratory"
                className="aspect-[4/4.3] w-full object-cover opacity-90"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-navy-950 via-navy-950/45 to-transparent"
              />

              <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5">
                <span className="inline-flex items-center gap-2 rounded-full border border-on-primary/20 bg-navy-950/75 px-3 py-1 text-caption font-semibold text-on-primary backdrop-blur-sm">
                  <Icon icon={FlaskConical} size="sm" className="text-teal-300" />
                  PAF-IAST • Haripur
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-on-primary/20 bg-navy-950/75 px-3 py-1 text-caption font-semibold text-teal-300 backdrop-blur-sm">
                  <Icon icon={ShieldCheck} size="sm" />
                  Verified Core
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-6 text-on-primary sm:p-7">
                <Text size="h3" className="font-bold text-on-primary">
                  CERA Medical Laboratories
                </Text>
                <Text size="body-sm" className="mt-1.5 text-on-primary/85">
                  Biomedical R&amp;D, molecular formulations, and botanical wellness engineered
                  under documented SOPs.
                </Text>

                <ul className="mt-4 flex list-none flex-wrap gap-2 p-0">
                  {TRUST_TAGS.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-md border border-on-primary/20 bg-navy-950/70 px-2.5 py-1 text-caption font-semibold tracking-wider text-on-primary uppercase backdrop-blur-sm"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="border-t border-border bg-surface/80">
        <div className="mx-auto flex max-w-site flex-col items-center justify-between gap-2 px-6 py-4 text-center text-caption text-muted sm:flex-row md:px-10">
          <span>
            CERA Medical • Pak-Austria Fachhochschule (PAF-IAST), Mang, Khanpur Road, Haripur
          </span>
          <span>Thank you for your patience</span>
        </div>
      </footer>
    </div>
  );
}
