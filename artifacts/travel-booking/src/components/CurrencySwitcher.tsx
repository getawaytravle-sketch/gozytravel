'use client';
import { useCurrency, CURRENCIES } from '@/contexts/CurrencyContext';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

export function CurrencySwitcher() {
  const { currency, setCurrencyCode } = useCurrency();
  const { language } = useLanguage();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-9 font-medium px-2 text-sm gap-1">
          <span>{currency.symbol}</span>
          <span>{currency.code}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[180px]">
        {CURRENCIES.map((c) => (
          <DropdownMenuItem
            key={c.code}
            onClick={() => setCurrencyCode(c.code)}
            className={`flex items-center justify-between gap-3 ${currency.code === c.code ? 'bg-muted font-semibold' : ''}`}
          >
            <span className="font-mono text-muted-foreground w-5 text-center">{c.symbol}</span>
            <span className="flex-1">{language === 'ar' ? c.nameAr : c.nameEn}</span>
            <span className="text-xs text-muted-foreground">{c.code}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
