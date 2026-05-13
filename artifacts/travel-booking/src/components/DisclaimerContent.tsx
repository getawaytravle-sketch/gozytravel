'use client';

import { useLocale } from 'next-intl';
import { AlertTriangle, Building2, DollarSign, RefreshCcw, ClipboardCheck } from 'lucide-react';
import { LegalPageLayout, LegalSection, LegalCallout, LegalList } from './LegalPageLayout';

const en = {
  title: 'Disclaimer & Legal Notice',
  subtitle: 'Important disclosures about Gozy Travel\'s role as an independent travel comparison platform.',
  lastUpdated: 'Last updated: May 2026',
  toc: [
    { id: 'not-provider', label: 'Not a Travel Provider' },
    { id: 'pricing', label: 'Pricing & Availability' },
    { id: 'third-party-content', label: 'Third-Party Content' },
    { id: 'affiliate-disclosure', label: 'Affiliate Link Disclosure' },
    { id: 'operational-changes', label: 'Operational Changes' },
    { id: 'user-due-diligence', label: 'User Due Diligence' },
    { id: 'accuracy', label: 'Accuracy Disclaimer' },
  ],
  banners: [
    {
      icon: 'building',
      title: 'Not an Airline or Hotel',
      desc: 'Gozy Travel does not own, operate, or manage any airline, hotel, car rental, or travel service.',
    },
    {
      icon: 'dollar',
      title: 'Prices Set by Providers',
      desc: 'All prices, fees, and availability are controlled by third-party travel providers, not by Gozy Travel.',
    },
    {
      icon: 'refresh',
      title: 'No Responsibility for Changes',
      desc: 'Gozy Travel is not responsible for provider schedule changes, cancellations, or policy modifications.',
    },
    {
      icon: 'clipboard',
      title: 'Review Provider Policies',
      desc: 'Users must read and accept the provider\'s terms and cancellation policies before booking.',
    },
  ],
  sections: {
    notProvider: {
      title: '1. Gozy Travel is Not a Travel Provider',
      p1: 'Gozy Travel ("Platform") is an independent online travel comparison and search service. We are not an airline, hotel, car rental company, travel insurance provider, tour operator, or any other travel service provider.',
      p2: 'We do not:',
      notList: [
        'Sell or issue airline tickets or hotel reservations',
        'Own, operate, or manage any airline, hotel, or travel infrastructure',
        'Set prices, availability, or booking terms for any travel service',
        'Process payments for travel bookings',
        'Act as a travel agent, tour operator, or booking intermediary with legal authority',
      ],
      p3: 'We serve exclusively as a comparison and redirection tool, helping users discover options from third-party travel providers.',
    },
    pricing: {
      title: '2. Pricing & Availability Disclaimer',
      p1: 'All prices displayed on the Gozy Travel platform are:',
      list: [
        'Indicative estimates based on data provided by or aggregated from third-party sources.',
        'Subject to change at any time without notice, based on demand, availability, and provider pricing algorithms.',
        'Exclusive of taxes, service fees, baggage charges, and other surcharges unless explicitly stated.',
        'Displayed in the selected currency; exchange rates are indicative and may differ from bank rates.',
        'Not guaranteed — the confirmed price is always the price shown at the provider\'s checkout.',
      ],
      callout: 'Gozy Travel does not guarantee that any price displayed on our Platform is the lowest available price. Always verify the final price on the provider\'s website before completing a booking.',
    },
    thirdParty: {
      title: '3. Third-Party Content',
      p1: 'Gozy Travel displays content sourced from third-party providers, including but not limited to hotel descriptions, flight schedules, images, and pricing data. This content:',
      list: [
        'Is provided by or licensed from third parties — we cannot guarantee its accuracy or completeness.',
        'May not reflect real-time availability or current pricing.',
        'Includes images that are owned by the respective hotels, airlines, or image licensors.',
        'Should be verified directly with the provider before making any booking decision.',
      ],
      p2: 'We make no representation or warranty regarding the accuracy, quality, or completeness of any third-party content displayed on our Platform.',
    },
    affiliate: {
      title: '4. Affiliate Link Disclosure',
      p1: 'Gozy Travel participates in affiliate marketing programs with travel providers including airlines, hotels, Online Travel Agencies (OTAs), and booking platforms.',
      callout: 'When you click a "Book Now", "View Deal", or similar button and complete a purchase, Gozy Travel may receive a commission from the provider. This is called an affiliate commission.',
      list: [
        'The price you pay is NOT affected by our affiliate relationship — providers set their own prices.',
        'Our affiliate participation does not create any obligation or endorsement of any specific provider.',
        'Not all links on our Platform are affiliate links; some are informational.',
        'Affiliate commissions fund our free-to-use platform and cover operational costs.',
      ],
      p2: 'We strive to present search results based on relevance and value to users, not based on commission rates.',
    },
    operational: {
      title: '5. No Responsibility for Provider Operational Changes',
      p1: 'Gozy Travel is not responsible for, and cannot be held liable for, any of the following actions or omissions by third-party travel providers:',
      list: [
        'Flight cancellations, delays, or schedule changes by airlines.',
        'Hotel closures, renovations, overbooking, or downgrade in room category.',
        'Changes in provider pricing, fees, or baggage policies after booking.',
        'Provider insolvency, bankruptcy, or cessation of operations.',
        'Denial of boarding, visa refusals, or entry restrictions at destination.',
        'Any failure to deliver services as advertised by the provider.',
      ],
      callout: 'In the event of a provider operational failure, your recourse is with the provider directly and/or your travel insurance. Gozy Travel has no authority or obligation to compensate users for provider failures.',
    },
    dueDiligence: {
      title: '6. User Due Diligence',
      p1: 'Before completing any booking through a link on the Gozy Travel Platform, users are responsible for:',
      list: [
        'Reading and understanding the provider\'s terms, conditions, and cancellation policy.',
        'Verifying visa, entry, and health requirements for the destination country.',
        'Confirming baggage allowances, seat selection fees, and any additional charges.',
        'Checking travel advisories issued by their government for the destination.',
        'Purchasing appropriate travel insurance for their journey.',
        'Ensuring their travel documents (passport, ID) are valid for the intended trip.',
      ],
      p2: 'Gozy Travel is a search tool. Responsibility for due diligence before travel rests entirely with the user.',
    },
    accuracy: {
      title: '7. Accuracy Disclaimer',
      p1: 'While we strive to keep information on our Platform accurate and up-to-date, Gozy Travel makes no warranty that:',
      list: [
        'Search results are complete or represent all available options in the market.',
        'Price comparisons reflect real-time market pricing at any given moment.',
        'Destination information (climate, highlights, attractions) is current or error-free.',
        'Hotel amenity details or airline route information will remain unchanged.',
      ],
      p2: 'Information on this Platform is provided "as is" and "as available" without any warranties, express or implied. Gozy Travel expressly disclaims all warranties of merchantability, fitness for a particular purpose, and non-infringement.',
    },
  },
};

const ar = {
  title: 'إخلاء المسؤولية والإشعار القانوني',
  subtitle: 'إفصاحات مهمة حول دور Gozy Travel بوصفها منصة مقارنة سفر مستقلة.',
  lastUpdated: 'آخر تحديث: مايو 2026',
  toc: [
    { id: 'not-provider', label: 'لسنا مزود خدمة سفر' },
    { id: 'pricing', label: 'الأسعار والتوافر' },
    { id: 'third-party-content', label: 'محتوى الطرف الثالث' },
    { id: 'affiliate-disclosure', label: 'الإفصاح عن روابط الشركاء' },
    { id: 'operational-changes', label: 'التغييرات التشغيلية' },
    { id: 'user-due-diligence', label: 'العناية الواجبة للمستخدم' },
    { id: 'accuracy', label: 'إخلاء مسؤولية الدقة' },
  ],
  banners: [
    {
      icon: 'building',
      title: 'لسنا شركة طيران أو فندقًا',
      desc: 'لا تمتلك Gozy Travel أيّ شركة طيران أو فندق أو خدمة سفر أو تشغّلها أو تديرها.',
    },
    {
      icon: 'dollar',
      title: 'الأسعار يحددها المزودون',
      desc: 'جميع الأسعار والرسوم والتوافر يتحكم فيها مزودو السفر الخارجيون، وليس Gozy Travel.',
    },
    {
      icon: 'refresh',
      title: 'لا مسؤولية عن التغييرات',
      desc: 'Gozy Travel غير مسؤولة عن تغييرات جداول المزودين أو إلغاءاتهم أو تعديلات سياساتهم.',
    },
    {
      icon: 'clipboard',
      title: 'راجع سياسات المزود',
      desc: 'يجب على المستخدمين قراءة شروط المزود وسياسات الإلغاء والموافقة عليها قبل الحجز.',
    },
  ],
  sections: {
    notProvider: {
      title: '١. Gozy Travel ليست مزود خدمة سفر',
      p1: 'Gozy Travel ("المنصة") هي خدمة مقارنة وبحث سفر إلكترونية مستقلة. لسنا شركة طيران أو فندقًا أو شركة تأجير سيارات أو مزود تأمين سفر أو مشغّل جولات سياحية أو أي مزود آخر لخدمات السفر.',
      p2: 'نحن لا:',
      notList: [
        'نبيع أو نصدر تذاكر طيران أو حجوزات فندقية',
        'نمتلك أي شركة طيران أو فندق أو بنية تحتية سياحية أو نشغّلها أو نديرها',
        'نحدد الأسعار أو التوافر أو شروط الحجز لأي خدمة سفر',
        'نعالج المدفوعات للحجوزات السياحية',
        'نعمل بوصفنا وكيل سفر أو مشغّل جولات أو وسيط حجز ذا صلاحية قانونية',
      ],
      p3: 'نعمل حصرًا كأداة مقارنة وإعادة توجيه، لمساعدة المستخدمين على اكتشاف الخيارات من مزودي السفر الخارجيين.',
    },
    pricing: {
      title: '٢. إخلاء مسؤولية الأسعار والتوافر',
      p1: 'جميع الأسعار المعروضة على منصة Gozy Travel:',
      list: [
        'تقديرات استرشادية مستندة إلى بيانات مقدَّمة من مصادر خارجية أو مجمَّعة منها.',
        'عُرضة للتغيير في أي وقت دون إشعار مسبق، بناءً على الطلب والتوافر وخوارزميات التسعير لدى المزود.',
        'لا تشمل الضرائب ورسوم الخدمة وأجور الأمتعة والرسوم الإضافية الأخرى إلا إذا نُصّ على ذلك صراحةً.',
        'معروضة بالعملة المختارة؛ أسعار الصرف استرشادية وقد تختلف عن أسعار البنوك.',
        'غير مضمونة — السعر المُؤكَّد هو دائمًا السعر المعروض في صفحة الدفع للمزود.',
      ],
      callout: 'لا تضمن Gozy Travel أن أي سعر معروض على منصتنا هو أدنى سعر متاح. تحقق دائمًا من السعر النهائي على موقع المزود قبل إتمام الحجز.',
    },
    thirdParty: {
      title: '٣. محتوى الطرف الثالث',
      p1: 'تعرض Gozy Travel محتوى مصدره مزودون خارجيون، يشمل على سبيل المثال لا الحصر أوصاف الفنادق وجداول الرحلات والصور وبيانات الأسعار. هذا المحتوى:',
      list: [
        'مقدَّم من أطراف ثالثة أو مرخَّص منها — لا يمكننا ضمان دقته أو اكتماله.',
        'قد لا يعكس التوافر الفوري أو الأسعار الحالية.',
        'يتضمن صورًا مملوكة للفنادق أو شركات الطيران أو مرخِّصي الصور.',
        'يجب التحقق منه مباشرةً مع المزود قبل اتخاذ أي قرار حجز.',
      ],
      p2: 'لا تُقدِّم Gozy Travel أي إقرار أو ضمان فيما يتعلق بدقة أو جودة أو اكتمال أي محتوى خارجي معروض على منصتنا.',
    },
    affiliate: {
      title: '٤. الإفصاح عن روابط الشركاء',
      p1: 'تشارك Gozy Travel في برامج التسويق بالعمولة مع مزودي السفر، بما فيهم شركات الطيران والفنادق ووكالات السفر الإلكترونية ومنصات الحجز.',
      callout: 'عند النقر على زر "احجز الآن" أو "عرض الصفقة" أو ما شابه وإتمام عملية شراء، قد تتلقى Gozy Travel عمولةً من المزود. يُعرَّف هذا بعمولة الشريك.',
      list: [
        'السعر الذي تدفعه لا يتأثر بعلاقة الشراكة لدينا — يحدد المزودون أسعارهم بأنفسهم.',
        'مشاركتنا في برامج الشركاء لا تُنشئ أي التزام أو تأييد لأي مزود بعينه.',
        'ليست جميع الروابط في منصتنا روابط شركاء؛ بعضها إعلامي.',
        'عمولات الشركاء تُموّل منصتنا المجانية وتغطي تكاليف التشغيل.',
      ],
      p2: 'نسعى إلى عرض نتائج البحث بناءً على الملاءمة والقيمة للمستخدمين، لا بناءً على معدلات العمولة.',
    },
    operational: {
      title: '٥. عدم المسؤولية عن التغييرات التشغيلية للمزودين',
      p1: 'Gozy Travel غير مسؤولة عن الإجراءات أو الإغفالات التالية من قِبل مزودي السفر الخارجيين، ولا يمكن مساءلتها عنها:',
      list: [
        'إلغاء الرحلات أو تأخيرها أو تغيير جداولها من قِبل شركات الطيران.',
        'إغلاق الفنادق أو أعمال التجديد أو الحجز الزائد أو خفض فئة الغرفة.',
        'تغييرات في الأسعار أو الرسوم أو سياسات الأمتعة لدى المزود بعد الحجز.',
        'إعسار المزود أو إفلاسه أو توقفه عن العمل.',
        'الحرمان من الصعود أو رفض التأشيرة أو قيود الدخول في الوجهة.',
        'أي إخفاق في تقديم الخدمات كما يُروّج لها المزود.',
      ],
      callout: 'في حالة إخفاق تشغيلي من قِبل المزود، يكون حقّك في الانتصاف مع المزود مباشرةً و/أو شركة التأمين على السفر. لا تملك Gozy Travel أي صلاحية أو التزام بتعويض المستخدمين عن إخفاقات المزودين.',
    },
    dueDiligence: {
      title: '٦. العناية الواجبة للمستخدم',
      p1: 'قبل إتمام أي حجز عبر رابط على منصة Gozy Travel، يتحمل المستخدمون مسؤولية:',
      list: [
        'قراءة شروط وأحكام المزود وسياسة الإلغاء وفهمها.',
        'التحقق من متطلبات التأشيرة والدخول والصحة لدولة الوجهة.',
        'تأكيد مخصصات الأمتعة ورسوم اختيار المقعد وأي رسوم إضافية.',
        'الاطلاع على تحذيرات السفر الصادرة عن حكومتهم للوجهة المقصودة.',
        'شراء تأمين سفر مناسب لرحلتهم.',
        'التأكد من صلاحية وثائق سفرهم (جواز السفر والهوية) للرحلة المخطط لها.',
      ],
      p2: 'Gozy Travel أداة بحث. تقع مسؤولية العناية الواجبة قبل السفر بالكامل على عاتق المستخدم.',
    },
    accuracy: {
      title: '٧. إخلاء مسؤولية الدقة',
      p1: 'بينما نسعى إلى الحفاظ على دقة المعلومات الواردة في منصتنا وتحديثها، لا تضمن Gozy Travel:',
      list: [
        'أن نتائج البحث كاملة أو تمثّل جميع الخيارات المتاحة في السوق.',
        'أن مقارنات الأسعار تعكس أسعار السوق الفورية في أي لحظة.',
        'أن معلومات الوجهات (المناخ والمعالم والمناطق السياحية) حديثة أو خالية من الأخطاء.',
        'أن تفاصيل مرافق الفنادق أو معلومات مسارات شركات الطيران ستظل دون تغيير.',
      ],
      p2: 'تُقدَّم المعلومات في هذه المنصة "كما هي" و"كما تتوفر" دون أي ضمانات صريحة أو ضمنية. تتبرأ Gozy Travel صراحةً من جميع ضمانات القابلية للتسويق والملاءمة لغرض معين وعدم الانتهاك.',
    },
  },
};

const ICON_MAP = {
  building: Building2,
  dollar: DollarSign,
  refresh: RefreshCcw,
  clipboard: ClipboardCheck,
};

export function DisclaimerContent() {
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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-10">
        {c.banners.map((b, i) => {
          const Icon = ICON_MAP[b.icon as keyof typeof ICON_MAP] ?? AlertTriangle;
          return (
            <div key={i} className="rounded-xl border bg-card p-4 flex gap-3 shadow-sm">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Icon className="h-4.5 w-4.5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{b.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{b.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      <LegalSection id="not-provider" title={s.notProvider.title}>
        <p>{s.notProvider.p1}</p>
        <p>{s.notProvider.p2}</p>
        <LegalList items={s.notProvider.notList} />
        <p>{s.notProvider.p3}</p>
      </LegalSection>

      <LegalSection id="pricing" title={s.pricing.title}>
        <p>{s.pricing.p1}</p>
        <LegalList items={s.pricing.list} />
        <LegalCallout type="warning">{s.pricing.callout}</LegalCallout>
      </LegalSection>

      <LegalSection id="third-party-content" title={s.thirdParty.title}>
        <p>{s.thirdParty.p1}</p>
        <LegalList items={s.thirdParty.list} />
        <p>{s.thirdParty.p2}</p>
      </LegalSection>

      <LegalSection id="affiliate-disclosure" title={s.affiliate.title}>
        <p>{s.affiliate.p1}</p>
        <LegalCallout type="info">{s.affiliate.callout}</LegalCallout>
        <LegalList items={s.affiliate.list} />
        <p>{s.affiliate.p2}</p>
      </LegalSection>

      <LegalSection id="operational-changes" title={s.operational.title}>
        <p>{s.operational.p1}</p>
        <LegalList items={s.operational.list} />
        <LegalCallout type="important">{s.operational.callout}</LegalCallout>
      </LegalSection>

      <LegalSection id="user-due-diligence" title={s.dueDiligence.title}>
        <p>{s.dueDiligence.p1}</p>
        <LegalList items={s.dueDiligence.list} />
        <p>{s.dueDiligence.p2}</p>
      </LegalSection>

      <LegalSection id="accuracy" title={s.accuracy.title}>
        <p>{s.accuracy.p1}</p>
        <LegalList items={s.accuracy.list} />
        <p>{s.accuracy.p2}</p>
      </LegalSection>
    </LegalPageLayout>
  );
}
