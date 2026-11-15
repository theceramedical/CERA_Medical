import { Heading, Text } from '@cera/ui/typography';
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  Cpu,
  Dna,
  Microscope,
  ShieldCheck,
} from 'lucide-react';

import type { PublicProduct } from '@cera/contracts/projections';

import { FacilityMedia } from '../facility-media.tsx';
import { LabMouseIcon } from '../icons/lab-mouse-icon.tsx';
import { AppButtonLink, AppLink } from '../link.tsx';

import { ServiceExplorer } from './service-explorer.tsx';

import type { FeaturedProjectCard } from '../../lib/projects/getFeaturedProjects.ts';
import type { ReactNode } from 'react';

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
    heading: 'Research Products',
    body: 'Research-use reagents, kits and cell preparations. Price on enquiry.',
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
  readonly products: readonly PublicProduct[];
  readonly copy?: HomeLandingCopy;
}) {
  const homeProducts = products
    .filter(
      (product) =>
        !product.sku.toUpperCase().startsWith('CERA-WELL-') &&
        product.sku.toUpperCase() !== 'CERA-GLIO-01' &&
        !product.title.toLowerCase().includes('authenticated human glioblastoma'),
    )
    .slice(0, 3);

  return (
    <>
      <section
        aria-labelledby="home-heading"
        className="relative isolate overflow-hidden border-b border-border bg-gradient-to-br from-surface-tint via-surface to-surface-tint-2"
      >
        <div className="relative mx-auto grid max-w-site items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 md:px-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(20rem,0.9fr)] lg:gap-16 lg:py-20">
          <div className="relative z-10 min-w-0 max-w-3xl">
            {/* Live Vivarium & Ethics Status Bar */}
            <div className="hidden">
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex size-2.5 rounded-full bg-accent" />
              </span>
              <span className="text-primary font-bold">SPF Rodent Vivarium (Mus musculus)</span>
              <span className="text-muted">•</span>
              <span className="text-accent font-semibold">Institutional Ethics (IAEC)</span>
              <span className="text-muted">•</span>
              <span className="text-muted">SECP Registered</span>
            </div>

            <p className="mb-4 border-s-2 border-accent ps-3 text-caption font-semibold uppercase tracking-[0.16em] text-accent-hover">
              {copy.hero.eyebrow}
            </p>
            <Heading
              id="home-heading"
              level={1}
              size="display-1"
              className="max-w-[18ch] text-balance text-[clamp(2.25rem,4.2vw,4rem)] font-semibold leading-[1.08] tracking-[-0.04em]"
            >
              {copy.hero.headlinePrimary}{' '}
              <span className="text-primary">{copy.hero.headlineAccent}</span>
            </Heading>

            <Text size="body-lg" tone="muted" measure className="mt-6 max-w-xl leading-relaxed">
              {copy.hero.body}
            </Text>

            {/* Action buttons with touching laboratory research mouse badge */}
            <div className="mt-8 flex flex-col gap-4">
              <div className="hidden">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary">
                  <LabMouseIcon size={15} />
                </span>
                <span className="text-caption font-semibold tracking-tight text-foreground">
                  In Vivo Animal Models & Mus Musculus Research Facility
                </span>
                <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[0.65rem] font-bold text-accent uppercase">
                  Animal House
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <AppButtonLink
                  href={copy.hero.primaryHref}
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto justify-center"
                  iconEnd={<ArrowRight size={17} aria-hidden="true" />}
                >
                  {copy.hero.primaryLabel}
                </AppButtonLink>
                <AppButtonLink
                  href={copy.hero.secondaryHref}
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto justify-center"
                  iconEnd={<ArrowRight size={16} aria-hidden="true" />}
                >
                  {copy.hero.secondaryLabel}
                </AppButtonLink>
              </div>

              <p className="text-caption font-medium text-muted">
                Haripur, Pakistan <span className="mx-2 text-border">/</span> Biomedical research
                &amp; development
              </p>

              {/* Research Model Focus Navigator Inspired by Charles River & JAX */}
              <div className="hidden">
                <span className="text-[0.72rem] font-bold tracking-wider text-muted uppercase">
                  Focus Models:
                </span>
                <AppLink
                  href="/projects#methamphetamine-induced-neurotoxicity"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-[0.75rem] font-semibold text-foreground no-underline transition-colors hover:border-primary hover:bg-primary-50 hover:text-primary"
                >
                  <LabMouseIcon size={13} className="text-primary" />
                  Methamphetamine Neurotoxicity (Mouse Model)
                </AppLink>
                <AppLink
                  href="/projects#morphine-dependence"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-[0.75rem] font-semibold text-foreground no-underline transition-colors hover:border-primary hover:bg-primary-50 hover:text-primary"
                >
                  <LabMouseIcon size={13} className="text-primary" />
                  Morphine Dependence & Withdrawal
                </AppLink>
                <AppLink
                  href="/projects#social-isolation-stress"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-[0.75rem] font-semibold text-foreground no-underline transition-colors hover:border-primary hover:bg-primary-50 hover:text-primary"
                >
                  <LabMouseIcon size={13} className="text-primary" />
                  Social Isolation Stress
                </AppLink>
                <AppLink
                  href="/projects#natural-products-in-glioblastoma"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-[0.75rem] font-semibold text-foreground no-underline transition-colors hover:border-primary hover:bg-primary-50 hover:text-primary"
                >
                  <Dna size={13} className="text-accent" />
                  Glioblastoma Therapeutics
                </AppLink>
              </div>
            </div>

            {/* 4 Pillars research capability strip */}
            <div className="hidden">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-primary/20 bg-primary-50 text-primary">
                  <LabMouseIcon size={17} />
                </span>
                <div className="min-w-0">
                  <div className="text-caption font-semibold text-foreground">In Vivo Models</div>
                  <div className="truncate text-[0.72rem] text-muted">Mice & Rodents</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-primary/20 bg-primary-50 text-primary">
                  <Microscope size={17} />
                </span>
                <div className="min-w-0">
                  <div className="text-caption font-semibold text-foreground">Molecular Lab</div>
                  <div className="truncate text-[0.72rem] text-muted">Sanger & RT-qPCR</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-primary/20 bg-primary-50 text-primary">
                  <Cpu size={17} />
                </span>
                <div className="min-w-0">
                  <div className="text-caption font-semibold text-foreground">Tesla V100 GPU</div>
                  <div className="truncate text-[0.72rem] text-muted">In Silico Dynamics</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-primary/20 bg-primary-50 text-primary">
                  <Building2 size={17} />
                </span>
                <div className="min-w-0">
                  <div className="text-caption font-semibold text-foreground">SECP Registered</div>
                  <div className="truncate text-[0.72rem] text-muted">PAF-IAST Haripur</div>
                </div>
              </div>
            </div>
          </div>

          {/* High-Impact Interactive Vivarium & Research Core Dashboard */}
          <div className="relative hidden min-w-0 lg:block">
            <div className="relative aspect-[4/4.5] max-h-[34rem] overflow-hidden rounded-tl-[4rem] rounded-br-[4rem] border border-border bg-surface-subtle">
              <FacilityMedia
                src="/images/facility/confocal-stellaris.jpg"
                alt="Leica STELLARIS 8 confocal microscope on the CERA laboratory bench."
                priority
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary-950/80 via-primary-950/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-on-primary sm:p-8">
                <p className="text-caption font-semibold uppercase tracking-[0.18em] text-on-primary/75">
                  Research in practice
                </p>
                <p className="mt-2 text-xl font-semibold leading-snug sm:text-2xl">
                  CERA Medical laboratories
                </p>
                <p className="mt-2 text-body-sm text-on-primary/80">Haripur, Pakistan</p>
              </div>
            </div>
          </div>

          <div className="hidden">
            {/* Console Header */}
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-on-primary">
                  <LabMouseIcon size={18} />
                </div>
                <div>
                  <div className="text-caption font-bold tracking-tight text-foreground">
                    CERA Vivarium & Research Core
                  </div>
                  <div className="text-[0.68rem] text-muted">Haripur, Pakistan • PAF-IAST</div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary-50 px-2.5 py-0.5 text-[0.68rem] font-bold text-primary">
                <span className="size-1.5 rounded-full bg-accent" />
                Active Facilities
              </span>
            </div>

            {/* 3 Core Facilities Live Blocks */}
            <div className="mt-4 space-y-3">
              {/* Block 1: In Vivo Mus musculus Animal House */}
              <div className="rounded-xl border border-primary/20 bg-surface-subtle p-3.5 transition-all hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-md bg-primary-50 text-primary">
                      <LabMouseIcon size={16} />
                    </span>
                    <span className="text-caption font-bold text-foreground">
                      In Vivo Vivarium & Rodent Facility
                    </span>
                  </div>
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[0.65rem] font-bold text-primary">
                    Mus musculus
                  </span>
                </div>
                <p className="mt-2 text-[0.75rem] text-copy">
                  SPF rodent barrier housing, open field & elevated plus maze behavioural tracking,
                  morphine & methamphetamine drug dependence models.
                </p>
                <div className="mt-2.5 flex items-center gap-3 border-t border-border/60 pt-2 text-[0.7rem] font-medium text-muted">
                  <span className="flex items-center gap-1 text-primary">
                    <CheckCircle2 size={12} /> IAEC Ethics Approved
                  </span>
                  <span>•</span>
                  <span>Written protocols</span>
                </div>
              </div>

              {/* Block 2: Molecular Core */}
              <div className="rounded-xl border border-border bg-surface-subtle p-3.5 transition-all hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-md bg-teal-50 text-accent">
                      <Microscope size={16} />
                    </span>
                    <span className="text-caption font-bold text-foreground">
                      Genomics & Histology Core
                    </span>
                  </div>
                  <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[0.65rem] font-bold text-accent">
                    Molecular laboratory
                  </span>
                </div>
                <p className="mt-2 text-[0.75rem] text-copy">
                  Sanger sequencing, RT-qPCR gene expression, H&E & Nissl staining, Western blot,
                  and immunohistochemistry in PAF-IAST laboratories.
                </p>
                <div className="mt-2.5 flex items-center gap-3 border-t border-border/60 pt-2 text-[0.7rem] font-medium text-muted">
                  <span className="flex items-center gap-1 text-accent">
                    <Activity size={12} /> High-Throughput
                  </span>
                  <span>•</span>
                  <span>Validated Assays</span>
                </div>
              </div>

              {/* Block 3: Tesla V100 GPU Core */}
              <div className="rounded-xl border border-border bg-surface-subtle p-3.5 transition-all hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-md bg-primary-50 text-primary">
                      <Cpu size={16} />
                    </span>
                    <span className="text-caption font-bold text-foreground">
                      NVIDIA Tesla V100 Compute
                    </span>
                  </div>
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[0.65rem] font-bold text-primary">
                    In Silico
                  </span>
                </div>
                <p className="mt-2 text-[0.75rem] text-copy">
                  Molecular docking, molecular dynamics simulations, and systematic evidence
                  evidence reviews.
                </p>
                <div className="mt-2.5 flex items-center gap-3 border-t border-border/60 pt-2 text-[0.7rem] font-medium text-muted">
                  <span className="flex items-center gap-1 text-primary">
                    <CheckCircle2 size={12} /> Publication-Ready
                  </span>
                  <span>•</span>
                  <span>3-Week Delivery</span>
                </div>
              </div>
            </div>

            {/* Bottom Guarantee Banner */}
            <div className="mt-4 flex flex-col sm:flex-row gap-2 sm:items-center justify-between rounded-lg bg-surface-tint p-3 text-[0.72rem]">
              <span className="flex items-center gap-1.5 font-semibold text-foreground">
                <ShieldCheck size={15} className="text-primary" />
                SECP Registered & Documented Methods
              </span>
              <AppLink
                href="/methodology"
                className="font-semibold text-primary no-underline hover:underline"
              >
                Our 5-Stage Methodology →
              </AppLink>
            </div>
          </div>
        </div>
        <nav aria-label="Explore this page" className="border-t border-border bg-surface/70">
          <div className="mx-auto grid max-w-site grid-cols-2 px-4 sm:grid-cols-4 sm:px-6 md:px-10">
            {[
              { label: 'Services', href: '#services-heading' },
              { label: 'Projects', href: '#projects-heading' },
              { label: 'Products', href: '#products-heading' },
              { label: 'How we work', href: '#working-heading' },
            ].map((item, index) => (
              <a
                key={item.href}
                href={item.href}
                className="group flex min-h-16 items-center gap-3 px-3 text-body-sm font-semibold text-primary no-underline transition-colors hover:bg-surface-tint focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-focus sm:min-h-20 sm:px-5"
              >
                <span aria-hidden="true" className="font-mono text-caption font-normal text-muted">
                  0{index + 1}
                </span>
                {item.label}
                <ArrowRight
                  size={15}
                  aria-hidden="true"
                  className="ml-auto rotate-90 transition-transform motion-safe:group-hover:translate-y-1"
                />
              </a>
            ))}
          </div>
        </nav>
      </section>

      <section aria-labelledby="services-heading" className="bg-surface py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-site px-4 sm:px-6 md:px-10">
          <SectionIntro
            eyebrow={copy.services.eyebrow}
            title={copy.services.heading}
            id="services-heading"
          >
            {copy.services.body}
          </SectionIntro>
          <ServiceExplorer groups={copy.services.groups} />
        </div>
      </section>

      <section
        aria-labelledby="projects-heading"
        className="border-y border-border bg-surface-tint-2 py-14 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-site px-4 sm:px-6 md:px-10">
          <SectionIntro
            eyebrow={copy.projects.eyebrow}
            title={copy.projects.heading}
            id="projects-heading"
            action={
              <AppLink
                href={copy.projects.viewAllHref}
                className="inline-flex min-h-11 items-center gap-2 font-semibold no-underline"
              >
                {copy.projects.viewAllLabel}
                <ArrowRight size={16} aria-hidden="true" />
              </AppLink>
            }
          >
            {copy.projects.body}
          </SectionIntro>
          {projects.length > 0 ? (
            <ul className="mt-10 grid list-none gap-5 p-0 lg:grid-cols-2">
              {projects.slice(0, 3).map((project, index) => (
                <li
                  key={project.id}
                  className={`group flex min-w-0 flex-col overflow-hidden rounded-xl border border-border transition-colors hover:border-primary/50 ${index === 0 ? 'bg-primary-950 lg:row-span-2' : 'bg-surface'}`}
                >
                  {project.imageUrl ? (
                    <div className="relative aspect-[16/9] overflow-hidden bg-surface-subtle">
                      <FacilityMedia
                        src={project.imageUrl}
                        alt={project.imageAlt ?? ''}
                        className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div
                      aria-hidden="true"
                      className={`flex items-center justify-between border-b px-6 py-5 ${index === 0 ? 'border-on-primary/15 bg-primary-950 text-on-primary' : 'border-border bg-surface-subtle text-primary'}`}
                    >
                      <span
                        className={`font-wordmark font-semibold tracking-tight ${index === 0 ? 'text-6xl text-on-primary/70' : 'text-3xl text-primary/70'}`}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="text-caption font-medium uppercase tracking-[0.15em]">
                        {index === 0 ? 'Featured research' : 'Research project'}
                      </span>
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5 sm:p-7">
                    <div className="flex flex-wrap gap-2">
                      {project.category ? (
                        <span
                          className={`text-caption font-semibold ${index === 0 ? 'text-primary-200' : 'text-accent-hover'}`}
                        >
                          {project.category}
                        </span>
                      ) : null}
                      {project.status ? (
                        <span
                          className={`rounded-sm border px-2 py-0.5 text-caption ${index === 0 ? 'border-on-primary/30 text-on-primary/85' : 'border-border text-muted'}`}
                        >
                          {project.status}
                        </span>
                      ) : null}
                      {project.category === 'Preclinical Studies' ||
                      project.title.toLowerCase().includes('neurotoxicity') ||
                      project.title.toLowerCase().includes('morphine') ||
                      project.title.toLowerCase().includes('stress') ||
                      project.title.toLowerCase().includes('nicotine') ||
                      project.title.toLowerCase().includes('gut-induced') ? (
                        <span className="inline-flex items-center gap-1 rounded-sm border border-primary/20 bg-primary-50 px-2 py-0.5 text-caption font-semibold text-primary">
                          <LabMouseIcon size={12} />
                          Mouse Model
                        </span>
                      ) : null}
                    </div>
                    <Heading
                      level={3}
                      size={index === 0 ? 'h2' : 'h4'}
                      className={`mt-4 text-balance tracking-tight ${index === 0 ? 'text-on-primary' : ''}`}
                    >
                      {project.title}
                    </Heading>
                    <Text
                      size={index === 0 ? 'body-lg' : 'body-sm'}
                      tone="muted"
                      className={`mt-3 flex-1 leading-relaxed ${index === 0 ? 'text-on-primary/80' : ''}`}
                    >
                      {project.summary}
                    </Text>
                    <AppLink
                      href={project.href}
                      aria-label={`View project: ${project.title}`}
                      className={`mt-6 inline-flex min-h-11 items-center justify-between gap-2 border-t pt-4 text-body-sm font-semibold no-underline ${index === 0 ? 'border-on-primary/25 text-on-primary' : 'border-border text-primary'}`}
                    >
                      View project
                      <ArrowRight size={16} aria-hidden="true" />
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

      <section aria-labelledby="products-heading" className="bg-surface py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-site px-4 sm:px-6 md:px-10">
          <SectionIntro
            eyebrow={copy.products.eyebrow}
            title={copy.products.heading}
            id="products-heading"
            action={
              <AppLink
                href={copy.products.viewAllHref}
                className="inline-flex min-h-11 items-center gap-2 font-semibold no-underline"
              >
                {copy.products.viewAllLabel}
                <ArrowRight size={16} aria-hidden="true" />
              </AppLink>
            }
          >
            {copy.products.body}
          </SectionIntro>
          {homeProducts.length > 0 ? (
            <ul className="mt-10 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {homeProducts.map((product) => {
                const isPreclinical =
                  product.sku.includes('PRE') ||
                  product.title.toLowerCase().includes('mouse') ||
                  product.title.toLowerCase().includes('animal');

                return (
                  <li
                    key={product.sku}
                    className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-primary/50"
                  >
                    {/* Category Accent Stripe */}
                    <div
                      className={`h-0.5 w-full ${isPreclinical ? 'bg-primary' : 'bg-primary-300'}`}
                    />

                    {product.imageUrl ? (
                      <div className="relative aspect-[16/10] overflow-hidden bg-surface-subtle">
                        <FacilityMedia
                          src={product.imageUrl}
                          alt=""
                          className="object-contain p-6"
                        />
                      </div>
                    ) : null}

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[0.7rem] text-muted">#{product.sku}</span>
                        {isPreclinical ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary-50 px-2 py-0.5 text-[0.68rem] font-bold text-primary">
                            <LabMouseIcon size={12} />
                            In Vivo Rodent
                          </span>
                        ) : (
                          <span className="rounded-full bg-surface-subtle px-2 py-0.5 text-[0.68rem] font-semibold text-muted">
                            Laboratory Reagent
                          </span>
                        )}
                      </div>

                      <Heading level={3} size="h4" className="mt-3">
                        {product.title}
                      </Heading>

                      <Text size="body-sm" tone="muted" className="mt-2 flex-1 line-clamp-3">
                        {product.summary || product.description}
                      </Text>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                        <span className="text-sm font-semibold text-muted">Price on enquiry</span>

                        <AppButtonLink
                          href={`/products/${encodeURIComponent(product.sku)}`}
                          aria-label={`Request ${product.title}`}
                          variant="outline"
                          size="sm"
                          iconEnd={<ArrowRight size={14} aria-hidden="true" />}
                        >
                          Request
                        </AppButtonLink>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-9 border border-border bg-surface-subtle px-5 py-6 text-body-sm text-muted">
              {copy.products.emptyText}
            </p>
          )}
        </div>
      </section>

      <section
        aria-labelledby="working-heading"
        className="border-t border-border bg-surface-tint py-14 sm:py-20 lg:py-24"
      >
        <div className="mx-auto grid max-w-site items-center gap-8 px-4 sm:px-6 md:grid-cols-2 md:gap-12 md:px-10 lg:gap-20">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface-subtle">
            <FacilityMedia
              src="/images/facility/methods-documentation.jpg"
              alt="Camera, scale card and labelled tubes used to document laboratory methods."
            />
            <div className="absolute bottom-0 left-0 bg-surface px-5 py-3 text-caption font-medium text-primary">
              Documented methods. Clear deliverables.
            </div>
          </div>
          <div className="min-w-0">
            <Text
              size="eyebrow"
              className="border-s-2 border-accent ps-3 font-semibold tracking-[0.15em] text-accent-hover uppercase"
            >
              {copy.howWeWork.eyebrow}
            </Text>
            <Heading
              id="working-heading"
              level={2}
              size="h2"
              className="mt-4 scroll-mt-28 text-balance tracking-tight"
            >
              {copy.howWeWork.heading}
            </Heading>
            <Text size="body-lg" tone="muted" className="mt-5 max-w-xl leading-relaxed">
              {copy.howWeWork.body}
            </Text>
            <AppButtonLink
              href={copy.howWeWork.href}
              variant="outline"
              className="mt-7 w-full justify-center sm:w-auto"
              iconEnd={<ArrowRight size={16} aria-hidden="true" />}
            >
              {copy.howWeWork.linkLabel}
            </AppButtonLink>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="contact-cta-heading"
        className="relative isolate overflow-hidden bg-primary-950 py-14 text-on-primary sm:py-20 lg:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-1/3 bg-gradient-to-l from-primary/30 to-transparent"
        />
        <div className="mx-auto grid max-w-site items-end gap-8 px-4 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto] md:gap-16 md:px-10">
          <div className="max-w-3xl">
            <Text
              size="eyebrow"
              className="font-semibold tracking-[0.15em] text-on-primary/75 uppercase"
            >
              {copy.cta.eyebrow}
            </Text>
            <Heading
              id="contact-cta-heading"
              level={2}
              size="display-1"
              className="mt-4 max-w-[20ch] text-balance tracking-tight text-on-primary"
            >
              {copy.cta.heading}
            </Heading>
            <Text size="body-lg" className="mt-5 max-w-xl leading-relaxed text-on-primary/85">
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

function SectionIntro({
  eyebrow,
  title,
  id,
  children,
  action,
}: {
  readonly eyebrow: string;
  readonly title: string;
  readonly id: string;
  readonly children?: ReactNode;
  readonly action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <Text
          size="eyebrow"
          className="border-s-2 border-accent ps-3 font-semibold tracking-[0.15em] text-primary uppercase"
        >
          {eyebrow}
        </Text>
        <Heading
          id={id}
          level={2}
          size="h2"
          className="mt-4 scroll-mt-28 text-balance text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-tight tracking-[-0.03em]"
        >
          {title}
        </Heading>
        {children ? (
          <Text size="body-lg" tone="muted" className="mt-4 max-w-2xl leading-relaxed">
            {children}
          </Text>
        ) : null}
      </div>
      {action}
    </div>
  );
}
