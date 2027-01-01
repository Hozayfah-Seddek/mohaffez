export type Lang = 'ar' | 'en';

export interface NavItem {
  key: 'home' | 'app' | 'download' | 'articles' | 'reviews';
  href: string;
  label: string;
  icon: string;
}

export interface FeatureCard {
  icon: 'wb_twilight' | 'search' | 'format_quote' | 'bedtime' | 'text_fields' | 'translate';
  title: string;
  desc: string;
}

export const UI = {
  ar: {
    siteName: 'المحفز',
    siteFull: 'المحفز لتلاوة القرآن الكريم',
    siteTagline: 'رفيقك اليومي لتلاوة القرآن الكريم',
    footerCopy: 'المحفز لتلاوة القرآن الكريم',
    langSwitchLabel: 'English',
    themeToggleLabel: 'تبديل المظهر',
    navAria: 'التنقل الرئيسي',
    nav: [
      { key: 'home', href: '/', label: 'الرئيسية', icon: 'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z' },
      { key: 'app', href: '/app/', label: 'نسخة الويب', icon: 'M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5zm4 16h8' },
      { key: 'download', href: '/download', label: 'التحميل والأسئلة', icon: 'M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2' },
      { key: 'articles', href: '/articles', label: 'المقالات', icon: 'M4 5h16v14H4V5zm4 4h8m-8 4h8m-8 4h5' },
      { key: 'reviews', href: '/reviews', label: 'الآراء والمقترحات', icon: 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z' },
    ] as NavItem[],
    hero: {
      title: 'لا تجعل القرآن مهجوراً في يومك',
      subtitle: '«المحفز» برنامج صامت ومبارك بحجم أقل من 3 ميغابايت، يفتح عند تشغيل حاسوبك ليذكّرك بتلاوة صفحة واحدة يومياً من حيث توقفت آخر مرة.',
      downloadCta: 'تحميل البرنامج',
      webAppCta: 'استخدام نسخة الويب',
      dailyVerseLabel: 'آية اليوم',
      listenBtn: 'استماع',
      courtyardAlt: 'فناء إسلامي مشمس بنافورة ماء',
      bismillah: 'بسم الله الرحمن الرحيم',
      ayah1: '﴿وَقَالَ الرَّسُولُ يَا رَبِّ إِنَّ قَوْمِي اتَّخَذُوا هَٰذَا الْقُرْآنَ مَهْجُورًا﴾',
      ayah1Ref: 'سورة الفرقان: الآية 30',
      ayah2: '﴿وَلَقَدْ يَسَّرْنَا الْقُرْآنَ لِلذِّكْرِ فَهَلْ مِنْ مُدَّكِرٍ﴾',
      ayah2Ref: 'سورة القمر: الآية 17',
    },
    featuresTitle: 'مزايا البرنامج',
    featureCards: [
      { icon: 'wb_twilight', title: 'يبدأ معك كل يوم', desc: 'يعمل تلقائياً عند تشغيل الحاسوب ليفتح على الصفحة التالية لما قرأته سابقاً.' },
      { icon: 'search', title: 'بحث سريع ودقيق', desc: 'ابحث عن أي كلمة أو عبارة في نص المصحف الشريف مع الانتقال بالسورة والجزء.' },
      { icon: 'format_quote', title: 'نسخ بالرسم العثماني', desc: 'انسخ الآيات بالرسم العثماني أو الإملائي الحديث مع التشكيل أو بدونه.' },
      { icon: 'bedtime', title: 'وضع التحفيظ والنوم', desc: 'تكرار تلقائي للصفحة لتيسير الحفظ مع مؤقت إيقاف تشغيل الحاسوب.' },
      { icon: 'text_fields', title: 'مريح لكبار السن', desc: 'تحكم كامل بحجم الخط ونوعه ولونه ولون الصفحة.' },
      { icon: 'translate', title: 'ترجمة صوتية إنجليزية', desc: 'استمع لترجمة معاني القرآن الكريم باللغة الإنجليزية.' },
    ] as FeatureCard[],
    recitersTitle: 'أشهر القراء',
    recitersSub: '27+ تلاوة بروايتي حفص وورش مع الترجمة الصوتية الإنجليزية.',
    reciters: [
      'سعد الغامدي', 'مشاري العفاسي', 'عبد الباسط', 'المنشاوي',
      'الحصري', 'ماهر المعيقلي', 'السديس', 'الشريم',
      'محمد أيوب', 'علي الحذيفي', 'أحمد العجمي', 'الشاطري',
    ],
    quickDownload: {
      title: 'ابدأ مع المحفز',
      btn: 'تحميل المحفز',
      webBtn: 'نسخة الويب',
    },
    download: {
      title: 'تشغيل وتحميل المحفز',
      subtitle: 'اختر النسخة المناسبة لجهازك: القراءة المباشرة عبر المتصفح، نسخة سطح المكتب الحديثة، أو النسخة الكلاسيكية للأجهزة القديمة.',
      webAppBadge: 'يعمل مباشرة • دون تثبيت',
      webAppTitle: 'نسخة الويب (الإصدار 6.0)',
      webAppDesc: 'اقرأ وردك اليومي مباشرة من المتصفح على أي حاسوب أو هاتف، مع حفظ موضع القراءة والبحث السريع والتلاوة الصوتية.',
      webAppFeatures: [
        'تفتح فوراً دون تحميل أو تثبيت، وتبقى متاحة للقراءة والبحث دون إنترنت بعد أول زيارة.',
        'تضم كامل صفحات المصحف (604 صفحات)، 29 قارئاً، تظليل الآية المتلوة، ومؤقت صلاة القيام.',
      ],
      webAppBtn: 'افتح نسخة الويب',
      desktopBadge: 'حجم خفيف (2.6 ميغابايت) • ويندوز 10 و11 ولينكس',
      desktopTitle: 'نسخة سطح المكتب الحديثة (الإصدار 6.0)',
      desktopDesc: 'نفس الواجهة الكلاسيكية المألوفة بأداء حديث وحجم صغير، مع المزايا الكاملة المرتبطة بنظام التشغيل.',
      desktopFeatures: [
        'التشغيل التلقائي مع بدء الجهاز، التصغير إلى شريط النظام، وتذكير الورد اليومي عند الإغلاق.',
        'إضافة مجلدات تلاوة محلية للاستماع دون إنترنت، ومؤقت إيقاف تشغيل الحاسوب قبل النوم.',
      ],
      desktopLinuxBtn: 'تحميل للينكس (ملف تنفيذي • 2.5 ميغابايت)',
      desktopWinBtn: 'تحميل لويندوز 10 و11',
      legacyBadge: 'ويندوز XP و7 حتى 11',
      installerTitle: 'النسخة الكلاسيكية (الإصدار 5.66)',
      installerDesc: 'ملف التثبيت الأصلي بحجم 2.4 ميغابايت، مخصص لأجهزة ويندوز XP وويندوز 7 والأجهزة القديمة.',
      installerBtn: 'تحميل MohaffezSetup5.66.exe',
      faqTitle: 'أسئلة شائعة',
      faqs: [
        {
          q: 'أي نسخة تناسب جهازي؟',
          a: 'نسخة الويب هي الأسرع للقراءة الفورية على أي حاسوب أو هاتف دون تثبيت. أما إذا كنت على ويندوز 10 أو 11 أو لينكس وتريد التشغيل التلقائي مع الجهاز والاستماع من مجلدات محلية، فنسخة سطح المكتب الحديثة هي الأنسب. وللأجهزة القديمة التي تعمل بويندوز XP أو 7 اختر النسخة الكلاسيكية.',
        },
        {
          q: 'هل تعمل نسخة الويب بدون إنترنت؟',
          a: 'نعم، بعد فتحها للمرة الأولى يُحفظ نص المصحف والبحث محلياً في المتصفح لتقرأ وتبحث دون اتصال، ويمكنك تثبيتها كتطبيق على جهازك. تحتاج للإنترنت فقط عند تشغيل التلاوة الصوتية.',
        },
        {
          q: 'لماذا لا تعمل التلاوة بدون إنترنت؟ وكيف أستمع محلياً؟',
          a: 'يبقى حجم البرنامج صغيراً جداً لأن ملفات الصوت تُبث عبر الإنترنت بدلاً من تضمينها داخله. للاستماع دون اتصال، يمكنك اختيار مجلد تلاوات محلي على جهازك من قائمة "خيارات" ثم "إعدادات" في نسخة سطح المكتب.',
        },
        {
          q: 'هل أحتاج لتثبيت خط الرسم العثماني؟',
          a: 'في الإصدار 6.0 (الويب وسطح المكتب) الخط مدمج ويعمل تلقائياً. أما في النسخة الكلاسيكية 5.66، فيمكنك تثبيته مباشرة من قائمة "مساعدة" ثم "تثبيت خط الرسم العثماني".',
        },
        {
          q: 'هل ما زال المحفز يعمل على ويندوز XP وويندوز 7؟',
          a: 'نعم، النسخة الكلاسيكية (5.66) متوفرة دائماً وتعمل على ويندوز XP (بعد توفر .NET Framework 2.0) وكذلك على ويندوز 7 وحتى ويندوز 11.',
        },
      ],
      filesTitle: 'ملفات إسلامية مختارة',
      filesNote: 'ملفات إثرائية متاحة للتنزيل المباشر:',
      files: [
        { label: 'Where Do You Stand', file: '/downloads/WhereDoYouStand.pps', meta: 'PPS • 1.3 MB' },
        { label: 'Arabic Letters', file: '/downloads/Arabic.xls', meta: 'XLS • 22 KB' },
        { label: 'ربع سكان العالم مسلمون', file: '/downloads/Muslims.doc', meta: 'DOC • 27 KB' },
        { label: 'القرآن والعلم (د. موريس بوكاي)', file: '/downloads/Qrn_Sci.pdf', meta: 'PDF • 9.8 MB' },
        { label: 'Islam Guide', file: '/downloads/islam-guide.pdf', meta: 'PDF • 4.8 MB' },
        { label: 'أكثر من 100 كلمة قرآنية قد تُفهم خطأ', file: '/downloads/Quran100Words.pdf', meta: 'PDF • 1.7 MB' },
      ],
    },
    articles: {
      pageTitle: 'المقالات',
      railTitle: 'قائمة المقالات',
      latestBadge: 'أحدث مقال',
      empty: 'لا توجد مقالات حالياً.',
    },
    reviews: {
      title: 'الآراء والمقترحات',
      subtitle: 'شاركنا رأيك في برنامج المحفز أو اقترح فكرة جديدة، بدون الحاجة لتسجيل الدخول.',
      formTitle: 'أضف رأيك أو مقترحك',
      nameLabel: 'الاسم (أو الكنية)',
      namePlaceholder: 'مثال: أبو عبد الله',
      kindLabel: 'النوع',
      kindReview: 'رأي / تجربة استخدام',
      kindSuggestion: 'مقترح / فكرة',
      messageLabel: 'رسالتك',
      messagePlaceholder: 'اكتب رأيك أو مقترحك هنا...',
      submitBtn: 'نشر المشاركة',
      successMsg: 'تم نشر مشاركتك بنجاح! شكراً لك.',
      errorMsg: 'تعذر الإرسال حالياً. يرجى المحاولة مجدداً بعد قليل.',
      listTitle: 'ماذا قال المستخدمون عن المحفز',
    },
  },
  en: {
    siteName: 'Mohaffez',
    siteFull: 'Mohaffez | Daily Qur\'an Recitation Companion',
    siteTagline: 'Your daily companion for Qur\'an recitation',
    footerCopy: 'Mohaffez for Qur\'an Recitation',
    langSwitchLabel: 'العربية',
    themeToggleLabel: 'Toggle theme',
    navAria: 'Main navigation',
    nav: [
      { key: 'home', href: '/en/', label: 'Home', icon: 'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z' },
      { key: 'app', href: '/app/', label: 'Web App', icon: 'M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5zm4 16h8' },
      { key: 'download', href: '/en/download', label: 'Download & FAQ', icon: 'M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2' },
      { key: 'articles', href: '/en/articles', label: 'Articles', icon: 'M4 5h16v14H4V5zm4 4h8m-8 4h8m-8 4h5' },
      { key: 'reviews', href: '/en/reviews', label: 'Reviews', icon: 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z' },
    ] as NavItem[],
    hero: {
      title: 'Never Leave the Qur\'an Unread Today',
      subtitle: 'A serene, under-3 MB companion that greets you at startup and opens automatically to the very next page from where you left off.',
      downloadCta: 'Download',
      webAppCta: 'Use Web Version',
      dailyVerseLabel: 'Verse of the Day',
      listenBtn: 'Listen',
      courtyardAlt: 'Sunlit Islamic courtyard with fountain',
      bismillah: 'In the name of Allah, the Most Gracious, the Most Merciful',
      ayah1: '"And the Messenger has said, O my Lord, indeed my people have taken this Qur\'an as a thing abandoned."',
      ayah1Ref: 'Surah Al-Furqan: 30',
      ayah2: '"And We have certainly made the Qur\'an easy for remembrance, so is there any who will remember?"',
      ayah2Ref: 'Surah Al-Qamar: 17',
    },
    featuresTitle: 'Key Features',
    featureCards: [
      { icon: 'wb_twilight', title: 'Starts With Your Day', desc: 'Opens automatically at startup right on the next page after your last session.' },
      { icon: 'search', title: 'Instant Mushaf Search', desc: 'Search any word or phrase across the Qur\'an and jump by Surah, Ayah, or Juz.' },
      { icon: 'format_quote', title: 'Uthmani Script Copy', desc: 'Copy verses in Uthmani or modern Arabic script, with or without diacritics.' },
      { icon: 'bedtime', title: 'Hifz & Sleep Timer', desc: 'Auto-repeat page playback for memorisation and scheduled PC shutdown.' },
      { icon: 'text_fields', title: 'Elder-Friendly Typography', desc: 'Full control over font family, size, text colour, and page background.' },
      { icon: 'translate', title: 'English Audio Translation', desc: 'Listen to spoken English translation of the meanings of the Qur\'an.' },
    ] as FeatureCard[],
    recitersTitle: 'Included Reciters',
    recitersSub: '27+ streamed recitations (Hafs & Warsh) plus English audio translation.',
    reciters: [
      'Saad Al-Ghamdi', 'Mishary Alafasy', 'Abdul Basit', 'Al-Minshawi',
      'Al-Husary', 'Maher Al-Muaiqly', 'Al-Sudais', 'Saud Al-Shuraim',
      'Muhammad Ayyub', 'Ali Al-Hudhaify', 'Ahmad Al-Ajmi', 'Al-Shatri',
    ],
    quickDownload: {
      title: 'Get Mohaffez',
      btn: 'Download Mohaffez',
      webBtn: 'Web Version',
    },
    download: {
      title: 'Launch & Download Mohaffez',
      subtitle: 'Pick the edition that suits your device: open it straight in your browser, install the lightweight Desktop app, or use the Classic edition for older Windows PCs.',
      webAppBadge: 'Instant Launch • Works Offline',
      webAppTitle: 'Web Edition (v6.0)',
      webAppDesc: 'Read your daily page directly in any browser on desktop or mobile, complete with saved progress, instant search, and audio recitation.',
      webAppFeatures: [
        'No installation required; stays available offline for reading and search after your first visit.',
        'All 604 Mushaf pages, 29 reciters with verse highlighting, and the Qiyam reading timer.',
      ],
      webAppBtn: 'Open Web Edition',
      desktopBadge: 'Lightweight (2.6 MB) • Windows 10/11 & Linux',
      desktopTitle: 'Desktop Edition (v6.0)',
      desktopDesc: 'The familiar classic interface powered by a fast, compact native shell with full system integration.',
      desktopFeatures: [
        'Start with your system, minimise to the system tray, and get a gentle daily Werd reminder before closing.',
        'Play offline local MP3 recitation folders and schedule an automatic PC sleep shutdown timer.',
      ],
      desktopLinuxBtn: 'Linux Binary (x86_64 • 2.5 MB)',
      desktopWinBtn: 'Windows 10/11',
      legacyBadge: 'Windows XP / 7 through 11',
      installerTitle: 'Classic Legacy Edition (v5.66)',
      installerDesc: 'The original 2.4 MB Windows installer, kept available for Windows XP, Vista, and Windows 7 machines.',
      installerBtn: 'Download MohaffezSetup5.66.exe',
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Which edition should I pick?',
          a: 'Open the Web Edition for instant reading on any phone or computer with nothing to install. Choose the Desktop Edition on Windows 10, Windows 11, or Linux for autostart, system tray support, local offline audio folders, and the sleep shutdown timer. Use the Classic Legacy Edition on Windows XP or Windows 7.',
        },
        {
          q: 'Can I use the Web Edition offline?',
          a: 'Yes. Once opened, the full 604-page Mushaf and search index are cached locally in your browser so you can read and search offline. You only need an internet connection to stream recitations.',
        },
        {
          q: 'Why is audio streamed, and how can I listen offline?',
          a: 'Keeping audio out of the installer keeps Mohaffez under 3 MB. For offline playback, open Options then Settings in the Desktop Edition and select a local folder containing your MP3 recitations.',
        },
        {
          q: 'Do I need to install the Uthmani script font?',
          a: 'Not in Version 6.0 (Web or Desktop), as the Qur\'anic font is built in. In the Classic Legacy Edition (5.66), you can install it from Help then Install Uthmani Script Font.',
        },
        {
          q: 'Are Windows XP and Windows 7 still supported?',
          a: 'Yes. The Classic Legacy Edition (5.66) remains available for download and runs on Windows XP (with .NET Framework 2.0) as well as Windows 7 through Windows 11.',
        },
      ],
      filesTitle: 'Selected Islamic Resources',
      filesNote: 'Companion files available for direct download:',
      files: [
        { label: 'Where Do You Stand', file: '/downloads/WhereDoYouStand.pps', meta: 'PPS • 1.3 MB' },
        { label: 'Arabic Letters', file: '/downloads/Arabic.xls', meta: 'XLS • 22 KB' },
        { label: 'A Quarter of the World Are Muslims', file: '/downloads/Muslims.doc', meta: 'DOC • 27 KB' },
        { label: 'The Qur\'an & Modern Science (Dr. Maurice Bucaille)', file: '/downloads/Qrn_Sci.pdf', meta: 'PDF • 9.8 MB' },
        { label: 'Islam Guide', file: '/downloads/islam-guide.pdf', meta: 'PDF • 4.8 MB' },
        { label: '100+ Commonly Misunderstood Qur\'anic Words', file: '/downloads/Quran100Words.pdf', meta: 'PDF • 1.7 MB' },
      ],
    },
    articles: {
      pageTitle: 'Articles',
      railTitle: 'All Articles',
      latestBadge: 'Latest',
      empty: 'No articles yet.',
    },
    reviews: {
      title: 'Reviews & Suggestions',
      subtitle: 'Share your experience with Mohaffez or suggest an idea, no account or login required.',
      formTitle: 'Leave a Review or Suggestion',
      nameLabel: 'Your Name',
      namePlaceholder: 'e.g. Abdullah',
      kindLabel: 'Category',
      kindReview: 'Review / Experience',
      kindSuggestion: 'Suggestion / Idea',
      messageLabel: 'Your Message',
      messagePlaceholder: 'Write your review or suggestion here...',
      submitBtn: 'Post',
      successMsg: 'Published! Thank you for sharing.',
      errorMsg: 'Could not send right now. Please try again shortly.',
      listTitle: 'What Users Said About Mohaffez',
    },
  },
} as const;

export function switchLangPath(currentPath: string, targetLang: Lang): string {
  let clean = currentPath || '/';
  while (clean.length > 1 && clean.endsWith('/')) clean = clean.slice(0, -1);
  if (targetLang === 'en') {
    if (clean === '/') return '/en/';
    if (clean.startsWith('/en/')) return clean;
    if (clean === '/en') return '/en/';
    return `/en${clean}`;
  }
  if (clean === '/en' || clean === '/en/') return '/';
  if (clean.startsWith('/en/')) return clean.slice(3) || '/';
  return clean;
}
