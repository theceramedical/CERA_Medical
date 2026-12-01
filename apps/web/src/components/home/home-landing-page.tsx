import { Heading, Text } from '@cera/ui/typography';
import { ArrowRight } from 'lucide-react';

import { FacilityMedia } from '../facility-media.tsx';
import { AppButtonLink, AppLink } from '../link.tsx';
import { ProductRail } from '../products/storefront.tsx';

import { SukooonSectionHeader } from './sukooon-frontpage.client.tsx';

import type { CatalogProduct } from '../../content/products-catalog.ts';
import type { FeaturedProjectCard } from '../../lib/projects/getFeaturedProjects.ts';

export interface HomeLandingCopy {
  readonly hero: {
    readonly eyebrow: string;
    readonly headlinePrimary: string;
    readonly headlineAccent: string;
    readonly body: string;
    readonly primaryLabel: string;
    readonly primaryHref: string;
    readonly secondaryLabel: string;
    readonly secondaryHref: string;
  };
  readonly services: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly body: string;
    readonly groups: readonly {
      readonly number: string;
      readonly title: string;
      readonly description: string;
      readonly href: string;
      readonly imageUrl?: string;
      readonly imageAlt?: string;
      readonly chips: readonly { readonly label: string; readonly href: string }[];
    }[];
  };
  readonly projects: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly body: string;
    readonly viewAllLabel: string;
    readonly viewAllHref: string;
    readonly emptyText: string;
  };
  readonly products: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly body: string;
    readonly viewAllLabel: string;
    readonly viewAllHref: string;
    readonly priceLabel: string;
    readonly emptyText: string;
  };
  readonly howWeWork: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly body: string;
    readonly linkLabel: string;
    readonly href: string;
  };
  readonly cta: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly body: string;
    readonly label: string;
    readonly href: string;
  };
}

export const DEFAULT_HOME_LANDING_COPY: HomeLandingCopy = {
  hero: {
    eyebrow: 'Biomedical Research and Development',
    headlinePrimary: 'Research that moves',
    headlineAccent: 'health forward',
    body: 'CERA Medical is an SECP-registered biomedical research and development company based in Haripur, Pakistan. We carry out preclinical and molecular laboratory studies and analyse biomedical and metagenomic data through to publication-ready results.',
    primaryLabel: 'Explore Services',
    primaryHref: '/services',
    secondaryLabel: 'Make an Enquiry',
    secondaryHref: '/contact#contact-form',
  },
  services: {
    eyebrow: 'Research Divisions',
    heading: 'Our Services',
    body: '',
    groups: [
      {
        number: '01',
        title: 'Preclinical Studies',
        description:
          'Specialized animal models of disease, in vivo behavioural and drug testing in our Animal House, cell culture, and GPU simulations.',
        href: '/services/preclinical-studies',
        chips: [
          {
            label: 'In vivo rodent & mouse models',
            href: '/services/preclinical-studies#in-vivo-studies',
          },
          { label: 'In vitro cell assays', href: '/services/preclinical-studies#in-vitro-studies' },
          {
            label: 'In silico GPU dynamics',
            href: '/services/preclinical-studies#in-silico-studies',
          },
        ],
      },
      {
        number: '02',
        title: 'Molecular Research',
        description: 'Molecular, biochemical and histological analysis of research samples.',
        href: '/services/molecular-research',
        chips: [
          { label: 'PCR and RT-qPCR', href: '/services/molecular-research#pcr-and-rt-qpcr' },
          { label: 'ELISA', href: '/services/molecular-research#elisa' },
          { label: 'Western blot', href: '/services/molecular-research#western-blot' },
          { label: 'Sequencing', href: '/services/molecular-research#sequencing' },
          { label: 'Histopathology', href: '/services/molecular-research#histopathology' },
          {
            label: 'Immunohistochemistry',
            href: '/services/molecular-research#immunohistochemistry-and-immunofluorescence',
          },
        ],
      },
      {
        number: '03',
        title: 'Biomedical Data Analysis',
        description:
          'Metagenomic, health and omics data analysed through to publication-ready results.',
        href: '/services/biomedical-data-analysis',
        chips: [
          {
            label: 'Metagenomics',
            href: '/services/biomedical-data-analysis#metagenomics-and-microbiome-analysis',
          },
          {
            label: 'Health and clinical data',
            href: '/services/biomedical-data-analysis#health-and-clinical-data-analysis',
          },
          {
            label: 'Omics data',
            href: '/services/biomedical-data-analysis#omics-and-genomic-data-analysis',
          },
          {
            label: 'Evidence synthesis and reports',
            href: '/services/biomedical-data-analysis#evidence-synthesis-and-reports',
          },
        ],
      },
    ],
  },
  projects: {
    eyebrow: 'Research in practice',
    heading: 'Our Projects',
    body: 'Studies running in our laboratories and analyses we have completed.',
    viewAllLabel: 'View all projects',
    viewAllHref: '/projects',
    emptyText: 'Project features will appear here when published.',
  },
  products: {
    eyebrow: 'Research-use products',
    heading: 'Popular & Trending',
    body: 'Browse CERA Medical research reagents, kits and supplies.',
    viewAllLabel: 'View catalogue',
    viewAllHref: '/products',
    priceLabel: 'Price on enquiry',
    emptyText: 'View the catalogue for currently listed research products.',
  },
  howWeWork: {
    eyebrow: 'Methodology & Ethics',
    heading: 'How we work',
    body: 'Every project starts with a written scope and protocol and ends with documented results and revision rounds.',
    linkLabel: 'See how we work',
    href: '/methodology',
  },
  cta: {
    eyebrow: 'Contact CERA Medical',
    heading: 'Ready to discuss your study?',
    body: 'Tell us about your samples, compounds or data. We reply within three working days.',
    label: 'Make an Enquiry',
    href: '/contact#contact-form',
  },
};

export function HomeLandingPage({
  projects,
  products,
  copy = DEFAULT_HOME_LANDING_COPY,
}: {
  readonly projects: readonly FeaturedProjectCard[];
  readonly products: readonly CatalogProduct[];
  readonly copy?: HomeLandingCopy;
}) {
  return (
    <>
      <section aria-labelledby="home-heading" className="bg-surface-subtle px-5 py-12 sm:py-16">
        <div className="mx-auto grid max-w-site items-center gap-8 lg:grid-cols-2">
          <div>
            <p className="text-caption font-bold uppercase tracking-widest text-accent-hover">
              {copy.hero.eyebrow}
            </p>
            <Heading
              level={1}
              id="home-heading"
              size="display-1"
              className="mt-3 max-w-[22ch] text-balance"
            >
              {copy.hero.headlinePrimary}{' '}
              <span className="text-primary">{copy.hero.headlineAccent}</span>
            </Heading>
            <Text className="mt-4 max-w-2xl">{copy.hero.body}</Text>
            <div className="mt-5 flex flex-wrap gap-4">
              <AppButtonLink href="#products-heading" variant="primary">
                Explore products
              </AppButtonLink>
              <AppButtonLink href="/contact#contact-form" variant="outline">
                Make an Enquiry
              </AppButtonLink>
            </div>
          </div>
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl">
            <FacilityMedia
              src="/images/facility/confocal-stellaris.jpg"
              alt="Leica STELLARIS 8 confocal microscope on the CERA laboratory bench."
              priority
              className="object-cover"
            />
          </div>
        </div>
      </section>
      <ProductRail
        products={products}
        heading={copy.products.heading}
        description={copy.products.body}
      />
      <section
        aria-labelledby="projects-heading"
        className="border-y border-border bg-surface-subtle py-12 sm:py-16"
      >
        <div className="mx-auto max-w-site px-4 sm:px-6 md:px-10">
          <SukooonSectionHeader
            id="projects-heading"
            heading={copy.projects.heading}
            subheading={copy.projects.body}
            sticker="Active"
            action={
              <AppLink
                href={copy.projects.viewAllHref}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border-control bg-surface px-5 py-2 text-caption font-extrabold text-primary uppercase no-underline shadow-2xs transition-colors hover:bg-surface-tint"
              >
                {copy.projects.viewAllLabel}
                <ArrowRight size={15} aria-hidden="true" />
              </AppLink>
            }
          />
          {projects.length > 0 ? (
            <ul className="mt-8 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {projects.slice(0, 3).map((project) => (
                <li
                  key={project.id}
                  className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-all hover:-translate-y-1 hover:border-primary"
                >
                  {project.imageUrl ? (
                    <div className="relative aspect-[16/10] overflow-hidden bg-surface-subtle">
                      <FacilityMedia
                        src={project.imageUrl}
                        alt={project.imageAlt ?? ''}
                        className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                      />
                      <span className="absolute bottom-0 left-0 rounded-tr-xl bg-accent-fill px-3 py-1.5 text-[0.65rem] font-extrabold tracking-wider text-on-accent uppercase">
                        {project.status ?? 'Active Study'}
                      </span>
                    </div>
                  ) : null}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-caption">
                      <span className="font-bold text-warning-700">★★★★★</span>
                      {project.category ? (
                        <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[0.68rem] font-extrabold text-accent-hover">
                          {project.category}
                        </span>
                      ) : null}
                    </div>
                    <Heading level={3} size="h4" className="mt-2.5 text-balance tracking-tight">
                      {project.title}
                    </Heading>
                    <Text
                      size="body-sm"
                      tone="muted"
                      className="mt-2 flex-1 line-clamp-3 leading-relaxed"
                    >
                      {project.summary}
                    </Text>
                    <AppLink
                      href={project.href}
                      aria-label={`View project: ${project.title}`}
                      className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-caption font-extrabold tracking-wider text-on-primary uppercase no-underline transition-colors hover:bg-primary-hover"
                    >
                      View Study Details
                      <ArrowRight size={14} aria-hidden="true" />
                    </AppLink>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-9 border border-border bg-surface px-5 py-6 text-body-sm text-muted">
              {copy.projects.emptyText}
            </p>
          )}
        </div>
      </section>

      <section
        aria-labelledby="working-heading"
        className="border-t border-border bg-surface-subtle py-12 sm:py-16"
      >
        <div className="mx-auto max-w-site px-4 sm:px-6 md:px-10">
          <SukooonSectionHeader
            id="working-heading"
            heading={copy.howWeWork.heading}
            subheading={copy.howWeWork.body}
            sticker="SOPs"
          />
          <div className="mt-6 grid items-center gap-8 rounded-2xl border border-border bg-surface p-6 shadow-xs md:grid-cols-2 md:gap-12 sm:p-8">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface-subtle">
              <FacilityMedia
                src="/images/facility/methods-documentation.jpg"
                alt="Camera, scale card and labelled tubes used to document laboratory methods."
              />
              <div className="absolute bottom-0 left-0 rounded-tr-xl bg-accent-fill px-4 py-2 text-caption font-extrabold text-on-accent uppercase">
                Documented methods. Clear deliverables.
              </div>
            </div>
            <div className="min-w-0 space-y-4">
              <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-caption font-extrabold text-accent-hover uppercase">
                {copy.howWeWork.eyebrow}
              </span>
              <p className="text-h3 font-extrabold text-foreground">
                5-Stage Laboratory &amp; Data Protocol Guarantee
              </p>
              <Text size="body" tone="muted" className="leading-relaxed">
                {copy.howWeWork.body}
              </Text>
              <AppButtonLink
                href={copy.howWeWork.href}
                variant="primary"
                className="w-full justify-center sm:w-auto"
                iconEnd={<ArrowRight size={16} aria-hidden="true" />}
              >
                {copy.howWeWork.linkLabel}
              </AppButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="contact-cta-heading"
        className="relative isolate overflow-hidden bg-primary-950 py-14 text-on-primary sm:py-18"
      >
        <div className="mx-auto grid max-w-site items-center gap-8 px-4 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto] md:gap-16 md:px-10">
          <div className="max-w-3xl">
            <span className="inline-block rounded-full bg-accent-fill px-3.5 py-1 text-caption font-extrabold tracking-wider text-on-accent uppercase">
              {copy.cta.eyebrow}
            </span>
            <Heading
              id="contact-cta-heading"
              level={2}
              size="display-1"
              className="mt-4 max-w-[20ch] text-balance tracking-tight text-on-primary"
            >
              {copy.cta.heading}
            </Heading>
            <Text size="body-lg" className="mt-4 max-w-xl leading-relaxed text-on-primary/85">
              {copy.cta.body}
            </Text>
          </div>
          <AppButtonLink
            href={copy.cta.href}
            variant="on-dark"
            size="lg"
            className="w-full sm:w-auto justify-center"
            iconEnd={<ArrowRight size={17} aria-hidden="true" />}
          >
            {copy.cta.label}
          </AppButtonLink>
        </div>
      </section>
    </>
  );
}
