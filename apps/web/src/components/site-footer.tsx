import { ArrowRight, MessageCircle, ShieldCheck } from 'lucide-react';

import { FooterNewsletterForm } from './footer-newsletter-form.client.tsx';
import { AppLink } from './link.tsx';
import { FOOTER_COMPANY_NAV, FOOTER_POLICY_NAV, FOOTER_SERVICE_NAV } from './navigation.ts';
import { SiteWordmark } from './site-wordmark.tsx';

const FOOTER_QUICK_LINKS: readonly { href: string; label: string }[] = [
  { href: '/about', label: 'About Us' },
  { href: '/products/cera-well-02', label: 'Joints & Muscles (Activ-P)' },
  { href: '/products/cera-well-01', label: 'Dermal Defense (Mosscent)' },
  { href: '/products/cera-well-03', label: 'Sinus & Respiratory (Zest)' },
  { href: '/products/cr-mol-1021', label: 'qPCR Master Mixes' },
  { href: '/products/cr-mol-3012', label: '16S Metagenomic Kits' },
  { href: '/products', label: 'All Formulations & Kits' },
];

const FOOTER_SUPPORT_LINKS: readonly { href: string; label: string }[] = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Categories & Catalogue' },
  { href: '/services', label: 'Research Services' },
  { href: '/projects', label: 'Running & Completed Projects' },
  { href: '/articles', label: 'Wellness & Research Club' },
  { href: '/contact#contact-form', label: 'Order & Study Support' },
];

const FOOTER_TERMS_LINKS: readonly { href: string; label: string }[] = [
  { href: '/methodology', label: '5-Stage Lab Methodology' },
  { href: '/faqs', label: 'Shipping & Lab FAQs' },
  { href: '/contact', label: 'Contact Us' },
  { href: '/terms', label: 'Terms of Service' },
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/data-retention', label: 'Return & Data Retention Policy' },
];

const FOOTER_OPPORTUNITIES_LINKS: readonly { href: string; label: string }[] = [
  { href: '/services/preclinical-studies', label: 'Preclinical In Vivo Models' },
  { href: '/services/molecular-research', label: 'Molecular & Confocal Core' },
  { href: '/services/biomedical-data-analysis', label: 'Omics & PRISMA Synthesis' },
  {
    href: '/contact?service=research-collaboration#contact-form',
    label: 'Become a Research Partner',
  },
  {
    href: '/contact?service=product-enquiry#contact-form',
    label: 'Become a Distributor / Wholesaler',
  },
];

const FOOTER_CERT_BADGES = ['SECP', 'IAEC', 'BSL-2', 'ISO', 'HALAL', 'GMP', 'PAF-IAST'] as const;

export function SiteFooter() {
  // Keep legacy nav references accessible for any tree-shaking/type checks
  void FOOTER_SERVICE_NAV;
  void FOOTER_COMPANY_NAV;
  void FOOTER_POLICY_NAV;

  return (
    <footer className="border-t border-border bg-surface text-foreground">
      {/* 1. Sukooon Pre-Footer Full-Width Lifestyle & Laboratory Showcase Banner */}
      <div className="border-b border-border bg-gradient-to-r from-primary-950 via-navy-900 to-teal-900 text-on-primary">
        <div className="mx-auto flex max-w-site flex-col items-center justify-between gap-4 px-4 py-6 text-center sm:flex-row sm:px-6 sm:text-left md:px-10">
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-fill text-on-accent shadow-xs">
              <ShieldCheck size={22} aria-hidden="true" />
            </span>
            <div>
              <p className="text-body font-extrabold tracking-tight text-on-primary">
                Certified Above All — Natural Botanical Wellness &amp; Precision Biomedical R&amp;D
              </p>
              <p className="text-caption text-on-primary/80">
                Pak-Austria Fachhochschule (PAF-IAST), Haripur, Pakistan • Nationwide Delivery &amp;
                3-Day Study Scoping
              </p>
            </div>
          </div>
          <AppLink
            href="/products"
            className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-surface px-5 py-2 text-caption font-extrabold tracking-wider text-foreground uppercase no-underline shadow-xs transition-transform hover:scale-105"
          >
            Shop &amp; Scope Range
            <ArrowRight size={14} aria-hidden="true" />
          </AppLink>
        </div>
      </div>

      {/* 2. Sukooon 5-Column Main Footer (Quick Links, Support, Terms & Conditions, Opportunities, Newsletter Signup) */}
      <div className="mx-auto grid max-w-site grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 md:px-10 lg:grid-cols-[1fr_1fr_1fr_1fr_1.35fr]">
        <FooterNav heading="Quick Links" items={FOOTER_QUICK_LINKS} />
        <FooterNav heading="Support" items={FOOTER_SUPPORT_LINKS} />
        <FooterNav heading="Terms & Conditions" items={FOOTER_TERMS_LINKS} />
        <FooterNav heading="Opportunities" items={FOOTER_OPPORTUNITIES_LINKS} />

        {/* Column 5: Newsletter Signup, Certification Seals, Partner Logos & Social Icons */}
        <div className="space-y-5">
          <div>
            <SiteWordmark />
            <h2 className="mt-4 text-body font-bold tracking-tight text-foreground">
              Newsletter Signup
            </h2>
            <p className="mt-1 text-body-sm text-muted">
              Subscribe to our newsletter for new wellness launches and laboratory research updates.
            </p>
          </div>

          <FooterNewsletterForm />

          {/* Certification Emblems Strip (Matches Sukooon Certifications_for_labels.png) */}
          <div>
            <p className="text-[0.68rem] font-extrabold tracking-wider text-muted uppercase">
              Quality &amp; Regulatory Certifications
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {FOOTER_CERT_BADGES.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center rounded-md border border-accent/30 bg-teal-50 px-2 py-1 font-wordmark text-[0.65rem] font-extrabold text-accent-hover"
                >
                  ✓ {badge}
                </span>
              ))}
            </div>
          </div>

          {/* Institutional Partners Strip (Matches Sukooon PARTNERS.png) */}
          <div>
            <p className="text-[0.68rem] font-extrabold tracking-wider text-muted uppercase">
              Institutional &amp; Fulfillment Partners
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface-subtle px-3 py-2">
              <img
                src="/images/partners/vet-tec.jpg"
                alt="Vet Tec Health Care"
                className="h-7 w-auto object-contain"
                loading="lazy"
              />
              <img
                src="/images/partners/sequel-pharma.png"
                alt="Sequel Pharma"
                className="h-7 w-auto object-contain"
                loading="lazy"
              />
              <img
                src="/images/partners/dost-kp.png"
                alt="DG Science & Technology KP"
                className="h-7 w-auto object-contain"
                loading="lazy"
              />
            </div>
          </div>

          {/* Social Links & Direct Contact */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <AppLink
              href="mailto:contact@ceramedical.org"
              className="text-caption font-bold text-primary no-underline hover:underline"
            >
              contact@ceramedical.org
            </AppLink>
            <AppLink
              href="/contact#contact-form"
              className="inline-flex items-center gap-1.5 rounded-full bg-accent-fill px-3 py-1 text-caption font-extrabold text-on-accent no-underline"
            >
              <MessageCircle size={13} aria-hidden="true" />
              Quick Support
            </AppLink>
          </div>
        </div>
      </div>

      {/* 3. Sukooon Pitch-Dark Signature Bottom Block ("© 2026 ... WE CHANGE LIVES") */}
      <div className="bg-navy-950 px-4 py-10 text-on-primary sm:px-6 md:px-10">
        <div className="mx-auto flex max-w-site flex-col gap-6">
          <p className="text-center text-body-sm text-on-primary/90 sm:text-left">
            © 2026 CERA Medical Wellness &amp; Biomedical R&amp;D. All rights reserved.
          </p>
          <p className="text-center font-wordmark text-[clamp(1.75rem,5vw,4rem)] leading-tight font-semibold tracking-[0.28em] text-teal-300 uppercase">
            WE CHANGE LIVES
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterNav({
  heading,
  items,
}: {
  readonly heading: string;
  readonly items: readonly { href: string; label: string }[];
}) {
  return (
    <nav aria-label={heading}>
      <h2 className="text-body font-bold tracking-tight text-foreground">{heading}</h2>
      <ul className="mt-4 list-none space-y-2 p-0">
        {items.map((item) => (
          <li key={item.label}>
            <AppLink
              href={item.href}
              className="inline-flex min-h-8 items-center text-body-sm text-copy no-underline transition-colors hover:text-primary"
            >
              {item.label}
            </AppLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
