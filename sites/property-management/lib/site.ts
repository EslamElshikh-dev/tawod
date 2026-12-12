import type { Metadata } from "next";

export type Language = "ar" | "en";
export type PageName = "home" | "scope" | "approach" | "request" | "privacy";
export const pages: PageName[] = ["home", "scope", "approach", "request", "privacy"];
export const siteUrl = (process.env.SITE_URL || "https://fm.tawodco.com").replace(/\/$/, "");
export const indexable = process.env.SITE_INDEXABLE === "true";
export const phone = "+966533152133";
export const whatsapp = "966533152133";
export function whatsappUrl(lang:Language) {
  const message=lang==="ar"?"مرحبًا، أود مناقشة إدارة وتشغيل وصيانة عقاري في الرياض.":"Hello, I would like to discuss property management, operations and maintenance in Riyadh.";
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
}

export function pageUrl(lang: Language, page: PageName = "home") {
  const prefix = lang === "en" ? "/en" : "";
  return `${prefix}${page === "home" ? "/" : "/" + page + "/"}`;
}
export function resolvePage(slug?: string[]): PageName | null {
  if (!slug?.length) return "home";
  return slug.length === 1 && pages.includes(slug[0] as PageName) && slug[0] !== "home"
    ? slug[0] as PageName : null;
}
export const copy = {
  ar: {
    brand: "تعاود", descriptor: "لإدارة وتشغيل وصيانة الممتلكات", region: "الرياض، المملكة العربية السعودية",
    nav: ["الخدمة المتكاملة", "كيف نعمل", "اطلب دراسة عقارك"],
    title: {
      home: "تعاود لإدارة وتشغيل وصيانة الممتلكات في الرياض",
      scope: "نطاق إدارة وتشغيل وصيانة الممتلكات | تعاود",
      approach: "من دراسة العقار إلى متابعته | تعاود للممتلكات",
      request: "اطلب دراسة إدارة عقارك بالرياض | تعاود",
      privacy: "سياسة الخصوصية | تعاود للممتلكات",
    },
    description: "إدارة وتشغيل وصيانة ممتلكات الرياض ضمن نطاق واحد واضح: متابعة الأصول والبلاغات، خطة صيانة دورية، وتقارير تساعد المالك على اتخاذ القرار.",
    request: "اطلب دراسة عقارك", call: "تحدث معنا", explore: "اكتشف نطاق الخدمة", language: "EN",
    eyebrow: "للملاك ومديري العقارات في الرياض",
    hero: ["عقارك.", "بإدارة تجمع", "كل التفاصيل."],
    heroText: "إدارة وتشغيل وصيانة الممتلكات ضمن منظومة واحدة. نرتّب نطاق العمل، ونتابع التشغيل، ونخطط للصيانة وفق احتياج عقارك.",
    heroNote: "بداية واضحة: نفهم العقار، ثم نحدد نطاق العقد.",
    heroPills: ["إدارة ومتابعة", "تشغيل منظم", "صيانة مخططة"],
    visualCaption: "تصوّر بصري لمنظومة العقار",
    visualTitle: "العقار في الصورة.",
    visualSubtitle: "أصوله. أعماله. وما يحتاج قرارك.",
    smallCards: ["نطاق واحد", "متابعة مترابطة", "رؤية للمالك"],
    introductionLabel: "عناية بالعقار كمنظومة",
    introductionTitle: "كل جزء له دور.\nوإدارة واحدة تربطها.",
    introductionText: "تحتاج ممتلكاتك إلى متابعة تفهم العلاقة بين الأنظمة والفرق والاحتياجات اليومية. نرتب هذه المسؤوليات داخل نطاق متفق عليه، لتكون قراراتك مبنية على صورة أوضح.",
    pillars: [
      { id: "management", number: "01", icon: "layers", title: "إدارة الممتلكات", text: "تنظيم الأصول والمسؤوليات والبلاغات، ومتابعة الأعمال والاعتمادات والتكاليف التشغيلية المتفق عليها.", points: ["حصر احتياج العقار", "متابعة الأعمال والاعتمادات", "تقارير ومراجعات مع المالك"] },
      { id: "operations", number: "02", icon: "building", title: "تشغيل الممتلكات", text: "تنسيق الفرق والمهام والزيارات والخدمات المشمولة، وفق استخدام العقار وساعات التغطية المحددة.", points: ["تنظيم المهام والزيارات", "تنسيق الفرق والموردين", "متابعة الاحتياج اليومي"] },
      { id: "maintenance", number: "03", icon: "tool", title: "صيانة الممتلكات", text: "برنامج صيانة وقائية ومتابعة للبلاغات الفنية، مع توضيح الأنظمة المشمولة والمواد وقطع الغيار.", points: ["خطة صيانة وقائية", "متابعة البلاغات الفنية", "توثيق الأعمال والملاحظات"] },
    ],
    outcomesLabel: "ما الذي يصبح أوضح لك؟", outcomesTitle: "رؤية للعقار.\nومتابعة للقرار.",
    outcomesText: "نعتمد معك ما تحتاج متابعته وطريقة عرضه، من عمل الزيارة إلى البلاغ المفتوح وطلب اعتماد قطعة أو عمل إضافي.",
    outcomes: ["ما أُنجز وما بقي قيد المتابعة", "الزيارات والصيانة القادمة", "الأعمال والقطع التي تحتاج اعتمادك", "الملاحظات والتوصيات الخاصة بالعقار"],
    reportLabel: "نموذج توضيحي للمخرجات", reportTitle: "ملخص متابعة العقار", reportSubtitle: "بنود تُكيّف وفق نطاق العقد",
    reportRows: [
      ["الأصول والأنظمة", "الحالة والملاحظات", "حصر ومراجعة"],
      ["أعمال الزيارة", "ما نُفّذ وما يلزم", "توثيق ومتابعة"],
      ["البلاغات", "الأولوية والإجراء", "مسؤول محدد"],
      ["اعتمادات المالك", "القطع والأعمال الإضافية", "قبل التنفيذ"],
    ],
    sectorsLabel: "نطاق يناسب طبيعة عقارك", sectorsTitle: "العقار يختلف.\nوالعناية تتكيف.",
    sectors: [
      { id: "residential", icon: "home", title: "عمائر ومجمعات سكنية", text: "متابعة المرافق المشتركة والأنظمة والخدمات المشمولة، بوضوح في حدود مسؤولية كل طرف.", tags: ["مرافق مشتركة", "احتياجات السكان", "متابعة دورية"] },
      { id: "commercial", icon: "building", title: "مبانٍ تجارية وإدارية", text: "تنظيم التشغيل والصيانة بما يراعي ساعات استخدام العقار واستمرارية الأعمال ومتطلبات الموقع.", tags: ["ساعات التشغيل", "أنظمة المبنى", "تنسيق الأعمال"] },
      { id: "portfolio", icon: "map", title: "محافظ عقارية وفروع متعددة", text: "نطاق موحد للمتابعة، مع تفاصيل خاصة بكل موقع ومسؤوليات يمكن مراجعتها ومقارنتها.", tags: ["مواقع متعددة", "تنسيق الفرق", "تقارير مجمعة"] },
    ],
    sectorsCta: "ناقش احتياج هذا العقار",
    processLabel: "من أول حديث إلى المتابعة", processTitle: "خطوات واضحة.\nوعلاقة عمل منظمة.",
    steps: [
      ["نفهم عقارك", "نوع العقار، موقعه، استخدامه، أنظمته، وأولوياتك كمالك."],
      ["نحدد النطاق", "نراجع الاحتياج والمعاينة اللازمة، ثم نوضح البنود والمسؤوليات والاستثناءات."],
      ["نرتب التشغيل", "خطة بدء، وجدول أعمال وزيارات، وقنوات متابعة وفق العقد."],
      ["نتابع معك", "تقارير ومراجعات للأعمال والبلاغات والاعتمادات المتفق عليها."],
    ],
    faqTitle: "تفاصيل تستحق الوضوح.",
    faqs: [
      ["هل تتولون العقار بالكامل أم نطاقًا محددًا؟", "نراجع احتياج العقار ثم نتفق على نطاق الإدارة والتشغيل والصيانة. يوضح العرض البنود المشمولة، ومسؤوليات المالك، وما يحتاج جهة متخصصة."],
      ["كيف تحددون قيمة العقد؟", "بحسب نوع العقار وحجمه وعدد مواقعه وأنظمته وحالتها وساعات التغطية والكوادر والزيارات والمواد المطلوبة. يُعتمد السعر بعد تحديد النطاق."],
      ["هل المواد وقطع الغيار مشمولة؟", "يحدد العقد المواد المشمولة وحدودها، وما يحتاج تسعيرًا واعتمادًا مستقلًا قبل تنفيذه. لا تُفترض تغطية كل القطع ضمن الأجرة."],
      ["هل توجد تغطية على مدار الساعة؟", "ساعات التغطية ومستويات البلاغات وآلية الاستجابة تُحدد في العقد حسب احتياج العقار والقدرة المتفق عليها."],
      ["هل تقدمون خدمة للمواقع المتعددة؟", "يمكن دراسة عدة عقارات أو فروع داخل الرياض، مع حصر كل موقع وتحديد التغطية والموارد والتقارير المطلوبة له."],
      ["ما المقصود بإدارة الممتلكات في هذا العرض؟", "إدارة احتياجات العقار التشغيلية والفنية، وتنظيم المسؤوليات والبلاغات والأعمال والاعتمادات والتقارير. تُحدد أي بنود إضافية عند دراسة العقار وقبل اعتماد العقد."],
    ],
    ctaTitle: "خلّ إدارة عقارك\nأوضح من أول خطوة.",
    ctaText: "عرّفنا بعقارك واحتياجه. نبدأ منها دراسة نطاق مناسب.",
    footer: "عقارٌ تُفهم احتياجاته، وأعمالٌ تُتابع بتفاصيلها.",
    footerLinks: ["نطاق الخدمة", "طريقة العمل", "الخصوصية"],
    rights: "تعاود لإدارة وتشغيل وصيانة الممتلكات. جميع الحقوق محفوظة.",
    scopeEyebrow: "ثلاثة أدوار. نطاق متكامل.", scopeTitle: "ما الذي نديره\nداخل عقارك؟",
    scopeText: "يتحدد نطاق الخدمة بعد فهم العقار وأصوله وطبيعة استخدامه. نوضح ما نتولاه وطريقة متابعته قبل بداية التعاقد.",
    boundariesTitle: "تفاصيل نحددها معك قبل البداية",
    boundaries: [["الأنظمة المشمولة", "الأصول وحالتها والأعمال المطلوبة لكل نظام."], ["الفرق والزيارات", "حجم الفريق والزيارات وساعات التغطية."], ["المواد وقطع الغيار", "المشمول وآلية الاعتماد والأعمال الإضافية."], ["المتابعة والمسؤوليات", "قنوات البلاغات والتقارير ومسؤولية كل طرف."]],
    approachEyebrow: "إدارة تبدأ بالفهم", approachTitle: "من معرفة العقار،\nإلى العناية بتفاصيله.",
    approachText: "نرتّب العلاقة من البداية: معلومات واضحة، ونطاق يمكن مراجعته، وطريقة متابعة تناسب العقار.",
    startingTitle: "معلومات تختصر خطوة البداية",
    startingItems: ["نوع العقار والحي داخل الرياض", "عدد المباني أو الفروع والوحدات", "الأنظمة والاحتياجات الأساسية", "العقود الحالية وموعد البداية المتوقع"],
    requestEyebrow: "لنبدأ من عقارك", requestTitle: "دراسة واضحة\nتبدأ بمعلومات بسيطة.",
    requestText: "اختر نوع العقار وحدد احتياجه، ثم راجع ملخصك قبل مشاركته مع فريق تعاود عبر واتساب.",
  },
  en: {
    brand: "TAWOD", descriptor: "PROPERTY MANAGEMENT, OPERATIONS & MAINTENANCE", region: "Riyadh, Saudi Arabia",
    nav: ["The integrated service", "Our approach", "Discuss your property"],
    title: {
      home: "Tawod | Property Management, Operations & Maintenance in Riyadh",
      scope: "Property Service Scope | Tawod Riyadh",
      approach: "Our Property Management Approach | Tawod Riyadh",
      request: "Discuss Your Property in Riyadh | Tawod",
      privacy: "Privacy Policy | Tawod Properties",
    },
    description: "Property management, operations and maintenance in Riyadh, with an agreed scope, planned maintenance, coordinated tasks and clear owner reporting.",
    request: "Discuss your property", call: "Talk to our team", explore: "Explore the service", language: "عربي",
    eyebrow: "For property owners and managers in Riyadh",
    hero: ["Your property.", "Every detail.", "Working together."],
    heroText: "Property management, operations and maintenance within one coordinated scope. We organise responsibilities, follow up operations and plan maintenance around your property.",
    heroNote: "A clear beginning: understand the property, then agree the scope.",
    heroPills: ["Property oversight", "Coordinated operations", "Planned maintenance"],
    visualCaption: "An illustrative view of a connected property",
    visualTitle: "Your property in view.",
    visualSubtitle: "Its assets. Its work. Your decisions.",
    smallCards: ["One scope", "Connected follow-up", "Owner visibility"],
    introductionLabel: "A connected view of your property",
    introductionTitle: "Every part has a role.\nOne approach connects them.",
    introductionText: "Your property needs oversight that understands how systems, teams and daily needs fit together. We organise these responsibilities within an agreed scope, supporting clearer decisions.",
    pillars: [
      { id: "management", number: "01", icon: "layers", title: "Property management", text: "Organise assets, responsibilities and issues, with follow-up on agreed work, approvals and operating costs.", points: ["Understand the property's needs", "Track work and owner approvals", "Reports and owner reviews"] },
      { id: "operations", number: "02", icon: "building", title: "Property operations", text: "Coordinate teams, tasks, visits and included services around the property's use and agreed coverage hours.", points: ["Organise tasks and visits", "Coordinate teams and suppliers", "Follow up daily requirements"] },
      { id: "maintenance", number: "03", icon: "tool", title: "Property maintenance", text: "Plan preventive maintenance and follow up technical issues, with clarity on covered systems, materials and spare parts.", points: ["Preventive maintenance plans", "Technical issue follow-up", "Document work and observations"] },
    ],
    outcomesLabel: "A clearer view for the owner", outcomesTitle: "See the property.\nFollow the decisions.",
    outcomesText: "We agree what you need to monitor and how it is reported, from completed visit tasks to open issues and requests to approve parts or additional work.",
    outcomes: ["Completed work and open follow-up", "Upcoming visits and maintenance", "Parts and work awaiting your approval", "Property observations and recommendations"],
    reportLabel: "Illustrative deliverables", reportTitle: "Property follow-up summary", reportSubtitle: "Items are adapted to the agreed scope",
    reportRows: [
      ["Assets and systems", "Condition and observations", "Review"],
      ["Visit work", "Completed and outstanding tasks", "Document"],
      ["Reported issues", "Priority and next action", "Follow up"],
      ["Owner approvals", "Parts and additional work", "Approve first"],
    ],
    sectorsLabel: "A scope shaped around your property", sectorsTitle: "Different properties.\nConsidered care.",
    sectors: [
      { id: "residential", icon: "home", title: "Residential buildings & compounds", text: "Coordinate included shared facilities, systems and services, with clear responsibilities for each party.", tags: ["Shared facilities", "Occupant requirements", "Scheduled follow-up"] },
      { id: "commercial", icon: "building", title: "Commercial & office buildings", text: "Organise operations and maintenance around building usage, business continuity and site requirements.", tags: ["Operating hours", "Building systems", "Work coordination"] },
      { id: "portfolio", icon: "map", title: "Property portfolios & multiple sites", text: "A consistent follow-up scope with site-specific requirements, responsibilities and reporting.", tags: ["Multiple sites", "Team coordination", "Consolidated reporting"] },
    ],
    sectorsCta: "Discuss this property",
    processLabel: "From first conversation to follow-up", processTitle: "Clear steps.\nAn organised relationship.",
    steps: [
      ["Understand the property", "Its type, location, use, systems and your priorities as an owner."],
      ["Agree the scope", "Review requirements and any necessary site assessment, then define responsibilities and exclusions."],
      ["Organise operations", "A starting plan, work and visit schedules, and follow-up channels within the contract."],
      ["Keep you informed", "Reports and reviews covering the agreed work, issues and approvals."],
    ],
    faqTitle: "Details worth making clear.",
    faqs: [
      ["Do you manage the whole property or a specific scope?", "We review the property's needs and agree the management, operations and maintenance scope. The proposal defines included work, owner responsibilities and specialist requirements."],
      ["How is the contract priced?", "Pricing follows the property's type, size, sites, systems, condition, coverage hours, teams, visits and materials. It is agreed after the scope is defined."],
      ["Are materials and spare parts included?", "The contract identifies included materials and limits, and the items requiring separate pricing and approval before work."],
      ["Is round-the-clock coverage available?", "Coverage hours, issue priorities and response arrangements are agreed in the contract according to the property's needs and available resources."],
      ["Can you support multiple sites?", "We can review several properties or branches in Riyadh, with site-specific assets, coverage, resources and reporting."],
      ["What does property management mean in this service?", "Oversight of operating and technical requirements, responsibilities, issues, work, approvals and reports. Additional requirements are reviewed before the contract is agreed."],
    ],
    ctaTitle: "Make your property\nclearer to manage.",
    ctaText: "Tell us about your property. We will use it to start a scope discussion.",
    footer: "A property understood. Its work followed through.",
    footerLinks: ["Service scope", "Our approach", "Privacy"],
    rights: "Tawod Property Management, Operations & Maintenance. All rights reserved.",
    scopeEyebrow: "Three roles. One coordinated scope.", scopeTitle: "What goes into\nlooking after your property?",
    scopeText: "The scope follows the property's assets, condition and use. We define what we take on and how it is followed up before the contract begins.",
    boundariesTitle: "Details to agree before starting",
    boundaries: [["Covered systems", "Assets, starting condition and tasks required for each system."], ["Teams and visits", "Team requirements, visits and coverage hours."], ["Materials and parts", "Included items, approval process and additional work."], ["Follow-up and responsibilities", "Issue channels, reports and each party's responsibilities."]],
    approachEyebrow: "Good oversight starts with understanding", approachTitle: "Understand the property.\nLook after the details.",
    approachText: "We organise the relationship from the start: useful information, a reviewable scope and a follow-up approach suited to your property.",
    startingTitle: "Information that helps us get started",
    startingItems: ["Property type and district in Riyadh", "Number of buildings, branches or units", "Key systems and requirements", "Existing contracts and expected starting date"],
    requestEyebrow: "Start with your property", requestTitle: "A clear discussion\nstarts with a few details.",
    requestText: "Choose the property type and requirements, then review the summary before sharing it with Tawod through WhatsApp.",
  },
};
export function metadataFor(lang: Language, page: PageName): Metadata {
  const url = siteUrl + pageUrl(lang, page);
  const d = copy[lang];
  return {
    metadataBase: new URL(siteUrl), title: d.title[page], description: d.description,
    alternates: { canonical: url, languages: { "ar-SA": siteUrl + pageUrl("ar", page), "en-SA": siteUrl + pageUrl("en", page), "x-default": siteUrl + pageUrl("ar", page) } },
    robots: { index: indexable, follow: indexable },
    openGraph: { title: d.title[page], description: d.description, url, siteName: lang === "ar" ? "تعاود للممتلكات" : "Tawod Properties", locale: lang === "ar" ? "ar_SA" : "en_SA", type: "website", images: [{ url: siteUrl + "/assets/share.png?v=2", width: 1200, height: 630, alt: lang === "ar" ? "تعاود لإدارة وتشغيل وصيانة الممتلكات" : "Tawod Property Management, Operations & Maintenance" }] },
    twitter: { card: "summary_large_image", title: d.title[page], description: d.description, images: [siteUrl + "/assets/share.png?v=2"] },
    icons: { icon: "/assets/favicon.svg", apple: "/assets/brand.png" },
    creator: "Eng. Eslam Elshikh",
  };
}
export function schemaFor(lang: Language, page: PageName) {
  const d = copy[lang];
  return { "@context": "https://schema.org", "@graph": [
    { "@type": "Organization", "@id": siteUrl + "/#organization", name: lang === "ar" ? "تعاود" : "Tawod", url: siteUrl, logo: siteUrl + "/assets/brand.png", contactPoint: [{ "@type": "ContactPoint", telephone: phone, contactType: "customer service", availableLanguage: ["Arabic", "English"], areaServed: "SA" }] },
    { "@type": "WebSite", "@id": siteUrl + "/#website", name: lang === "ar" ? "تعاود لإدارة وتشغيل وصيانة الممتلكات" : "Tawod Property Management, Operations & Maintenance", url: siteUrl, inLanguage: ["ar-SA", "en-SA"], publisher: { "@id": siteUrl + "/#organization" } },
    { "@type": "Service", "@id": siteUrl + "/#service", name: d.title.home, serviceType: lang === "ar" ? "إدارة وتشغيل وصيانة الممتلكات" : "Property management, operations and maintenance", provider: { "@id": siteUrl + "/#organization" }, areaServed: { "@type": "City", name: "Riyadh" }, url: siteUrl + pageUrl(lang), description: d.description },
    ...(page !== "home" ? [{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: lang === "ar" ? "الرئيسية" : "Home", item: siteUrl + pageUrl(lang) }, { "@type": "ListItem", position: 2, name: d.title[page], item: siteUrl + pageUrl(lang, page) }] }] : []),
  ] };
}

