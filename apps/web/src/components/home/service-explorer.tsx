'use client';

import { Heading, Text } from '@cera/ui/typography';
import { ArrowRight, ArrowUpRight, Dna, FlaskConical, Microscope } from 'lucide-react';
import { useId, useRef, useState, useSyncExternalStore } from 'react';

import { FACILITY_HERO, SERVICE_PHOTOS } from '../../content/facility.ts';
import { FacilityMedia } from '../facility-media.tsx';
import { AppButtonLink, AppLink } from '../link.tsx';

import type { KeyboardEvent } from 'react';

export interface ServiceExplorerGroup {
  readonly number: string;
  readonly title: string;
  readonly description: string;
  readonly href: string;
  readonly imageUrl?: string;
  readonly imageAlt?: string;
  readonly chips: readonly { readonly label: string; readonly href: string }[];
}

const PHOTOS = ['preclinical-studies', 'molecular-research', 'metagenomic-data-analysis'];
const ICONS = [FlaskConical, Microscope, Dna];

const subscribeToHydration = () => () => {
  // Hydration is a one-time snapshot change; there is no external subscription to release.
};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/** Manual selection only: no autoplay, focus jumps, or timer-driven content changes. */
export function ServiceExplorer({ groups }: { readonly groups: readonly ServiceExplorerGroup[] }) {
  const id = useId();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const hydrated = useSyncExternalStore(subscribeToHydration, clientSnapshot, serverSnapshot);

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = (index + 1) % groups.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (index - 1 + groups.length) % groups.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = groups.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  if (groups.length === 0) return null;

  return (
    <div className="mt-9 overflow-hidden rounded-2xl border border-border bg-surface">
      <div
        role="tablist"
        aria-label="Research services"
        className="grid border-b border-border lg:grid-cols-3"
      >
        {groups.map((group, index) => {
          const Icon = ICONS[index] ?? Microscope;
          return (
            <button
              key={group.number}
              ref={(element) => {
                tabs.current[index] = element;
              }}
              id={`${id}-tab-${index}`}
              type="button"
              disabled={!hydrated}
              role="tab"
              aria-selected={active === index}
              aria-controls={`${id}-panel-${index}`}
              tabIndex={active === index ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={(event) => navigate(event, index)}
              className={`group flex min-h-20 cursor-pointer items-center gap-4 border-b border-border px-5 py-4 text-left last:border-b-0 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-focus sm:px-7 lg:min-h-28 lg:border-b-0 lg:border-r lg:last:border-r-0 ${active === index ? 'bg-primary-950 text-on-primary' : 'bg-surface text-foreground hover:bg-surface-tint'}`}
            >
              <Icon size={23} aria-hidden="true" className="shrink-0" />
              <span className="flex-1">
                <span
                  className={`block text-[0.65rem] font-semibold uppercase tracking-[0.16em] ${active === index ? 'text-on-primary/70' : 'text-muted'}`}
                >
                  Research division {group.number}
                </span>
                <span className="mt-1 block text-body font-semibold">{group.title}</span>
              </span>
              <ArrowUpRight size={18} aria-hidden="true" className="shrink-0" />
            </button>
          );
        })}
      </div>
      {groups.map((group, index) => {
        const key = PHOTOS[index];
        const photo = group.imageUrl
          ? { src: group.imageUrl, alt: group.imageAlt ?? group.title }
          : ((key ? SERVICE_PHOTOS[key] : undefined) ?? FACILITY_HERO);
        return (
          <div
            key={group.number}
            id={`${id}-panel-${index}`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${index}`}
            hidden={active !== index}
            className="focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-focus"
          >
            <div className="grid lg:min-h-[31rem] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
              <div className="relative h-60 overflow-hidden bg-surface-subtle sm:h-80 lg:h-auto">
                <FacilityMedia src={photo.src} alt={photo.alt} />
                <span className="absolute bottom-5 left-5 border border-border bg-surface px-3 py-2 text-caption font-medium text-primary">
                  CERA Medical / Haripur
                </span>
              </div>
              <div className="min-w-0 p-5 sm:p-8 lg:p-10">
                <Text size="eyebrow" tone="accent" className="tracking-[0.16em]">
                  Explore the possibilities
                </Text>
                <Heading level={3} size="h2" className="mt-3 tracking-tight">
                  {group.title}
                </Heading>
                <Text tone="muted" className="mt-4 max-w-xl leading-relaxed">
                  {group.description}
                </Text>
                <ul className="mt-6 grid list-none gap-x-6 p-0 sm:grid-cols-2">
                  {group.chips.map((chip) => (
                    <li key={chip.label} className="border-t border-border">
                      <AppLink
                        href={chip.href}
                        className="group flex min-h-12 items-center justify-between gap-3 py-3 text-body-sm font-medium text-primary no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                      >
                        {chip.label}
                        <ArrowUpRight
                          size={15}
                          aria-hidden="true"
                          className="shrink-0 transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                        />
                      </AppLink>
                    </li>
                  ))}
                </ul>
                <AppButtonLink
                  href={group.href}
                  variant="primary"
                  className="mt-7 w-full justify-center sm:w-auto"
                  iconEnd={<ArrowRight size={16} aria-hidden="true" />}
                >
                  Explore {group.title}
                </AppButtonLink>
              </div>
            </div>
          </div>
        );
      })}
      <noscript>
        <div className="flex flex-wrap gap-4 border-t border-border p-5">
          {groups.map((group) => (
            <AppLink key={group.number} href={group.href}>
              {group.title}
            </AppLink>
          ))}
        </div>
      </noscript>
    </div>
  );
}
