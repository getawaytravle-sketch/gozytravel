'use client';
import Link from 'next/link';
import { Plane, Facebook, Twitter, Instagram, Youtube, Linkedin } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="bg-card border-t border-border pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 text-primary">
              <Plane className="h-6 w-6" />
              <span className="font-bold text-xl tracking-tight">SkyBook</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Your premium travel concierge. We find the best flights and luxury hotels so you can focus on the journey.
            </p>
            <div className="flex gap-4 pt-2">
              <Link href="#" className="text-muted-foreground hover:text-primary"><Facebook className="h-5 w-5" /></Link>
              <Link href="#" className="text-muted-foreground hover:text-primary"><Twitter className="h-5 w-5" /></Link>
              <Link href="#" className="text-muted-foreground hover:text-primary"><Instagram className="h-5 w-5" /></Link>
              <Link href="#" className="text-muted-foreground hover:text-primary"><Youtube className="h-5 w-5" /></Link>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-primary transition-colors">{t('home')}</Link></li>
              <li><Link href="/flights" className="hover:text-primary transition-colors">{t('flights')}</Link></li>
              <li><Link href="/hotels" className="hover:text-primary transition-colors">{t('hotels')}</Link></li>
              <li><Link href="/destinations/paris" className="hover:text-primary transition-colors">{t('destinations')}</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/contact" className="hover:text-primary transition-colors">Help Center</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">{t('contact')}</Link></li>
              <li><Link href="/about" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link href="/about" className="hover:text-primary transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>123 Travel Avenue, Suite 400</li>
              <li>New York, NY 10001, USA</li>
              <li>support@skybook.example.com</li>
              <li>+1 (555) 123-4567</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} SkyBook. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
