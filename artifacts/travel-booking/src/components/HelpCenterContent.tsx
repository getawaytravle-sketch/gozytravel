'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Mail, Phone, MessageCircle, HelpCircle, Plane, Hotel, CreditCard, RotateCcw, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LegalPageLayout, LegalSection, LegalCallout, LegalList } from './LegalPageLayout';

const en = {
  title: 'Help Center',
  subtitle: 'Find answers to common questions about bookings, cancellations, and travel support.',
  lastUpdated: 'Last updated: May 2026',
  toc: [
    { id: 'how-it-works', label: 'How Gozy Travel Works' },
    { id: 'booking', label: 'Booking & Confirmation' },
    { id: 'cancellations', label: 'Cancellations & Refunds' },
    { id: 'flights', label: 'Flight Questions' },
    { id: 'hotels', label: 'Hotel Questions' },
    { id: 'affiliate', label: 'Affiliate Booking Support' },
    { id: 'faq', label: 'Frequently Asked Questions' },
    { id: 'contact', label: 'Contact Support' },
  ],
  sections: {
    howItWorks: {
      title: '1. How Gozy Travel Works',
      p1: 'Gozy Travel is an independent travel search and comparison platform. We aggregate flight and hotel options from hundreds of airlines, Online Travel Agencies (OTAs), and hotel chains worldwide, then redirect you to the provider\'s website to complete your booking.',
      callout: 'Important: Gozy Travel is NOT the seller of flights or hotels. We are a comparison intermediary. All reservations, payments, and customer service for your booking are handled directly by the provider you choose (airline, hotel, or OTA).',
      p2: 'When you click "Book Now" or "View Deal" on our platform, you are redirected to the provider\'s website where you will complete the purchase and receive your booking confirmation.',
    },
    booking: {
      title: '2. Booking & Confirmation',
      items: [
        'All bookings are made directly on the airline, hotel, or OTA website — not through Gozy Travel.',
        'Your booking confirmation will be sent by the provider (airline/hotel), not by Gozy Travel.',
        'Gozy Travel does not store your payment information or booking details.',
        'For any booking modifications, please contact the provider directly using the reference number on your confirmation.',
        'Prices shown on Gozy Travel are estimates and may change; the final price is confirmed at checkout on the provider\'s site.',
      ],
      callout: 'Always save your confirmation email from the provider. Reference that email for all booking inquiries.',
    },
    cancellations: {
      title: '3. Cancellations & Refunds',
      p1: 'Since bookings are made directly with third-party providers, all cancellation and refund requests must be submitted to the provider where you completed your booking.',
      items: [
        'Contact the airline or hotel directly using your booking reference number.',
        'Refund timelines and eligibility are determined by the provider\'s cancellation policy.',
        'Non-refundable rates are set by providers; Gozy Travel cannot override them.',
        'If you purchased travel insurance through the provider, claim refunds through your insurer.',
        'Gozy Travel does not process or manage refunds of any kind.',
      ],
      callout: 'For airlines: visit the airline\'s "Manage My Booking" page. For hotels: contact the hotel or OTA where you booked.',
    },
    flights: {
      title: '4. Flight Questions',
      items: [
        'Baggage allowances are set by each airline — check your airline\'s website.',
        'Check-in opens 24–48 hours before departure on the airline\'s website or app.',
        'Seat selection is managed through the airline\'s website using your booking reference.',
        'Flight delays and cancellations are handled by the airline; contact them directly for rebooking.',
        'Visa and entry requirements are your responsibility — check with the destination country\'s embassy.',
        'Gozy Travel is not responsible for flight schedule changes or airline operational issues.',
      ],
    },
    hotels: {
      title: '5. Hotel Questions',
      items: [
        'Early check-in and late check-out requests should be made directly with the hotel.',
        'Room preferences and special requests must be communicated to the hotel directly.',
        'Hotel amenity details (pool hours, spa access, etc.) are managed by the hotel.',
        'If you have a dispute about your stay, contact the hotel\'s management and/or the OTA you booked through.',
        'Gozy Travel cannot intervene in disputes between guests and hotels.',
      ],
    },
    affiliate: {
      title: '6. Affiliate Booking Support',
      p1: 'Gozy Travel participates in affiliate programs with travel providers. When you click a booking link on our platform and complete a purchase, we may earn a commission from the provider. This commission does not affect the price you pay.',
      items: [
        'Affiliate links are marked with "Book Now", "View Deal", or similar call-to-action buttons.',
        'The provider — not Gozy Travel — is your seller and is responsible for your booking.',
        'If you experience issues with an affiliate booking, contact the provider first.',
        'Commission earnings help us maintain a free-to-use travel comparison service.',
      ],
    },
    faq: {
      title: '7. Frequently Asked Questions',
      questions: [
        {
          q: 'Is Gozy Travel free to use?',
          a: 'Yes. Gozy Travel is completely free for users. We earn revenue through affiliate commissions when you complete a booking through our links.',
        },
        {
          q: 'Why is the price different on the provider\'s website?',
          a: 'Prices can change in real-time based on availability, demand, and currency fluctuations. The final price is always confirmed on the provider\'s checkout page.',
        },
        {
          q: 'Can I book directly on Gozy Travel?',
          a: 'No. Gozy Travel is a search and comparison tool. All bookings are completed on the provider\'s website.',
        },
        {
          q: 'My flight was cancelled — what do I do?',
          a: 'Contact the airline directly using the customer service number on your e-ticket or booking confirmation. Airlines are legally required to offer rebooking or refunds for cancelled flights.',
        },
        {
          q: 'Do you store my personal data?',
          a: 'We only collect minimal usage data to improve our platform. We do not store payment information. Please review our Privacy Policy for full details.',
        },
        {
          q: 'Is Gozy Travel available in Arabic?',
          a: 'Yes. Gozy Travel is fully available in Arabic (RTL) and 7 other languages including English, Turkish, French, German, Spanish, Russian, and Chinese.',
        },
      ],
    },
    contact: {
      title: '8. Contact Support',
      p1: 'For general inquiries about our platform, reach us through the following channels:',
      email: 'support@gozytravel.com',
      note: 'For booking-specific issues (refunds, changes, cancellations), please contact your provider directly — Gozy Travel cannot access or modify third-party bookings.',
    },
  },
};

const ar = {
  title: 'مركز المساعدة',
  subtitle: 'ابحث عن إجابات للأسئلة الشائعة حول الحجوزات والإلغاءات ودعم السفر.',
  lastUpdated: 'آخر تحديث: مايو 2026',
  toc: [
    { id: 'how-it-works', label: 'كيف تعمل Gozy Travel' },
    { id: 'booking', label: 'الحجز والتأكيد' },
    { id: 'cancellations', label: 'الإلغاءات والاسترداد' },
    { id: 'flights', label: 'أسئلة الطيران' },
    { id: 'hotels', label: 'أسئلة الفنادق' },
    { id: 'affiliate', label: 'دعم حجوزات الشركاء' },
    { id: 'faq', label: 'الأسئلة الشائعة' },
    { id: 'contact', label: 'تواصل مع الدعم' },
  ],
  sections: {
    howItWorks: {
      title: '١. كيف تعمل Gozy Travel',
      p1: 'Gozy Travel هي منصة بحث ومقارنة سفر مستقلة. نجمع خيارات الطيران والفنادق من مئات شركات الطيران ووكالات السفر الإلكترونية وسلاسل الفنادق حول العالم، ثم نعيد توجيهك إلى موقع المزود لإتمام حجزك.',
      callout: 'هام: Gozy Travel ليست البائع المباشر لتذاكر الطيران أو الفنادق. نحن وسيط مقارنة فقط. جميع الحجوزات والمدفوعات وخدمة العملاء الخاصة بحجزك تُدار مباشرةً من قِبل المزود الذي تختاره (شركة الطيران أو الفندق أو وكالة السفر الإلكترونية).',
      p2: 'عندما تنقر على "احجز الآن" أو "عرض الصفقة" في منصتنا، يتم توجيهك إلى موقع المزود حيث ستُكمل عملية الشراء وتستلم تأكيد الحجز.',
    },
    booking: {
      title: '٢. الحجز والتأكيد',
      items: [
        'تتم جميع الحجوزات مباشرةً على موقع شركة الطيران أو الفندق أو وكالة السفر — وليس عبر Gozy Travel.',
        'سيُرسل تأكيد الحجز من المزود (شركة الطيران/الفندق)، وليس من Gozy Travel.',
        'لا تحتفظ Gozy Travel بمعلومات الدفع أو تفاصيل الحجز الخاصة بك.',
        'لأي تعديلات على الحجز، يرجى التواصل مع المزود مباشرةً باستخدام رقم المرجع في تأكيد الحجز.',
        'الأسعار المعروضة على Gozy Travel تقديرية وقد تتغير؛ السعر النهائي يُؤكَّد عند الدفع على موقع المزود.',
      ],
      callout: 'احتفظ دائمًا برسالة التأكيد الإلكترونية من المزود. استخدم هذا البريد كمرجع لجميع استفساراتك.',
    },
    cancellations: {
      title: '٣. الإلغاءات والاسترداد',
      p1: 'نظرًا لأن الحجوزات تتم مباشرةً مع مزودين خارجيين، يجب تقديم جميع طلبات الإلغاء والاسترداد إلى المزود الذي أتممت الحجز معه.',
      items: [
        'تواصل مع شركة الطيران أو الفندق مباشرةً باستخدام رقم مرجع الحجز.',
        'الجداول الزمنية للاسترداد ومعايير الأهلية تحددها سياسة إلغاء المزود.',
        'الأسعار غير القابلة للاسترداد يحددها المزودون؛ ولا تستطيع Gozy Travel تجاوزها.',
        'إذا اشتريت تأمين سفر عبر المزود، فتقدم بطلب الاسترداد من شركة التأمين.',
        'لا تعالج Gozy Travel أي عمليات استرداد من أي نوع.',
      ],
      callout: 'للطيران: زر صفحة "إدارة حجزي" على موقع شركة الطيران. للفنادق: تواصل مع الفندق أو وكالة السفر الإلكترونية التي حجزت منها.',
    },
    flights: {
      title: '٤. أسئلة الطيران',
      items: [
        'مخصصات الأمتعة تحددها كل شركة طيران — تحقق من موقع شركة الطيران.',
        'يفتح تسجيل الوصول قبل 24-48 ساعة من الإقلاع على موقع شركة الطيران أو تطبيقها.',
        'اختيار المقعد يُدار عبر موقع شركة الطيران باستخدام رقم الحجز.',
        'تأخيرات الرحلات وإلغاؤها تتعامل معها شركة الطيران؛ اتصل بها مباشرةً لإعادة الحجز.',
        'متطلبات التأشيرة ودخول البلاد تقع على عاتقك — تحقق من سفارة الدولة الوجهة.',
        'Gozy Travel غير مسؤولة عن تغييرات جداول الرحلات أو مشاكل التشغيل لدى شركات الطيران.',
      ],
    },
    hotels: {
      title: '٥. أسئلة الفنادق',
      items: [
        'طلبات تسجيل الوصول المبكر والمغادرة المتأخرة يجب تقديمها مباشرةً للفندق.',
        'تفضيلات الغرف والطلبات الخاصة يجب إبلاغ الفندق بها مباشرةً.',
        'تفاصيل مرافق الفندق (مواعيد المسبح، الوصول إلى السبا، إلخ) يديرها الفندق.',
        'في حال وجود نزاع حول إقامتك، اتصل بإدارة الفندق و/أو وكالة السفر التي حجزت عبرها.',
        'لا تستطيع Gozy Travel التدخل في النزاعات بين الضيوف والفنادق.',
      ],
    },
    affiliate: {
      title: '٦. دعم حجوزات الشركاء',
      p1: 'تشارك Gozy Travel في برامج الشركاء مع مزودي خدمات السفر. عندما تنقر على رابط حجز في منصتنا وتكمل عملية شراء، قد نكسب عمولةً من المزود. هذه العمولة لا تؤثر على السعر الذي تدفعه.',
      items: [
        'روابط الشركاء مُشار إليها بأزرار "احجز الآن" أو "عرض الصفقة" أو ما شابه.',
        'المزود — وليس Gozy Travel — هو البائع المسؤول عن حجزك.',
        'في حال مواجهة مشاكل مع حجز عبر شريك، اتصل بالمزود أولاً.',
        'عائدات العمولات تساعدنا في الحفاظ على خدمة مقارنة السفر المجانية.',
      ],
    },
    faq: {
      title: '٧. الأسئلة الشائعة',
      questions: [
        {
          q: 'هل استخدام Gozy Travel مجاني؟',
          a: 'نعم. Gozy Travel مجانية تمامًا للمستخدمين. نكسب عائداتنا من عمولات الشركاء عند إتمام حجز عبر روابطنا.',
        },
        {
          q: 'لماذا يختلف السعر على موقع المزود؟',
          a: 'يمكن أن تتغير الأسعار في الوقت الفعلي بناءً على التوافر والطلب وتقلبات العملة. السعر النهائي يُؤكَّد دائمًا في صفحة الدفع للمزود.',
        },
        {
          q: 'هل يمكنني الحجز مباشرةً على Gozy Travel؟',
          a: 'لا. Gozy Travel هي أداة بحث ومقارنة. جميع الحجوزات تُكتمل على موقع المزود.',
        },
        {
          q: 'تم إلغاء رحلتي — ماذا أفعل؟',
          a: 'اتصل بشركة الطيران مباشرةً باستخدام رقم خدمة العملاء في بطاقة الصعود أو تأكيد الحجز. شركات الطيران ملزمة قانونًا بتقديم إعادة حجز أو استرداد للرحلات الملغاة.',
        },
        {
          q: 'هل تحتفظون ببياناتي الشخصية؟',
          a: 'نجمع فقط بيانات استخدام محدودة لتحسين منصتنا. لا نحتفظ بمعلومات الدفع. راجع سياسة الخصوصية لدينا للاطلاع على التفاصيل الكاملة.',
        },
        {
          q: 'هل Gozy Travel متاحة باللغة العربية؟',
          a: 'نعم. Gozy Travel متاحة بالكامل باللغة العربية (من اليمين إلى اليسار) و٧ لغات أخرى تشمل الإنجليزية والتركية والفرنسية والألمانية والإسبانية والروسية والصينية.',
        },
      ],
    },
    contact: {
      title: '٨. تواصل مع الدعم',
      p1: 'للاستفسارات العامة حول منصتنا، تواصل معنا عبر القنوات التالية:',
      email: 'support@gozytravel.com',
      note: 'للمشاكل المتعلقة بحجز محدد (الاسترداد، التعديلات، الإلغاء)، يرجى التواصل مع مزودك مباشرةً — لا تستطيع Gozy Travel الوصول إلى الحجوزات الخارجية أو تعديلها.',
    },
  },
};

export function HelpCenterContent() {
  const locale = useLocale();
  const isAr = locale === 'ar';
  const c = isAr ? ar : en;
  const s = c.sections;

  return (
    <LegalPageLayout
      title={c.title}
      subtitle={c.subtitle}
      lastUpdated={c.lastUpdated}
      homeLabel={isAr ? 'الرئيسية' : 'Home'}
      toc={c.toc}
      isRtl={isAr}
    >
      <LegalSection id="how-it-works" title={s.howItWorks.title}>
        <p>{s.howItWorks.p1}</p>
        <LegalCallout type="important">{s.howItWorks.callout}</LegalCallout>
        <p>{s.howItWorks.p2}</p>
      </LegalSection>

      <LegalSection id="booking" title={s.booking.title}>
        <LegalList items={s.booking.items} />
        <LegalCallout type="info">{s.booking.callout}</LegalCallout>
      </LegalSection>

      <LegalSection id="cancellations" title={s.cancellations.title}>
        <p>{s.cancellations.p1}</p>
        <LegalList items={s.cancellations.items} />
        <LegalCallout type="warning">{s.cancellations.callout}</LegalCallout>
      </LegalSection>

      <LegalSection id="flights" title={s.flights.title}>
        <LegalList items={s.flights.items} />
      </LegalSection>

      <LegalSection id="hotels" title={s.hotels.title}>
        <LegalList items={s.hotels.items} />
      </LegalSection>

      <LegalSection id="affiliate" title={s.affiliate.title}>
        <p>{s.affiliate.p1}</p>
        <LegalList items={s.affiliate.items} />
      </LegalSection>

      <LegalSection id="faq" title={s.faq.title}>
        <div className="space-y-5">
          {s.faq.questions.map((item, i) => (
            <div key={i} className="rounded-xl border bg-card p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <HelpCircle className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
                <div>
                  <p className="font-semibold text-foreground text-sm">{item.q}</p>
                  <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{item.a}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </LegalSection>

      <LegalSection id="contact" title={s.contact.title}>
        <p>{s.contact.p1}</p>
        <div className="rounded-xl border bg-card p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Mail className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{isAr ? 'البريد الإلكتروني للدعم' : 'Support Email'}</p>
              <a href={`mailto:${s.contact.email}`} className="text-sm font-semibold text-primary hover:underline">
                {s.contact.email}
              </a>
            </div>
          </div>
          <Button asChild className="sm:ms-auto" size="sm">
            <Link href="/contact">
              {isAr ? 'نموذج التواصل' : 'Contact Form'}
              <ExternalLink className="ms-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
        <LegalCallout type="warning">{s.contact.note}</LegalCallout>
      </LegalSection>
    </LegalPageLayout>
  );
}
