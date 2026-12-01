import { Heading, Text } from '@cera/ui/typography';
import { ArrowRight, BarChart3, Microscope } from 'lucide-react';

import {
  SukooonBottomSignatureAndFloatingCta,
  SukooonQualityStandardsStrip,
  SukooonReviewsAndParallaxSection,
} from '../home/sukooon-frontpage.client.tsx';
import { LabMouseIcon } from '../icons/lab-mouse-icon.tsx';
import { AppButtonLink, AppLink } from '../link.tsx';

export interface ServicePillar {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly anchors: readonly { readonly label: string; readonly anchor: string }[];
}

const SERVICE_PILLARS: readonly ServicePillar[] = [
  {
    slug: 'preclinical-studies',
    title: 'Preclinical Studies',
    summary: 'Safety and efficacy testing in animal models, in cells and by computer simulation.',
    anchors: [
      { label: 'In vivo studies', anchor: 'in-vivo-studies' },
      { label: 'In vitro studies', anchor: 'in-vitro-studies' },
      { label: 'In silico studies', anchor: 'in-silico-studies' },
    ],
  },
  {
    slug: 'molecular-research',
    title: 'Molecular Research',
    summary: 'Molecular, biochemical and histological analysis of research samples.',
    anchors: [
      { label: 'PCR and RT-qPCR', anchor: 'pcr-and-rt-qpcr' },
      { label: 'ELISA', anchor: 'elisa' },
      { label: 'Western blot', anchor: 'western-blot' },
      { label: 'Sequencing', anchor: 'sequencing' },
      { label: 'Histopathology', anchor: 'histopathology' },
      {
        label: 'Immunohistochemistry and immunofluorescence',
        anchor: 'immunohistochemistry-and-immunofluorescence',
      },
      { label: 'Biochemical assays', anchor: 'biochemical-assays' },
      { label: 'Nucleic acid extraction', anchor: 'nucleic-acid-extraction' },
    ],
  },
  {
    slug: 'biomedical-data-analysis',
    title: 'Biomedical Data Analysis',
    summary: 'Metagenomic, health and omics data analysed through to publication-ready results.',
    anchors: [
      {
        label: 'Metagenomics and microbiome analysis',
        anchor: 'metagenomics-and-microbiome-analysis',
      },
      { label: 'Health and clinical data analysis', anchor: 'health-and-clinical-data-analysis' },
      { label: 'Omics and genomic data analysis', anchor: 'omics-and-genomic-data-analysis' },
      {
        label: 'Evidence synthesis and technical reports',
        anchor: 'evidence-synthesis-and-technical-reports',
      },
      { label: 'Image and behaviour analysis', anchor: 'image-and-behaviour-analysis' },
    ],
  },
];

export function ServicePortfolio({
  pillars = SERVICE_PILLARS,
}: {
  readonly pillars?: readonly ServicePillar[];
}) {
  return (
    <>
      <header className="relative isolate overflow-hidden border-b border-border bg-gradient-to-br from-surface-tint via-surface to-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 -z-10 size-80 rounded-full border border-primary/10 sm:size-[26rem]"
        />
        <div className="mx-auto max-w-site px-4 py-10 sm:px-6 sm:py-14 md:px-10 lg:py-20">
          <p className="mb-4 border-s-2 border-accent ps-3 text-caption font-semibold uppercase tracking-[0.16em] text-accent">
            Research services
          </p>
          <Heading level={1} size="display-1" className="max-w-4xl text-balance tracking-tight">
            Our Services
          </Heading>
          <Text size="body-lg" tone="muted" measure className="mt-5 max-w-3xl leading-relaxed">
            CERA Medical supports biomedical research in three areas: preclinical studies, molecular
            research and biomedical data analysis. For every project we agree the scope, timeline
            and cost in writing before work begins.
          </Text>
          <div className="mt-7 flex flex-wrap gap-2 text-caption font-medium text-muted">
            {['Preclinical Studies', 'Molecular Research', 'Biomedical Data Analysis'].map(
              (item) => (
                <span key={item} className="border border-border bg-surface/80 px-3 py-2">
                  {item}
                </span>
              ),
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-site px-4 py-8 sm:px-6 sm:py-12 md:px-10 lg:py-16">
        <ul className="grid list-none gap-8 p-0 lg:grid-cols-3 items-stretch">
          {pillars.map((pillar) => {
            const isPreclinical = pillar.slug === 'preclinical-studies';
            const isMolecular = pillar.slug === 'molecular-research';

            return (
              <li
                key={pillar.slug}
                className="flex h-full flex-col justify-between rounded-2xl border border-border border-t-4 border-t-primary bg-surface p-5 sm:p-7 shadow-md transition-all hover:border-primary/50 hover:shadow-lg"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-primary-50 text-primary shadow-xs">
                        {isPreclinical ? (
                          <LabMouseIcon size={22} />
                        ) : isMolecular ? (
                          <Microscope size={22} />
                        ) : (
                          <BarChart3 size={22} />
                        )}
                      </span>
                    </div>
                  </div>

                  <Heading level={2} size="h3" className="mt-5">
                    {pillar.title}
                  </Heading>
                  <Text tone="muted" className="mt-2.5 min-h-[3rem] text-body-sm leading-relaxed">
                    {pillar.summary}
                  </Text>

                  <div className="mt-5 border-t border-border/70 pt-4">
                    <div className="mb-2 text-caption font-semibold text-foreground">
                      Sub-services
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {pillar.anchors.map((item) => (
                        <AppLink
                          key={item.anchor}
                          href={`/services/${pillar.slug}#${item.anchor}`}
                          className="inline-flex items-center gap-1 rounded-md border border-border bg-surface-tint px-2.5 py-1 text-[0.72rem] font-medium text-foreground no-underline transition-colors hover:border-primary hover:bg-surface-tint-2"
                        >
                          {item.label}
                        </AppLink>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Three-column cards are too narrow for two full action labels side by side. */}
                <div className="mt-8 grid grid-cols-1 gap-3 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-1">
                  <AppButtonLink
                    href={`/services/${pillar.slug}`}
                    variant="outline"
                    className="w-full min-w-0 justify-center gap-2 px-4 text-center text-body-sm font-semibold"
                    iconEnd={<ArrowRight size={16} aria-hidden="true" />}
                  >
                    Learn More
                  </AppButtonLink>
                  <AppButtonLink
                    href={`/contact?service=${pillar.slug}#contact-form`}
                    variant="primary"
                    className="w-full min-w-0 justify-center gap-2 px-4 text-center text-body-sm font-semibold"
                    iconEnd={<ArrowRight size={16} aria-hidden="true" />}
                  >
                    Request Scoping
                  </AppButtonLink>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <SukooonQualityStandardsStrip />
      <SukooonReviewsAndParallaxSection />
      <SukooonBottomSignatureAndFloatingCta hideBanner />
    </>
  );
}
