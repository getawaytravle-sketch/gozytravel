'use client';
import { useCurrency, CURRENCIES, type CurrencyCode } from '@/contexts/CurrencyContext';
import { useLocale } from 'next-intl';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { DollarSign } from 'lucide-react';

export function CurrencySwitcher() {
  const { currency, setCurrencyCode } = useCurrency();
  const locale = useLocale();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-9 px-2 gap-1 font-medium">
          <DollarSign className="h-3.5 w-3.5" />
          <span className="text-sm">{currency.code} {currency.symbol}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[190px]">
        {CURRENCIES.map((c) => (
          <DropdownMenuItem
            key={c.code}
            onClick={() => setCurrencyCode(c.code as CurrencyCode)}
            className={`gap-3 ${currency.code === c.code ? 'bg-muted font-semibold' : ''}`}
          >
            <span className="w-6 font-mono text-xs text-muted-foreground text-center">{c.symbol}</span>
            <span className="flex-1">{locale === 'ar' ? c.nameAr : c.nameEn}</span>
            <span className="text-xs text-muted-foreground">{c.code}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
