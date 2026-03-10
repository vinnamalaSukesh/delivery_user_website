'use client'
import Link from 'next/link';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFacebook, faInstagram, faTwitter } from '@fortawesome/free-brands-svg-icons';
import { useConfigStore } from '@/store/config';

export default function Footer() {
  const { config } = useConfigStore()
  return (
    <footer className="bg-gray-900 text-gray-300 w-full">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Image 
                src="/logo.png" 
                alt="Sattvic Foods" 
                width={32} 
                height={32}
                className="rounded-lg"
              />
              <span className="text-xl font-bold text-white">Sattvic Foods</span>
            </div>
            <p className="text-sm">
              Your multi-vendor destination for delicious, healthy, and sattvic meals from the best restaurants.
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
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/restaurants" className="hover:text-green-500 transition">
                  Browse Restaurants
                </Link>
              </li>
              <li>
                <Link href="/cuisines" className="hover:text-green-500 transition">
                  Cuisines
                </Link>
              </li>
              <li>
                <Link href="/deals" className="hover:text-green-500 transition">
                  Deals & Offers
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-green-500 transition">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* For Restaurants */}
          <div>
            <h3 className="text-white font-semibold mb-4">For Restaurants</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/partner" className="hover:text-green-500 transition">
                  Partner with Us
                </Link>
              </li>
              <li>
                <Link href="/vendor-login" className="hover:text-green-500 transition">
                  Vendor Login
                </Link>
              </li>
              <li>
                <Link href="/vendor-app" className="hover:text-green-500 transition">
                  Download Vendor App
                </Link>
              </li>
              <li>
                <Link href="/guidelines" className="hover:text-green-500 transition">
                  Guidelines
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-white font-semibold mb-4">Support</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/help" className="hover:text-green-500 transition">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-green-500 transition">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-green-500 transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-green-500 transition">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} Sattvic Foods. All rights reserved. Developed by Sukesh Reddy</p>
        </div>
      </div>
    </footer>
  );
}