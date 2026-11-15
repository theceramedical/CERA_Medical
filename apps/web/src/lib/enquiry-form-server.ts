import { listPublicServices } from './catalogue/client.ts';
import { getCloudflareDatabase } from './cloudflare/runtime.ts';
import { listPublishedDocuments, getPublicGlobal } from './cms/client.ts';
import { enquiryFormCopyFromSettings } from './enquiry-form-copy.ts';
import { enquiryServiceOptions } from './enquiry-service-options.ts';

export async function loadEnquiryFormData() {
  const [settings, presentations, catalogue] = await Promise.all([
    getPublicGlobal('site-settings'),
    listPublishedDocuments('servicePresentation'),
    listPublicServices(),
  ]);
  const copy = enquiryFormCopyFromSettings(settings);
  const services = (await getCloudflareDatabase())
    ? [
        ...presentations.map((p) => ({ slug: p.slug, title: p.title })),
        { slug: 'product-enquiry', title: 'Product enquiry' },
        { slug: 'research-collaboration', title: 'Research collaboration' },
        { slug: 'other-enquiry', title: 'Other enquiry' },
      ]
    : enquiryServiceOptions(catalogue.items, presentations, settings);
  return {
    ...(copy !== undefined ? { copy } : {}),
    services,
  };
}
