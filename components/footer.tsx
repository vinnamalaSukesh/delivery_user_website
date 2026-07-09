'use client'
import Link from 'next/link';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFacebook, faInstagram, faTwitter } from '@fortawesome/free-brands-svg-icons';
import { useConfigStore } from '@/store/config';
import { useTranslations } from 'next-intl';

export default function Footer() {
  const { config } = useConfigStore()
  const t = useTranslations('footer');
  return (
    <footer className="bg-gray-900 text-gray-300 w-full">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Image
                src="/logo.png"
                alt={t('brand')}
                width={32}
                height={32}
                className="rounded-lg"
              />
              <span className="text-xl font-bold text-white">{t('brand')}</span>
            </div>
            <p className="text-sm">
              {t('description')}
            </p>
            <div className="flex gap-4 text-2xl">
              {config?.facebook_link && (
                <a href={config.facebook_link} className="hover:text-green-500 transition">
                  <FontAwesomeIcon icon={faFacebook}/>
                </a>
              )}
              {config?.twitter_link && (
                <a href={config.twitter_link} className="hover:text-green-500 transition">
                  <FontAwesomeIcon icon={faTwitter}/>
                </a>
              )}
              {config?.instagram_link && (
                <a href={config.instagram_link} className="hover:text-green-500 transition">
                  <FontAwesomeIcon icon={faInstagram}/>
                </a>
              )}
              {config?.youtube_link && (
                <a href={config.youtube_link} className="hover:text-green-500 transition">
                  <FontAwesomeIcon icon={['fab', 'youtube']} />
                </a>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">{t('quickLinks.title')}</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/food" className="hover:text-green-500 transition">
                  {t('quickLinks.browseRestaurants')}
                </Link>
              </li>
              <li>
                <Link href="/cuisines" prefetch={false} className="hover:text-green-500 transition">
                  {t('quickLinks.cuisines')}
                </Link>
              </li>
              <li>
                <Link href="/deals" prefetch={false} className="hover:text-green-500 transition">
                  {t('quickLinks.dealsAndOffers')}
                </Link>
              </li>
              <li>
                <Link href="/about" prefetch={false} className="hover:text-green-500 transition">
                  {t('quickLinks.aboutUs')}
                </Link>
              </li>
            </ul>
          </div>

          {/* For Restaurants */}
          <div>
            <h3 className="text-white font-semibold mb-4">{t('forRestaurants.title')}</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/partner" prefetch={false} className="hover:text-green-500 transition">
                  {t('forRestaurants.partnerWithUs')}
                </Link>
              </li>
              <li>
                <Link href="/vendor-login" prefetch={false} className="hover:text-green-500 transition">
                  {t('forRestaurants.vendorLogin')}
                </Link>
              </li>
              <li>
                <Link href="/vendor-app" prefetch={false} className="hover:text-green-500 transition">
                  {t('forRestaurants.downloadVendorApp')}
                </Link>
              </li>
              <li>
                <Link href="/guidelines" prefetch={false} className="hover:text-green-500 transition">
                  {t('forRestaurants.guidelines')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-white font-semibold mb-4">{t('support.title')}</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/help" prefetch={false} className="hover:text-green-500 transition">
                  {t('support.helpCenter')}
                </Link>
              </li>
              <li>
                <Link href="/contact" prefetch={false} className="hover:text-green-500 transition">
                  {t('support.contactUs')}
                </Link>
              </li>
              <li>
                <Link href="/privacy" prefetch={false} className="hover:text-green-500 transition">
                  {t('support.privacyPolicy')}
                </Link>
              </li>
              <li>
                <Link href="/terms" prefetch={false} className="hover:text-green-500 transition">
                  {t('support.termsAndConditions')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
          <p>{t('copyright', { year: new Date().getFullYear() })}</p>
        </div>
      </div>
    </footer>
  );
}