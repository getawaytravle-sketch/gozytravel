'use client';
import { useLocale } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/navigation';
import { routing, localeNames } from '@/i18n/routing';
import { useTransition } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';

export function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const handleChange = (newLocale: string) => {
    startTransition(() => {
      router.replace(pathname, { locale: newLocale });
    });
  };

  const current = localeNames[locale];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-9 px-2 gap-1.5 font-medium" disabled={isPending}>
          <Globe className="h-3.5 w-3.5" />
          <span className="text-sm">{current?.flag} {current?.nativeName}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[200px] max-h-80 overflow-y-auto">
        {routing.locales.map((l) => {
          const info = localeNames[l];
          return (
            <DropdownMenuItem
              key={l}
              onClick={() => handleChange(l)}
              className={`gap-3 ${locale === l ? 'bg-muted font-semibold' : ''}`}
            >
              <span className="text-base">{info?.flag}</span>
              <span className="flex-1">{info?.nativeName}</span>
              <span className="text-xs text-muted-foreground uppercase">{l}</span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
