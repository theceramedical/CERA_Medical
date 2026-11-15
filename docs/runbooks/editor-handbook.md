# Cloudflare operations handover

This replaces the older Payload, Vendure, and ERPNext operating guide. Those server-backed dashboards are not deployed in the current Cloudflare production runtime.

## Current production status

- The public website runs on the Cloudflare Worker with D1, R2, and KV bindings.
- Enquiry submissions are stored in the D1 staff queue. Resend is not configured, so customer acknowledgements and staff alert emails are not being delivered.
- The staff queue and order-fulfilment pages use a staff-only Cloudflare Access assertion, an explicit email-to-role allowlist, and an MFA policy. The Worker code fails closed until its Access issuer, audience, role map, and MFA-policy assertion are configured.
- Customer sign-in and account pages are removed. Customers submit enquiries or use guest COD checkout when it is enabled.
- Checkout accepts cash on delivery only. The production checkout gate remains off; no online payment method is active.
- Products are editable at `/staff/products`, with draft/publish workflow and R2 image uploads.
- Projects, articles and services are editable at `/staff/content`. This is the live Cloudflare CMS; the local Payload/PostgreSQL service is not required. Other website layout/copy changes still require a reviewed deployment.
- The `/privacy` and `/terms` pages are marked as drafts. Have the owner review and approve them before treating the site as ready to collect customer data.

## Staff links

Use the Access-protected staff hostname:

- Enquiry queue: `https://staff.ceramedical.org/staff`
- Order fulfilment: `https://staff.ceramedical.org/staff/orders`
- Integration delivery status: `https://staff.ceramedical.org/staff/deliveries`
- Website CMS: `https://staff.ceramedical.org/staff/content`
- Product editor: `https://staff.ceramedical.org/staff/products`

## Managing projects, articles and services

1. Open **Website CMS**, then select the collection.
2. Open an existing entry or create a draft using a title and a unique URL slug. Slugs are fixed after creation; deleted slugs remain reserved to avoid resurrecting old content.
3. Edit the title, summary, body, category and display order. Projects also have Running/Completed status and an optional HTTPS publication URL.
4. Write body sections with `## Heading`, blank lines between paragraphs and `- ` bullet points. HTML is rendered as text, never executed.
5. Upload a JPEG, PNG, WebP or AVIF cover image up to 8 MB and supply its image description. Images are stored in R2.
6. Optionally set the search title, description and no-index flag. Project search metadata applies to its individual detail page, not the shared project listing.
7. **Save draft** keeps changes private and preserves the current published snapshot. **Preview saved draft** opens an authenticated preview; save first.
8. **Save and publish** makes the saved content public. Title and summary are required, as is body copy for articles/services and alternative text for an image.
9. **Unpublish** hides the entry while retaining its draft. To delete, tick the confirmation and select **Delete content**. Deletion hides the entry from the editor and public website; a database tombstone prevents the seed from bringing it back.

Only administrators and operations managers can write. Other staff roles are read-only. New published services become selectable in the contact form. Approved existing content is seeded once into D1; CMS data is authoritative afterwards. Publishing updates public listings, detail pages, homepage service/project features and sitemap data without a code deployment.

Cloudflare Access is the staff identity boundary. The Worker verifies its JWT, binds the email to the configured role allowlist, and requires the operator to confirm that independent MFA is enforced by the Access policy.

## Operator runbook

See [Cloudflare Workers operations](cloudflare-workers.md) for Wrangler deployment, D1 migrations, required Worker variables and secrets, verified smoke checks, and the current production blockers. Do not use the old `admin`, `crm`, or `catalogue` dashboard instructions while PR #14 is pending; the existing Payload and Vendure dashboards are not part of the Worker.
