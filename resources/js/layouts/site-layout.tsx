import type { ReactNode } from 'react';
import CookieBanner from '@/components/cookie-banner';
import FlashMessage from '@/components/flash-message';
import SiteFooter from '@/components/site-footer';
import SiteHeader from '@/components/site-header';

/**
 * Wraps every page: header, flash messages, footer and cookie banner.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-svh flex-col bg-background text-foreground">
            <SiteHeader />
            <FlashMessage />
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <CookieBanner />
        </div>
    );
}
