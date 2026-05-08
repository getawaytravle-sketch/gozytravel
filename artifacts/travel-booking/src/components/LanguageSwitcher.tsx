'use client';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-9 px-2 text-sm font-medium gap-1.5">
          <span>{language === 'ar' ? '🇸🇦' : '🇬🇧'}</span>
          <span>{language === 'ar' ? 'عربي' : 'EN'}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setLanguage('ar')} className={`gap-3 ${language === 'ar' ? 'bg-muted font-semibold' : ''}`}>
          <span>🇸🇦</span>
          <span>العربية</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLanguage('en')} className={`gap-3 ${language === 'en' ? 'bg-muted font-semibold' : ''}`}>
          <span>🇬🇧</span>
          <span>English</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
