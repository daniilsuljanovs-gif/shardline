import { Link, usePage } from '@inertiajs/react';
import { CardLogos } from '@/components/card-logos';
import { openCookieSettings } from '@/components/cookie-banner';
import SiteLogo from '@/components/site-logo';
import { worldPages } from '@/components/world/world-ui';

const linkClass = 'transition-colors hover:text-cloud';

/**
 * Footer on every page: company details, support, all legal links,
 * Visa/Mastercard and Cookie settings (checklist items 1, 2, 5, 10, 14).
 */
export default function SiteFooter() {
    const { site } = usePage().props;
    const year = new Date().getFullYear();
    // The home page uses the wider column (shell), the other pages keep max-w-6xl
    const isHome = usePage().url.split(/[?#]/)[0] === '/';
    const wrap = isHome ? 'shell' : 'mx-auto max-w-6xl px-4 sm:px-6';

    return (
        <footer
            className="mt-24 border-t border-seam bg-[#11162499] text-[0.9375rem]"
            data-test="site-footer"
        >
            <div className={`${wrap} grid gap-10 py-12 md:grid-cols-12`}>
                <div className="space-y-4 md:col-span-12 lg:col-span-4">
                    <SiteLogo />
                    <p className="max-w-md text-haze">
                        {site.tagline}. {site.coin.name} are a virtual in-game
                        currency with no monetary value: they cannot be
                        withdrawn, exchanged or transferred. One-time payments,
                        no subscriptions. {site.min_age}+ only.
                    </p>
                    <address className="text-haze not-italic">
                        <strong className="font-semibold text-cloud">
                            {site.company.name}
                        </strong>
                        <br />
                        Company number: {site.company.number}
                        {site.company.vat && (
                            <>
                                <br />
                                VAT: {site.company.vat}
                            </>
                        )}
                        <br />
                        {site.company.address}, {site.company.country}
                    </address>
                </div>

                <div className="md:col-span-3 lg:col-span-2">
                    <h3 className="mb-4 text-lg tracking-wider uppercase">
                        Game
                    </h3>
                    <ul className="space-y-2.5 text-haze">
                        <li>
                            <Link href="/play" className={linkClass}>
                                Play
                            </Link>
                        </li>
                        {worldPages.map((page) => (
                            <li key={page.href}>
                                <Link href={page.href} className={linkClass}>
                                    {page.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="md:col-span-5 lg:col-span-3">
                    <h3 className="mb-4 text-lg tracking-wider uppercase">
                        Legal
                    </h3>
                    <ul className="space-y-2.5 text-haze">
                        {site.legal_pages.map((page) => (
                            <li key={page.href}>
                                <Link href={page.href} className={linkClass}>
                                    {page.title}
                                </Link>
                            </li>
                        ))}
                        <li>
                            <button
                                type="button"
                                onClick={openCookieSettings}
                                className={linkClass}
                                data-test="cookie-settings"
                            >
                                Cookie settings
                            </button>
                        </li>
                    </ul>
                </div>

                <div className="md:col-span-4 lg:col-span-3">
                    <h3 className="mb-4 text-lg tracking-wider uppercase">
                        Company
                    </h3>
                    <ul className="space-y-2.5 text-haze">
                        <li>
                            <Link href="/about" className={linkClass}>
                                About Us
                            </Link>
                        </li>
                        <li>
                            <Link href="/contact" className={linkClass}>
                                Contact Us
                            </Link>
                        </li>
                        {site.shop_visible && (
                            <li>
                                <Link href="/shop" className={linkClass}>
                                    Prices
                                </Link>
                            </li>
                        )}
                        <li>
                            <a
                                href={`mailto:${site.support.email}`}
                                className={`${linkClass} break-all`}
                            >
                                {site.support.email}
                            </a>
                        </li>
                        <li>{site.support.hours}</li>
                    </ul>
                </div>
            </div>

            <div className="border-t border-seam">
                <div
                    className={`${wrap} flex flex-col items-start justify-between gap-4 py-6 text-sm text-haze md:flex-row md:items-center`}
                >
                    <p className="max-w-3xl">
                        © {year} {site.company.name}. All rights reserved.
                        Prices in {site.currency.code},{' '}
                        {site.currency.taxes_note.toLowerCase()}. Card payments
                        are processed securely by our payment provider; card
                        data never reaches this site.
                    </p>
                    <CardLogos className="shrink-0" />
                </div>
            </div>
        </footer>
    );
}
