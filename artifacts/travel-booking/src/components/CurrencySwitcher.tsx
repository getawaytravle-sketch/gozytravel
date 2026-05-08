'use client';
import { useState, useEffect } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

const currencies = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'AED', symbol: 'د.إ' },
  { code: 'SAR', symbol: '﷼' },
  { code: 'JPY', symbol: '¥' },
];

export function CurrencySwitcher() {
  const [currency, setCurrency] = useState('USD');

  useEffect(() => {
    const stored = localStorage.getItem('currency');
    if (stored) {
      setCurrency(stored);
    }
  }, []);

  const handleSelect = (code: string) => {
    setCurrency(code);
    localStorage.setItem('currency', code);
  };

  const currentSymbol = currencies.find(c => c.code === currency)?.symbol;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-9 font-medium px-2">
          {currentSymbol} {currency}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {currencies.map((c) => (
          <DropdownMenuItem 
            key={c.code} 
            onClick={() => handleSelect(c.code)}
            className={currency === c.code ? 'bg-muted' : ''}
          >
            <span className="mr-2 font-mono text-muted-foreground w-4 inline-block">{c.symbol}</span>
            {c.code}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
