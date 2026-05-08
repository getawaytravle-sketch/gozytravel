import { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ContactForm } from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'Contact Us | SkyBook',
  description: 'Get in touch with the SkyBook travel team.',
};

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <h1 className="text-4xl font-bold mb-4 text-center">Contact Us</h1>
          <p className="text-center text-muted-foreground mb-10">
            Have a question about your booking or need travel advice? Our concierge team is here to help 24/7.
          </p>
          <ContactForm />
        </div>
      </main>
      <Footer />
    </div>
  );
}
