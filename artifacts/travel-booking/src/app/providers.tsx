'use client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { useState } from 'react';
import { CurrencyProvider } from '@/contexts/CurrencyContext';

export function Providers({ children, locale }: { children: React.ReactNode; locale?: string }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000 } }
  }));
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <CurrencyProvider locale={locale}>
          {children}
        </CurrencyProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
