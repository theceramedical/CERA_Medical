import { Badge } from '@cera/ui/badge';
import { Icon } from '@cera/ui/icon';
import { IconDisc } from '@cera/ui/icon-disc';
import { Heading, Text } from '@cera/ui/typography';
import { Wordmark } from '@cera/ui/wordmark';
import { Mail, MessageCircle, Wrench } from 'lucide-react';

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

export default function MaintenancePage() {
  return (
    <main
      id="main"
      className="flex min-h-dvh flex-col items-center justify-center bg-surface-tint px-6 py-16 text-foreground md:px-10"
    >
      <div className="w-full max-w-2xl rounded-xl border border-border bg-surface p-8 text-center shadow-md sm:p-12">
        <div className="flex justify-center">
          <Wordmark />
        </div>

        <div className="mt-8 flex justify-center">
          <IconDisc tone="accent" size="lg">
            <Icon icon={Wrench} size="lg" />
          </IconDisc>
        </div>

        <div className="mt-6 flex justify-center">
          <Badge tone="info">Scheduled Maintenance</Badge>
        </div>

        <Heading level={1} size="h1" className="mt-4">
          We are currently updating the website
        </Heading>

        <Text size="body-lg" tone="muted" measure className="mx-auto mt-4">
          CERA Medical is undergoing scheduled maintenance to bring you an updated catalogue and
          improved online experience. We will be back online shortly.
        </Text>

        <div className="mt-8 rounded-lg border border-border bg-surface-subtle p-6 text-left">
          <Text size="body-sm" className="font-semibold text-foreground">
            Need to reach our team in the meantime?
          </Text>
          <Text size="body-sm" tone="muted" className="mt-1">
            Our laboratory and customer support team remains reachable by email and WhatsApp for
            research enquiries and order assistance.
          </Text>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <a
              href="mailto:contact@ceramedical.org"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border-control bg-surface px-4 py-2 text-body-sm font-semibold text-foreground no-underline transition-colors hover:bg-surface-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <Icon icon={Mail} size="sm" />
              contact@ceramedical.org
            </a>

            <a
              href={whatsappHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-body-sm font-semibold text-on-primary no-underline transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <Icon icon={MessageCircle} size="sm" />
              WhatsApp Support
            </a>
          </div>
        </div>

        <Text size="caption" tone="muted" className="mt-8">
          CERA Medical • Pak-Austria Fachhochschule (PAF-IAST), Haripur, Pakistan
        </Text>
      </div>
    </main>
  );
}
