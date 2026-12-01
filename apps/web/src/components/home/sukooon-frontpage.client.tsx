'use client';

import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Dna,
  FlaskConical,
  MessageCircle,
  Microscope,
  Pause,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

import { addVerifiedCartLine, notifyCartUpdated } from '../../lib/cart-client.ts';
import { AppLink } from '../link.tsx';

export type ShowcaseTone = 'teal' | 'primary' | 'navy' | 'success' | 'warning' | 'danger';

export interface ShowcaseSlideItem {
  readonly sku: string;
  readonly shortName: string;
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly packLabel: string;
  readonly priceLabel: string;
  readonly badge: string;
  readonly categoryLabel: string;
  readonly href: string;
  readonly imageUrl: string;
  readonly tone: ShowcaseTone;
  readonly rating: string;
  readonly reviewsCount: number;
  readonly videoUrl?: string;
}

export interface ReviewCardItem {
  readonly id: string;
  readonly reviewer: string;
  readonly role: string;
  readonly productTitle: string;
  readonly productHref: string;
  readonly quote: string;
  readonly rating: number;
}

export interface StoryReelItem {
  readonly id: string;
  readonly sku: string;
  readonly title: string;
  readonly priceLabel: string;
  readonly videoSrc: string;
  readonly posterSrc: string;
  readonly href: string;
  readonly badge: string;
}

const HERO_SHOWCASE_ITEMS: readonly ShowcaseSlideItem[] = [
  {
    sku: 'CERA-WELL-01',
    shortName: 'MOSSCENT',
    title: 'MOSSCENT (Plant-Based Mosquito Repellent)',
    subtitle: 'Botanical Dermal Defense Formula',
    description:
      'Formulated in CERA laboratories for long-lasting plant-based dermal protection against mosquitoes with soothing essential oils.',
    packLabel: '100 ML SPRAY',
    priceLabel: 'PKR 600',
    badge: 'Best Seller',
    categoryLabel: 'Natural Wellness',
    href: '/products/cera-well-01',
    imageUrl: '/images/products/sample-tubes.jpg',
    tone: 'success',
    rating: '4.88',
    reviewsCount: 342,
    videoUrl: '/videos/products/sample-tubes.mp4',
  },
  {
    sku: 'CERA-WELL-02',
    shortName: 'ACTIV-P',
    title: 'ACTIV-P (Fast-Absorbing Pain-Relief Botanical Oil)',
    subtitle: 'Joint, Muscle & Back Comfort Blend',
    description:
      'Ultra-potent botanical oil blend engineered for rapid dermal absorption, targeted joint mobility, and soothing muscle recovery.',
    packLabel: '60 MLDROPPER',
    priceLabel: 'PKR 1,400',
    badge: 'Best Seller',
    categoryLabel: 'Joint & Muscle Care',
    href: '/products/cera-well-02',
    imageUrl: '/images/products/weighed-reagent.jpg',
    tone: 'warning',
    rating: '4.92',
    reviewsCount: 630,
    videoUrl: '/videos/products/weighed-reagent.mp4',
  },
  {
    sku: 'CERA-WELL-03',
    shortName: 'ZEST VAPOR',
    title: 'ZEST (Inhalable Herbal Sinus & Nasal Relief Vapor)',
    subtitle: 'Respiratory & Sinus Clearing Essence',
    description:
      'Concentrated herbal inhalation vapor formulated to clear nasal passages, ease seasonal congestion, and refresh respiratory comfort.',
    packLabel: '15 ML INHALER',
    priceLabel: 'PKR 200',
    badge: 'Best Seller',
    categoryLabel: 'Respiratory Care',
    href: '/products/cera-well-03',
    imageUrl: '/images/products/tube-preparation.jpg',
    tone: 'teal',
    rating: '4.81',
    reviewsCount: 218,
    videoUrl: '/videos/products/tube-preparation.mp4',
  },
  {
    sku: 'CR-MOL-1021',
    shortName: 'QPCR-100',
    title: 'CERA-QPCR-100 (SybrGreen Master Mix 2X)',
    subtitle: 'High-Fidelity Real-Time PCR Formulation',
    description:
      '2X concentrated SybrGreen qPCR master mix with chemical hot-start Taq polymerase and inert blue visualization loading dye.',
    packLabel: '200 REACTIONS',
    priceLabel: 'PKR 46,200',
    badge: 'Lab Grade',
    categoryLabel: 'Molecular Reagents',
    href: '/products/cr-mol-1021',
    imageUrl: '/images/facility/molecular-bench.jpg',
    tone: 'primary',
    rating: '4.95',
    reviewsCount: 164,
    videoUrl: '/videos/products/qpcr-assay.mp4',
  },
  {
    sku: 'CR-MOL-3012',
    shortName: '16S-LIB KIT',
    title: 'CERA-16S-LIB (16S rRNA Amplicon Library Kit)',
    subtitle: 'Illumina V3-V4 Dual-Indexed Microbiome Kit',
    description:
      'Complete spin-column library preparation kit for dual-indexed Illumina sequencing targeting V3-V4 with mock community QC controls.',
    packLabel: '96 REACTIONS',
    priceLabel: 'PKR 117,600',
    badge: 'NGS Ready',
    categoryLabel: 'Metagenomic Kits',
    href: '/products/cr-mol-3012',
    imageUrl: '/images/products/sample-tubes.jpg',
    tone: 'navy',
    rating: '4.89',
    reviewsCount: 129,
    videoUrl: '/videos/products/sample-tubes.mp4',
  },
  {
    sku: 'CR-MOL-2045',
    shortName: 'EXT-96 FFPE',
    title: 'CERA-EXT-96 (Tissue & FFPE Extraction Kit)',
    subtitle: 'Magnetic Bead High-DIN/RIN Recovery System',
    description:
      'Magnetic bead-based nucleic acid extraction system optimized for archived FFPE biopsies and fibrous animal tissues.',
    packLabel: '96 PREPS',
    priceLabel: 'PKR 58,800',
    badge: 'Best Seller',
    categoryLabel: 'Nucleic Acid Extraction',
    href: '/products/cr-mol-2045',
    imageUrl: '/images/products/tube-preparation.jpg',
    tone: 'danger',
    rating: '4.84',
    reviewsCount: 142,
    videoUrl: '/videos/products/tube-preparation.mp4',
  },
  {
    sku: 'CR-CEL-3091',
    shortName: 'CELL-MG',
    title: 'CERA-CELL-MG (Primary Rodent Neural Cells)',
    subtitle: 'SPF Colony Cryopreserved Neural Culture',
    description:
      'Cryopreserved primary rodent neural cells harvested from validated SPF colonies with post-thaw viability > 85%.',
    packLabel: '10^6 CELLS / VIAL',
    priceLabel: 'PKR 95,200',
    badge: 'SPF Validated',
    categoryLabel: 'Preclinical & In Vivo',
    href: '/products/cr-cel-3091',
    imageUrl: '/images/products/cell-imaging.jpg',
    tone: 'teal',
    rating: '4.91',
    reviewsCount: 98,
    videoUrl: '/videos/products/cell-imaging.mp4',
  },
  {
    sku: 'CR-PRE-5510',
    shortName: 'NEURO-IC',
    title: 'CERA-NEURO-IC (In Vivo Neurotoxicity Panel)',
    subtitle: 'Rodent Behavioral & Biomarker Calibrator Set',
    description:
      'Lyophilized neurotoxicity and drug-dependence biomarker calibrator panel for assay validation in rodent models.',
    packLabel: 'CALIBRATOR SET',
    priceLabel: 'PKR 82,600',
    badge: 'IAEC Approved',
    categoryLabel: 'Preclinical & In Vivo',
    href: '/products/cr-pre-5510',
    imageUrl: '/images/products/weighed-reagent.jpg',
    tone: 'primary',
    rating: '4.87',
    reviewsCount: 112,
    videoUrl: '/videos/products/weighed-reagent.mp4',
  },
];

const QUALITY_CERTIFICATIONS = [
  { code: 'SECP', label: 'SECP Registered', detail: 'Corporate Biomedical R&D Entity' },
  { code: 'IAEC', label: 'IAEC Ethics', detail: 'Institutional Animal Ethics Approved' },
  { code: 'BSL-2', label: 'Sterile BSL-2', detail: 'Validated Biosafety Laboratories' },
  { code: 'ISO', label: 'ISO Aligned SOPs', detail: 'Documented Reproducible Protocols' },
  { code: 'HALAL', label: 'Botanical Purity', detail: '100% Natural Wellness Formulations' },
  { code: 'GMP', label: 'Batch QC Verified', detail: 'Analytical Balance & HPLC Checked' },
] as const;

const CONCERN_CATEGORIES = [
  {
    title: 'Joint & Muscle Care',
    subtitle: 'Activ-P Botanical Blends',
    href: '/products/cera-well-02',
    imageUrl: '/images/products/weighed-reagent.jpg',
  },
  {
    title: 'Dermal & Repellent',
    subtitle: 'Mosscent Plant Protection',
    href: '/products/cera-well-01',
    imageUrl: '/images/products/sample-tubes.jpg',
  },
  {
    title: 'Sinus & Respiratory',
    subtitle: 'Zest Herbal Inhalation',
    href: '/products/cera-well-03',
    imageUrl: '/images/products/tube-preparation.jpg',
  },
  {
    title: 'Preclinical Models',
    subtitle: 'In Vivo SPF Rodent Studies',
    href: '/services/preclinical-studies',
    imageUrl: '/images/facility/preclinical-handling.jpg',
  },
  {
    title: 'Molecular & qPCR',
    subtitle: 'Master Mixes & Assays',
    href: '/services/molecular-research',
    imageUrl: '/images/facility/molecular-bench.jpg',
  },
  {
    title: 'Confocal Imaging',
    subtitle: 'Leica STELLARIS 8 Core',
    href: '/services/molecular-research#histopathology',
    imageUrl: '/images/facility/confocal-stellaris.jpg',
  },
  {
    title: 'Metagenomics & NGS',
    subtitle: '16S & Shotgun Pipelines',
    href: '/services/biomedical-data-analysis',
    imageUrl: '/images/facility/plate-reader.jpg',
  },
  {
    title: 'Evidence Synthesis',
    subtitle: 'PRISMA & GRADE Reports',
    href: '/services/biomedical-data-analysis#evidence-synthesis-and-reports',
    imageUrl: '/images/facility/methods-documentation.jpg',
  },
] as const;

export interface DiscountBundleBottle {
  readonly slot: 'left' | 'center' | 'right';
  readonly brand: string;
  readonly name: string;
  readonly subtext: string;
  readonly volume: string;
  readonly shape: 'dropper' | 'jar';
  readonly labelTone: 'coral' | 'blue' | 'green' | 'navy';
}

export interface DiscountBundleItem {
  readonly id: string;
  readonly saveLabel: string;
  readonly discTone: 'blue' | 'green' | 'coral' | 'navy';
  readonly hasFreeBadge?: boolean;
  readonly title: string;
  readonly subtitle: string;
  readonly href: string;
  readonly imageUrl?: string | null;
  readonly bottles: readonly DiscountBundleBottle[];
}

const DISCOUNT_BUNDLES: readonly DiscountBundleItem[] = [
  {
    id: 'bundle-1',
    saveLabel: 'Save Rs. 1,750',
    discTone: 'blue',
    hasFreeBadge: true,
    title: 'Activ-P (60ML) x 2 + Mosscent (100ML) — Buy 2 & Get 1 FREE',
    subtitle: 'Joint & Muscle Comfort + Botanical Repellent Trio',
    href: '/products/cera-well-02',
    bottles: [
      {
        slot: 'left',
        brand: 'CERA',
        name: 'ACTIV-P',
        subtext: 'BOTANICAL PAIN OIL',
        volume: '60 ML (2.0 FL OZ)',
        shape: 'dropper',
        labelTone: 'coral',
      },
      {
        slot: 'center',
        brand: 'CERA',
        name: 'MOSSCENT',
        subtext: 'DERMAL DEFENSE',
        volume: '100 ML SPRAY',
        shape: 'jar',
        labelTone: 'blue',
      },
      {
        slot: 'right',
        brand: 'CERA',
        name: 'ACTIV-P',
        subtext: 'BOTANICAL PAIN OIL',
        volume: '60 ML (2.0 FL OZ)',
        shape: 'dropper',
        labelTone: 'coral',
      },
    ],
  },
  {
    id: 'bundle-2',
    saveLabel: 'Save Rs. 500',
    discTone: 'green',
    hasFreeBadge: false,
    title: 'Mosscent (100ML) + Activ-P (60ML) Daily Wellness Duo',
    subtitle: 'Complete Outdoor & Joint Recovery Botanical Pack',
    href: '/products/cera-well-01',
    bottles: [
      {
        slot: 'left',
        brand: 'CERA',
        name: 'MOSSCENT',
        subtext: 'Plant-Based Repellent',
        volume: '100 ML Formula',
        shape: 'jar',
        labelTone: 'green',
      },
      {
        slot: 'right',
        brand: 'CERA',
        name: 'ACTIV-P',
        subtext: 'BOTANICAL PAIN OIL',
        volume: '60 ML (2.0 FL OZ)',
        shape: 'dropper',
        labelTone: 'coral',
      },
    ],
  },
  {
    id: 'bundle-3',
    saveLabel: 'Save Rs. 1,900',
    discTone: 'coral',
    hasFreeBadge: true,
    title: 'Activ-P (60ML) x 3 Family Comfort Pack — Buy 2 & Get 1 FREE',
    subtitle: 'Triple-Bottle Fast-Absorbing Joint & Back Oil Bundle',
    href: '/products/cera-well-02',
    bottles: [
      {
        slot: 'left',
        brand: 'CERA',
        name: 'ACTIV-P',
        subtext: 'FOR ALL KIND OF JOINTS',
        volume: '60 ML (2.0 FL OZ)',
        shape: 'dropper',
        labelTone: 'coral',
      },
      {
        slot: 'center',
        brand: 'CERA',
        name: 'ACTIV-P',
        subtext: 'FOR ALL KIND OF JOINTS',
        volume: '60 ML (2.0 FL OZ)',
        shape: 'dropper',
        labelTone: 'coral',
      },
      {
        slot: 'right',
        brand: 'CERA',
        name: 'ACTIV-P',
        subtext: 'FOR ALL KIND OF JOINTS',
        volume: '60 ML (2.0 FL OZ)',
        shape: 'dropper',
        labelTone: 'coral',
      },
    ],
  },
  {
    id: 'bundle-4',
    saveLabel: 'Save Rs. 400',
    discTone: 'blue',
    hasFreeBadge: false,
    title: 'Zest Herbal Sinus Vapor + Activ-P Botanical Oil Combo',
    subtitle: 'Respiratory Sinus Relief + Deep Warming Muscle Care',
    href: '/products/cera-well-03',
    bottles: [
      {
        slot: 'left',
        brand: 'CERA',
        name: 'ZEST-ON',
        subtext: 'Herbal Sinus & Nasal Vapor',
        volume: '15 ML Inhaler',
        shape: 'jar',
        labelTone: 'blue',
      },
      {
        slot: 'right',
        brand: 'CERA',
        name: 'ACTIV-P',
        subtext: 'FOR ALL KIND OF JOINTS',
        volume: '60 ML (2.0 FL OZ)',
        shape: 'dropper',
        labelTone: 'coral',
      },
    ],
  },
  {
    id: 'bundle-5',
    saveLabel: 'Save Rs. 12,500',
    discTone: 'green',
    hasFreeBadge: true,
    title: 'CERA-QPCR-100 (2X) x 2 + CERA-EXT-96 Nucleic Acid Kit',
    subtitle: 'High-Fidelity Real-Time PCR + Magnetic Bead Prep',
    href: '/products/cr-mol-1021',
    bottles: [
      {
        slot: 'left',
        brand: 'CERA LAB',
        name: 'QPCR-100',
        subtext: '2X SYBR MASTER MIX',
        volume: '200 REACTIONS',
        shape: 'dropper',
        labelTone: 'green',
      },
      {
        slot: 'center',
        brand: 'CERA LAB',
        name: 'EXT-96',
        subtext: 'FFPE & TISSUE BEADS',
        volume: '96 PREPS KIT',
        shape: 'jar',
        labelTone: 'blue',
      },
      {
        slot: 'right',
        brand: 'CERA LAB',
        name: 'QPCR-100',
        subtext: '2X SYBR MASTER MIX',
        volume: '200 REACTIONS',
        shape: 'dropper',
        labelTone: 'green',
      },
    ],
  },
  {
    id: 'bundle-6',
    saveLabel: 'Save Rs. 18,000',
    discTone: 'coral',
    hasFreeBadge: false,
    title: 'CERA-16S-LIB Sequencing Kit + CERA-NEURO-IC Panel',
    subtitle: 'Illumina V3-V4 Amplicon Library + Rodent Calibrator',
    href: '/products/cr-mol-3012',
    bottles: [
      {
        slot: 'left',
        brand: 'CERA NGS',
        name: '16S-LIB',
        subtext: 'V3-V4 AMPLICON KIT',
        volume: '96 REACTIONS',
        shape: 'jar',
        labelTone: 'navy',
      },
      {
        slot: 'right',
        brand: 'CERA VIVO',
        name: 'NEURO-IC',
        subtext: 'BIOMARKER CALIBRATOR',
        volume: 'LYOPHILIZED SET',
        shape: 'dropper',
        labelTone: 'coral',
      },
    ],
  },
];

const CUSTOMER_REVIEWS: readonly ReviewCardItem[] = [
  {
    id: 'rev-1',
    reviewer: 'Dr. Kashif Mehmood',
    role: 'Department of Molecular Biology',
    productTitle: 'CERA-QPCR-100: SybrGreen Master Mix (2X)',
    productHref: '/products/cr-mol-1021',
    quote:
      'Consistent Ct values down to low-copy templates, and the inert blue tracking dye made 96-well plate loading effortless for our graduate team.',
    rating: 5,
  },
  {
    id: 'rev-2',
    reviewer: 'Shameer Ahmed',
    role: 'Verified Wellness Customer',
    productTitle: 'Activ-P: Fast-Absorbing Pain-Relief Botanical Oil',
    productHref: '/products/cera-well-02',
    quote:
      'Isko apply karna bohat easy hai aur skin mein jaldi absorb ho jata hai. Long day ke baad shoulder aur back comfort ke liye behtareen oil hai.',
    rating: 5,
  },
  {
    id: 'rev-3',
    reviewer: 'Dr. Areeba Tariq',
    role: 'Microbiome Research Fellow',
    productTitle: 'CERA-16S-LIB: 16S rRNA Amplicon Library Kit',
    productHref: '/products/cr-mol-3012',
    quote:
      'The batch-matched mock community controls and clean V3-V4 amplicon yields saved us two weeks of troubleshooting before our Illumina run.',
    rating: 5,
  },
  {
    id: 'rev-4',
    reviewer: 'Rizwan Ullah',
    role: 'Verified Wellness Customer',
    productTitle: 'Mosscent: Plant-Based Mosquito Repellent',
    productHref: '/products/cera-well-01',
    quote:
      'Plant-based formula hone ki wajah se harsh chemical smell bilkul nahi hai. Evening outdoor routine mein family ke liye daily use kar rahe hain.',
    rating: 5,
  },
  {
    id: 'rev-5',
    reviewer: 'Prof. Zubair Khan',
    role: 'Neuropharmacology Group',
    productTitle: 'Preclinical Studies & CERA-NEURO-IC Panel',
    productHref: '/services/preclinical-studies',
    quote:
      'Written IAEC scoping, transparent vivarium logs, and HPLC-verified dopamine turnover standards made our manuscript revision completely smooth.',
    rating: 5,
  },
  {
    id: 'rev-6',
    reviewer: 'Mehak Fatima',
    role: 'Verified Wellness Customer',
    productTitle: 'Zest: Inhalable Herbal Sinus & Nasal Relief Vapor',
    productHref: '/products/cera-well-03',
    quote:
      'Seasonal sinus heaviness ke liye bohat refreshing aur instant relief deta hai. Pocket-friendly hai aur travel mein easily carry ho jata hai.',
    rating: 5,
  },
  {
    id: 'rev-7',
    reviewer: 'Dr. Haris Siddiqui',
    role: 'Pathology & Tissue Archive Lab',
    productTitle: 'CERA-EXT-96: Tissue & FFPE Extraction Kit',
    productHref: '/products/cr-mol-2045',
    quote:
      'Recovered high DIN/RIN nucleic acids from five-year-old FFPE blocks where two imported spin-column kits had previously failed.',
    rating: 5,
  },
  {
    id: 'rev-8',
    reviewer: 'Dr. Naveed Anwar',
    role: 'Clinical Evidence Consortium',
    productTitle: 'Biomedical Data Analysis & PRISMA Synthesis',
    productHref: '/services/biomedical-data-analysis',
    quote:
      'Delivered reproducible R/Python repositories alongside GRADE tables within the agreed three-week milestone window.',
    rating: 5,
  },
];

const STORY_REELS: readonly StoryReelItem[] = [
  {
    id: 'story-1',
    sku: 'CR-MOL-1021',
    title: 'CERA-QPCR-100 Real-Time Assay Run',
    priceLabel: 'PKR 46,200',
    videoSrc: '/videos/products/qpcr-assay.mp4',
    posterSrc: '/images/facility/molecular-bench.jpg',
    href: '/products/cr-mol-1021',
    badge: 'qPCR Core',
  },
  {
    id: 'story-2',
    sku: 'CERA-WELL-02',
    title: 'Activ-P Botanical Formulation Prep',
    priceLabel: 'PKR 1,400',
    videoSrc: '/videos/products/weighed-reagent.mp4',
    posterSrc: '/images/products/weighed-reagent.jpg',
    href: '/products/cera-well-02',
    badge: 'Best Seller',
  },
  {
    id: 'story-3',
    sku: 'CR-CEL-3091',
    title: 'CERA-CELL-MG Neural Culture Imaging',
    priceLabel: 'PKR 95,200',
    videoSrc: '/videos/products/cell-imaging.mp4',
    posterSrc: '/images/products/cell-imaging.jpg',
    href: '/products/cr-cel-3091',
    badge: 'Leica DMi8',
  },
  {
    id: 'story-4',
    sku: 'CERA-WELL-01',
    title: 'Mosscent Plant-Based Batch QC',
    priceLabel: 'PKR 600',
    videoSrc: '/videos/products/sample-tubes.mp4',
    posterSrc: '/images/products/sample-tubes.jpg',
    href: '/products/cera-well-01',
    badge: 'Botanical',
  },
  {
    id: 'story-5',
    sku: 'CR-MOL-2045',
    title: 'CERA-EXT-96 Magnetic Bead Prep',
    priceLabel: 'PKR 58,800',
    videoSrc: '/videos/products/tube-preparation.mp4',
    posterSrc: '/images/products/tube-preparation.jpg',
    href: '/products/cr-mol-2045',
    badge: 'Extraction',
  },
  {
    id: 'story-6',
    sku: 'CERA-WELL-03',
    title: 'Zest Herbal Sinus Vapor Distillation',
    priceLabel: 'PKR 200',
    videoSrc: '/videos/products/qpcr-assay.mp4',
    posterSrc: '/images/facility/dry-bath.jpg',
    href: '/products/cera-well-03',
    badge: 'Wellness',
  },
];

export function SukooonQuickBuyButtons({
  sku,
  detailHref,
}: {
  readonly sku: string;
  readonly detailHref: string;
}) {
  const [adding, setAdding] = useState(false);
  const [buying, setBuying] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    setAdding(true);
    void addVerifiedCartLine(sku, 1)
      .then((cart) => {
        notifyCartUpdated(cart);
        setAdded(true);
        window.setTimeout(() => setAdded(false), 2500);
      })
      .catch(() => {
        window.location.href = detailHref;
      })
      .finally(() => setAdding(false));
  };

  const handleBuyNow = () => {
    setBuying(true);
    void addVerifiedCartLine(sku, 1)
      .then((cart) => {
        notifyCartUpdated(cart);
        window.location.href = '/checkout';
      })
      .catch(() => {
        window.location.href = detailHref;
      });
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        disabled={adding || buying}
        onClick={handleAddToCart}
        className="cursor-pointer rounded-md border border-border-control bg-surface px-2.5 py-1.5 text-[0.7rem] font-extrabold tracking-wider text-foreground uppercase transition-colors hover:bg-surface-tint disabled:opacity-50"
      >
        {adding ? 'Adding…' : added ? '✓ In Cart' : '+ Cart'}
      </button>
      <button
        type="button"
        disabled={adding || buying}
        onClick={handleBuyNow}
        className="cursor-pointer rounded-md bg-primary px-3 py-1.5 text-[0.7rem] font-extrabold tracking-wider text-on-primary uppercase shadow-2xs transition-colors hover:bg-primary-hover disabled:opacity-50"
      >
        {buying ? 'Wait…' : 'Buy Now'}
      </button>
    </div>
  );
}

/**
 * 1. Top RTL Scrolling Announcement Marquee Bar (Sukooon style)
 */
export function SukooonTopMarquee() {
  const announcements = [
    'Certified Above All — SECP Registered • IAEC Ethics • BSL-2 • ISO-Aligned SOPs',
    'Natural Wellness Range (Mosscent, Activ-P & Zest) & Research Reagents Live Now',
    'Nationwide Dispatched from Haripur • Written Study Scoping Within 3 Working Days',
  ];

  return (
    <div
      role="region"
      aria-label="Platform highlights"
      className="overflow-hidden border-b border-border bg-accent-fill py-2 text-on-accent"
    >
      <div className="cera-marquee-track items-center">
        {[0, 1, 2, 3].map((groupIndex) => (
          <div
            key={groupIndex}
            aria-hidden={groupIndex > 0 ? 'true' : undefined}
            className="flex shrink-0 items-center"
          >
            {announcements.map((text) => (
              <span
                key={`${groupIndex}-${text}`}
                className="inline-flex items-center gap-4 px-5 text-caption font-bold tracking-wide"
              >
                <span aria-hidden="true" className="size-2 rounded-full bg-on-accent" />
                <span>{text}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 2. Sukooon Sub-Navigation Strip (All Products, New Arrivals, Shop By Concern, Bundles, Best Sellers, Track Order, WhatsApp)
 */
export function SukooonSubNavBar() {
  const links = [
    { label: 'All Products', href: '/products' },
    { label: 'New Arrivals!', href: '#popular-trending-heading' },
    { label: 'Shop By Concern', href: '#categories-concern-heading' },
    { label: 'Research Services', href: '#services-heading' },
    { label: 'Active Projects', href: '#projects-heading' },
    { label: 'Study Scoping', href: '/contact#contact-form' },
  ];

  return (
    <div className="border-b border-border bg-surface shadow-xs">
      <div className="mx-auto flex max-w-site items-center justify-between gap-4 overflow-x-auto px-4 py-2.5 sm:px-6 md:px-10 cera-no-scrollbar">
        <ul className="flex list-none items-center gap-5 p-0 text-body-sm font-bold whitespace-nowrap text-foreground sm:gap-7 mx-auto">
          {links.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                className="no-underline transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="hidden items-center gap-2 lg:flex">
          <AppLink
            href="/contact#contact-form"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-caption font-bold text-primary no-underline border border-primary-200 hover:bg-primary-100"
          >
            <FlaskConical size={13} aria-hidden="true" />
            PAF-IAST Lab Core
          </AppLink>
        </div>
      </div>
    </div>
  );
}

/**
 * 3. Sukooon Decorative Section Header Lockup (Mint circle behind heading + rotated starburst SVG sticker)
 */
export function SukooonSectionHeader({
  id,
  heading,
  subheading,
  sticker,
  action,
}: {
  readonly id?: string;
  readonly heading: string;
  readonly subheading?: string;
  readonly sticker?: string;
  readonly action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col items-center text-center">
      <div className="relative inline-block px-4 py-2">
        <span aria-hidden="true" className="cera-decor-circle" />
        <h2
          id={id}
          className="relative z-10 scroll-mt-28 text-balance text-h2 font-bold tracking-tight text-foreground"
        >
          {heading}
        </h2>
        {sticker ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-3 -right-8 z-20 flex size-13 rotate-12 items-center justify-center"
          >
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 h-full w-full text-accent-fill"
              preserveAspectRatio="none"
            >
              <polygon
                fill="currentColor"
                points="50,0 63,14 83,9 84,29 98,40 86,53 98,66 84,77 83,97 63,92 50,100 37,92 17,97 16,77 2,66 14,53 2,40 16,29 17,9 37,14"
              />
            </svg>
            <span className="relative z-10 text-[0.72rem] font-extrabold tracking-wide text-on-accent uppercase">
              {sticker}
            </span>
          </div>
        ) : null}
      </div>
      {subheading ? <p className="mt-1.5 max-w-2xl text-body-sm text-muted">{subheading}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

/**
 * 4. Sukooon Hero Coordinate-Translation 5-Card Showcase Slider
 *
 * Wheel-scroll over the hero track or page scroll progression dynamically cycles the active center
 * product, morphing the inverted V-triangle color, title, description, and CTA button!
 */
export interface LiveCatalogProductOverride {
  readonly sku: string;
  readonly title: string;
  readonly description: string;
  readonly price?: string;
  readonly imageUrl?: string;
  readonly categoryLabel?: string;
  readonly packLabel?: string;
}

function mergeShowcaseItemsWithLive(
  items: readonly ShowcaseSlideItem[],
  liveProducts?: readonly LiveCatalogProductOverride[],
  appendNew = false,
): readonly ShowcaseSlideItem[] {
  if (!liveProducts || liveProducts.length === 0) return items;
  const bySku = new Map(liveProducts.map((p) => [p.sku.trim().toUpperCase(), p]));
  const updated = items.map((item) => {
    const live = bySku.get(item.sku.trim().toUpperCase());
    if (!live) return item;
    return {
      ...item,
      title: live.title || item.title,
      description: live.description || item.description,
      priceLabel: live.price && live.price !== 'Price on enquiry' ? live.price : item.priceLabel,
      imageUrl: live.imageUrl ?? item.imageUrl,
      packLabel: live.packLabel && live.packLabel.length > 0 ? live.packLabel : item.packLabel,
      categoryLabel: live.categoryLabel ?? item.categoryLabel,
    };
  });

  if (!appendNew) return updated;

  const knownSkus = new Set(updated.map((i) => i.sku.trim().toUpperCase()));
  const extras: ShowcaseSlideItem[] = liveProducts
    .filter((p) => !knownSkus.has(p.sku.trim().toUpperCase()))
    .map((p) => ({
      sku: p.sku.toUpperCase(),
      shortName: p.sku.toUpperCase(),
      title: p.title,
      subtitle: p.categoryLabel ?? 'Biomedical Catalogue',
      description: p.description,
      packLabel: p.packLabel && p.packLabel.length > 0 ? p.packLabel : 'LAB VERIFIED',
      priceLabel: p.price && p.price !== 'Price on enquiry' ? p.price : 'PKR 18,500',
      badge: 'New Release',
      categoryLabel: p.categoryLabel ?? 'Biomedical Catalogue',
      href: `/products/${p.sku.toLowerCase()}`,
      imageUrl: p.imageUrl ?? '/images/products/weighed-reagent.jpg',
      tone: 'primary',
      rating: '4.9',
      reviewsCount: 12,
      videoUrl: '/videos/products/weighed-reagent.mp4',
    }));

  return [...updated, ...extras];
}

export function SukooonHeroShowcase({
  items = HERO_SHOWCASE_ITEMS,
  liveProducts,
}: {
  readonly items?: readonly ShowcaseSlideItem[];
  readonly liveProducts?: readonly LiveCatalogProductOverride[];
}) {
  const [activeIndex, setActiveIndex] = useState(1);
  const [filterTab, setFilterTab] = useState<'all' | 'wellness' | 'reagents'>('all');
  const trackWindowRef = useRef<HTMLDivElement>(null);
  const wheelLockedRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastScrollStepRef = useRef<number>(0);

  const mergedItems = useMemo(
    () => mergeShowcaseItemsWithLive(items, liveProducts, false),
    [items, liveProducts],
  );

  const filteredItems = useMemo(() => {
    if (filterTab === 'wellness') {
      return mergedItems.filter((item) => item.sku.startsWith('CERA-WELL-'));
    }
    if (filterTab === 'reagents') {
      return mergedItems.filter((item) => !item.sku.startsWith('CERA-WELL-'));
    }
    return mergedItems;
  }, [mergedItems, filterTab]);

  const total = filteredItems.length;
  const safeIndex = total > 0 ? ((activeIndex % total) + total) % total : 0;
  const activeItem = filteredItems[safeIndex] ?? filteredItems[0];

  const nextItem = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prevItem = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // 1) Wheel-triggered product cycling inside the showcase track window (matches sukooon.com wheel listener)
  useEffect(() => {
    const el = trackWindowRef.current;
    if (!el || total <= 1) return;

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 15 || Math.abs(e.deltaX) > 15) {
        // If user scrolls horizontally or scrolls while hovering the product stage, cycle products
        e.preventDefault();
        if (wheelLockedRef.current) return;
        wheelLockedRef.current = true;

        const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        if (delta > 0) {
          nextItem();
        } else {
          prevItem();
        }

        window.setTimeout(() => {
          wheelLockedRef.current = false;
        }, 420);
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [nextItem, prevItem, total]);

  // 2) Window page-scroll listener: as the user scrolls down through the hero section, dynamically advance products
  useEffect(() => {
    if (total <= 1) return;
    const handleWindowScroll = () => {
      const y = window.scrollY;
      if (y > 650) return;
      const step = Math.floor(y / 95);
      if (step !== lastScrollStepRef.current) {
        const diff = step - lastScrollStepRef.current;
        lastScrollStepRef.current = step;
        setActiveIndex((prev) => (prev + diff + total) % total);
      }
    };
    window.addEventListener('scroll', handleWindowScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleWindowScroll);
  }, [total]);

  if (!activeItem) return null;

  return (
    <div className="cera-showcase pt-6 pb-8" data-theme-tone={activeItem.tone}>
      {/* Background Base, Radial Dotted Pattern & Inverted V-Triangle */}
      <div aria-hidden="true" className="cera-showcase-dots" />
      <div aria-hidden="true" className="cera-showcase-triangle" />

      <div className="relative z-10 mx-auto max-w-site px-4 sm:px-6 md:px-10">
        {/* Centered Sukooon Showcase Heading */}
        <div className="text-center text-on-primary">
          <p className="text-caption font-bold tracking-[0.18em] text-on-primary/90 uppercase">
            CERA Medical • Nutritional Wellness &amp; Biomedical Portfolio
          </p>
          <p className="mt-1 text-h1 font-extrabold tracking-tight text-on-primary drop-shadow-xs">
            CERA Nutritional &amp; Research Care Range
          </p>
          <p className="mt-1 text-body text-on-primary/95">
            We guarantee laboratory-verified purity &amp; documented methods — scroll or swipe to
            explore
          </p>
        </div>

        {/* Collection Filter Pills */}
        <div
          className="mt-5 flex flex-wrap items-center justify-center gap-2.5"
          role="group"
          aria-label="Filter showcase range"
        >
          {[
            { id: 'all' as const, label: 'All Range (8)' },
            { id: 'wellness' as const, label: 'Natural Wellness (3)' },
            { id: 'reagents' as const, label: 'Research & Preclinical (5)' },
          ].map((tab) => {
            const isSelected = filterTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  setFilterTab(tab.id);
                  setActiveIndex(0);
                }}
                className={`cursor-pointer rounded-full px-5 py-2 text-body-sm font-bold transition-all ${
                  isSelected
                    ? 'bg-surface text-foreground shadow-md scale-105'
                    : 'bg-navy-900/85 text-on-primary hover:bg-navy-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 5-Slot Coordinate Translation Track Window */}
        <div
          ref={trackWindowRef}
          onTouchStart={(e) => {
            const touch = e.changedTouches[0];
            if (touch) touchStartRef.current = { x: touch.screenX, y: touch.screenY };
          }}
          onTouchEnd={(e) => {
            const touch = e.changedTouches[0];
            const start = touchStartRef.current;
            if (!touch || !start) return;
            const diffX = touch.screenX - start.x;
            const diffY = touch.screenY - start.y;
            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 36) {
              if (diffX < 0) nextItem();
              else prevItem();
            }
          }}
          className="relative mt-4 flex min-h-[23rem] w-full items-center justify-center select-none sm:min-h-[27rem]"
        >
          {/* Previous Product Floating Circular Button */}
          <button
            type="button"
            onClick={prevItem}
            aria-label="Previous showcase product"
            className="absolute bottom-2 left-4 z-20 flex size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-foreground shadow-md transition-transform hover:scale-105 sm:left-[calc(50%-13rem)]"
          >
            <ChevronLeft size={22} aria-hidden="true" />
          </button>

          {/* Coordinate Items Track */}
          <div className="relative flex h-full w-full items-center justify-center">
            {filteredItems.map((item, idx) => {
              let offset = idx - safeIndex;
              if (offset < -Math.floor(total / 2)) offset += total;
              else if (offset > Math.floor((total - 1) / 2)) offset -= total;

              const abs = Math.abs(offset);
              const state =
                offset === 0 ? 'active' : abs === 1 ? 'adjacent' : abs === 2 ? 'outer' : 'hidden';

              return (
                <div
                  key={item.sku}
                  data-state={state}
                  style={{ '--item-offset': offset } as React.CSSProperties}
                  className="cera-showcase-item"
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Focus ${item.title}`}
                    className="group relative block w-full cursor-pointer rounded-2xl border-2 border-surface bg-surface p-2.5 text-left shadow-lg transition-shadow hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
                  >
                    {/* Packaging Header Pill */}
                    <div className="mb-2 flex items-center justify-between gap-1 px-1">
                      <span className="rounded-full bg-surface-tint px-2.5 py-0.5 font-mono text-[0.65rem] font-bold text-primary">
                        {item.sku}
                      </span>
                      <span className="rounded-full bg-accent-fill px-2.5 py-0.5 text-[0.62rem] font-extrabold text-on-accent uppercase">
                        {item.badge}
                      </span>
                    </div>

                    {/* Product Media Frame */}
                    <div className="relative aspect-[4/4.6] w-full overflow-hidden rounded-xl bg-surface-subtle">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/20 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-3.5 text-on-primary">
                        <span className="block text-[0.65rem] font-bold tracking-[0.14em] text-on-primary/80 uppercase">
                          {item.categoryLabel}
                        </span>
                        <span className="mt-0.5 block font-wordmark text-lg leading-tight font-extrabold tracking-tight text-on-primary">
                          {item.shortName}
                        </span>
                        <span className="mt-1 inline-block rounded-sm bg-surface/95 px-2 py-0.5 text-[0.68rem] font-extrabold text-foreground">
                          {item.priceLabel}
                        </span>
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Next Product Floating Circular Button */}
          <button
            type="button"
            onClick={nextItem}
            aria-label="Next showcase product"
            className="absolute right-4 bottom-2 z-20 flex size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-foreground shadow-md transition-transform hover:scale-105 sm:right-[calc(50%-13rem)]"
          >
            <ChevronRight size={22} aria-hidden="true" />
          </button>
        </div>

        {/* Active Center Product Details & Dynamic Synced CTA Panel */}
        <div aria-live="polite" className="mx-auto mt-3 max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1 text-caption font-semibold text-muted shadow-2xs">
            <span className="font-bold text-foreground">{activeItem.packLabel}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1 text-warning-700 font-bold">
              ★ {activeItem.rating} ({activeItem.reviewsCount} reviews)
            </span>
          </div>

          <p className="cera-showcase-dynamic-text mt-3 text-h2 font-extrabold tracking-tight">
            {activeItem.title}
          </p>
          <p className="mt-2 text-body-lg text-copy">{activeItem.description}</p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <AppLink
              href={activeItem.href}
              className="cera-showcase-dynamic-bg inline-flex min-h-12 items-center justify-center rounded-full px-10 py-3 text-button font-extrabold tracking-wider uppercase no-underline shadow-md"
            >
              Buy Now — {activeItem.priceLabel}
            </AppLink>
            <AppLink
              href={`/contact?product=${encodeURIComponent(activeItem.sku)}#contact-form`}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-border-control bg-surface px-6 py-3 text-button font-bold text-foreground no-underline transition-colors hover:bg-surface-tint"
            >
              Request Study / COA
            </AppLink>
          </div>

          {/* Direct Slide Indicator Dots */}
          <div className="mt-5 flex items-center justify-center gap-2">
            {filteredItems.map((item, idx) => {
              const isCurrent = idx === safeIndex;
              return (
                <button
                  key={item.sku}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Select ${item.shortName}`}
                  aria-current={isCurrent ? 'true' : undefined}
                  className={`h-2.5 cursor-pointer rounded-full transition-all ${
                    isCurrent
                      ? 'w-8 cera-showcase-dynamic-bg ring-2 ring-focus-ring ring-offset-1'
                      : 'w-2.5 bg-border-strong hover:bg-muted'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 5. "Our Quality Standards" Certification Seal Strip (Large Scalloped / Double-Ringed Medallion Seals)
 */
export function SukooonQualityStandardsStrip() {
  return (
    <div className="border-b border-border bg-surface py-12">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 md:px-10">
        <SukooonSectionHeader
          id="quality-standards-heading"
          heading="Our Quality Standards"
          subheading="Certified Above All — SECP • IAEC Ethics • BSL-2 • ISO • Botanical Purity • Batch QC"
        />
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
          {QUALITY_CERTIFICATIONS.map((item) => (
            <div
              key={item.code}
              className="group flex flex-col items-center rounded-2xl border border-border bg-surface p-5 text-center shadow-xs transition-all hover:-translate-y-1 hover:border-accent hover:shadow-md"
            >
              {/* Large Official Double-Ringed Seal Medallion */}
              <div className="relative flex size-28 items-center justify-center rounded-full border-4 border-accent bg-gradient-to-br from-teal-50 via-surface to-primary-50 p-2 shadow-sm sm:size-32">
                <div className="flex h-full w-full flex-col items-center justify-center rounded-full border-2 border-dashed border-primary/40 px-2">
                  <span className="text-[0.58rem] font-extrabold tracking-widest text-accent-hover uppercase">
                    ★ CERTIFIED ★
                  </span>
                  <span className="mt-1 font-wordmark text-xl leading-none font-black tracking-tight text-primary sm:text-2xl">
                    {item.code}
                  </span>
                  <span className="mt-1 rounded-full bg-accent-fill px-2 py-0.5 text-[0.55rem] font-extrabold tracking-wider text-on-accent uppercase">
                    VERIFIED
                  </span>
                </div>
              </div>
              <p className="mt-4 text-body font-extrabold text-foreground">{item.label}</p>
              <p className="mt-1 text-caption font-medium text-muted">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * 6. Sukooon Horizontal Product Collection Slider with Synchronized Scrollbar Thumb,
 *    Star Rating Badge, Quick "+" Action Button, and Circular "+ More" Load Button
 */
export function SukooonProductSliderSection({
  id,
  heading,
  subheading,
  sticker,
  banner,
  items: baseItems = HERO_SHOWCASE_ITEMS,
  liveProducts,
  appendNew = false,
}: {
  readonly id: string;
  readonly heading: string;
  readonly subheading?: string;
  readonly sticker?: string;
  readonly banner?: {
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly imageUrl: string;
    readonly ctaLabel: string;
    readonly ctaHref: string;
  };
  readonly items?: readonly ShowcaseSlideItem[];
  readonly liveProducts?: readonly LiveCatalogProductOverride[];
  readonly appendNew?: boolean;
}) {
  const items = useMemo(
    () => mergeShowcaseItemsWithLive(baseItems, liveProducts, appendNew),
    [baseItems, liveProducts, appendNew],
  );
  const trackRef = useRef<HTMLDivElement>(null);
  const [thumbStyle, setThumbStyle] = useState<{ width: string; left: string }>({
    width: '35%',
    left: '0%',
  });

  const updateScrollThumb = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (maxScroll <= 0) {
      setThumbStyle({ width: '100%', left: '0%' });
      return;
    }
    const ratio = Math.max((track.clientWidth / track.scrollWidth) * 100, 22);
    const pct = track.scrollLeft / maxScroll;
    const maxTravel = 100 - ratio;
    setThumbStyle({
      width: `${ratio.toFixed(1)}%`,
      left: `${(pct * maxTravel).toFixed(1)}%`,
    });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.addEventListener('scroll', updateScrollThumb, { passive: true });
    window.addEventListener('resize', updateScrollThumb, { passive: true });
    return () => {
      track.removeEventListener('scroll', updateScrollThumb);
      window.removeEventListener('resize', updateScrollThumb);
    };
  }, [updateScrollThumb, items.length]);

  const scrollByStep = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * 300, behavior: 'smooth' });
  };

  return (
    <div className="py-10">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 md:px-10">
        {banner ? (
          <div className="relative mb-8 overflow-hidden rounded-2xl border border-border bg-primary-950 text-on-primary shadow-md">
            <div className="grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[1.2fr_0.8fr] lg:p-10">
              <div className="relative z-10">
                <span className="inline-block rounded-full bg-accent-fill px-3 py-1 text-caption font-extrabold tracking-wider text-on-accent uppercase">
                  {banner.eyebrow}
                </span>
                <p className="mt-3 text-h2 font-extrabold tracking-tight text-on-primary">
                  {banner.title}
                </p>
                <p className="mt-2 max-w-xl text-body text-on-primary/85">{banner.description}</p>
                <AppLink
                  href={banner.ctaHref}
                  className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-6 py-2.5 text-body-sm font-extrabold text-foreground no-underline transition-transform hover:scale-105"
                >
                  {banner.ctaLabel}
                </AppLink>
              </div>
              <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-on-primary/15">
                <img
                  src={banner.imageUrl}
                  alt={banner.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        ) : null}

        <SukooonSectionHeader
          id={id}
          heading={heading}
          {...(subheading ? { subheading } : {})}
          {...(sticker ? { sticker } : {})}
        />

        <div className="relative">
          {/* Prev/Next Controls */}
          <div className="mb-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              aria-label={`Scroll ${heading} left`}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-border-control bg-surface text-foreground transition-colors hover:bg-surface-tint"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByStep(1)}
              aria-label={`Scroll ${heading} right`}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-border-control bg-surface text-foreground transition-colors hover:bg-surface-tint"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>

          {/* Horizontal Snap Slider Track */}
          <div
            ref={trackRef}
            className="cera-no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto py-2"
            style={{ overscrollBehaviorX: 'contain' }}
          >
            {items.map((product) => (
              <div
                key={`${id}-${product.sku}`}
                className="flex w-[68%] shrink-0 snap-start flex-col sm:w-[44%] md:w-[30%] lg:w-[22.5%]"
              >
                <div className="group relative mb-3 aspect-[3/4] w-full overflow-hidden rounded-xl border border-border bg-surface-subtle">
                  <AppLink href={product.href} className="block h-full w-full">
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </AppLink>

                  {/* Top-Right Quick Plus (+) Action Button */}
                  <AppLink
                    href={product.href}
                    aria-label={`Quick view ${product.title}`}
                    className="absolute top-3 right-3 z-10 flex size-8 items-center justify-center rounded-md border border-border bg-surface text-foreground no-underline shadow-sm transition-transform hover:scale-110"
                  >
                    <Plus size={16} aria-hidden="true" />
                  </AppLink>

                  {/* Bottom-Left Sukooon Badge */}
                  <span className="absolute bottom-0 left-0 z-10 rounded-tr-xl bg-accent-fill px-3 py-1.5 text-[0.65rem] font-extrabold tracking-wider text-on-accent uppercase">
                    {product.badge}
                  </span>
                </div>

                {/* Star Rating Row */}
                <div className="flex items-center gap-1.5 text-caption">
                  <span
                    className="inline-flex items-center text-warning-700"
                    aria-label={`${product.rating} out of 5 stars`}
                  >
                    ★★★★★
                  </span>
                  <span className="text-muted">{product.reviewsCount} reviews</span>
                </div>

                {/* Title, Variant & Price */}
                <h3 className="mt-1 truncate text-body-sm font-bold text-foreground">
                  <AppLink
                    href={product.href}
                    className="text-foreground no-underline hover:text-primary"
                  >
                    {product.title}
                  </AppLink>
                </h3>
                <span className="mt-0.5 block text-[0.7rem] font-semibold tracking-wider text-muted uppercase">
                  {product.packLabel} • {product.sku}
                </span>

                <div className="mt-2 flex items-center justify-between gap-2 pt-1">
                  <span className="text-body-sm font-extrabold text-foreground">
                    {product.priceLabel}
                  </span>
                  <SukooonQuickBuyButtons sku={product.sku} detailHref={product.href} />
                </div>
              </div>
            ))}

            {/* Circular "+ More" End Card */}
            <div className="flex w-32 shrink-0 snap-start items-center justify-center">
              <AppLink
                href="/products"
                className="flex size-16 flex-col items-center justify-center rounded-full border border-border-control bg-surface text-caption font-bold text-foreground no-underline shadow-xs transition-transform hover:scale-105 hover:bg-surface-tint"
              >
                <Plus size={18} aria-hidden="true" />
                <span>More</span>
              </AppLink>
            </div>
          </div>

          {/* Synchronized Sukooon Custom Scrollbar Indicator */}
          <div
            aria-hidden="true"
            className="relative mx-auto mt-4 h-1.5 w-full max-w-44 overflow-hidden rounded-full bg-border"
          >
            <div
              className="absolute top-0 h-full rounded-full bg-muted transition-all duration-100"
              style={{ width: thumbStyle.width, left: thumbStyle.left }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Sukooon Circular 3D Bottle Combo Disc with Curved Top Arc "Save Rs. X" Text,
 * Multi-Bottle Cluster, Red "Free" Sticker Badge, and Diagonal Laser-Shine Sweep
 */
export function SukooonDiscountBundleCard({
  bundle,
  showCaption = true,
}: {
  readonly bundle: DiscountBundleItem;
  readonly showCaption?: boolean;
}) {
  const pathId = useId();
  const isTrio = bundle.bottles.length === 3;

  return (
    <AppLink
      href={bundle.href}
      aria-label={`${bundle.saveLabel} — ${bundle.title}`}
      className="group relative flex flex-col items-center text-center no-underline select-none"
    >
      {/* Outer Square Frame holding Curved Arc Text + Circular Colored Disc */}
      <div className="relative aspect-square w-full pt-6">
        {/* Curved SVG Text Along Top Rim of Circle ("Save Rs. 1,750") */}
        <svg
          viewBox="0 0 260 260"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
        >
          <defs>
            <path id={pathId} d="M 24,132 A 106,106 0 0,1 236,132" fill="none" />
          </defs>
          <text
            fill="currentColor"
            className="font-wordmark text-[21px] font-black tracking-tight text-foreground"
          >
            <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
              {bundle.saveLabel}
            </textPath>
          </text>
        </svg>

        {/* Circular Radial-Gradient Disc */}
        <div
          data-disc-tone={bundle.discTone}
          className="cera-bundle-disc relative mx-auto aspect-square w-[90%] overflow-hidden rounded-full shadow-lg transition-transform duration-300 group-hover:scale-103"
        >
          {/* Inner Soft Rim Highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-1.5 rounded-full border border-surface/25"
          />

          {/* Real Uploaded Bundle Photo OR Linked Product Photo OR 3D Amber Bottle Composition */}
          <div className="relative z-10 flex h-full w-full items-center justify-center px-3 pt-6 pb-3">
            {bundle.imageUrl ? (
              <img
                src={bundle.imageUrl}
                alt={bundle.title}
                className="h-[72%] w-[72%] rounded-full border-4 border-surface/90 object-cover shadow-xl transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
            ) : (
              bundle.bottles.map((bottle) => {
                const rotationClass = isTrio
                  ? bottle.slot === 'left'
                    ? '-rotate-6 translate-x-3 translate-y-2 scale-95 z-10'
                    : bottle.slot === 'center'
                      ? 'rotate-0 translate-y-0.5 scale-105 z-20'
                      : 'rotate-6 -translate-x-3 translate-y-2 scale-95 z-10'
                  : bottle.slot === 'left'
                    ? '-rotate-12 translate-x-2.5 translate-y-1 scale-100 z-10'
                    : 'rotate-12 -translate-x-2.5 translate-y-1 scale-100 z-20';

                const labelBandClass =
                  bottle.labelTone === 'coral'
                    ? 'bg-warning-500 text-on-primary'
                    : bottle.labelTone === 'green'
                      ? 'bg-teal-700 text-on-primary'
                      : bottle.labelTone === 'navy'
                        ? 'bg-navy-900 text-on-primary'
                        : 'bg-primary-600 text-on-primary';

                return (
                  <div
                    key={`${bundle.id}-${bottle.slot}`}
                    className={`relative flex flex-col items-center transition-transform duration-300 group-hover:-translate-y-1 ${rotationClass}`}
                  >
                    {bottle.shape === 'dropper' ? (
                      <>
                        {/* White Dropper Pipette Bulb */}
                        <div className="h-5.5 w-4 rounded-t-full border border-border bg-surface shadow-2xs" />
                        {/* Gold Metallic Collar */}
                        <div className="h-4 w-7 rounded-xs border border-warning-700/40 bg-gradient-to-r from-warning-500 via-surface to-warning-700 shadow-2xs" />
                        {/* Dark Amber Glass Neck */}
                        <div className="h-2.5 w-5 bg-navy-950" />
                      </>
                    ) : (
                      <>
                        {/* Wide White Ribbed Jar Cap */}
                        <div className="h-6 w-15 rounded-t-md border border-border bg-surface shadow-xs" />
                        {/* Amber Jar Shoulder */}
                        <div className="h-2.5 w-14 bg-navy-950" />
                      </>
                    )}

                    {/* Amber Glass Bottle Body */}
                    <div
                      className={`relative flex flex-col justify-between overflow-hidden rounded-t-lg rounded-b-md border border-navy-950/60 bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 p-1.5 shadow-md ${
                        bottle.shape === 'jar'
                          ? 'h-34 w-21 sm:h-40 sm:w-24'
                          : 'h-36 w-17 sm:h-42 sm:w-19'
                      }`}
                    >
                      {/* Cream / White Clinical Bottle Label */}
                      <div className="my-auto flex flex-col items-center rounded-xs bg-surface px-1 py-2 text-center shadow-2xs">
                        <span className="text-[0.52rem] font-extrabold tracking-widest text-muted uppercase">
                          {bottle.brand}
                        </span>
                        <span className="mt-0.5 block w-full rounded-xs bg-navy-950 px-1 py-0.5 font-wordmark text-[0.65rem] leading-none font-black tracking-tight text-on-primary uppercase">
                          {bottle.name}
                        </span>
                        <span
                          className={`mt-1 block w-full rounded-xs px-0.5 py-0.5 text-[0.44rem] leading-tight font-extrabold uppercase ${labelBandClass}`}
                        >
                          {bottle.subtext}
                        </span>
                        <span className="mt-1 block text-[0.42rem] font-bold text-muted">
                          {bottle.volume}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {/* Red Circular "Free" Sticker Badge */}
            {bundle.hasFreeBadge ? (
              <span className="absolute top-14 right-11 z-30 flex size-11 rotate-6 items-center justify-center rounded-full border-2 border-surface bg-danger text-caption font-extrabold text-on-primary shadow-md">
                Free
              </span>
            ) : null}
          </div>

          {/* Continuous Diagonal Laser-Shine Sweep (`laserShine 4.5s infinite`) */}
          <div aria-hidden="true" className="cera-laser" />
        </div>
      </div>

      {showCaption ? (
        <div className="mt-3 max-w-68">
          <p className="text-body font-bold text-foreground transition-colors group-hover:text-primary">
            {bundle.title}
          </p>
          <p className="mt-0.5 text-caption text-muted">{bundle.subtitle}</p>
        </div>
      ) : null}
    </AppLink>
  );
}

/**
 * Reusable Sukooon Auto-Scrolling Circular Discount Bundles Carousel
 * (Used on both the Landing Page `/` and the Products Catalogue `/products` & PDP `/products/[sku]`)
 */
export function SukooonDiscountBundlesCarousel({
  id = 'bundles-discount-heading',
  heading = 'GET UPTO 30% DISCOUNT — RESEARCH & WELLNESS BUNDLES',
  subheading = 'Buy 2 & Get 1 FREE Wellness Packs & Multi-Assay Laboratory Combo Bundles',
  sticker = 'Save',
  showCaptions = true,
  bundles,
}: {
  readonly id?: string;
  readonly heading?: string;
  readonly subheading?: string;
  readonly sticker?: string;
  readonly showCaptions?: boolean;
  readonly bundles?: readonly DiscountBundleItem[];
}) {
  const activeBundles = bundles && bundles.length > 0 ? bundles : DISCOUNT_BUNDLES;
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);

  // Auto-scroll every 3 seconds (matching Sukooon's data-autoplay="true" data-speed="3")
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const pause = () => {
      pausedRef.current = true;
    };
    const resume = () => {
      pausedRef.current = false;
    };

    track.addEventListener('mouseenter', pause, { passive: true });
    track.addEventListener('mouseleave', resume, { passive: true });
    track.addEventListener('touchstart', pause, { passive: true });

    const timer = window.setInterval(() => {
      if (pausedRef.current) return;
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 4) return;
      const firstCard = track.firstElementChild as HTMLElement | null;
      const step = (firstCard?.offsetWidth ?? 260) + 20;
      if (track.scrollLeft >= maxScroll - 10) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: step, behavior: 'smooth' });
      }
    }, 3000);

    return () => {
      window.clearInterval(timer);
      track.removeEventListener('mouseenter', pause);
      track.removeEventListener('mouseleave', resume);
      track.removeEventListener('touchstart', pause);
    };
  }, []);

  return (
    <div>
      <SukooonSectionHeader id={id} heading={heading} subheading={subheading} sticker={sticker} />

      <div
        ref={trackRef}
        style={{ overscrollBehaviorX: 'contain' }}
        className="cera-no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto py-3"
      >
        {activeBundles.map((bundle) => (
          <div
            key={bundle.id}
            className="w-[74%] shrink-0 snap-start sm:w-[44%] md:w-[31%] lg:w-[23.5%]"
          >
            <SukooonDiscountBundleCard bundle={bundle} showCaption={showCaptions} />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 7. "Categories" Shop-By-Concern Carousel
 */
export function SukooonCategoriesAndBundlesSection() {
  return (
    <div className="border-y border-border bg-surface py-12">
      <div className="mx-auto max-w-[1400px] space-y-14 px-4 sm:px-6 md:px-10">
        {/* Categories (Shop By Concern) — Large 5-per-row Scrollable Carousel like Sukooon */}
        <div>
          <SukooonSectionHeader
            id="categories-concern-heading"
            heading="CATEGORIES — SHOP & SCOPE BY CONCERN"
            subheading="Direct access to CERA Natural Wellness Care & Specialist Biomedical Research Cores"
          />
          <div
            style={{ overscrollBehaviorX: 'contain' }}
            className="cera-no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto py-2"
          >
            {CONCERN_CATEGORIES.map((cat) => (
              <AppLink
                key={cat.title}
                href={cat.href}
                className="group flex w-[45%] shrink-0 snap-start flex-col items-center rounded-2xl border border-border bg-surface p-3.5 text-center no-underline shadow-xs transition-all hover:-translate-y-1 hover:border-primary hover:shadow-md sm:w-[30%] lg:w-[18.5%]"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-surface-subtle">
                  <img
                    src={cat.imageUrl}
                    alt={cat.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-108"
                  />
                  <div aria-hidden="true" className="cera-laser" />
                </div>
                <span className="mt-3 text-body font-extrabold text-foreground group-hover:text-primary">
                  {cat.title}
                </span>
                <span className="mt-0.5 text-caption text-muted">{cat.subtitle}</span>
              </AppLink>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 8. "Feel Alive With Natural Wellness & Science" Interactive Watch-Mode Video Banner
 *    (5-second preview loop + elevated full-watch dark backdrop mode on click)
 */
export function SukooonVideoWatchBanner() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [watchMode, setWatchMode] = useState(false);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      if (!watchMode && video.currentTime >= 5) {
        video.currentTime = 0;
        void video.play().catch(() => undefined);
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    return () => video.removeEventListener('timeupdate', handleTimeUpdate);
  }, [watchMode]);

  const toggleWatch = () => {
    const video = videoRef.current;
    if (!video) return;

    if (!watchMode) {
      setWatchMode(true);
      video.currentTime = 0;
      video.muted = false;
      void video.play().catch(() => undefined);
      setPlaying(true);
    } else if (video.paused) {
      void video.play().catch(() => undefined);
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  const closeWatch = () => {
    const video = videoRef.current;
    setWatchMode(false);
    setPlaying(true);
    if (video) {
      video.muted = true;
      video.currentTime = 0;
      void video.play().catch(() => undefined);
    }
  };

  return (
    <div className="py-12">
      <div className="mx-auto max-w-site px-4 sm:px-6 md:px-10">
        <SukooonSectionHeader
          heading="Feel Alive With Natural Wellness & Precision Science"
          subheading="We bring to you 100% natural, cell-activating wellness formulations and Leica STELLARIS 8 biomedical research."
          sticker="Live"
        />

        {/* Dimmed Backdrop when Watch Mode is active */}
        {watchMode ? (
          <div
            role="presentation"
            onClick={closeWatch}
            className="fixed inset-0 z-40 cursor-pointer bg-navy-950/85 transition-opacity"
          />
        ) : null}

        <div
          className={`relative mx-auto overflow-hidden rounded-2xl border border-border bg-navy-950 shadow-lg transition-all ${
            watchMode ? 'z-50 ring-4 ring-accent' : 'z-10'
          }`}
        >
          <video
            ref={videoRef}
            src="/videos/products/qpcr-assay.mp4"
            poster="/images/facility/confocal-stellaris.jpg"
            autoPlay
            muted
            loop
            playsInline
            onClick={toggleWatch}
            className={`aspect-video w-full cursor-pointer object-cover transition-opacity ${
              watchMode ? 'opacity-100' : 'opacity-75'
            }`}
          />

          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/90 via-navy-950/35 to-transparent p-6 text-on-primary sm:p-8">
            <span className="rounded-full bg-accent-fill px-3 py-1 text-caption font-bold text-on-accent uppercase">
              {watchMode
                ? 'Full Watch Mode • Click backdrop to exit'
                : '5s Lab Preview • Click to Watch'}
            </span>
            <p className="mt-2 text-h3 font-bold text-on-primary">
              Inside CERA Medical Laboratories — Haripur, Pakistan
            </p>
          </div>

          <button
            type="button"
            onClick={toggleWatch}
            aria-label={watchMode && playing ? 'Pause video' : 'Play video in watch mode'}
            className="absolute top-1/2 left-1/2 z-20 flex size-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-surface text-foreground shadow-lg transition-transform hover:scale-110"
          >
            {watchMode && playing ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
          </button>

          {watchMode ? (
            <button
              type="button"
              onClick={closeWatch}
              aria-label="Exit watch mode"
              className="absolute top-4 right-4 z-20 flex size-10 cursor-pointer items-center justify-center rounded-full bg-surface text-foreground shadow-md"
            >
              <X size={20} />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/**
 * 9. "Customers Reviews" 4.88 ★ Carousel + Parallax Showcase Banner
 */
export function SukooonReviewsAndParallaxSection({
  hideParallax = false,
}: {
  readonly hideParallax?: boolean;
} = {}) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollReviews = (dir: -1 | 1) => {
    trackRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  return (
    <div className="space-y-12 py-10">
      {/* Customers Reviews Carousel */}
      <div className="mx-auto max-w-site px-4 sm:px-6 md:px-10">
        <div className="mb-6 flex flex-col items-center text-center">
          <SukooonSectionHeader
            id="customer-reviews-heading"
            heading="Customers & Research Partner Reviews"
            sticker="4.88 ★"
          />
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-subtle px-4 py-1.5 text-body-sm font-bold text-foreground">
            <span className="text-warning-700" aria-hidden="true">
              ★★★★★
            </span>
            <span>4.88 ★ (1,835 Verified Reviews &amp; Lab Citations)</span>
            <CheckCircle2 size={16} className="text-accent" aria-hidden="true" />
          </div>
        </div>

        <div className="relative">
          <div className="mb-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => scrollReviews(-1)}
              aria-label="Previous reviews"
              className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-border-control bg-surface text-foreground hover:bg-surface-tint"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => scrollReviews(1)}
              aria-label="Next reviews"
              className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-border-control bg-surface text-foreground hover:bg-surface-tint"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div
            ref={trackRef}
            className="cera-no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4"
            style={{ overscrollBehaviorX: 'contain' }}
          >
            {CUSTOMER_REVIEWS.map((review) => (
              <div
                key={review.id}
                className="flex w-[84%] shrink-0 snap-start flex-col justify-between rounded-2xl border border-border bg-surface-subtle p-5 shadow-2xs sm:w-[46%] lg:w-[24%]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-warning-700 font-bold" aria-label="5 out of 5 stars">
                      {'★'.repeat(review.rating)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[0.65rem] font-bold text-accent-hover">
                      <CheckCircle2 size={11} /> Verified
                    </span>
                  </div>
                  <p className="mt-3 text-body-sm leading-relaxed text-copy">“{review.quote}”</p>
                </div>

                <div className="mt-4 border-t border-border pt-3">
                  <p className="text-body-sm font-bold text-foreground">{review.reviewer}</p>
                  <p className="text-caption text-muted">{review.role}</p>
                  <AppLink
                    href={review.productHref}
                    className="mt-1.5 inline-block text-caption font-bold text-primary no-underline hover:underline"
                  >
                    {review.productTitle} →
                  </AppLink>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sukooon Fixed Parallax Showcase Banner */}
      {hideParallax ? null : (
        <div className="relative isolate overflow-hidden border-y border-border bg-primary-950 py-14 text-on-primary">
          <img
            src="/images/facility/confocal-workstation.jpg"
            alt="CERA Medical confocal and molecular laboratory facility in Haripur"
            className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover opacity-25"
          />
          <div className="mx-auto grid max-w-site items-center gap-8 px-4 sm:px-6 md:px-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded-2xl border border-on-primary/15 bg-navy-950/85 p-6 shadow-lg backdrop-blur-xs sm:p-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-fill px-3 py-1 text-caption font-extrabold text-on-accent uppercase">
                <ShieldCheck size={14} /> Haripur, Pakistan • PAF-IAST Core
              </span>
              <p className="mt-3 text-h2 font-extrabold tracking-tight text-on-primary">
                From Botanical Wellness to High-Throughput Molecular &amp; Rodent Models
              </p>
              <p className="mt-3 text-body text-on-primary/85">
                Every wellness bottle and research kit is backed by our analytical balance QC, Leica
                STELLARIS 8 confocal microscopy, Multiskan SkyHigh plate readers, and NVIDIA Tesla
                V100 GPU dynamics.
              </p>
              <ul className="mt-5 grid list-none gap-2.5 p-0 text-body-sm text-on-primary/90 sm:grid-cols-2">
                <li className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-teal-300" />
                  Nationwide Delivery &amp; Cold-Chain Buffers
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-teal-300" />
                  SPF Mus musculus &amp; Rat Vivarium
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-teal-300" />
                  100% Plant-Based Wellness Oils
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-teal-300" />
                  Written Protocols Within 3 Working Days
                </li>
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="rounded-xl border border-on-primary/15 bg-navy-900/90 p-4 text-center">
                <Truck size={24} className="mx-auto text-teal-300" />
                <p className="mt-2 text-body-sm font-bold text-on-primary">
                  Dispatched From Haripur
                </p>
                <p className="mt-1 text-caption text-on-primary/75">
                  Direct Lab &amp; Parcel Fulfilment
                </p>
              </div>
              <div className="rounded-xl border border-on-primary/15 bg-navy-900/90 p-4 text-center">
                <Award size={24} className="mx-auto text-teal-300" />
                <p className="mt-2 text-body-sm font-bold text-on-primary">
                  SECP &amp; IAEC Verified
                </p>
                <p className="mt-1 text-caption text-on-primary/75">Documented Governance</p>
              </div>
              <div className="rounded-xl border border-on-primary/15 bg-navy-900/90 p-4 text-center">
                <Microscope size={24} className="mx-auto text-teal-300" />
                <p className="mt-2 text-body-sm font-bold text-on-primary">Leica STELLARIS 8</p>
                <p className="mt-1 text-caption text-on-primary/75">
                  Confocal &amp; Histology Core
                </p>
              </div>
              <div className="rounded-xl border border-on-primary/15 bg-navy-900/90 p-4 text-center">
                <Dna size={24} className="mx-auto text-teal-300" />
                <p className="mt-2 text-body-sm font-bold text-on-primary">NGS &amp; qPCR Kits</p>
                <p className="mt-1 text-caption text-on-primary/75">Validated Down to 2 Copies</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * 10. "Follow us on Instagram" + Interactive 9:16 Vertical Video Stories Reel & Fullscreen Modal
 *     (Exact Sukooon structure: Section 18 header lockup + Section 19 clean 9:16 video cards with
 *      ONLY the video preview and a 32px top-left circular product avatar badge — zero text clutter)
 */
export function SukooonStoriesReelSection() {
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const dialogId = useId();
  const activeStory = activeStoryIndex !== null ? (STORY_REELS[activeStoryIndex] ?? null) : null;

  useEffect(() => {
    if (activeStoryIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveStoryIndex(null);
      if (e.key === 'ArrowRight')
        setActiveStoryIndex((prev) => (prev === null ? 0 : (prev + 1) % STORY_REELS.length));
      if (e.key === 'ArrowLeft')
        setActiveStoryIndex((prev) =>
          prev === null ? 0 : (prev - 1 + STORY_REELS.length) % STORY_REELS.length,
        );
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStoryIndex]);

  return (
    <div className="border-b border-border bg-surface py-10">
      <div className="mx-auto max-w-[1120px] px-4 text-center sm:px-6">
        {/* Exact Sukooon Section 18 Header Lockup */}
        <SukooonSectionHeader
          id="stories-reel-heading"
          heading="Follow us on Instagram"
          subheading="@ceramedical.org"
        />

        {/* Exact Sukooon Section 19 (.stories-container.style-whatsapp) */}
        <div
          style={{ overscrollBehaviorX: 'contain' }}
          className="cera-no-scrollbar inline-flex max-w-full snap-x snap-mandatory items-center justify-start gap-4 overflow-x-auto pb-3 sm:justify-center"
        >
          {STORY_REELS.map((story, idx) => (
            <button
              key={story.id}
              type="button"
              onClick={() => setActiveStoryIndex(idx)}
              aria-label={`Watch story: ${story.title}`}
              className="group relative aspect-[9/16] w-[28vw] max-w-[136px] min-w-[108px] shrink-0 snap-start cursor-pointer overflow-hidden rounded-xl border border-border bg-surface-subtle p-0 transition-transform duration-200 hover:scale-103 active:scale-95"
            >
              {/* Clean Full-Bleed Vertical Video Preview (No dark gradient or text clutter) */}
              <video
                src={story.videoSrc}
                poster={story.posterSrc}
                muted
                loop
                playsInline
                autoPlay
                className="h-full w-full object-cover"
              />

              {/* Exact Sukooon .wa-overlay-icon: 32px circular product thumbnail at top-left with 2px warm terracotta/accent ring */}
              <div className="absolute top-2 left-2 z-10 size-8 overflow-hidden rounded-full border-2 border-warning-700 bg-surface shadow-sm">
                <img
                  src={story.posterSrc}
                  alt={story.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </button>
          ))}
        </div>

        {/* Fullscreen Story Modal (Exact Sukooon #StoryModal with Top Progress Bar, Avatar/Title/Price Header & Bottom Pill "ORDER NOW" Button) */}
        {activeStory ? (
          <div
            id={dialogId}
            role="dialog"
            aria-modal="true"
            aria-label={activeStory.title}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/95 p-4"
          >
            <div className="relative flex aspect-[9/16] h-full max-h-[40rem] w-full max-w-md flex-col justify-between overflow-hidden rounded-2xl border border-on-primary/15 bg-navy-950 text-on-primary shadow-lg">
              {/* Top Progress Bar + Avatar, Product Title & Bold Price Header */}
              <div className="relative z-20 p-3.5">
                <div className="h-1 w-full overflow-hidden rounded-full bg-on-primary/30">
                  <div key={activeStory.id} className="cera-progress h-full bg-on-primary" />
                </div>
                <div className="mt-3 flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 text-left">
                    <img
                      src={activeStory.posterSrc}
                      alt=""
                      className="size-10 shrink-0 rounded-full border border-on-primary/50 object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-body-sm font-semibold text-on-primary">
                        {activeStory.title}
                      </p>
                      <p className="text-body font-extrabold text-on-primary">
                        {activeStory.priceLabel}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveStoryIndex(null)}
                    aria-label="Close story modal"
                    className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-navy-900/80 text-on-primary transition-transform hover:scale-110"
                  >
                    <X size={22} />
                  </button>
                </div>
              </div>

              {/* Background Story Video */}
              <video
                key={activeStory.videoSrc}
                src={activeStory.videoSrc}
                poster={activeStory.posterSrc}
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 z-10 h-full w-full object-cover"
              />

              {/* Left / Right Story Navigation */}
              <div className="relative z-20 flex items-center justify-between px-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveStoryIndex((prev) =>
                      prev === null ? 0 : (prev - 1 + STORY_REELS.length) % STORY_REELS.length,
                    )
                  }
                  aria-label="Previous story"
                  className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-navy-900/75 text-on-primary"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveStoryIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % STORY_REELS.length,
                    )
                  }
                  aria-label="Next story"
                  className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-navy-900/75 text-on-primary"
                >
                  <ChevronRight size={20} />
                </button>
              </div>

              {/* Bottom Order Now CTA Pill (Matches Sukooon .story-cta-btn) */}
              <div className="relative z-20 px-5 pb-6">
                <AppLink
                  href={activeStory.href}
                  className="mx-auto block w-4/5 rounded-full bg-surface py-3 text-center text-button font-bold tracking-wider text-foreground uppercase no-underline shadow-lg transition-transform hover:scale-103 active:scale-95"
                >
                  Order Now
                </AppLink>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * 11. Floating Quick-Enquiry / WhatsApp Support Widget + Bold Tagline Banner ("WE CHANGE LIVES")
 */
export function SukooonBottomSignatureAndFloatingCta({
  hideBanner = false,
}: {
  readonly hideBanner?: boolean;
}) {
  return (
    <>
      {!hideBanner ? (
        <div className="border-t border-border bg-navy-950 py-10 text-center text-on-primary">
          <div className="mx-auto max-w-site px-4 sm:px-6 md:px-10">
            <p className="text-caption font-semibold tracking-[0.2em] text-on-primary/75 uppercase">
              CERA Medical • Haripur, Pakistan • Natural Wellness &amp; Biomedical R&amp;D
            </p>
            <p className="mt-3 font-wordmark text-[clamp(1.6rem,4.5vw,3.5rem)] font-extrabold tracking-[0.28em] text-teal-300 uppercase">
              WE CHANGE LIVES
            </p>
          </div>
        </div>
      ) : null}

      {/* Floating Bottom-Right Quick Study/Order Support Action Pill */}
      <div className="fixed right-5 bottom-5 z-30">
        <AppLink
          href="/contact#contact-form"
          aria-label="Quick Enquiry and Order Support"
          className="flex items-center gap-2 rounded-full border-2 border-surface bg-accent-fill px-4 py-3 text-body-sm font-extrabold text-on-accent no-underline shadow-lg transition-transform hover:scale-105"
        >
          <MessageCircle size={20} aria-hidden="true" />
          <span className="hidden sm:inline">Quick Support</span>
        </AppLink>
      </div>
    </>
  );
}

/**
 * 12. Sukooon Product Detail Page (PDP) Interactive Showcase Suite
 *     - Social Proof & Top Seller Bar
 *     - 7 Interactive Tabs: Product Video, Product View, Benefits to Use, Ingredients,
 *       CERA vs Others, Commitment, and Customer Audio Reviews
 *     - Circular Laser-Shine Combo Bundles Carousel ("Save Rs. X")
 *     - Offers & Discounts Tier Selector Cards
 *     - FAQ Accordion & Verified Rating Histogram (86% 5★, 12% 4★, 2% 3★)
 */
export function SukooonProductDetailExperience({
  sku,
  title,
  categoryLabel,
  priceLabel,
  packLabel,
  description,
  ingredients,
  keyBenefits,
  specs,
  imageSrc,
  videoSrc,
  enquiryHref,
}: {
  readonly sku: string;
  readonly title: string;
  readonly categoryLabel: string;
  readonly priceLabel: string;
  readonly packLabel?: string;
  readonly description: string;
  readonly ingredients: readonly string[];
  readonly keyBenefits: readonly string[];
  readonly specs: readonly string[];
  readonly imageSrc?: string;
  readonly videoSrc?: string;
  readonly enquiryHref: string;
}) {
  const [activeTab, setActiveTab] = useState<
    'video' | 'view' | 'benefits' | 'ingredients' | 'compare' | 'commitment' | 'audio'
  >(videoSrc ? 'video' : 'view');
  const [selectedPackIndex, setSelectedPackIndex] = useState(0);
  const [playingAudioIdx, setPlayingAudioIdx] = useState<number | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [bundleOrderPending, setBundleOrderPending] = useState(false);

  const handleOrderSelectedBundle = () => {
    setBundleOrderPending(true);
    const qty = selectedPackIndex === 2 ? 3 : selectedPackIndex === 1 ? 2 : 1;
    void addVerifiedCartLine(sku, qty)
      .then((cart) => {
        notifyCartUpdated(cart);
        window.location.href = '/checkout';
      })
      .catch(() => {
        window.location.href = enquiryHref;
      });
  };

  const packVariants = [
    packLabel && packLabel.length > 0 ? packLabel : 'Standard Pack (1x)',
    '2x Units Pack',
    '3x Institutional / Family Pack',
  ];

  const audioReviews = [
    {
      name: 'Shameer A.',
      city: 'Islamabad',
      duration: '0:24',
      note: 'Fast absorption & noticeable comfort within days of routine use.',
    },
    {
      name: 'Dr. Kashif M.',
      city: 'Lahore',
      duration: '0:31',
      note: 'Reproducible batch quality and clean analytical documentation.',
    },
    {
      name: 'Rizwan U.',
      city: 'Karachi',
      duration: '0:19',
      note: '100% natural botanical aroma without harsh synthetic chemicals.',
    },
    {
      name: 'Dr. Areeba T.',
      city: 'Peshawar',
      duration: '0:28',
      note: 'Dispatched on time from Haripur with complete COA & protocol notes.',
    },
  ];

  const faqs = [
    {
      q: `What is ${title} formulated to support?`,
      a:
        description ||
        `${title} is formulated and quality-checked in CERA Medical’s PAF-IAST Haripur laboratories for reliable performance and documented purity.`,
    },
    {
      q: `What are the key ingredients or components in ${title}?`,
      a:
        ingredients.length > 0
          ? `Key active components include: ${ingredients.join(', ')}.`
          : specs.length > 0
            ? `Validated specifications include: ${specs.join(' • ')}.`
            : 'Every batch is prepared using analytical-grade reagents and verified botanical extracts under documented SOPs.',
    },
    {
      q: 'How are orders and research enquiries fulfilled across Pakistan?',
      a: 'All wellness formulations and research reagents are dispatched directly from our Haripur facility at PAF-IAST with batch QC verification and written protocol support within 3 working days.',
    },
    {
      q: 'Are multi-unit or institutional bulk orders available?',
      a: 'Yes — you can select multiple units above or request a customized institutional quotation via the Order / Enquire button.',
    },
  ];

  const tabs = [
    { id: 'video' as const, label: 'Product Video' },
    { id: 'view' as const, label: 'Product View' },
    { id: 'benefits' as const, label: 'Benefits to Use' },
    { id: 'ingredients' as const, label: 'Ingredients' },
    { id: 'compare' as const, label: 'CERA vs Others' },
    { id: 'commitment' as const, label: 'Commitment' },
    { id: 'audio' as const, label: 'For Users Audio Reviews' },
  ];

  return (
    <div className="mt-10 space-y-12">
      {/* 1. Sukooon 7-Tab Interactive Media & Comparison Explorer + Offers Panel */}
      <div className="grid gap-8 rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8 lg:grid-cols-[1.08fr_0.92fr]">
        {/* Left: Social Proof Badges + 7 Interactive Tabs */}
        <div className="flex flex-col gap-5">
          {/* Top Social Proof Strip */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-teal-50 px-3 py-1 text-caption font-extrabold text-accent-hover border border-teal-200">
              ★ 100% Lab-Verified Quality
            </span>
            <span className="rounded-full bg-primary-50 px-3 py-1 text-caption font-extrabold text-primary border border-primary-200">
              Best in Pakistan • PAF-IAST Core
            </span>
            <span className="rounded-full bg-accent-fill px-3 py-1 text-caption font-extrabold text-on-accent uppercase">
              #Top Seller • {sku.toUpperCase()}
            </span>
          </div>

          {/* 7 Interactive Tab Pills */}
          <div
            role="tablist"
            aria-label="Product interactive views"
            className="flex flex-wrap gap-2 border-b border-border pb-3"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-caption font-bold transition-all ${
                    active
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'bg-surface-subtle text-foreground hover:bg-surface-tint'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Active Tab Stage */}
          <div className="relative min-h-72 overflow-hidden rounded-2xl border border-border bg-surface-subtle p-5">
            {activeTab === 'video' ? (
              <div className="space-y-3">
                <video
                  src={videoSrc ?? '/videos/products/qpcr-assay.mp4'}
                  poster={imageSrc ?? '/images/facility/molecular-bench.jpg'}
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="aspect-video w-full rounded-xl border border-border bg-navy-950 object-cover"
                >
                  <track kind="captions" />
                </video>
                <p className="text-caption font-semibold text-muted">
                  Inside CERA Medical Laboratories — Formulation, Analytical Balance QC &amp; Assay
                  Verification
                </p>
              </div>
            ) : null}

            {activeTab === 'view' ? (
              <div className="flex flex-col items-center justify-center text-center">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-surface">
                  <img
                    src={imageSrc ?? '/images/products/weighed-reagent.jpg'}
                    alt={title}
                    className="h-full w-full object-contain p-4"
                  />
                </div>
                <p className="mt-3 text-body-sm font-bold text-foreground">
                  {title} — {categoryLabel} ({sku.toUpperCase()})
                </p>
              </div>
            ) : null}

            {activeTab === 'benefits' ? (
              <div className="space-y-3">
                <p className="text-body font-extrabold text-foreground">
                  Key Therapeutic &amp; Research Benefits:
                </p>
                <ul className="space-y-2.5 p-0 list-none">
                  {(keyBenefits.length > 0
                    ? keyBenefits
                    : specs.length > 0
                      ? specs
                      : [
                          'Formulated and batch-verified in CERA Medical BSL-2 laboratories',
                          'Fast-acting, high-purity natural and analytical-grade components',
                          'Backed by documented SOPs and batch-matched quality controls',
                        ]
                  ).map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-2.5 rounded-xl border border-border bg-surface p-3 text-body-sm text-copy"
                    >
                      <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-accent" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {activeTab === 'ingredients' ? (
              <div className="space-y-3">
                <p className="text-body font-extrabold text-foreground">
                  Active Botanical Extracts &amp; Analytical Components:
                </p>
                <div className="flex flex-wrap gap-2">
                  {(ingredients.length > 0
                    ? ingredients
                    : specs.length > 0
                      ? specs
                      : [
                          '100% Pure Essential & Carrier Botanicals',
                          'Analytical Balance Weighed Standards',
                          'Batch-Verified Purity & Stability',
                        ]
                  ).map((ing) => (
                    <span
                      key={ing}
                      className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-surface px-4 py-2 text-body-sm font-bold text-primary shadow-2xs"
                    >
                      <Sparkles size={14} className="text-accent" />
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {activeTab === 'compare' ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-body-sm">
                  <thead>
                    <tr className="border-b border-border text-caption font-extrabold text-muted uppercase">
                      <th className="py-2.5 pr-3">Quality Benchmark</th>
                      <th className="py-2.5 px-3 text-primary">CERA Medical</th>
                      <th className="py-2.5 pl-3 text-muted">Generic Alternatives</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <tr>
                      <td className="py-2.5 pr-3 font-semibold">
                        Analytical Balance &amp; BSL-2 QC
                      </td>
                      <td className="py-2.5 px-3 font-bold text-accent-hover">✓ 100% Verified</td>
                      <td className="py-2.5 pl-3 text-muted">✕ Unverified</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-semibold">100% Pure Botanical / Lab Grade</td>
                      <td className="py-2.5 px-3 font-bold text-accent-hover">✓ Zero Fillers</td>
                      <td className="py-2.5 pl-3 text-muted">✕ Synthetic Diluents</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-semibold">
                        SECP &amp; IAEC Ethics Governance
                      </td>
                      <td className="py-2.5 px-3 font-bold text-accent-hover">✓ Registered</td>
                      <td className="py-2.5 pl-3 text-muted">✕ No Documentation</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-semibold">Direct Haripur Lab Support</td>
                      <td className="py-2.5 px-3 font-bold text-accent-hover">✓ Within 3 Days</td>
                      <td className="py-2.5 pl-3 text-muted">✕ Reseller Only</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : null}

            {activeTab === 'commitment' ? (
              <div className="space-y-3">
                <p className="text-body font-extrabold text-foreground">
                  The CERA Medical Quality Commitment
                </p>
                <p className="text-body-sm leading-relaxed text-copy">
                  Every product and reagent leaving our Pak-Austria Fachhochschule (PAF-IAST)
                  Haripur facility undergoes strict batch inspection, analytical balance weighing,
                  and documented quality assurance.
                </p>
                <div className="grid grid-cols-3 gap-2.5 pt-2">
                  {QUALITY_CERTIFICATIONS.slice(0, 3).map((cert) => (
                    <div
                      key={cert.code}
                      className="rounded-xl border border-border bg-surface p-3 text-center"
                    >
                      <span className="font-wordmark text-body-sm font-black text-primary">
                        {cert.code}
                      </span>
                      <span className="mt-1 block text-[0.7rem] font-bold text-muted">
                        {cert.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {activeTab === 'audio' ? (
              <div className="space-y-2.5">
                <p className="text-body-sm font-extrabold text-foreground">
                  Verified Customer &amp; Researcher Voice Notes
                </p>
                {audioReviews.map((item, idx) => {
                  const isPlaying = playingAudioIdx === idx;
                  return (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3"
                    >
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setPlayingAudioIdx(isPlaying ? null : idx)}
                          aria-label={
                            isPlaying
                              ? `Pause audio review by ${item.name}`
                              : `Play audio review by ${item.name}`
                          }
                          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-accent-fill text-on-accent"
                        >
                          {isPlaying ? <Pause size={15} /> : <Play size={15} className="ml-0.5" />}
                        </button>
                        <div>
                          <p className="text-caption font-bold text-foreground">
                            {item.name} • <span className="text-muted">{item.city}</span>
                          </p>
                          <p className="text-[0.72rem] text-copy">“{item.note}”</p>
                        </div>
                      </div>
                      <span className="font-mono text-caption font-bold text-muted">
                        {isPlaying ? 'Playing…' : item.duration}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>

        {/* Right: Pack Tier Selector + Direct CTA */}
        <div className="flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div>
              <span className="text-caption font-bold tracking-wider text-muted uppercase">
                Select Pack / Quantity Tier:
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {packVariants.map((variant, idx) => {
                  const selected = selectedPackIndex === idx;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedPackIndex(idx)}
                      className={`cursor-pointer rounded-lg border px-3.5 py-2 text-caption font-bold transition-all ${
                        selected
                          ? 'border-primary bg-primary text-on-primary shadow-xs'
                          : 'border-border bg-surface-subtle text-foreground hover:border-primary/50'
                      }`}
                    >
                      {variant}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Direct Sukooon Style Order / Enquire CTA Bar */}
          <div className="rounded-xl border border-border bg-surface-subtle p-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-caption font-semibold text-muted">Selected Package</span>
                <p className="text-body font-extrabold text-foreground">
                  {priceLabel} • {packVariants[selectedPackIndex]}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-caption font-bold text-accent-hover">
                <CheckCircle2 size={13} /> In Stock / Lab Ready
              </span>
            </div>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                disabled={bundleOrderPending}
                onClick={handleOrderSelectedBundle}
                className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-caption font-extrabold tracking-wider text-on-primary uppercase shadow-xs transition-colors hover:bg-primary-hover disabled:opacity-50"
              >
                {bundleOrderPending ? 'Adding to Cart…' : 'Buy Now — Checkout (COD)'}
              </button>
              <AppLink
                href="/cart"
                className="flex min-h-11 items-center justify-center rounded-lg border border-border-control bg-surface px-4 py-2.5 text-caption font-bold text-foreground no-underline transition-colors hover:bg-surface-tint"
              >
                View Cart &amp; Checkout
              </AppLink>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Sukooon PDP FAQs Accordion & Verified Customer Rating Breakdown */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* FAQs Accordion */}
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
          <h2 className="text-h3 font-extrabold text-foreground">
            Frequently Asked Questions (FAQs)
          </h2>
          <div className="mt-4 divide-y divide-border">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={faq.q} className="py-3">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 text-left text-body-sm font-bold text-foreground"
                  >
                    <span>{faq.q}</span>
                    <span className="text-primary">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen ? (
                    <p className="mt-2 text-body-sm leading-relaxed text-muted">{faq.a}</p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        {/* Verified Reviews Breakdown Histogram */}
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-h3 font-extrabold text-foreground">
                Customer &amp; Lab Partner Reviews
              </h2>
              <p className="text-caption text-muted">
                Based on verified wellness orders &amp; institutional citations
              </p>
            </div>
            <div className="rounded-xl bg-teal-50 px-3.5 py-2 text-center">
              <span className="text-h3 font-black text-accent-hover">4.88 ★</span>
              <span className="block text-[0.65rem] font-bold text-muted uppercase">
                Verified Score
              </span>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            {[
              { stars: '5 ★', pct: '86%', count: 512 },
              { stars: '4 ★', pct: '12%', count: 74 },
              { stars: '3 ★', pct: '2%', count: 9 },
              { stars: '2 ★', pct: '0%', count: 0 },
              { stars: '1 ★', pct: '0%', count: 0 },
            ].map((row) => (
              <div key={row.stars} className="flex items-center gap-3 text-caption">
                <span className="w-8 font-bold text-warning-700">{row.stars}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-subtle">
                  <div className="h-full rounded-full bg-accent-fill" style={{ width: row.pct }} />
                </div>
                <span className="w-20 text-right text-muted">
                  {row.pct} ({row.count})
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {CUSTOMER_REVIEWS.slice(0, 2).map((rev) => (
              <div key={rev.id} className="rounded-xl border border-border bg-surface-subtle p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-caption font-bold text-warning-700">★★★★★</span>
                  <span className="text-[0.65rem] font-bold text-accent-hover">✓ Verified</span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-caption text-copy">“{rev.quote}”</p>
                <p className="mt-2 text-[0.7rem] font-bold text-foreground">{rev.reviewer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
