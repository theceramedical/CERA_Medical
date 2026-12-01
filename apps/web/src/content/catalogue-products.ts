import type { PublicProduct } from '@cera/contracts/projections';

import { VERIFIED_PORTFOLIO_PRODUCTS, type CatalogProduct } from './products-catalog.ts';

export const WELLNESS_PORTFOLIO_PRODUCTS: readonly CatalogProduct[] = [
  {
    sku: 'CERA-WELL-01',
    category: 'catalogue',
    categoryLabel: 'Natural Botanical Wellness',
    title: 'MOSSCENT: Plant-Based Mosquito Repellent & Dermal Defense Spray',
    description:
      'Formulated in CERA Medical laboratories for long-lasting plant-based dermal protection against mosquitoes with soothing essential oils and zero harsh synthetic DEET.',
    specs: [
      '100% Plant-Based Essential Oil Active Blend',
      'Non-Greasy Fast-Drying Dermal Spray',
      'DEET-Free & Family Safe Outdoor Formula',
      'Batch-Checked for Purity in PAF-IAST Haripur Labs',
    ],
    ingredients: [
      'Citronella Essential Oil',
      'Lemongrass Extract',
      'Eucalyptus Globulus Oil',
      'Peppermint & Cedarwood Botanical Base',
    ],
    keyBenefits: [
      'Provides up to 6 hours of natural mosquito and insect deterrence',
      'Soothes skin without synthetic chemical irritation or sticky residue',
      'Pleasant herbal citrus aroma suitable for daily indoor and outdoor routines',
    ],
    directions:
      'Shake well before use. Hold 15–20 cm from exposed skin or clothing and spray evenly. Reapply every 4–6 hours during outdoor activity.',
    packLabel: '100 ML Spray Bottle',
    price: 'PKR 600',
    listPriceMinor: 60_000,
    checkoutEnabled: true,
    inStock: true,
    fulfillment: 'physical',
    imageUrl: '/images/products/sample-tubes.jpg',
  },
  {
    sku: 'CERA-WELL-02',
    category: 'catalogue',
    categoryLabel: 'Joint & Muscle Care',
    title: 'ACTIV-P: Fast-Absorbing Pain-Relief Botanical Oil Blend',
    description:
      'Ultra-potent warming botanical oil blend engineered for rapid dermal absorption, targeted joint mobility, and soothing muscle recovery for knees, back, and shoulders.',
    specs: [
      'Deep Warming Botanical Terpene Complex',
      'Rapid Dermal Penetration & Non-Staining Base',
      '100% Pure Essential Oils in Cold-Pressed Carrier',
      'Analytical Balance & Batch QC Verified at PAF-IAST',
    ],
    ingredients: [
      'Wintergreen (Methyl Salicylate Botanical Oil)',
      'Eucalyptus & Camphor Terpene Fraction',
      'Capsicum Oleoresin Warming Extract',
      'Clove Bud & Sesame Carrier Oil Base',
    ],
    keyBenefits: [
      'Provides a deep, warming massage experience for knees, back, neck, and shoulders',
      'Supports muscle comfort and joint mobility after long days and physical activity',
      'Fast-absorbing, non-greasy natural formula crafted under laboratory SOPs',
    ],
    directions:
      'Apply 5 to 7 drops onto the desired joint or muscle area and massage gently for 2–3 minutes until absorbed. Use twice daily.',
    packLabel: '60 ML Dropper Bottle',
    price: 'PKR 1,400',
    listPriceMinor: 140_000,
    checkoutEnabled: true,
    inStock: true,
    fulfillment: 'physical',
    imageUrl: '/images/products/weighed-reagent.jpg',
  },
  {
    sku: 'CERA-WELL-03',
    category: 'catalogue',
    categoryLabel: 'Respiratory & Sinus Care',
    title: 'ZEST: Inhalable Herbal Sinus & Nasal Relief Vapor Essence',
    description:
      'Concentrated herbal inhalation vapor formulated to clear nasal passages, ease seasonal sinus heaviness, and refresh respiratory comfort instantly.',
    specs: [
      'Concentrated Volatile Menthol & Cineole Vapors',
      'Pocket-Ready Inhalable Roll/Dropper Format',
      '100% Natural Steam-Distilled Essential Oils',
      'Zero Synthetic Propellants or Preservatives',
    ],
    ingredients: [
      'Mentha Piperita (Crystal Menthol)',
      'Eucalyptus Radiata (1,8-Cineole)',
      'Camphor & Pine Needle Distillate',
      'Thymol & Clove Vapor Essence',
    ],
    keyBenefits: [
      'Rapidly refreshes stuffy nasal passages during seasonal allergies or colds',
      'Soothes sinus pressure and head heaviness with cooling herbal vapors',
      'Can be used directly via handkerchief inhalation or steam bowl diffusion',
    ],
    directions:
      'Add 2–3 drops to a tissue, handkerchief, or warm steam bowl and inhale deeply through the nose. Repeat as needed.',
    packLabel: '15 ML Vapor Bottle',
    price: 'PKR 200',
    listPriceMinor: 20_000,
    checkoutEnabled: true,
    inStock: true,
    fulfillment: 'physical',
    imageUrl: '/images/products/tube-preparation.jpg',
  },
];

export function catalogueProducts(): readonly PublicProduct[] {
  return [];
}

export function catalogueProductBySku(sku: string): PublicProduct | null {
  const normalized = sku.trim().toLowerCase();
  return catalogueProducts().find((product) => product.sku.toLowerCase() === normalized) ?? null;
}

export function getVerifiedPortfolioProductBySku(sku: string): CatalogProduct | null {
  const normalized = sku.trim().toLowerCase();
  return (
    VERIFIED_PORTFOLIO_PRODUCTS.find((product) => product.sku.toLowerCase() === normalized) ??
    WELLNESS_PORTFOLIO_PRODUCTS.find((product) => product.sku.toLowerCase() === normalized) ??
    null
  );
}

export interface ProductMedia {
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly videoSrc?: string;
}

/**
 * Photographs and clips that show the material itself: reagents, tubes, or the
 * assay those products are used for. Instruments and procedures stay off this map.
 */
export const PRODUCT_MEDIA: Readonly<Record<string, ProductMedia>> = {
  'CERA-WELL-01': {
    imageSrc: '/images/products/sample-tubes.jpg',
    imageAlt: 'Mosscent plant-based mosquito repellent formulation bottles in CERA lab.',
    videoSrc: '/videos/products/sample-tubes.mp4',
  },
  'CERA-WELL-02': {
    imageSrc: '/images/products/weighed-reagent.jpg',
    imageAlt: 'Activ-P fast-absorbing botanical pain-relief oil formulation.',
    videoSrc: '/videos/products/weighed-reagent.mp4',
  },
  'CERA-WELL-03': {
    imageSrc: '/images/products/tube-preparation.jpg',
    imageAlt: 'Zest inhalable herbal sinus and nasal relief vapor essence.',
    videoSrc: '/videos/products/tube-preparation.mp4',
  },
  'CR-MOL-1021': {
    imageSrc: '/images/facility/molecular-bench.jpg',
    imageAlt: 'CERA-QPCR-100 SybrGreen Master Mix on molecular bench.',
    videoSrc: '/videos/products/qpcr-assay.mp4',
  },
  'CR-MOL-3012': {
    imageSrc: '/images/products/sample-tubes.jpg',
    imageAlt: 'CERA-16S-LIB 16S rRNA Amplicon Library Preparation Kit.',
    videoSrc: '/videos/products/sample-tubes.mp4',
  },
  'CR-MOL-2045': {
    imageSrc: '/images/products/tube-preparation.jpg',
    imageAlt: 'CERA-EXT-96 High-Yield Tissue & FFPE Nucleic Acid Extraction Kit.',
    videoSrc: '/videos/products/tube-preparation.mp4',
  },
  'CR-CEL-3091': {
    imageSrc: '/images/products/cell-imaging.jpg',
    imageAlt: 'CERA-CELL-MG Primary Rodent Neural Cell Prep & Culture System.',
    videoSrc: '/videos/products/cell-imaging.mp4',
  },
  'CR-PRE-5510': {
    imageSrc: '/images/products/weighed-reagent.jpg',
    imageAlt: 'CERA-NEURO-IC In Vivo Neurotoxicity & Addiction Biomarker Panel.',
    videoSrc: '/videos/products/weighed-reagent.mp4',
  },
};

export function productMediaFor(sku: string): ProductMedia | undefined {
  return PRODUCT_MEDIA[sku.trim().toUpperCase()];
}
