'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'ar';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, vars?: Record<string, string>) => string;
  isRTL: boolean;
}

export const translations: Record<Language, Record<string, string>> = {
  en: {
    // Nav
    home: 'Home',
    flights: 'Flights',
    hotels: 'Hotels',
    destinations: 'Destinations',
    about: 'About',
    contact: 'Contact',

    // Search box
    search_flights: 'Search Flights',
    search_hotels: 'Search Hotels',
    where_from: 'Where from?',
    where_to: 'Where to?',
    where_going: 'Where are you going?',
    check_in: 'Check-in',
    check_out: 'Check-out',
    guests: 'Guests',
    rooms: 'Rooms',
    passengers: 'Passengers',
    departure_date: 'Departure Date',
    return_date: 'Return Date',
    round_trip: 'Round Trip',
    one_way: 'One Way',
    economy: 'Economy',
    business: 'Business',
    first_class: 'First Class',
    premium_economy: 'Premium Economy',

    // Cards
    book_now: 'Book Now',
    view_deal: 'View Deal',
    refundable: 'Refundable',
    trending: 'Trending',
    per_night: '/ night',
    per_adult: 'Price per adult',
    seats_left: 'seats left at this price',
    direct: 'Direct',
    stop: 'Stop',
    stops: 'Stops',
    flights_from: 'Flights from',

    // Ratings
    excellent: 'Excellent',
    very_good: 'Very Good',
    good: 'Good',
    reviews: 'reviews',

    // Filters
    filters: 'Filters',
    clear_all: 'Clear all',
    price_range: 'Price Range',
    star_rating: 'Star Rating',
    amenities: 'Amenities',
    airlines: 'Airlines',
    apply_filters: 'Apply Filters',
    stars: 'Stars',

    // Home sections
    popular_destinations: 'Popular Destinations',
    popular_destinations_sub: 'Explore the most loved cities around the world',
    trending_hotels: 'Trending Hotels',
    trending_hotels_sub: 'Luxurious stays highly rated by our travelers',
    view_all: 'View all',
    why_choose: 'Why Choose GetAwayTravle',
    why_choose_sub: 'We provide a premium, hassle-free booking experience with exclusive perks',

    best_price: 'Best Price Guarantee',
    best_price_desc: "Find a lower price? We'll match it and give you a discount.",
    support_24: '24/7 Support',
    support_24_desc: 'Our dedicated concierge team is always here to help you.',
    easy_cancel: 'Easy Cancellation',
    easy_cancel_desc: 'Flexible booking options with hassle-free refund policies.',
    trusted_partners: 'Trusted Partners',
    trusted_partners_desc: 'We partner only with the most reputable airlines and hotels.',

    // Newsletter
    unlock_deals: 'Unlock Exclusive Deals',
    newsletter_sub: 'Subscribe to our newsletter and be the first to know about special deals and travel inspiration.',
    email_placeholder: 'Enter your email address',
    subscribe: 'Subscribe',
    subscribing: 'Subscribing...',

    // Hero
    hero_title: 'Find Your Perfect Journey',
    hero_subtitle: 'Discover extraordinary destinations, exclusive flight deals, and luxury accommodations.',

    // Footer
    quick_links: 'Quick Links',
    support: 'Support',
    help_center: 'Help Center',
    privacy_policy: 'Privacy Policy',
    terms: 'Terms of Service',
    contact_us_footer: 'Contact Us',
    all_rights: 'All rights reserved.',
    brand_tagline: 'Your premium travel concierge for the best flights and hotels worldwide.',

    // About
    about_title: 'About GetAwayTravle',
    about_subtitle: 'We believe that travel should be seamless, inspiring, and accessible to everyone.',
    our_mission: 'Our Mission',
    our_mission_text: 'To connect people with places, cultures, and experiences through a beautifully crafted, effortless booking platform.',
    global_reach: 'Global Reach',
    global_reach_text: 'Partnering with thousands of airlines and luxury hotels globally to bring you the best options.',
    why_choose_us: 'Why Travelers Choose Us',
    trusted_secure: 'Trusted & Secure',
    trusted_secure_desc: 'Your data and bookings are protected by industry-leading security.',
    customer_first: 'Customer First',
    customer_first_desc: '24/7 dedicated support team ready to assist you anywhere in the world.',

    // Contact
    contact_title: 'Contact Us',
    contact_subtitle: 'Have a question about your booking or need travel advice? Our concierge team is here to help 24/7.',
    first_name: 'First Name',
    last_name: 'Last Name',
    email: 'Email Address',
    subject: 'Subject',
    message: 'Message',
    send_message: 'Send Message',
    sending: 'Sending...',
    message_sent: "Message sent successfully! We'll get back to you shortly.",

    // Destination
    about_dest: 'About',
    highlights_section: 'Highlights',
    travel_info: 'Travel Info',
    best_time: 'Best time to visit',
    climate: 'Climate',
    check_dates: 'Check Dates',
    search_flights_dest: 'Search Flights',
    find_hotels_dest: 'Find Hotels',
    dest_not_found: 'Destination not found',
    return_home: 'Return Home',

    // Search results
    flights_found: 'flights found',
    hotels_found: 'properties found',
    no_flights: 'No flights found matching your criteria.',
    no_hotels: 'No hotels found matching your criteria.',
    enter_criteria: 'Please enter your search criteria to find flights.',
    enter_destination: 'Please enter a destination to find hotels.',
    search_results_flights: 'Flights from {origin} to {destination}',
    search_results_hotels: 'Hotels in {destination}',
    search_flights_title: 'Search Flights',
    search_hotels_title: 'Search Hotels',
    failed_flights: 'Failed to load flights. Please try again.',
    failed_hotels: 'Failed to load hotels. Please try again.',
  },
  ar: {
    // Nav
    home: 'الرئيسية',
    flights: 'الطيران',
    hotels: 'الفنادق',
    destinations: 'الوجهات',
    about: 'من نحن',
    contact: 'تواصل معنا',

    // Search box
    search_flights: 'ابحث عن رحلات',
    search_hotels: 'ابحث عن فنادق',
    where_from: 'من أين؟',
    where_to: 'إلى أين؟',
    where_going: 'إلى أين تسافر؟',
    check_in: 'تاريخ الوصول',
    check_out: 'تاريخ المغادرة',
    guests: 'الضيوف',
    rooms: 'الغرف',
    passengers: 'المسافرون',
    departure_date: 'تاريخ السفر',
    return_date: 'تاريخ العودة',
    round_trip: 'ذهاب وعودة',
    one_way: 'ذهاب فقط',
    economy: 'الدرجة الاقتصادية',
    business: 'درجة رجال الأعمال',
    first_class: 'الدرجة الأولى',
    premium_economy: 'الاقتصادية المميزة',

    // Cards
    book_now: 'احجز الآن',
    view_deal: 'عرض العرض',
    refundable: 'قابل للاسترداد',
    trending: 'الأكثر طلباً',
    per_night: '/ الليلة',
    per_adult: 'السعر للراكب الواحد',
    seats_left: 'مقعد متبقٍ بهذا السعر',
    direct: 'مباشر',
    stop: 'توقف',
    stops: 'توقفات',
    flights_from: 'رحلات من',

    // Ratings
    excellent: 'ممتاز',
    very_good: 'جيد جداً',
    good: 'جيد',
    reviews: 'تقييم',

    // Filters
    filters: 'الفلاتر',
    clear_all: 'مسح الكل',
    price_range: 'نطاق السعر',
    star_rating: 'التقييم بالنجوم',
    amenities: 'المرافق',
    airlines: 'شركات الطيران',
    apply_filters: 'تطبيق الفلاتر',
    stars: 'نجوم',

    // Home sections
    popular_destinations: 'الوجهات الشائعة',
    popular_destinations_sub: 'استكشف أجمل المدن في السعودية والخليج وحول العالم',
    trending_hotels: 'الفنادق الأكثر طلباً',
    trending_hotels_sub: 'إقامات فاخرة تحظى بأعلى التقييمات من مسافرينا',
    view_all: 'عرض الكل',
    why_choose: 'لماذا تختار GetAwayTravle',
    why_choose_sub: 'نقدم تجربة حجز متميزة مع امتيازات حصرية لكل مسافر',

    best_price: 'ضمان أفضل سعر',
    best_price_desc: 'وجدت سعراً أقل؟ سنطابقه ونمنحك خصماً إضافياً',
    support_24: 'دعم على مدار الساعة',
    support_24_desc: 'فريق خدمة العملاء المتخصص متاح دائماً لمساعدتك',
    easy_cancel: 'إلغاء سهل',
    easy_cancel_desc: 'خيارات حجز مرنة مع سياسات استرداد بسيطة وشفافة',
    trusted_partners: 'شركاء موثوقون',
    trusted_partners_desc: 'نتعاون فقط مع أفضل شركات الطيران والفنادق العالمية',

    // Newsletter
    unlock_deals: 'احصل على عروض حصرية',
    newsletter_sub: 'اشترك في نشرتنا البريدية وكن أول من يعلم عن أفضل عروض الطيران والفنادق',
    email_placeholder: 'أدخل بريدك الإلكتروني',
    subscribe: 'اشترك الآن',
    subscribing: 'جارٍ الاشتراك...',

    // Hero
    hero_title: 'اكتشف رحلتك المثالية',
    hero_subtitle: 'أفضل أسعار الطيران والفنادق في السعودية والخليج وحول العالم — احجز الآن',

    // Footer
    quick_links: 'روابط سريعة',
    support: 'الدعم والمساعدة',
    help_center: 'مركز المساعدة',
    privacy_policy: 'سياسة الخصوصية',
    terms: 'الشروط والأحكام',
    contact_us_footer: 'تواصل معنا',
    all_rights: 'جميع الحقوق محفوظة.',
    brand_tagline: 'وجهتك المثالية لحجز أفضل رحلات الطيران والفنادق في السعودية والخليج وحول العالم.',

    // About
    about_title: 'من نحن',
    about_subtitle: 'نؤمن بأن السفر يجب أن يكون سهلاً وملهماً ومتاحاً للجميع — هذا ما نسعى إليه في GetAwayTravle',
    our_mission: 'مهمتنا',
    our_mission_text: 'ربط الناس بالأماكن والثقافات والتجارب من خلال منصة حجز مصممة باحترافية وسهولة فائقة',
    global_reach: 'انتشار عالمي',
    global_reach_text: 'نتعاون مع آلاف شركات الطيران والفنادق الفاخرة حول العالم لنوفر لك أفضل الخيارات',
    why_choose_us: 'لماذا يختارنا المسافرون',
    trusted_secure: 'موثوق وآمن',
    trusted_secure_desc: 'بياناتك وحجوزاتك محمية بأحدث معايير الأمان والتشفير',
    customer_first: 'العميل أولاً',
    customer_first_desc: 'فريق دعم متخصص متاح 24/7 لمساعدتك في أي مكان حول العالم',

    // Contact
    contact_title: 'تواصل معنا',
    contact_subtitle: 'هل لديك سؤال عن حجزك أو تحتاج مساعدة في رحلتك؟ فريق الكونسيرج لدينا متاح 24/7',
    first_name: 'الاسم الأول',
    last_name: 'الاسم الأخير',
    email: 'البريد الإلكتروني',
    subject: 'الموضوع',
    message: 'الرسالة',
    send_message: 'إرسال الرسالة',
    sending: 'جارٍ الإرسال...',
    message_sent: 'تم الإرسال بنجاح! سنتواصل معك قريباً',

    // Destination
    about_dest: 'عن',
    highlights_section: 'أبرز المعالم',
    travel_info: 'معلومات السفر',
    best_time: 'أفضل وقت للزيارة',
    climate: 'المناخ',
    check_dates: 'تحقق من المواعيد',
    search_flights_dest: 'ابحث عن رحلات',
    find_hotels_dest: 'ابحث عن فنادق',
    dest_not_found: 'الوجهة غير موجودة',
    return_home: 'العودة للرئيسية',

    // Search results
    flights_found: 'رحلة متاحة',
    hotels_found: 'فندق متاح',
    no_flights: 'لا توجد رحلات مطابقة لمعايير البحث.',
    no_hotels: 'لا توجد فنادق مطابقة لمعايير البحث.',
    enter_criteria: 'الرجاء إدخال معايير البحث للعثور على رحلات.',
    enter_destination: 'الرجاء إدخال الوجهة للعثور على فنادق.',
    search_results_flights: 'رحلات من {origin} إلى {destination}',
    search_results_hotels: 'فنادق في {destination}',
    search_flights_title: 'البحث عن الرحلات',
    search_hotels_title: 'البحث عن الفنادق',
    failed_flights: 'فشل تحميل الرحلات. يرجى المحاولة مرة أخرى.',
    failed_hotels: 'فشل تحميل الفنادق. يرجى المحاولة مرة أخرى.',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('ar');

  useEffect(() => {
    const stored = localStorage.getItem('skybook_language') as Language;
    const lang: Language = (stored === 'en' || stored === 'ar') ? stored : 'ar';
    setLanguageState(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('skybook_language', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  };

  const t = (key: string, vars?: Record<string, string>): string => {
    let str = translations[language][key] || translations['en'][key] || key;
    if (vars) {
      Object.entries(vars).forEach(([k, v]) => {
        str = str.replace(`{${k}}`, v);
      });
    }
    return str;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRTL: language === 'ar' }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) throw new Error('useLanguage must be used within a LanguageProvider');
  return context;
}
