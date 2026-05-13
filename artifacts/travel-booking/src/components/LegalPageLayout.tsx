'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ChevronRight, Calendar } from 'lucide-react';

interface TocItem {
  id: string;
  label: string;
}

interface LegalPageLayoutProps {
  title: string;
  subtitle: string;
  lastUpdated: string;
  homeLabel: string;
  toc: TocItem[];
  children: React.ReactNode;
  isRtl?: boolean;
}

export function LegalPageLayout({
  title,
  subtitle,
  lastUpdated,
  homeLabel,
  toc,
  children,
  isRtl = false,
}: LegalPageLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/8 via-primary/3 to-background border-b border-border">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent pointer-events-none" />
        <div className="mx-auto max-w-6xl px-4 pt-28 pb-14 md:px-8">
          <nav className="mb-6 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-primary transition-colors">{homeLabel}</Link>
            <ChevronRight className="h-3 w-3 shrink-0" style={{ transform: isRtl ? 'scaleX(-1)' : undefined }} />
            <span className="text-foreground font-medium">{title}</span>
          </nav>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {title}
            </h1>
            <p className="mt-4 max-w-2xl text-base text-muted-foreground leading-relaxed">
              {subtitle}
            </p>
            <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              <span>{lastUpdated}</span>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-12 md:px-8">
        <div className="flex gap-10 lg:gap-16">
          {toc.length > 0 && (
            <aside className="hidden lg:block w-56 shrink-0">
              <div className="sticky top-24">
                <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  {isRtl ? 'المحتويات' : 'Contents'}
                </p>
                <nav className="space-y-1">
                  {toc.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className="block rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-primary transition-colors"
                    >
                      {item.label}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>
          )}

          <motion.article
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="flex-1 min-w-0 prose-neutral max-w-none"
          >
            {children}
          </motion.article>
        </div>
      </div>
    </div>
  );
}

export function LegalSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mb-10 scroll-mt-24">
      <h2 className="text-xl font-bold text-foreground mb-4 pb-2 border-b border-border">
        {title}
      </h2>
      <div className="space-y-3 text-sm text-foreground/80 leading-relaxed">
        {children}
      </div>
    </section>
  );
}

export function LegalCallout({
  type = 'info',
  children,
}: {
  type?: 'info' | 'warning' | 'important';
  children: React.ReactNode;
}) {
  const styles = {
    info: 'bg-primary/5 border-primary/20 text-primary/90',
    warning: 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300',
    important: 'bg-destructive/5 border-destructive/20 text-destructive/90',
  };
  return (
    <div className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${styles[type]}`}>
      {children}
    </div>
  );
}

export function LegalList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5 ps-4">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2 text-sm text-foreground/80">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
