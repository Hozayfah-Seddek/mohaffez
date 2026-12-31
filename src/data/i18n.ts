export type Lang = 'ar' | 'en';

export interface NavItem {
  key: 'home' | 'download' | 'articles' | 'reviews';
  href: string;
  label: string;
  icon: string;
}

export const UI = {
  ar: {
    siteName: 'المحفز',
    siteFull: 'المحفز لتلاوة القرآن الكريم',
    siteTagline: 'رفيقك اليومي لتلاوة القرآن الكريم',
    langSwitchLabel: 'English',
    themeToggleLabel: 'تبديل المظهر',
    navAria: 'التنقل الرئيسي',
    nav: [
      { key: 'home', href: '/', label: 'الرئيسية', icon: 'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z' },
      { key: 'download', href: '/download', label: 'التحميل والأسئلة', icon: 'M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2' },
      { key: 'articles', href: '/articles', label: 'المقالات', icon: 'M4 5h16v14H4V5zm4 4h8m-8 4h8m-8 4h5' },
      { key: 'reviews', href: '/reviews', label: 'الآراء والمقترحات', icon: 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z' },
    ] as NavItem[],
    hero: {
      badge: 'الإصدار 5.66 • مجاني لنظام Windows',
      title: 'المحفز لتلاوة القرآن الكريم',
      subtitle: 'برنامج خفيف الحجم (أقل من 3 ميغابايت) يذكّرك يومياً بتلاوة صفحة على الأقل من كتاب الله عند تشغيل حاسوبك، ويفتح تلقائياً على الصفحة التالية لما قرأته سابقاً.',
      downloadCta: 'تحميل البرنامج (Windows)',
      articlesCta: 'اقرأ المقالات والشرح',
      bismillah: 'بسم الله الرحمن الرحيم',
      ayah1: '﴿وَقَالَ الرَّسُولُ يَا رَبِّ إِنَّ قَوْمِي اتَّخَذُوا هَٰذَا الْقُرْآنَ مَهْجُورًا﴾',
      ayah1Ref: 'سورة الفرقان: الآية 30',
      ayah2: '﴿وَلَقَدْ يَسَّرْنَا الْقُرْآنَ لِلذِّكْرِ فَهَلْ مِنْ مُدَّكِرٍ﴾',
      ayah2Ref: 'سورة القمر: الآية 17',
    },
    featuresTitle: 'مزايا البرنامج',
    features: [
      'تذكير يومي بتلاوة صفحة على الأقل من حيث انتهيت في المرة السابقة.',
      'بحث سريع عن أي كلمة أو عبارة في نص المصحف الشريف.',
      'انتقال مباشر حسب السورة والآية والجزء والصفحة (مطابق لمصحف المدينة).',
      'نسخ الآيات بالرسم العثماني أو الإملائي الحديث مع التشكيل أو بدونه.',
      'وضع التحفيظ بتكرار تلاوة الصفحة تلقائياً.',
      'إيقاف تشغيل الحاسوب تلقائياً بعد مدة محددة للاستماع قبل النوم.',
      'أكثر من 27 تلاوة مباشرة عبر الإنترنت بروايتي حفص وورش مع إمكانية إضافة تلاوات محلية.',
      'ترجمة صوتية منطوقة لمعاني القرآن الكريم باللغة الإنجليزية.',
      'تحكم كامل بحجم الخط ونوعه ولونه ولون الصفحة لمساعدة كبار السن وضعاف البصر.',
    ],
    recitersTitle: 'أشهر القراء المتوفرين',
    reciters: [
      'سعد الغامدي', 'إبراهيم الأخضر', 'أبو بكر الشاطري', 'أحمد علي العجمي',
      'سعود الشريم', 'عبد الباسط عبد الصمد (مجود / مرتل / ورش)', 'عبد الرحمن السديس',
      'عبد الله بصفر', 'علي الحذيفي', 'ماهر المعيقلي', 'محمد الطبلاوي',
      'محمد أيوب', 'محمد جبريل', 'محمد صديق المنشاوي (مجود / مرتل)',
      'محمود خليل الحصري (مجود / مرتل)', 'مشاري العفاسي', 'هاني الرفاعي',
      'ترجمة معاني القرآن بالإنجليزية (صوتي)',
    ],
    download: {
      title: 'تنزيل برنامج المحفز والأسئلة المتكررة',
      subtitle: 'يعمل البرنامج على جميع إصدارات Windows (11, 10, 8, 7, Vista, XP) بحجم أقل من 3 ميغابايت.',
      installerTitle: 'ملف التثبيت (الإصدار 5.66)',
      installerDesc: 'نسخة خفيفة تعمل مباشرة مع بث التلاوات من الإنترنت أو بدون إنترنت للقراءة والبحث.',
      installerBtn: 'تنزيل MohaffezSetup5.66.exe',
      faqTitle: 'أسئلة متكررة',
      faqs: [
        {
          q: 'التلاوة الصوتية لا تعمل؟',
          a: 'برنامج المحفز مصمم بحيث يعمل دون ملفات صوت مرفقة ليبقى حجمه صغيراً جداً (~2.4 ميغابايت)، ويجلب التلاوة مباشرة عند توفر اتصال بالإنترنت. راجع "خيارات التلاوة" في ملف التعليمات لإعداد التلاوة المحلية.',
        },
        {
          q: 'الخط القرآني يظهر بشكل غير جميل؟',
          a: 'يتطلب عرض النص القرآني بالرسم العثماني تثبيت خط me_quran. يمكنك تثبيته مباشرة من قائمة "مساعدة" ← "تثبيت خط الرسم العثماني" داخل البرنامج.',
        },
        {
          q: 'هل يعمل البرنامج على Windows XP؟',
          a: 'نعم، قد يتطلب على Windows XP تثبيت .NET Framework 2.0، أما الإصدارات الحديثة (Windows 7 إلى 11) فتعمل مباشرة.',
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
      submitBtn: 'إرسال للمراجعة',
      moderationNote: 'تُراجع المشاركات سريعاً قبل النشر المباشر على الموقع للحماية من الرسائل المزعجة.',
      successMsg: 'تم استلام مشاركتك بنجاح! ستظهر على الموقع فور اعتمادها.',
      errorMsg: 'تعذر الإرسال حالياً. يرجى المحاولة مجدداً بعد قليل.',
      listTitle: 'ماذا قال المستخدمون عن المحفز',
    },
  },
  en: {
    siteName: 'Mohaffez',
    siteFull: 'Mohaffez | Daily Qur\'an Recitation Companion',
    siteTagline: 'Your daily companion for Qur\'an recitation',
    langSwitchLabel: 'العربية',
    themeToggleLabel: 'Toggle theme',
    navAria: 'Main navigation',
    nav: [
      { key: 'home', href: '/en/', label: 'Home', icon: 'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z' },
      { key: 'download', href: '/en/download', label: 'Download & FAQ', icon: 'M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2' },
      { key: 'articles', href: '/en/articles', label: 'Articles', icon: 'M4 5h16v14H4V5zm4 4h8m-8 4h8m-8 4h5' },
      { key: 'reviews', href: '/en/reviews', label: 'Reviews', icon: 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z' },
    ] as NavItem[],
    hero: {
      badge: 'Version 5.66 • Free for Windows',
      title: 'Mohaffez for Qur\'an Recitation',
      subtitle: 'A lightweight Windows desktop app (under 3 MB) that gently reminds you to read at least one page of the Qur\'an every day, opening automatically right where you left off.',
      downloadCta: 'Download for Windows',
      articlesCta: 'Read Articles & Guide',
      bismillah: 'In the name of Allah, the Most Gracious, the Most Merciful',
      ayah1: '"And the Messenger has said, O my Lord, indeed my people have taken this Qur\'an as a thing abandoned."',
      ayah1Ref: 'Surah Al-Furqan: 30',
      ayah2: '"And We have certainly made the Qur\'an easy for remembrance, so is there any who will remember?"',
      ayah2Ref: 'Surah Al-Qamar: 17',
    },
    featuresTitle: 'Key Features',
    features: [
      'Daily reminder on startup to recite at least one page, resuming right where you stopped.',
      'Fast full-text search for any word or phrase across the Mushaf.',
      'Instant navigation by Surah, Ayah, Juz, or Madinah Mushaf page number.',
      'Copy verses into any editor in Uthmani or modern Arabic script, with or without diacritics.',
      'Memorization mode with automatic page-repeat audio playback.',
      'Sleep timer that automatically shuts down your PC after a chosen duration.',
      '27+ streamed recitations (Hafs & Warsh) plus support for adding local audio files.',
      'Spoken English audio translation of the meanings of the Qur\'an.',
      'Full control over font family, size, text color, and page background for visual comfort.',
    ],
    recitersTitle: 'Included Reciters',
    reciters: [
      'Saad Al-Ghamdi', 'Ibrahim Al-Akhdar', 'Abu Bakr Al-Shatri', 'Ahmad Al-Ajmi',
      'Saud Al-Shuraim', 'Abdul Basit (Mujawwad / Murattal / Warsh)', 'Abdul Rahman Al-Sudais',
      'Abdullah Basfar', 'Ali Al-Hudhaify', 'Maher Al-Muaiqly', 'Mohamed Al-Tablawi',
      'Muhammad Ayyub', 'Muhammad Jibreel', 'Muhammad Siddiq Al-Minshawi (Mujawwad / Murattal)',
      'Mahmoud Khalil Al-Husary (Mujawwad / Murattal)', 'Mishary Alafasy', 'Hani Ar-Rifai',
      'English Audio Translation',
    ],
    download: {
      title: 'Download Mohaffez & FAQ',
      subtitle: 'Runs on all Windows versions (Windows 11, 10, 8, 7, Vista, XP) in under 3 MB.',
      installerTitle: 'Installer (Version 5.66)',
      installerDesc: 'Compact installer for offline reading & search with online audio recitation streaming.',
      installerBtn: 'Download MohaffezSetup5.66.exe',
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Audio recitation is not playing?',
          a: 'Mohaffez is intentionally compact (~2.4 MB) without bundled audio. It streams recitations directly when connected to the internet. Check "Recitation Options" in Help to link offline audio files.',
        },
        {
          q: 'The Qur\'anic script looks plain or misaligned?',
          a: 'Uthmani script rendering requires the me_quran font. Install it directly via Help → "Install Uthmani Script Font" inside the app.',
        },
        {
          q: 'Does it work on older Windows versions?',
          a: 'Yes, Windows 7 through 11 work out of the box. Windows XP requires .NET Framework 2.0.',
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
      submitBtn: 'Submit for Review',
      moderationNote: 'Submissions are briefly reviewed before publishing to keep the page spam-free.',
      successMsg: 'Thank you! Your submission was received and will appear once approved.',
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
