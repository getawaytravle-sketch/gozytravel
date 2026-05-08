import { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Plane, Globe, Shield, Heart } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us | SkyBook',
  description: 'Learn about SkyBook, your premium travel concierge.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <h1 className="text-5xl font-bold mb-6 text-center text-primary">About SkyBook</h1>
          <p className="text-xl text-center text-muted-foreground mb-16">
            We believe that travel should be seamless, inspiring, and accessible to everyone. SkyBook is your premium concierge for discovering the world.
          </p>

          <div className="grid md:grid-cols-2 gap-12 mb-20">
            <div className="space-y-6">
              <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
                <Plane className="w-10 h-10 text-primary mb-4" />
                <h3 className="text-2xl font-semibold mb-2">Our Mission</h3>
                <p className="text-muted-foreground">To connect people with places, cultures, and experiences through a beautifully crafted, effortless booking platform.</p>
              </div>
            </div>
            <div className="space-y-6">
              <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
                <Globe className="w-10 h-10 text-primary mb-4" />
                <h3 className="text-2xl font-semibold mb-2">Global Reach</h3>
                <p className="text-muted-foreground">Partnering with thousands of airlines and luxury hotels globally to bring you the best options, wherever you want to go.</p>
              </div>
            </div>
          </div>

          <div className="bg-muted/50 rounded-3xl p-10 text-center">
            <h2 className="text-3xl font-bold mb-8">Why Travelers Choose Us</h2>
            <div className="grid sm:grid-cols-2 gap-8 text-left">
              <div className="flex gap-4">
                <Shield className="w-8 h-8 text-primary shrink-0" />
                <div>
                  <h4 className="font-semibold text-lg">Trusted & Secure</h4>
                  <p className="text-sm text-muted-foreground">Your data and bookings are protected by industry-leading security.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <Heart className="w-8 h-8 text-primary shrink-0" />
                <div>
                  <h4 className="font-semibold text-lg">Customer First</h4>
                  <p className="text-sm text-muted-foreground">24/7 dedicated support team ready to assist you anywhere in the world.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
