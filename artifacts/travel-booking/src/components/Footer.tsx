'use client';
import Link from 'next/link';
import { Plane, Facebook, Twitter, Instagram, Youtube } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="bg-card border-t border-border pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 text-primary">
              <Plane className="h-6 w-6" />
              <span className="font-bold text-xl">GetAwayTravle</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t('brand_tagline')}
            </p>
            <div className="flex gap-4 pt-2">
              <Link href="#" aria-label="Facebook" className="text-muted-foreground hover:text-primary transition-colors"><Facebook className="h-5 w-5" /></Link>
              <Link href="#" aria-label="Twitter" className="text-muted-foreground hover:text-primary transition-colors"><Twitter className="h-5 w-5" /></Link>
              <Link href="#" aria-label="Instagram" className="text-muted-foreground hover:text-primary transition-colors"><Instagram className="h-5 w-5" /></Link>
              <Link href="#" aria-label="YouTube" className="text-muted-foreground hover:text-primary transition-colors"><Youtube className="h-5 w-5" /></Link>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{t('quick_links')}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-primary transition-colors">{t('home')}</Link></li>
              <li><Link href="/flights" className="hover:text-primary transition-colors">{t('flights')}</Link></li>
              <li><Link href="/hotels" className="hover:text-primary transition-colors">{t('hotels')}</Link></li>
              <li><Link href="/destinations/dubai" className="hover:text-primary transition-colors">{t('destinations')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{t('support')}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/contact" className="hover:text-primary transition-colors">{t('help_center')}</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">{t('contact')}</Link></li>
              <li><Link href="/about" className="hover:text-primary transition-colors">{t('privacy_policy')}</Link></li>
              <li><Link href="/about" className="hover:text-primary transition-colors">{t('terms')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{t('contact_us_footer')}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>الرياض، المملكة العربية السعودية</li>
              <li>طريق الملك فهد، حي العليا</li>
              <li>info@getawaytravle.com</li>
              <li dir="ltr" className="text-start">+966 11 000 0000</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} GetAwayTravle. {t('all_rights')}</p>
        </div>
      </div>
    </footer>
  );
}
