import { SESSION_COOKIE_NAME } from '@cera/contracts/session';
import { REQUEST_ID_HEADER, resolveRequestId } from '@cera/observability/request-id';
import { NextResponse } from 'next/server';

import { resolveRedirect } from './lib/cms/redirects.ts';
import { isInternalProbe, resolvePublicOrigin } from './lib/public-origin.ts';
import { buildCsp, STATIC_SECURITY_HEADERS } from './lib/security-headers.ts';
import { pairedPublicSiteOrigin } from './lib/site-url.ts';

import type { NextRequest } from 'next/server';

/**
 * Next.js 16 renamed `middleware.ts` to `proxy.ts` and fixed it to the Node.js runtime, so this
 * file may use Node built-ins and must not export a route segment config.
 *
 * Three jobs, and one deliberate non-job.
 *
 * 1. **Request ID.** One identifier for the whole request, forwarded downstream and echoed to the
 *    client, so a user who reports a problem can quote a value that appears in the logs.
 * 2. **Security headers,** including a per-request CSP nonce.
 * 3. **Redirect ergonomics,** retiring the removed customer portal and directing staff visitors
 *    to the protected staff entry point.
 *
 * **It is not an authorisation boundary,** and nothing here should ever be mistaken for one. It
 * checks that a session cookie is *present*; it does not open the seal, verify the signature,
 * check expiry, or look at roles. A forged cookie of the right name passes this and must be
 * rejected by the page-level session guards and Cloudflare API handlers, which verify the sealed
 * session and role for each operation.
 * ADR-004 records why: Auth.js v5 carried GHSA-8fpg-xm3f-6cx3, a middleware fail-open, and the
 * lesson is not "write the check more carefully" but "do not put the check here at all".
 */

/**
 * Route prefixes that need a session before they are worth rendering.
 *
 * Prefix matching rather than a regex, because the failure mode of a regex here is a route that
 * silently stops matching after a rename - and the consequence of a missed match is only a worse
 * redirect experience, never an authorisation hole, precisely because of the note above.
 */
const AUTHENTICATED_PREFIXES = ['/staff'] as const;

/** Where an unauthenticated visitor is sent. The page and API layers validate identity. */
const SIGN_IN_PATH = '/staff/sign-in';

/**
 * The parameter carrying where to return to after signing in.
 *
 * Validated on the way back out by the sign-in handler, not merely round-tripped: a `?next=` that accepts an
 * absolute URL is an open redirect, which is how a phishing link gets to wear our domain. Only a
 * path originating from this request is ever written into it here.
 */
const RETURN_TO_PARAM = 'next';

const LEGACY_SERVICE_TARGETS: Readonly<Record<string, string>> = {
  '/services/metagenomic-data-analysis':
    '/services/biomedical-data-analysis#metagenomics-and-microbiome-analysis',
  '/services/biomedical-omics-data-analysis':
    '/services/biomedical-data-analysis#omics-and-genomic-data-analysis',
  '/services/evidence-synthesis-technical-reports':
    '/services/biomedical-data-analysis#evidence-synthesis-and-technical-reports',
};

/** Legacy dashboards now land on their Cloudflare staff-portal replacements. */
const STAFF_HOST_TARGETS: Readonly<Record<string, string>> = {
  'admin.ceramedical.org': '/staff',
  'catalogue.ceramedical.org': '/staff/orders',
  'crm.ceramedical.org': '/staff',
};

export function proxy(request: NextRequest): NextResponse {
  const requestId = resolveRequestId(request.headers.get(REQUEST_ID_HEADER));

  /**
   * `crypto.randomUUID()` rather than a counter or a timestamp. A CSP nonce has exactly one
   * requirement - that an attacker cannot predict it - and anything derived from the clock or from
   * request order fails that requirement while looking fine.
   */
  const nonce = crypto.randomUUID();

  const pairedOrigin = pairedPublicSiteOrigin();
  const configuredSite = process.env.NEXT_PUBLIC_SITE_URL;
  let formActionOrigins: string[] | undefined;
  if (pairedOrigin !== undefined && configuredSite !== undefined && configuredSite.length > 0) {
    try {
      const canonicalOrigin = new URL(configuredSite).origin;
      if (pairedOrigin !== canonicalOrigin) {
        formActionOrigins = [canonicalOrigin, pairedOrigin];
      }
    } catch {
      formActionOrigins = undefined;
    }
  }

  const csp = buildCsp(nonce, {
    cmsOrigin: originOf(process.env.CMS_URL),
    mediaOrigin: originOf(process.env.S3_PUBLIC_URL),
    catalogueOrigin: originOf(process.env.VENDURE_PUBLIC_URL),
    apiOrigin: originOf(process.env.NEXT_PUBLIC_API_URL),
    formActionOrigins,
    allowDevEval: process.env.NODE_ENV === 'development',
  });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(REQUEST_ID_HEADER, requestId);

  /**
   * The CSP goes on the *request* as well as the response, and this is not redundant.
   *
   * It is how the nonce reaches the renderer: Next parses the incoming
   * `content-security-policy` header, extracts the nonce, and stamps it onto every script tag it
   * emits. Without this line the response policy is enforced against scripts that carry no nonce,
   * and the page loads with hydration blocked - which presents as a completely static site rather
   * than as an error.
   */
  requestHeaders.set('content-security-policy', csp);

  const response = redirectOrContinue(request, requestHeaders);

  response.headers.set(REQUEST_ID_HEADER, requestId);
  response.headers.set('content-security-policy', csp);
  // Cloudflare Email Obfuscation rewrites server-rendered email links and
  // injects a decoder script. That changes React's hydration input and the
  // injected script is correctly blocked by our nonce CSP. Cloudflare honors
  // no-transform and leaves the HTML untouched.
  if (
    request.method === 'GET' &&
    request.headers.get('accept')?.includes('text/html') &&
    !response.headers.has('cache-control')
  ) {
    response.headers.set('cache-control', 'no-transform');
  }
  for (const [name, value] of Object.entries(STATIC_SECURITY_HEADERS)) {
    response.headers.set(name, value);
  }

  return response;
}

/**
 * Either a redirect to sign-in, or the request passed through with its augmented headers.
 *
 * Split out so the header application above happens on exactly one object. Setting the security
 * headers on the pass-through branch and forgetting the redirect branch is the ordinary way this
 * kind of function ends up with an unprotected response, and the only redirect on this path is one
 * an unauthenticated visitor sees.
 */
function redirectOrContinue(request: NextRequest, requestHeaders: Headers): NextResponse {
  const canonical = canonicalRedirect(request);
  if (canonical !== null) return canonical;

  const pathname = normalisePath(request.nextUrl.pathname);

  if (process.env.MAINTENANCE_MODE === 'true') {
    const maintenanceResponse = maintenanceResponseFor(request, pathname, requestHeaders);
    if (maintenanceResponse !== null) return maintenanceResponse;
  }

  // Customer accounts and customer authentication have been retired. Send old bookmarks to the
  // public contact path rather than rendering dormant account pages or offering a dead sign-in.
  if (
    pathname === '/account' ||
    pathname.startsWith('/account/') ||
    ['/auth/sign-in', '/auth/sign-up', '/auth/verify-email'].includes(pathname) ||
    (pathname === '/auth/signed-out' && request.nextUrl.searchParams.get('audience') !== 'staff')
  ) {
    return NextResponse.redirect(new URL('/contact', request.nextUrl.origin), 308);
  }

  const legacyServiceTarget = LEGACY_SERVICE_TARGETS[pathname];
  if (legacyServiceTarget !== undefined) {
    const target = new URL(legacyServiceTarget, request.nextUrl.origin);
    target.search = request.nextUrl.search;
    return NextResponse.redirect(target, 301);
  }

  const cmsRedirect = resolveRedirect(pathname, readConfiguredRedirects());
  if (cmsRedirect !== null) {
    const target = new URL(cmsRedirect.to, request.nextUrl.origin);
    return NextResponse.redirect(target, cmsRedirect.permanent ? 308 : 307);
  }

  const needsSession = AUTHENTICATED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  // The staff sign-in screen is intentionally inside the staff route tree so it uses the
  // console shell, but it must remain reachable before a session exists.
  const isStaffSignIn = pathname === '/staff/sign-in';

  if (
    needsSession &&
    !isStaffSignIn &&
    !request.cookies.has(SESSION_COOKIE_NAME) &&
    !request.headers.has('Cf-Access-Jwt-Assertion')
  ) {
    const target = new URL(SIGN_IN_PATH, request.nextUrl.origin);
    target.searchParams.set(RETURN_TO_PARAM, `${pathname}${request.nextUrl.search}`);

    const response = NextResponse.redirect(target);
    // Never let a pre-login redirect survive a successful sign-in in a browser or router cache.
    response.headers.set('cache-control', 'private, no-store');
    return response;
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

function maintenanceResponseFor(
  request: NextRequest,
  pathname: string,
  requestHeaders: Headers,
): NextResponse | null {
  if (isStaffMaintenanceBypass(request, pathname) || isMaintenanceAssetPath(pathname)) {
    return null;
  }

  const maintenanceHeaders = {
    'cache-control': 'no-store, no-transform',
    'retry-after': '3600',
    'x-robots-tag': 'noindex, nofollow',
  };

  if (
    pathname === '/api' ||
    pathname.startsWith('/api/') ||
    pathname === '/v1' ||
    pathname.startsWith('/v1/')
  ) {
    return NextResponse.json(
      {
        error: 'maintenance',
        message: 'CERA Medical is currently under scheduled maintenance.',
      },
      { status: 503, headers: maintenanceHeaders },
    );
  }

  return NextResponse.rewrite(new URL('/maintenance', request.nextUrl.origin), {
    status: 503,
    request: { headers: requestHeaders },
    headers: maintenanceHeaders,
  });
}

function isStaffMaintenanceBypass(request: NextRequest, pathname: string): boolean {
  if (
    pathname === '/staff' ||
    pathname.startsWith('/staff/') ||
    pathname === '/api/staff' ||
    pathname.startsWith('/api/staff/') ||
    pathname === '/v1/ops' ||
    pathname.startsWith('/v1/ops/')
  ) {
    return true;
  }

  const configuredSite = process.env.NEXT_PUBLIC_SITE_URL;
  if (configuredSite === undefined || configuredSite.length === 0) return false;

  try {
    const publicRootHostname = new URL(configuredSite).hostname.toLowerCase().replace(/^www\./, '');
    const requestHostname = new URL(resolvePublicOrigin(request)).hostname.toLowerCase();
    return requestHostname === `staff.${publicRootHostname}`;
  } catch {
    return false;
  }
}

function isMaintenanceAssetPath(pathname: string): boolean {
  return (
    pathname.startsWith('/images/') ||
    pathname.startsWith('/icons/') ||
    pathname.startsWith('/media/') ||
    pathname === '/icon-maskable.svg' ||
    pathname === '/manifest.webmanifest'
  );
}

/**
 * `__Host-` session cookies are host-only. The application also enforces the canonical host to
 * prevent alternate routes from splitting a user's session.
 */
function canonicalRedirect(request: NextRequest): NextResponse | null {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (raw === undefined || raw.length === 0) return null;
  if (isInternalProbe(request)) return null;
  let canonical: URL;
  try {
    canonical = new URL(raw);
  } catch {
    return null;
  }
  const publicOrigin = resolvePublicOrigin(request);

  let publicHostname: string;
  try {
    publicHostname = new URL(publicOrigin).hostname.toLowerCase();
  } catch {
    return null;
  }

  const pathname = normalisePath(request.nextUrl.pathname);
  const siteHostname = canonical.hostname.toLowerCase();
  const publicRootHostname = siteHostname.replace(/^www\./, '');
  const staffHostname = `staff.${publicRootHostname}`;
  const staffOrigin = `${canonical.protocol}//${staffHostname}`;
  if (publicHostname === staffHostname) {
    if (pathname === '/') return NextResponse.redirect(new URL('/staff', staffOrigin), 308);
    return null;
  }

  const localHostname = ['localhost', '127.0.0.1', '::1'].includes(publicRootHostname);
  if (
    !localHostname &&
    (pathname === '/staff' || pathname.startsWith('/staff/')) &&
    (publicHostname === siteHostname || publicHostname === publicRootHostname)
  ) {
    const target = new URL(pathname, staffOrigin);
    target.search = request.nextUrl.search;
    return NextResponse.redirect(target, 308);
  }

  const staffTargetPath = STAFF_HOST_TARGETS[publicHostname];
  if (staffTargetPath !== undefined) {
    const target = new URL(staffTargetPath, staffOrigin);
    target.search = request.nextUrl.search;
    return NextResponse.redirect(target, 308);
  }

  if (publicOrigin === canonical.origin) return null;

  const target = new URL(request.nextUrl.pathname, canonical);
  target.search = request.nextUrl.search;
  const response = NextResponse.redirect(target, 308);
  response.headers.set('cache-control', 'public, max-age=3600');
  return response;
}

/**
 * Collapses a run of leading slashes to one.
 *
 * Used for both the prefix match and the return target, so the two cannot disagree about what path
 * a request is for.
 *
 * `NextResponse.redirect` needs an absolute target, so the origin is used for the sign-in location
 * itself - but the value written into `?next=` must be a path, or Phase 09 has an open redirect and
 * a phishing link gets to wear this domain. A `startsWith('/')` check is not enough to guarantee
 * that: a request to `https://host//evil.test` has a `pathname` of `//evil.test`, which is a
 * *protocol-relative* reference. A browser resolving it as a redirect target inherits the current
 * scheme and reads the rest as a host, so it is an absolute URL wearing a path's clothing.
 *
 * Normalising before the prefix match matters for the same reason: `//account` would otherwise miss
 * the match, skip the redirect, and never reach this function at all - which is how the defence
 * ends up in the code and not in the path that needs it.
 */
function normalisePath(pathname: string): string {
  return pathname.replace(/^\/+/, '/');
}

/**
 * Static CMS redirects for the edge. Live Payload fetches belong in the
 * request path of `apps/web` pages, not in every asset match. A JSON env
 * blob keeps this file free of a network hop on each document request.
 */
function readConfiguredRedirects(): readonly { from: string; to: string; permanent: boolean }[] {
  const raw = process.env.CMS_REDIRECTS_JSON;
  if (raw === undefined || raw.length === 0) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const redirects: { from: string; to: string; permanent: boolean }[] = [];
    for (const item of parsed) {
      if (item === null || typeof item !== 'object') continue;
      const record = item as Record<string, unknown>;
      if (typeof record.from !== 'string' || typeof record.to !== 'string') continue;
      redirects.push({
        from: record.from,
        to: record.to,
        permanent: record.permanent === false ? false : true,
      });
    }
    return redirects;
  } catch {
    return [];
  }
}

/**
 * Reduces a configured URL to its origin, for use in a CSP source list.
 *
 * Returns `undefined` rather than throwing on a malformed value. A bad `S3_PUBLIC_URL` should
 * produce a policy that is too strict - images fail visibly, in development, on the first page
 * load - not a request that 500s, and certainly not a policy with a fragment of a URL in it that
 * the browser silently drops along with the rest of the directive.
 */
function originOf(value: string | undefined): string | undefined {
  if (value === undefined || value.length === 0) return undefined;

  try {
    return new URL(value).origin;
  } catch {
    return undefined;
  }
}

export const config = {
  /**
   * Everything except Next's own static output and the metadata files.
   *
   * Those are served straight from disk with no document to protect and no session to consider,
   * and matching them would run this function - and mint a nonce - for every image and font on
   * every page load. `_next/static` is immutable and fingerprinted; `_next/image` is the
   * optimiser, whose output is an image.
   */
  matcher: [
    '/((?!_next/static|_next/image|api/health|favicon\\.ico|robots\\.txt|sitemap\\.xml).*)',
  ],
};
