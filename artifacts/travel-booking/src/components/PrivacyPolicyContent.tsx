'use client';

import { useLocale } from 'next-intl';
import { LegalPageLayout, LegalSection, LegalCallout, LegalList } from './LegalPageLayout';

const en = {
  title: 'Privacy Policy',
  subtitle: 'We are committed to protecting your privacy in compliance with the Saudi Personal Data Protection Law (PDPL) and international privacy standards.',
  lastUpdated: 'Last updated: May 2026',
  toc: [
    { id: 'overview', label: 'Overview' },
    { id: 'data-collected', label: 'Data We Collect' },
    { id: 'how-we-use', label: 'How We Use Data' },
    { id: 'cookies', label: 'Cookies & Tracking' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'affiliate', label: 'Affiliate Tracking' },
    { id: 'sharing', label: 'Data Sharing' },
    { id: 'rights', label: 'Your Rights' },
    { id: 'retention', label: 'Data Retention' },
    { id: 'security', label: 'Data Security' },
    { id: 'contact', label: 'Privacy Contact' },
  ],
  sections: {
    overview: {
      title: '1. Overview',
      p1: 'Gozy Travel ("we", "us", "our") operates gozytravel.com as a travel search and comparison platform. This Privacy Policy explains how we collect, use, and protect information when you use our website.',
      p2: 'We operate in compliance with the Saudi Personal Data Protection Law (PDPL), issued by Royal Decree No. M/19 dated 1443/02/09 AH, and applicable international privacy regulations including GDPR principles for users located in relevant jurisdictions.',
      callout: 'Gozy Travel does not sell your personal data to third parties. We do not process financial transactions and do not store payment information.',
    },
    dataCollected: {
      title: '2. Data We Collect',
      automatic: {
        label: 'Automatically Collected Data',
        items: [
          'IP address and general geographic location (country/city level)',
          'Browser type, operating system, and device type',
          'Pages visited, search queries, and time spent on pages',
          'Referral source (how you arrived at our site)',
          'Click patterns and interaction data',
        ],
      },
      voluntary: {
        label: 'Voluntarily Provided Data',
        items: [
          'Name and email address (newsletter subscriptions or contact form submissions)',
          'Travel preferences entered in search forms (destination, dates, passengers)',
          'Messages submitted through our contact form',
        ],
      },
      notCollected: {
        label: 'Data We Do NOT Collect',
        items: [
          'Payment card information or financial data',
          'Passport or national ID details',
          'Actual booking data (bookings occur on provider websites)',
          'Sensitive personal data as defined under Saudi PDPL',
        ],
      },
    },
    howWeUse: {
      title: '3. How We Use Your Data',
      items: [
        'Provide and improve our travel search and comparison services',
        'Personalize content and destination recommendations',
        'Send newsletters and promotional offers (only with your consent)',
        'Respond to contact form inquiries',
        'Analyze usage patterns to improve platform performance',
        'Comply with legal obligations under Saudi law and other applicable laws',
        'Prevent fraud and ensure platform security',
      ],
    },
    cookies: {
      title: '4. Cookies & Tracking Technologies',
      p1: 'We use cookies and similar technologies to operate our platform effectively.',
      types: [
        { name: 'Essential Cookies', desc: 'Required for the website to function (language preferences, session management, dark/light mode). Cannot be disabled.' },
        { name: 'Analytics Cookies', desc: 'Collect anonymized usage statistics to help us understand how visitors use our platform. You can opt out via browser settings.' },
        { name: 'Affiliate/Marketing Cookies', desc: 'Set by affiliate partners to track referrals and attribute conversions when you book through our links. These earn us a commission at no cost to you.' },
      ],
      callout: 'You can control cookies through your browser settings. Disabling certain cookies may affect platform functionality.',
    },
    analytics: {
      title: '5. Analytics',
      p1: 'We use analytics services to understand platform usage. These services collect anonymized, aggregated data including page views, session duration, and interaction patterns. Analytics data is used solely to improve the user experience and is not used to identify individual users.',
      p2: 'Analytics systems may collect non-sensitive usage data such as search queries (destination names, date ranges), device type, and general location. This data is processed in aggregate form.',
    },
    affiliate: {
      title: '6. Affiliate Tracking Disclosure',
      p1: 'Gozy Travel participates in affiliate marketing programs. When you click a booking link on our platform and complete a purchase on a provider\'s website, affiliate tracking cookies or pixels may be set by the provider\'s affiliate network to attribute the referral and pay us a commission.',
      items: [
        'Affiliate tracking is performed by the third-party provider\'s systems, not by Gozy Travel.',
        'These systems may collect your IP address and browser data for attribution purposes.',
        'Commission earnings do not affect the price you pay for any service.',
        'Affiliate relationships do not bias our search results — we display options based on availability and relevance.',
      ],
      callout: 'We are transparent about our affiliate model. We earn commissions when you book through our links, but our comparison results are not paid placements.',
    },
    sharing: {
      title: '7. Data Sharing',
      p1: 'We do not sell, rent, or trade your personal data. We may share limited data in the following circumstances:',
      items: [
        'Service Providers: Third-party vendors who help us operate our platform (analytics providers, email service providers) under strict data processing agreements.',
        'Legal Compliance: When required by Saudi law, court order, or regulatory authority.',
        'Business Transfer: In the event of a merger or acquisition, subject to continued privacy protections.',
        'Affiliate Partners: Anonymized referral data only, through affiliate tracking systems as described above.',
      ],
    },
    rights: {
      title: '8. Your Rights (Saudi PDPL)',
      p1: 'Under the Saudi Personal Data Protection Law, you have the following rights regarding your personal data:',
      items: [
        'Right to Access: Request a copy of the personal data we hold about you.',
        'Right to Correction: Request correction of inaccurate or incomplete data.',
        'Right to Deletion: Request deletion of your personal data, subject to legal retention requirements.',
        'Right to Object: Object to processing of your data for marketing purposes.',
        'Right to Data Portability: Request your data in a portable format where technically feasible.',
        'Right to Withdraw Consent: Withdraw consent for newsletter subscriptions at any time.',
      ],
      callout: 'To exercise any of these rights, email us at privacy@gozytravel.com with your request. We will respond within 30 days in accordance with PDPL requirements.',
    },
    retention: {
      title: '9. Data Retention',
      items: [
        'Newsletter subscriber data: Retained until you unsubscribe.',
        'Contact form submissions: Retained for up to 12 months, then deleted.',
        'Analytics data: Anonymized and aggregated, retained for up to 24 months.',
        'Cookie data: Session cookies expire when you close your browser; persistent cookies expire per their set duration.',
      ],
    },
    security: {
      title: '10. Data Security',
      p1: 'We implement appropriate technical and organizational measures to protect your data against unauthorized access, alteration, disclosure, or destruction. Our website uses HTTPS encryption for all data transmission.',
      p2: 'Since we do not store payment information or process bookings, the risk profile of data we hold is limited to usage and contact data.',
    },
    contact: {
      title: '11. Privacy Contact',
      p1: 'For any privacy-related inquiries, data access requests, or concerns:',
      email: 'privacy@gozytravel.com',
      address: 'Gozy Travel — Riyadh, Saudi Arabia',
      p2: 'This policy may be updated periodically. Material changes will be announced on our website. Continued use of our platform after changes constitutes acceptance of the updated policy.',
    },
  },
};

const ar = {
  title: 'سياسة الخصوصية',
  subtitle: 'نلتزم بحماية خصوصيتك وفقًا لنظام حماية البيانات الشخصية السعودي (PDPL) والمعايير الدولية للخصوصية.',
  lastUpdated: 'آخر تحديث: مايو 2026',
  toc: [
    { id: 'overview', label: 'نظرة عامة' },
    { id: 'data-collected', label: 'البيانات التي نجمعها' },
    { id: 'how-we-use', label: 'كيف نستخدم البيانات' },
    { id: 'cookies', label: 'ملفات تعريف الارتباط' },
    { id: 'analytics', label: 'التحليلات' },
    { id: 'affiliate', label: 'تتبع الشركاء' },
    { id: 'sharing', label: 'مشاركة البيانات' },
    { id: 'rights', label: 'حقوقك' },
    { id: 'retention', label: 'الاحتفاظ بالبيانات' },
    { id: 'security', label: 'أمن البيانات' },
    { id: 'contact', label: 'التواصل بشأن الخصوصية' },
  ],
  sections: {
    overview: {
      title: '١. نظرة عامة',
      p1: 'تُشغّل Gozy Travel موقع gozytravel.com كمنصة بحث ومقارنة للسفر. تشرح سياسة الخصوصية هذه كيفية جمعنا للمعلومات واستخدامها وحمايتها عند استخدامك لموقعنا.',
      p2: 'نعمل وفقًا لنظام حماية البيانات الشخصية السعودي (PDPL) الصادر بالمرسوم الملكي رقم م/19 بتاريخ 1443/02/09 هـ، واللوائح الدولية المعمول بها لحماية الخصوصية.',
      callout: 'لا تبيع Gozy Travel بياناتك الشخصية لأطراف ثالثة. لا نعالج المعاملات المالية ولا نحتفظ بمعلومات الدفع.',
    },
    dataCollected: {
      title: '٢. البيانات التي نجمعها',
      automatic: {
        label: 'البيانات المجمعة تلقائيًا',
        items: [
          'عنوان IP والموقع الجغرافي العام (مستوى الدولة/المدينة)',
          'نوع المتصفح ونظام التشغيل ونوع الجهاز',
          'الصفحات التي زرتها واستعلامات البحث والوقت المستغرق في الصفحات',
          'مصدر الإحالة (كيف وصلت إلى موقعنا)',
          'أنماط النقر وبيانات التفاعل',
        ],
      },
      voluntary: {
        label: 'البيانات المقدمة طوعًا',
        items: [
          'الاسم والبريد الإلكتروني (الاشتراك في النشرة الإخبارية أو تقديم نموذج التواصل)',
          'تفضيلات السفر المدخلة في نماذج البحث (الوجهة، التواريخ، المسافرون)',
          'الرسائل المقدمة عبر نموذج التواصل',
        ],
      },
      notCollected: {
        label: 'البيانات التي لا نجمعها',
        items: [
          'معلومات بطاقة الدفع أو البيانات المالية',
          'تفاصيل جواز السفر أو الهوية الوطنية',
          'بيانات الحجز الفعلية (الحجوزات تتم على مواقع المزودين)',
          'البيانات الحساسة كما يعرّفها نظام PDPL السعودي',
        ],
      },
    },
    howWeUse: {
      title: '٣. كيف نستخدم بياناتك',
      items: [
        'تقديم خدمات البحث والمقارنة في مجال السفر وتحسينها',
        'تخصيص المحتوى وتوصيات الوجهات',
        'إرسال النشرات الإخبارية والعروض الترويجية (بموافقتك فقط)',
        'الرد على استفسارات نموذج التواصل',
        'تحليل أنماط الاستخدام لتحسين أداء المنصة',
        'الامتثال للالتزامات القانونية بموجب النظام السعودي والقوانين المعمول بها',
        'منع الاحتيال وضمان أمن المنصة',
      ],
    },
    cookies: {
      title: '٤. ملفات تعريف الارتباط وتقنيات التتبع',
      p1: 'نستخدم ملفات تعريف الارتباط وتقنيات مشابهة لتشغيل منصتنا بفعالية.',
      types: [
        { name: 'ملفات الارتباط الأساسية', desc: 'ضرورية لعمل الموقع (تفضيلات اللغة، إدارة الجلسات، الوضع الليلي/النهاري). لا يمكن تعطيلها.' },
        { name: 'ملفات ارتباط التحليلات', desc: 'تجمع إحصاءات استخدام مجهولة الهوية لمساعدتنا على فهم كيفية استخدام الزوار لمنصتنا. يمكنك إلغاء الاشتراك عبر إعدادات المتصفح.' },
        { name: 'ملفات ارتباط الشركاء/التسويق', desc: 'يضعها شركاء التسويق لتتبع الإحالات وتحديد التحويلات عند الحجز عبر روابطنا. وهي تدرّ لنا عمولةً دون أي تكلفة إضافية عليك.' },
      ],
      callout: 'يمكنك التحكم في ملفات تعريف الارتباط من خلال إعدادات متصفحك. قد يؤثر تعطيل بعضها على وظائف المنصة.',
    },
    analytics: {
      title: '٥. التحليلات',
      p1: 'نستخدم خدمات التحليلات لفهم استخدام المنصة. تجمع هذه الخدمات بيانات مجمّعة ومجهولة الهوية تشمل مشاهدات الصفحات ومدة الجلسة وأنماط التفاعل. تُستخدم بيانات التحليلات فقط لتحسين تجربة المستخدم ولا تُستخدم لتحديد هوية المستخدمين الأفراد.',
      p2: 'قد تجمع أنظمة التحليلات بيانات استخدام غير حساسة مثل استعلامات البحث (أسماء الوجهات، نطاقات التواريخ) ونوع الجهاز والموقع العام. تُعالَج هذه البيانات في شكل مجمّع.',
    },
    affiliate: {
      title: '٦. الإفصاح عن تتبع الشركاء',
      p1: 'تشارك Gozy Travel في برامج التسويق بالعمولة. عندما تنقر على رابط حجز في منصتنا وتكمل عملية شراء على موقع المزود، قد تضع شبكة الشركاء التابعة للمزود ملفات ارتباط تتبع أو بكسلات لنسب الإحالة ودفع عمولتنا.',
      items: [
        'تتبع الشركاء يتم بواسطة أنظمة المزود الخارجي، وليس Gozy Travel.',
        'قد تجمع هذه الأنظمة عنوان IP الخاص بك وبيانات المتصفح لأغراض الإسناد.',
        'عائدات العمولة لا تؤثر على السعر الذي تدفعه مقابل أي خدمة.',
        'العلاقات مع الشركاء لا تُحيّز نتائج بحثنا — نعرض الخيارات بناءً على التوافر والملاءمة.',
      ],
      callout: 'نحن شفافون بشأن نموذج الشركاء لدينا. نكسب عمولات عند الحجز عبر روابطنا، لكن نتائج المقارنة لدينا ليست مواضع مدفوعة.',
    },
    sharing: {
      title: '٧. مشاركة البيانات',
      p1: 'لا نبيع بياناتك الشخصية ولا نؤجرها ولا نتاجر بها. قد نشارك بيانات محدودة في الحالات التالية:',
      items: [
        'مزودو الخدمة: بائعون خارجيون يساعدوننا في تشغيل منصتنا (موفرو التحليلات، موفرو خدمة البريد الإلكتروني) بموجب اتفاقيات معالجة بيانات صارمة.',
        'الامتثال القانوني: عند الاقتضاء بموجب النظام السعودي أو أمر قضائي أو هيئة تنظيمية.',
        'النقل التجاري: في حالة الاندماج أو الاستحواذ، مع الاستمرار في توفير حمايات الخصوصية.',
        'شركاء التسويق: بيانات إحالة مجهولة الهوية فقط، من خلال أنظمة تتبع الشركاء كما هو موضح أعلاه.',
      ],
    },
    rights: {
      title: '٨. حقوقك (نظام PDPL السعودي)',
      p1: 'بموجب نظام حماية البيانات الشخصية السعودي، لك الحقوق التالية فيما يخص بياناتك الشخصية:',
      items: [
        'حق الوصول: طلب نسخة من البيانات الشخصية التي نحتفظ بها عنك.',
        'حق التصحيح: طلب تصحيح البيانات غير الدقيقة أو غير المكتملة.',
        'حق الحذف: طلب حذف بياناتك الشخصية، مع مراعاة متطلبات الاحتفاظ القانونية.',
        'حق الاعتراض: الاعتراض على معالجة بياناتك لأغراض تسويقية.',
        'حق نقل البيانات: طلب بياناتك بتنسيق قابل للنقل حيث يكون ذلك ممكنًا تقنيًا.',
        'حق سحب الموافقة: سحب الموافقة على الاشتراك في النشرة الإخبارية في أي وقت.',
      ],
      callout: 'لممارسة أي من هذه الحقوق، راسلنا على privacy@gozytravel.com بطلبك. سنرد خلال 30 يومًا وفقًا لمتطلبات نظام PDPL.',
    },
    retention: {
      title: '٩. الاحتفاظ بالبيانات',
      items: [
        'بيانات المشتركين في النشرة الإخبارية: تُحتفظ بها حتى إلغاء اشتراكك.',
        'إرسالات نموذج التواصل: تُحتفظ بها لمدة تصل إلى 12 شهرًا، ثم تُحذف.',
        'بيانات التحليلات: مجهولة الهوية ومجمّعة، تُحتفظ بها لمدة تصل إلى 24 شهرًا.',
        'بيانات ملفات تعريف الارتباط: تنتهي صلاحية ملفات الارتباط للجلسة عند إغلاق المتصفح؛ تنتهي ملفات الارتباط الدائمة وفق مدتها المحددة.',
      ],
    },
    security: {
      title: '١٠. أمن البيانات',
      p1: 'نطبق تدابير تقنية وتنظيمية مناسبة لحماية بياناتك من الوصول غير المصرح به أو التعديل أو الكشف أو الإتلاف. يستخدم موقعنا تشفير HTTPS لجميع عمليات نقل البيانات.',
      p2: 'نظرًا لأننا لا نحتفظ بمعلومات الدفع ولا نعالج الحجوزات، فإن نطاق مخاطر البيانات التي نحتفظ بها يقتصر على بيانات الاستخدام والتواصل.',
    },
    contact: {
      title: '١١. التواصل بشأن الخصوصية',
      p1: 'لأي استفسارات تتعلق بالخصوصية أو طلبات الوصول إلى البيانات أو المخاوف:',
      email: 'privacy@gozytravel.com',
      address: 'Gozy Travel — الرياض، المملكة العربية السعودية',
      p2: 'قد تُحدَّث هذه السياسة دوريًا. ستُعلَن التغييرات الجوهرية على موقعنا. يُعدّ الاستمرار في استخدام منصتنا بعد التغييرات قبولًا للسياسة المحدَّثة.',
    },
  },
};

export function PrivacyPolicyContent() {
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
      <LegalSection id="overview" title={s.overview.title}>
        <p>{s.overview.p1}</p>
        <p>{s.overview.p2}</p>
        <LegalCallout type="info">{s.overview.callout}</LegalCallout>
      </LegalSection>

      <LegalSection id="data-collected" title={s.dataCollected.title}>
        <div className="space-y-4">
          {(['automatic', 'voluntary', 'notCollected'] as const).map((key) => (
            <div key={key} className="rounded-xl border bg-card p-4">
              <p className="text-sm font-semibold text-foreground mb-2">{s.dataCollected[key].label}</p>
              <LegalList items={s.dataCollected[key].items} />
            </div>
          ))}
        </div>
      </LegalSection>

      <LegalSection id="how-we-use" title={s.howWeUse.title}>
        <LegalList items={s.howWeUse.items} />
      </LegalSection>

      <LegalSection id="cookies" title={s.cookies.title}>
        <p>{s.cookies.p1}</p>
        <div className="space-y-3">
          {s.cookies.types.map((t, i) => (
            <div key={i} className="rounded-xl border bg-muted/30 p-4">
              <p className="text-sm font-semibold text-foreground mb-1">{t.name}</p>
              <p className="text-sm text-muted-foreground">{t.desc}</p>
            </div>
          ))}
        </div>
        <LegalCallout type="info">{s.cookies.callout}</LegalCallout>
      </LegalSection>

      <LegalSection id="analytics" title={s.analytics.title}>
        <p>{s.analytics.p1}</p>
        <p>{s.analytics.p2}</p>
      </LegalSection>

      <LegalSection id="affiliate" title={s.affiliate.title}>
        <p>{s.affiliate.p1}</p>
        <LegalList items={s.affiliate.items} />
        <LegalCallout type="info">{s.affiliate.callout}</LegalCallout>
      </LegalSection>

      <LegalSection id="sharing" title={s.sharing.title}>
        <p>{s.sharing.p1}</p>
        <LegalList items={s.sharing.items} />
      </LegalSection>

      <LegalSection id="rights" title={s.rights.title}>
        <p>{s.rights.p1}</p>
        <LegalList items={s.rights.items} />
        <LegalCallout type="info">{s.rights.callout}</LegalCallout>
      </LegalSection>

      <LegalSection id="retention" title={s.retention.title}>
        <LegalList items={s.retention.items} />
      </LegalSection>

      <LegalSection id="security" title={s.security.title}>
        <p>{s.security.p1}</p>
        <p>{s.security.p2}</p>
      </LegalSection>

      <LegalSection id="contact" title={s.contact.title}>
        <p>{s.contact.p1}</p>
        <div className="rounded-xl border bg-card p-4 space-y-1">
          <p className="text-sm"><span className="font-medium">{isAr ? 'البريد الإلكتروني:' : 'Email:'}</span>{' '}
            <a href={`mailto:${s.contact.email}`} className="text-primary hover:underline">{s.contact.email}</a>
          </p>
          <p className="text-sm"><span className="font-medium">{isAr ? 'العنوان:' : 'Address:'}</span> {s.contact.address}</p>
        </div>
        <p className="text-sm text-muted-foreground">{s.contact.p2}</p>
      </LegalSection>
    </LegalPageLayout>
  );
}
