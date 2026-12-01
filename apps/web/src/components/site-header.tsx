import { MessageCircle, Search } from 'lucide-react';
import NextLink from 'next/link';

import { sessionHasStaffRole } from '../lib/auth/portal-access.ts';
import { getSession } from '../lib/auth/session.ts';

import { SukooonSubNavBar, SukooonTopMarquee } from './home/sukooon-frontpage.client.tsx';
import { AppButtonLink, AppLink } from './link.tsx';
import { MAIN_NAV } from './navigation.ts';
import { SiteHeaderAuthActions } from './site-header-auth-actions.tsx';
import { SiteHeaderCartMenu } from './site-header-cart-menu.tsx';
import { HeaderScrollShadow } from './site-header.client.tsx';
import { DesktopNavLinks } from './site-nav-links.client.tsx';
import { MobileNav } from './site-nav.client.tsx';
import { SiteWordmark } from './site-wordmark.tsx';

/** Global Sukooon-style dual-tier navigation + RTL announcement marquee. */
export async function SiteHeader() {
  const session = await getSession();
  const signedIn = session !== null;
  const staff = session !== null && sessionHasStaffRole(session);
  return (
    <HeaderScrollShadow>
      {/* 1. Sukooon Top RTL Scrolling Announcement Marquee */}
      <SukooonTopMarquee />

      {/* 2. Sukooon Main Brand Bar (Wordmark + Main Nav + Search, Cart & Quick Order) */}
      <div className="mx-auto flex h-20 min-w-0 max-w-site items-center gap-3 px-4 sm:gap-4 sm:px-6 md:px-10">
        <NextLink
          href="/"
          className="inline-block shrink-0 rounded-md no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <SiteWordmark as="span" />
        </NextLink>

        <nav aria-label="Main" className="hidden flex-1 justify-center lg:flex">
          <DesktopNavLinks items={MAIN_NAV} />
        </nav>

        <div className="relative z-50 flex flex-1 items-center justify-end gap-1.5 sm:gap-2 lg:flex-none">
          <AppLink
            href="/search"
            aria-label="Search products and studies"
            className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-surface-subtle text-foreground no-underline transition-colors hover:bg-surface-tint"
          >
            <Search size={18} aria-hidden="true" />
          </AppLink>

          <SiteHeaderCartMenu />

          <div className="hidden items-center gap-2 lg:flex">
            <SiteHeaderAuthActions signedIn={signedIn} staff={staff} />
            <AppButtonLink
              href="/contact#contact-form"
              variant="accent"
              size="sm"
              iconStart={<MessageCircle size={15} aria-hidden="true" />}
            >
              Order / Enquire
            </AppButtonLink>
          </div>
          <MobileNav items={MAIN_NAV} signedIn={signedIn} staff={staff} />
        </div>
      </div>

      {/* 3. Sukooon Bottom Quick-Access Category & Bundles Strip */}
      <SukooonSubNavBar />
    </HeaderScrollShadow>
  );
}
