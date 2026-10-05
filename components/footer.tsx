'use client'
import Link from 'next/link';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFacebook, faInstagram, faTwitter, faYoutube } from '@fortawesome/free-brands-svg-icons';
import { useConfigStore } from '@/store/config';
import { useTranslations } from 'next-intl';

export default function Footer() {
  const { config } = useConfigStore()
  const t = useTranslations('footer');

  const socials = [
    { href: config?.facebook_link, icon: faFacebook, label: 'Facebook' },
    { href: config?.twitter_link, icon: faTwitter, label: 'Twitter' },
    { href: config?.instagram_link, icon: faInstagram, label: 'Instagram' },
    { href: config?.youtube_link, icon: faYoutube, label: 'YouTube' },
  ].filter((s) => s.href);

  const columns = [
    {
      title: t('quickLinks.title'),
      links: [
        ['/food', t('quickLinks.browseRestaurants')],
        ['/cuisines', t('quickLinks.cuisines')],
        ['/deals', t('quickLinks.dealsAndOffers')],
        ['/about', t('quickLinks.aboutUs')],
      ],
    },
    {
      title: t('forRestaurants.title'),
      links: [
        ['/partner', t('forRestaurants.partnerWithUs')],
        ['/vendor-login', t('forRestaurants.vendorLogin')],
        ['/vendor-app', t('forRestaurants.downloadVendorApp')],
        ['/guidelines', t('forRestaurants.guidelines')],
      ],
    },
    {
      title: t('support.title'),
      links: [
        ['/help', t('support.helpCenter')],
        ['/contact', t('support.contactUs')],
        ['/privacy', t('support.privacyPolicy')],
        ['/terms', t('support.termsAndConditions')],
      ],
    },
  ];

  return (
    <footer className="relative w-full overflow-hidden bg-zinc-950 text-zinc-400">
      <div className="pointer-events-none absolute -top-40 start-1/2 h-80 w-[700px] -translate-x-1/2 rounded-full bg-brand-600/20 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-12 md:pt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-[1.4fr_repeat(3,1fr)] lg:gap-12">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <div className="flex items-center gap-3">
              <Image src="/logo.png" alt={t('brand')} width={40} height={40} className="rounded-xl" />
              <span className="text-xl font-black tracking-tight text-white">{t('brand')}</span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed">{t('description')}</p>
            {socials.length > 0 && (
              <div className="mt-6 flex gap-3">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href ?? undefined}
                    aria-label={s.label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-lg text-zinc-300 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:bg-brand-600 hover:text-white"
                  >
                    <FontAwesomeIcon icon={s.icon} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="mb-5 text-sm font-bold uppercase tracking-widest text-white">{col.title}</h3>
              <ul className="space-y-3 text-sm">
                {col.links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} prefetch={false} className="transition hover:text-brand-400">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex md:mt-14 flex-col items-center justify-between gap-3 border-t border-white/10 pt-8 text-sm sm:flex-row">
          <p>{t('copyright', { year: new Date().getFullYear() })}</p>
          <p className="text-zinc-500">{t('stayInTouch')}</p>
        </div>
      </div>
    </footer>
  );
}
