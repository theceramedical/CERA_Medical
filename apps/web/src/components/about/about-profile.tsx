import { Heading, Text } from '@cera/ui/typography';

import type { ContentDocument } from '@cera/contracts';

import {
  SukooonBottomSignatureAndFloatingCta,
  SukooonQualityStandardsStrip,
  SukooonSectionHeader,
} from '../home/sukooon-frontpage.client.tsx';
import { AppButtonLink, AppLink } from '../link.tsx';
import { TeamSection } from '../team-section.tsx';

/**
 * Team names and roles are supplied in the current client company document. Keep this list limited
 * to those four profiles; older team records are not part of the approved site copy.
 */
export interface ConfirmedTeamMember {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly designation?: string;
  readonly photo: {
    readonly url: string;
    readonly alt: string;
  };
  readonly biography?: string;
  readonly links?: readonly {
    readonly label: string;
    readonly url: string;
  }[];
}

export const CONFIRMED_TEAM_MEMBERS: readonly ConfirmedTeamMember[] = [
  {
    id: 'muhammad-imran-khan',
    name: 'Dr. Muhammad Imran Khan',
    role: 'PI, Head Drug Testing',
    designation: 'Assistant Professor, Department of Biomedical Sciences, PAF-IAST',
    photo: {
      url: '/images/team/muhammad-imran-khan.jpg',
      alt: 'Dr. Muhammad Imran Khan',
    },
    links: [],
  },
  {
    id: 'fazal-wahab',
    name: 'Dr. Fazal Wahab',
    role: 'Lead Animal Studies',
    designation: 'Associate Professor',
    photo: {
      url: '/images/team/fazal-wahab.jpg',
      alt: 'Dr. Fazal Wahab',
    },
    links: [],
  },
  {
    id: 'waqar-khalid-saeed',
    name: 'Dr. Waqar Khalid Saeed',
    role: 'Lead Disease Modeling and Clinical Studies',
    designation: 'Assistant Professor',
    photo: {
      url: '/images/team/waqar-khalid-saeed.jpg',
      alt: 'Dr. Waqar Khalid Saeed',
    },
    links: [],
  },
  {
    id: 'habab-ali-ahmad',
    name: 'Habab Ali Ahmad',
    role: 'Community Lead /Research Scientist',
    photo: {
      url: '/images/team/habab-ali-ahmad.jpg',
      alt: 'Habab Ali Ahmad',
    },
    links: [],
  },
];

export const ABOUT_TEAM_PROFILE_DESIGN = CONFIRMED_TEAM_MEMBERS.map((m) => ({
  name: m.name,
  requiresConfirmation: false,
}));

/** These profiles are supplied by the current company document. */
export const ABOUT_TEAM_PROFILES_REQUIRING_CONFIRMATION = new Set<string>();

const FACILITIES = [
  'Animal House',
  'Cell Culture Lab',
  'Genomics Lab with Sanger sequencing',
  'Histopathology Lab',
  'Microscopy Lab',
] as const;

const REASONS = [
  {
    title: 'Expert team',
    body: 'PhD-level researchers and bioinformaticians with active biomedical research backgrounds.',
  },
  {
    title: 'Validated pipelines',
    body: 'Established tools in reproducible, fully documented workflows.',
  },
  {
    title: 'Strict confidentiality',
    body: 'All data handled securely; a non-disclosure agreement is available on request.',
  },
  {
    title: 'Publication-ready output',
    body: 'Figures, methods text and reports suitable for direct use in a manuscript.',
  },
  {
    title: 'Transparent process',
    body: 'Regular updates, with full data ownership retained by the client.',
  },
  {
    title: 'Revision rounds included',
    body: 'Outputs are revised until they meet your research requirements.',
  },
] as const;

export function AboutProfile({ teamDocument }: { readonly teamDocument?: ContentDocument }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-site items-center gap-2 px-6 py-3 text-caption text-muted md:px-10">
          <AppLink href="/">Home</AppLink>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-semibold text-foreground">
            About CERA Medical
          </span>
        </div>
      </nav>

      <section className="relative isolate overflow-hidden border-b border-border bg-gradient-to-br from-surface-tint via-surface to-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 -z-10 size-80 rounded-full border border-primary/10 sm:size-[26rem]"
        />
        <div className="mx-auto max-w-site px-6 py-10 md:px-10 sm:py-14 lg:py-20">
          <Text
            size="eyebrow"
            className="border-s-2 border-accent ps-3 font-semibold tracking-[0.16em] text-accent uppercase"
          >
            About CERA Medical
          </Text>
          <Heading
            level={1}
            size="display-1"
            className="mt-4 max-w-4xl text-balance tracking-tight"
          >
            About CERA Medical
          </Heading>
          <Text size="body-lg" tone="muted" measure className="mt-5 max-w-3xl leading-relaxed">
            CERA Medical is an SECP-registered biomedical research and development company based at
            the Pak-Austria Fachhochschule: Institute of Applied Sciences and Technology (PAF-IAST),
            Haripur, Pakistan. We test candidate treatments in animal models, in cells and by
            computer simulation, run the molecular laboratory work that supports those studies, and
            analyse metagenomic, omics and health data through to publication-ready results.
          </Text>
        </div>
      </section>

      <section
        aria-labelledby="mission-heading"
        className="border-b border-border bg-surface py-12 md:py-16"
      >
        <div className="mx-auto grid max-w-site gap-8 px-6 md:grid-cols-2 md:px-10">
          <article className="border-s-2 border-primary ps-5">
            <Heading id="mission-heading" level={2} size="h3">
              Mission
            </Heading>
            <Text size="body-lg" tone="muted" className="mt-3">
              To provide rigorous preclinical, molecular and data analysis services that help
              researchers move candidate treatments and health findings closer to practical use.
            </Text>
          </article>
          <article className="border-s-2 border-accent ps-5">
            <Heading level={2} size="h3">
              Vision
            </Heading>
            <Text size="body-lg" tone="muted" className="mt-3">
              To be a trusted research partner for universities, industry and health organisations
              in Pakistan and abroad.
            </Text>
          </article>
        </div>
      </section>

      <TeamSection document={teamDocument} />

      <section
        aria-labelledby="facilities-heading"
        className="border-b border-border bg-surface-tint-2 py-12 md:py-16"
      >
        <div className="mx-auto max-w-site px-4 sm:px-6 md:px-10">
          <Heading id="facilities-heading" level={2} size="h2">
            Facilities
          </Heading>
          <div className="mt-7 grid gap-8 md:grid-cols-2">
            <div>
              <Heading level={3} size="h4">
                Our labs
              </Heading>
              <ul className="mt-4 grid list-none gap-2 p-0 sm:grid-cols-2">
                {FACILITIES.map((item) => (
                  <li key={item} className="border border-border bg-surface px-4 py-3 text-body-sm">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="border border-border bg-surface p-5 sm:p-6">
              <Heading level={3} size="h4">
                Computational infrastructure
              </Heading>
              <Text tone="muted" className="mt-3">
                NVIDIA Tesla V100 GPU and Intel Xeon Gold processor, used for molecular dynamics
                simulation, sequencing data analysis and other compute-intensive work.
              </Text>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="collaborators-heading"
        className="border-b border-border bg-surface py-12 md:py-16"
      >
        <div className="mx-auto max-w-site px-4 sm:px-6 md:px-10">
          <div className="max-w-3xl">
            <Text size="eyebrow" className="font-semibold tracking-[0.15em] text-accent uppercase">
              Collaborations & Alliances
            </Text>
            <Heading id="collaborators-heading" level={2} size="h2" className="mt-2">
              Institutional Partners
            </Heading>
            <Text size="body-lg" tone="muted" className="mt-3">
              CERA Medical works in close partnership with veterinary healthcare providers,
              pharmaceutical innovators, and public-sector science and technology directorates.
            </Text>
          </div>

          <div className="mt-8 grid gap-4 sm:gap-6 sm:grid-cols-3">
            <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-surface-subtle p-6 text-center">
              <div className="flex h-20 w-full items-center justify-center overflow-hidden">
                <img
                  src="/images/partners/vet-tec.jpg"
                  alt="Vet Tec Health Care Logo"
                  className="max-h-16 w-auto object-contain"
                  loading="lazy"
                />
              </div>
              <Heading level={3} size="h4" className="mt-4">
                Vet Tec Health Care
              </Heading>
              <Text size="caption" tone="muted" className="mt-1">
                Veterinary Healthcare & Preclinical In Vivo Partner
              </Text>
            </div>

            <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-surface-subtle p-6 text-center">
              <div className="flex h-20 w-full items-center justify-center overflow-hidden">
                <img
                  src="/images/partners/sequel-pharma.png"
                  alt="Sequel Pharma Logo"
                  className="max-h-16 w-auto object-contain"
                  loading="lazy"
                />
              </div>
              <Heading level={3} size="h4" className="mt-4">
                Sequel Pharma
              </Heading>
              <Text size="caption" tone="muted" className="mt-1">
                Pharmaceutical Research & Formulation Collaborator
              </Text>
            </div>

            <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-surface-subtle p-6 text-center">
              <div className="flex h-20 w-full items-center justify-center overflow-hidden">
                <img
                  src="/images/partners/dost-kp.png"
                  alt="Directorate General of Science and Technology KP Logo"
                  className="max-h-16 w-auto object-contain"
                  loading="lazy"
                />
              </div>
              <Heading level={3} size="h4" className="mt-4">
                DG Science & Technology KP
              </Heading>
              <Text size="caption" tone="muted" className="mt-1">
                Government of Khyber Pakhtunkhwa Scientific Directorate
              </Text>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="why-heading"
        className="border-b border-border bg-surface-tint py-12 md:py-16"
      >
        <div className="mx-auto max-w-site px-4 sm:px-6 md:px-10">
          <Heading id="why-heading" level={2} size="h2">
            Why CERA Medical
          </Heading>
          <ul className="mt-8 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {REASONS.map((reason) => (
              <li key={reason.title} className="border-t-2 border-primary bg-surface-subtle p-5">
                <Heading level={3} size="h4">
                  {reason.title}
                </Heading>
                <Text size="body-sm" tone="muted" className="mt-2">
                  {reason.body}
                </Text>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Sukooon Founder & Scientific Director Note + Accreditations */}
      <section className="border-b border-border bg-surface py-12 md:py-16">
        <div className="mx-auto max-w-site px-4 sm:px-6 md:px-10">
          <SukooonSectionHeader
            id="founder-note-heading"
            heading="A Note From Our Scientific Leadership"
            subheading="From Botanical Wellness Formulations to High-Throughput Preclinical & Molecular Research"
            sticker="Lead"
          />
          <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-surface-subtle p-6 shadow-xs sm:p-8">
            <p className="text-body-lg italic leading-relaxed text-copy">
              “At CERA Medical, we bridge traditional botanical wellness with rigorous biomedical
              verification. Every natural oil blend, molecular master mix, and preclinical study is
              governed by written protocols, analytical balance precision, and institutional ethics
              at PAF-IAST Haripur.”
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <div>
                <p className="text-body-sm font-extrabold text-foreground">
                  Dr. Muhammad Imran Khan &amp; CERA Principal Investigators
                </p>
                <p className="text-caption text-muted">
                  Department of Biomedical Sciences, PAF-IAST • Haripur, Pakistan
                </p>
              </div>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-caption font-bold text-accent-hover">
                SECP &amp; IAEC Accredited
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Sukooon Quality Standards Carousel Strip */}
      <SukooonQualityStandardsStrip />

      {/* Sukooon Join Our Community CTA */}
      <section className="bg-primary-950 py-14 text-center text-on-primary">
        <div className="mx-auto max-w-site px-4 sm:px-6 md:px-10">
          <Heading level={2} size="h2" className="text-on-primary">
            Join Our Wellness &amp; Research Community
          </Heading>
          <Text size="body-lg" className="mx-auto mt-3 max-w-2xl text-on-primary/85">
            Partner with a team committed to natural wellness, reproducible laboratory quality, and
            publication-ready biomedical science across Pakistan and beyond.
          </Text>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <AppButtonLink href="/products" variant="on-dark" size="md">
              Explore Products &amp; Bundles
            </AppButtonLink>
            <AppButtonLink href="/contact#contact-form" variant="accent" size="md">
              Contact Our Lab Team
            </AppButtonLink>
          </div>
        </div>
      </section>

      <SukooonBottomSignatureAndFloatingCta hideBanner />
    </>
  );
}
