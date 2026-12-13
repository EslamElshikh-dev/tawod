import type { Metadata } from "next";

export type Language = "ar" | "en";
export type PageName = "home" | "scope" | "approach" | "request" | "privacy";
export const routeLabels:Record<Language,Record<PageName,string>>={
 ar:{home:"الرئيسية",scope:"نطاق إدارة الأملاك",approach:"طريقة العمل",request:"طلب عرض إدارة",privacy:"الخصوصية"},
 en:{home:"Home",scope:"Management scope",approach:"Our approach",request:"Management enquiry",privacy:"Privacy"},
};
export const pages: PageName[] = ["home", "scope", "approach", "request", "privacy"];
export const siteUrl = (process.env.SITE_URL || "https://fm.tawodco.com").replace(/\/$/, "");
export const indexable = process.env.SITE_INDEXABLE === "true";
export const phone = "+966533152133";
export const whatsapp = "966533152133";
export function whatsappUrl(lang:Language) {
  const message=lang==="ar"?"مرحبًا، أرغب في عرض لإدارة أملاكي في الرياض يشمل التأجير والعقود والتحصيل ومتابعة المستأجرين والتشغيل والصيانة.":"Hello, I would like a property management proposal in Riyadh covering leasing, agreements, rent follow-up, tenant care, operations and maintenance.";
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
  "ar": {
    "brand": "تعاود",
    "descriptor": "لإدارة وتشغيل وصيانة الممتلكات",
    "region": "الرياض، المملكة العربية السعودية",
    "nav": [
      "إدارة الأملاك",
      "كيف نعمل",
      "اطلب عرض إدارة"
    ],
    "title": {
      "home": "إدارة الأملاك في الرياض | تعاود للممتلكات",
      "scope": "التأجير والعقود والتحصيل وإدارة الأملاك | تعاود",
      "approach": "رحلة إدارة عقارك وتقارير المالك | تعاود",
      "request": "اطلب عرض إدارة أملاكك في الرياض | تعاود",
      "privacy": "سياسة الخصوصية | تعاود للممتلكات"
    },
    "description": "إدارة أملاكك في الرياض نيابةً عنك: تسويق وتأجير الوحدات، متابعة العقود والإيجارات والمستأجرين، وتنسيق التشغيل والصيانة وتقارير المالك ضمن نطاق متفق عليه.",
    "request": "اطلب عرض إدارة عقارك",
    "call": "تحدث معنا",
    "explore": "اكتشف إدارة الأملاك",
    "language": "EN",
    "eyebrow": "لملّاك العقارات والمحافظ العقارية في الرياض",
    "hero": [
      "إدارة أملاكك،",
      "من التأجير",
      "إلى المتابعة."
    ],
    "heroText": "نتولى إدارة عقارك نيابةً عنك: تسويق الوحدات وتأجيرها، ومتابعة العقود والإيجارات والمستأجرين، وتنسيق التشغيل والصيانة، بتقارير تطلعك على وضع أملاكك.",
    "heroNote": "إدارة أملاك متكاملة، بمسؤوليات ورسوم واضحة في العقد.",
    "heroPills": [
      "التأجير والعقود",
      "التحصيل والمستأجرون",
      "التشغيل والصيانة"
    ],
    "visualCaption": "تصوّر بصري توضيحي للعقار",
    "visualTitle": "أملاكك في الصورة.",
    "visualSubtitle": "وحداتها. إيجاراتها. وما يحتاج قرارك.",
    "smallCards": [
      "إدارة واحدة",
      "متابعة الإيجارات",
      "تقارير للمالك"
    ],
    "introductionLabel": "إدارة نيابةً عن المالك",
    "introductionTitle": "تفاصيل عقارك.\nتحت إدارة واحدة.",
    "introductionText": "الوحدة الشاغرة، والعقد الذي يقترب من الانتهاء، والدفعة المستحقة، وطلب المستأجر؛ تفاصيل مترابطة نجمع متابعتها داخل عقد إدارة أملاك يناسب عقارك.",
    "pillars": [
      {
        "id": "management",
        "number": "01",
        "icon": "home",
        "title": "التأجير والعقود",
        "text": "تسويق الوحدات الشاغرة، ومتابعة المهتمين وإجراءات التأجير، وتنظيم العقود والتجديد والاستلام والتسليم وفق نطاق الإدارة والتفويض.",
        "points": [
          "متابعة الوحدات الشاغرة",
          "تنسيق التأجير والعقود",
          "التجديد والاستلام والتسليم"
        ]
      },
      {
        "id": "operations",
        "number": "02",
        "icon": "report",
        "title": "التحصيل والمستأجرون",
        "text": "متابعة استحقاقات الإيجار والدفعات والمتأخرات، والتواصل مع المستأجرين بشأن السداد والطلبات، وإطلاع المالك على حركة الإيجارات.",
        "points": [
          "متابعة الاستحقاق والسداد",
          "خدمة المستأجرين وطلباتهم",
          "تقارير التحصيل والمتأخرات"
        ]
      },
      {
        "id": "maintenance",
        "number": "03",
        "icon": "tool",
        "title": "التشغيل والصيانة",
        "text": "تنسيق تشغيل العقار وخدماته والصيانة الوقائية والبلاغات، ومتابعة الموردين والأعمال والمصروفات التي تتطلب اعتماد المالك.",
        "points": [
          "تنسيق الصيانة والبلاغات",
          "متابعة الموردين والاعتمادات",
          "توثيق الأعمال والمصروفات"
        ]
      }
    ],
    "outcomesLabel": "عقارك كما يحتاج المالك أن يراه",
    "outcomesTitle": "الإيجارات والمصروفات.\nوالقرار القادم.",
    "outcomesText": "نتفق معك على تقرير يجمع وضع التأجير والتحصيل والعقود والمصروفات وطلبات المستأجرين، لتتابع أملاكك من معلومات يمكن مراجعتها.",
    "outcomes": [
      "الوحدات المؤجرة والشاغرة",
      "الإيجارات المستحقة والمحصلة والمتأخرة",
      "المصروفات والطلبات التي تحتاج اعتمادك",
      "العقود المقبلة على التجديد والبلاغات المفتوحة"
    ],
    "reportLabel": "نموذج توضيحي لبنود التقرير",
    "reportTitle": "ملخص تقرير المالك",
    "reportSubtitle": "البنود والدورية وفق عقد الإدارة",
    "reportRows": [
      [
        "الوحدات والإشغال",
        "المؤجر والشاغر وحالة التسويق",
        "متابعة التأجير"
      ],
      [
        "المستحق والمحصل",
        "الدفعات والمتأخرات وحركة الإيجار",
        "متابعة التحصيل"
      ],
      [
        "المصروفات والاعتمادات",
        "الأعمال والصيانة والموافقات",
        "متابعة المصروف"
      ],
      [
        "العقود والطلبات",
        "التجديد والبلاغات والخطوة التالية",
        "مواعيد ومتابعة"
      ]
    ],
    "sectorsLabel": "إدارة تناسب نوع أملاكك",
    "sectorsTitle": "من عمارة واحدة،\nإلى محفظة عقارية.",
    "sectors": [
      {
        "id": "residential",
        "icon": "home",
        "title": "العمائر والوحدات السكنية",
        "text": "إدارة التأجير والعقود والإيجارات وعلاقة المستأجرين، مع تنسيق الاستلام والتسليم والصيانة والخدمات المشتركة المتفق عليها.",
        "tags": [
          "تأجير الوحدات",
          "متابعة المستأجرين",
          "تحصيل الإيجارات"
        ]
      },
      {
        "id": "commercial",
        "icon": "building",
        "title": "الوحدات والمباني التجارية",
        "text": "متابعة عقود المحلات والمكاتب والمباني التجارية ودفعاتها واحتياجات شاغليها، مع تنسيق التشغيل والخدمات ضمن نطاق الإدارة.",
        "tags": [
          "عقود ودفعات",
          "مكاتب ومحلات",
          "تشغيل وخدمات مشتركة"
        ]
      },
      {
        "id": "portfolio",
        "icon": "map",
        "title": "المحافظ العقارية",
        "text": "متابعة عدة عقارات داخل الرياض، بتفاصيل لكل موقع وتقارير تجمع التأجير والتحصيل والمصروفات والاعتمادات المطلوبة من المالك.",
        "tags": [
          "عقارات متعددة",
          "متابعة لكل موقع",
          "تقارير مجمعة للمالك"
        ]
      }
    ],
    "sectorsCta": "اطلب عرضًا لإدارة هذا العقار",
    "processLabel": "رحلة إدارة أملاكك",
    "processTitle": "نستلم التفاصيل.\nونرتّب المتابعة.",
    "steps": [
      [
        "ندرس العقار والتفويض",
        "نراجع الوحدات وحالة التأجير والعقود الحالية وأهداف المالك، ونحدد المسؤوليات وأتعاب الإدارة."
      ],
      [
        "نرتّب التأجير والعقود",
        "نراجع الوحدات الشاغرة ومتطلبات التسويق والتأجير، ومواعيد العقود والتجديد والاستلام والتسليم."
      ],
      [
        "نتابع الإيجارات والمستأجرين",
        "نرتب استحقاقات السداد والمتأخرات وقنوات التواصل وطلبات المستأجرين وفق عقد الإدارة."
      ],
      [
        "ننسّق التشغيل ونطلعك",
        "نتابع الأعمال والصيانة والمصروفات والاعتمادات، ونرفع تقارير المالك بالدورية المتفق عليها."
      ]
    ],
    "faqTitle": "أسئلة المالك قبل البداية.",
    "faqs": [
      [
        "ما الذي تشمله إدارة الأملاك؟",
        "إدارة العلاقة التأجيرية للعقار نيابةً عن المالك: التسويق والتأجير، متابعة العقود والإيجارات والمستأجرين، وتنسيق التشغيل والصيانة والتقارير. يوضح العقد البنود والتفويضات والمسؤوليات المشمولة."
      ],
      [
        "هل يمكن إدارة عقار واحد؟",
        "يمكن دراسة عمارة أو وحدات سكنية أو تجارية أو محفظة عقارية داخل الرياض. نراجع عدد الوحدات وحالة التأجير واحتياج المالك لتحديد نطاق الإدارة المناسب."
      ],
      [
        "هل تشمل الخدمة الوحدات الشاغرة؟",
        "نراجع الوحدات المتاحة للتأجير، ونحدد ضمن العرض أعمال التسويق وتنسيق المعاينات ومتابعة الطلبات وإجراءات التأجير التي نتولاها، وما يحتاج موافقة المالك."
      ],
      [
        "كيف تتم متابعة العقود والتحصيل؟",
        "ننظم بيانات العقود ومواعيد الدفعات والتجديد، ونتابع السداد والمتأخرات والتواصل مع المستأجرين. تُحدد إجراءات عقود «إيجار» وآلية التحصيل والتفويضات في الاتفاق."
      ],
      [
        "ما الذي يظهر في تقرير المالك؟",
        "بحسب نطاق الإدارة: الوحدات المؤجرة والشاغرة، والمستحق والمحصّل والمتأخر، والمصروفات والاعتمادات، والعقود المقبلة على الانتهاء، والطلبات والأعمال المفتوحة."
      ],
      [
        "هل الصيانة وقطع الغيار ضمن رسوم الإدارة؟",
        "يوضح العرض أتعاب الإدارة وبنود التشغيل والصيانة وما يُحتسب بشكل مستقل. تُحدد المواد وقطع الغيار والأعمال الإضافية وآلية اعتماد تكلفتها قبل التنفيذ."
      ],
      [
        "كيف تحددون أتعاب إدارة الأملاك؟",
        "بعد مراجعة نوع العقار وعدد وحداته وحالة إشغاله والعقود القائمة ونطاق التأجير والتحصيل والمتابعة. يتضمن العرض قيمة الأتعاب وأساس احتسابها والتكاليف المشمولة."
      ]
    ],
    "ctaTitle": "سلّمنا تفاصيل عقارك.\nولنرتّب إدارته معك.",
    "ctaText": "عرّفنا بأملاكك ووحداتها وحالة تأجيرها، لنبدأ دراسة عرض الإدارة.",
    "footer": "إدارة أملاكك، من شؤون التأجير إلى متابعة المستأجرين والتشغيل.",
    "footerLinks": [
      "نطاق الخدمة",
      "طريقة العمل",
      "الخصوصية"
    ],
    "rights": "تعاود لإدارة وتشغيل وصيانة الممتلكات. جميع الحقوق محفوظة.",
    "scopeEyebrow": "إدارة أملاك متكاملة",
    "scopeTitle": "من التأجير والتحصيل،\nإلى العناية بالعقار.",
    "scopeText": "نربط متابعة الوحدات والعقود والإيجارات والمستأجرين بالتشغيل والصيانة وتقارير المالك، داخل نطاق إدارة يوضح المسؤوليات والتفويضات والتكاليف.",
    "boundariesTitle": "ما نتفق عليه عند استلام الإدارة",
    "boundaries": [
      [
        "العقارات والوحدات",
        "العقارات المشمولة وعدد الوحدات، وحالة التأجير والملاحظات عند بداية الإدارة."
      ],
      [
        "العقود والتفويضات",
        "العقود القائمة ومواعيدها، وحدود متابعة التأجير والتجديد وإجراءات «إيجار» وفق الصلاحيات المعتمدة."
      ],
      [
        "التحصيل والمصروفات",
        "آلية متابعة الدفعات والمتأخرات، والتقارير المالية، والمصروفات التي تحتاج اعتماد المالك."
      ],
      [
        "رسوم الإدارة والخدمات",
        "الأتعاب وأساس احتسابها، والتشغيل والصيانة المشمولة، وقطع الغيار والأعمال الإضافية."
      ]
    ],
    "approachEyebrow": "من استلام الإدارة إلى تقارير المالك",
    "approachTitle": "نعرف أملاكك.\nونتابع تفاصيل إدارتها.",
    "approachText": "نبدأ بالوحدات والعقود وحالة التأجير، ثم ننظم مسؤوليات التأجير والتحصيل والمستأجرين والتشغيل والتقارير مع المالك.",
    "startingTitle": "معلومات تساعدنا على دراسة الإدارة",
    "startingItems": [
      "نوع العقار والحي داخل الرياض",
      "عدد الوحدات والمؤجر والشاغر منها",
      "العقود القائمة ومواعيد التجديد",
      "احتياج التأجير والتحصيل وخدمة المستأجرين",
      "وضع الصيانة وموعد بدء الإدارة المتوقع"
    ],
    "requestEyebrow": "اطلب عرض إدارة أملاك",
    "requestTitle": "أخبرنا عن أملاكك.\nونبدأ من احتياجك.",
    "requestText": "حدد نوع العقار وعدد وحداته وحالة التأجير والعقود الحالية، ثم راجع ملخص طلب الإدارة قبل مشاركته مع فريق تعاود عبر واتساب."
  },
  "en": {
    "brand": "TAWOD",
    "descriptor": "PROPERTY MANAGEMENT, OPERATIONS & MAINTENANCE",
    "region": "Riyadh, Saudi Arabia",
    "nav": [
      "Property management",
      "Our approach",
      "Request a proposal"
    ],
    "title": {
      "home": "Property Management in Riyadh | Tawod Properties",
      "scope": "Leasing, Rent Follow-up & Property Management | Tawod",
      "approach": "Property Management Process & Owner Reporting | Tawod",
      "request": "Request a Property Management Proposal | Tawod Riyadh",
      "privacy": "Privacy Policy | Tawod Properties"
    },
    "description": "Property management in Riyadh on the owner’s behalf: marketing and leasing, tenancy agreements, rent follow-up, tenant care, operations, maintenance and owner reporting.",
    "request": "Request a management proposal",
    "call": "Talk to our team",
    "explore": "Explore property management",
    "language": "عربي",
    "eyebrow": "For property owners and portfolios in Riyadh",
    "hero": [
      "Your property.",
      "Managed",
      "for you."
    ],
    "heroText": "We manage your property on your behalf: marketing and leasing units, following up agreements, rent and tenant needs, and coordinating operations and maintenance with clear owner reporting.",
    "heroNote": "One property management scope, with responsibilities and fees agreed in the contract.",
    "heroPills": [
      "Leasing & agreements",
      "Rent & tenant follow-up",
      "Operations & maintenance"
    ],
    "visualCaption": "An illustrative property scene",
    "visualTitle": "Your properties in view.",
    "visualSubtitle": "Their units. Their rent. Your next decisions.",
    "smallCards": [
      "One management scope",
      "Rent follow-up",
      "Owner reporting"
    ],
    "introductionLabel": "Management on the owner’s behalf",
    "introductionTitle": "Your property’s details.\nOne management approach.",
    "introductionText": "A vacant unit, an expiring agreement, a rent payment due and a tenant request are connected responsibilities. We bring their follow-up into a management contract shaped around your property.",
    "pillars": [
      {
        "id": "management",
        "number": "01",
        "icon": "home",
        "title": "Leasing and agreements",
        "text": "Market vacant units, follow up enquiries and leasing arrangements, and coordinate agreements, renewals and handovers within the agreed scope and authority.",
        "points": [
          "Vacant unit follow-up",
          "Leasing and agreement coordination",
          "Renewals and property handovers"
        ]
      },
      {
        "id": "operations",
        "number": "02",
        "icon": "report",
        "title": "Rent and tenant care",
        "text": "Follow rent due dates, payments and arrears, communicate with tenants about payments and requests, and keep the owner informed about rental activity.",
        "points": [
          "Rent due and payment follow-up",
          "Tenant communication and requests",
          "Collection and arrears reporting"
        ]
      },
      {
        "id": "maintenance",
        "number": "03",
        "icon": "tool",
        "title": "Operations and maintenance",
        "text": "Coordinate property operations, preventive maintenance and reported issues, with follow-up on suppliers, work and costs requiring owner approval.",
        "points": [
          "Maintenance and issue coordination",
          "Suppliers and owner approvals",
          "Work and expense documentation"
        ]
      }
    ],
    "outcomesLabel": "A property view for the owner",
    "outcomesTitle": "Rent. Expenses.\nThe next decision.",
    "outcomesText": "Agree an owner report covering leasing, rent, tenancy agreements, expenses and tenant requests, with information you can review and act on.",
    "outcomes": [
      "Occupied and vacant units",
      "Rent due, collected and outstanding",
      "Expenses and requests awaiting approval",
      "Upcoming renewals and open property issues"
    ],
    "reportLabel": "Illustrative reporting outline",
    "reportTitle": "Owner reporting summary",
    "reportSubtitle": "Items and frequency follow the management contract",
    "reportRows": [
      [
        "Units and occupancy",
        "Let, vacant and being marketed",
        "Leasing"
      ],
      [
        "Rent due and received",
        "Payments, arrears and rental activity",
        "Rent follow-up"
      ],
      [
        "Expenses and approvals",
        "Work, maintenance and approvals",
        "Expenses"
      ],
      [
        "Agreements and requests",
        "Renewals, issues and next actions",
        "Dates & tasks"
      ]
    ],
    "sectorsLabel": "Management shaped around your properties",
    "sectorsTitle": "From one building\nto a property portfolio.",
    "sectors": [
      {
        "id": "residential",
        "icon": "home",
        "title": "Residential buildings and units",
        "text": "Manage leasing, tenancy agreements, rent and tenant relationships, with agreed handovers, maintenance and shared services.",
        "tags": [
          "Unit leasing",
          "Tenant follow-up",
          "Rent collection follow-up"
        ]
      },
      {
        "id": "commercial",
        "icon": "building",
        "title": "Commercial units and buildings",
        "text": "Follow agreements, payments and occupant requirements for shops, offices and commercial buildings, with coordinated operations within the management scope.",
        "tags": [
          "Agreements & payments",
          "Offices & shops",
          "Operations & shared services"
        ]
      },
      {
        "id": "portfolio",
        "icon": "map",
        "title": "Property portfolios",
        "text": "Coordinate several properties in Riyadh, with site-specific records and consolidated owner reporting on leasing, rent, expenses and approvals.",
        "tags": [
          "Multiple properties",
          "Site-specific follow-up",
          "Consolidated owner reports"
        ]
      }
    ],
    "sectorsCta": "Request a proposal for this property",
    "processLabel": "The property management journey",
    "processTitle": "Understand the details.\nOrganise the follow-up.",
    "steps": [
      [
        "Review the property and authority",
        "Review units, occupancy, existing agreements and owner priorities, then define responsibilities and management fees."
      ],
      [
        "Organise leasing and agreements",
        "Review vacant units, marketing and leasing needs, renewals and handover arrangements."
      ],
      [
        "Follow rent and tenant needs",
        "Organise payment dates, arrears, communication and tenant requests within the management contract."
      ],
      [
        "Coordinate work and report",
        "Follow operations, maintenance, expenses and approvals, with owner reporting at agreed intervals."
      ]
    ],
    "faqTitle": "Owner questions before starting.",
    "faqs": [
      [
        "What does property management include?",
        "Managing the rental property on the owner’s behalf: marketing and leasing, tenancy agreements, rent and tenant follow-up, operations, maintenance and reporting. The contract defines included tasks, authority and responsibilities."
      ],
      [
        "Can you manage a single property?",
        "We can review a building, residential or commercial units, or a property portfolio in Riyadh. The scope follows the unit count, occupancy and owner requirements."
      ],
      [
        "Does the service cover vacant units?",
        "We review units available to let and agree which marketing, viewing, enquiry and leasing tasks are included, and what requires owner approval."
      ],
      [
        "How are agreements and rent followed up?",
        "We organise agreement records, payment and renewal dates, and follow payments, arrears and tenant communications. Ejar-related procedures, collection arrangements and authority are defined in the agreement."
      ],
      [
        "What does an owner report show?",
        "Depending on the scope: occupied and vacant units, rent due, collected and outstanding, expenses and approvals, upcoming agreement expiries, tenant requests and open work."
      ],
      [
        "Are maintenance and parts included in the management fee?",
        "The proposal separates the management fee, included operations and maintenance, and separately charged items. Materials, parts, additional work and cost approvals are defined before work."
      ],
      [
        "How are management fees set?",
        "After reviewing the property type, unit count, occupancy, existing agreements and the leasing, rent and follow-up scope. The proposal states the fee, calculation basis and included costs."
      ]
    ],
    "ctaTitle": "Tell us about your property.\nLet’s plan its management.",
    "ctaText": "Share your units and their current letting status to begin a management proposal discussion.",
    "footer": "Property management, from leasing to tenant care and ongoing operations.",
    "footerLinks": [
      "Service scope",
      "Our approach",
      "Privacy"
    ],
    "rights": "Tawod Property Management, Operations & Maintenance. All rights reserved.",
    "scopeEyebrow": "An integrated property management scope",
    "scopeTitle": "From leasing and rent\nto everyday property care.",
    "scopeText": "Bring units, agreements, rent and tenant follow-up together with operations, maintenance and owner reporting, with clearly defined responsibilities, authority and costs.",
    "boundariesTitle": "What we agree when management starts",
    "boundaries": [
      [
        "Properties and units",
        "Included properties, unit counts, occupancy and observations at the start of management."
      ],
      [
        "Agreements and authority",
        "Existing agreements, dates, leasing, renewals and Ejar-related procedures within approved authority."
      ],
      [
        "Rent and expenses",
        "Payment and arrears follow-up, financial reporting, and expenses requiring owner approval."
      ],
      [
        "Management fees and services",
        "The fee and its calculation basis, included operations and maintenance, parts and additional work."
      ]
    ],
    "approachEyebrow": "From management handover to owner reporting",
    "approachTitle": "Understand your properties.\nFollow their management.",
    "approachText": "Start with units, agreements and occupancy, then organise leasing, rent, tenant care, operations and reporting with the owner.",
    "startingTitle": "Information for a management proposal",
    "startingItems": [
      "Property type and district in Riyadh",
      "Total, occupied and vacant units",
      "Current agreements and renewal dates",
      "Leasing, rent and tenant care requirements",
      "Maintenance condition and expected starting date"
    ],
    "requestEyebrow": "Request property management",
    "requestTitle": "Tell us about your properties.\nStart with what you need.",
    "requestText": "Choose the property type, unit count, occupancy and existing agreement status, then review the management enquiry before sharing it with Tawod through WhatsApp."
  }
};
export function metadataFor(lang: Language, page: PageName): Metadata {
  const url = siteUrl + pageUrl(lang, page);
  const d = copy[lang];
  return {
    metadataBase: new URL(siteUrl), title: d.title[page], description: d.description,
    alternates: { canonical: url, languages: { "ar-SA": siteUrl + pageUrl("ar", page), "en-SA": siteUrl + pageUrl("en", page), "x-default": siteUrl + pageUrl("ar", page) } },
    robots: { index: indexable, follow: indexable },
    openGraph: { title: d.title[page], description: d.description, url, siteName: lang === "ar" ? "تعاود للممتلكات" : "Tawod Properties", locale: lang === "ar" ? "ar_SA" : "en_SA", type: "website", images: [{ url: siteUrl + "/assets/share.png?v=3", width: 1200, height: 630, alt: lang === "ar" ? "تعاود لإدارة وتشغيل وصيانة الممتلكات" : "Tawod Property Management, Operations & Maintenance" }] },
    twitter: { card: "summary_large_image", title: d.title[page], description: d.description, images: [siteUrl + "/assets/share.png?v=3"] },
    icons: { icon: "/assets/favicon.svg", apple: "/assets/brand.png" },
    creator: "Eng. Eslam Elshikh",
  };
}
export function schemaFor(lang: Language, page: PageName) {
  const d = copy[lang];
  return { "@context": "https://schema.org", "@graph": [
    { "@type": "Organization", "@id": siteUrl + "/#organization", name: lang === "ar" ? "تعاود" : "Tawod", url: siteUrl, logo: siteUrl + "/assets/brand.png", contactPoint: [{ "@type": "ContactPoint", telephone: phone, contactType: "customer service", availableLanguage: ["Arabic", "English"], areaServed: "SA" }] },
    { "@type": "WebSite", "@id": siteUrl + "/#website", name: lang === "ar" ? "تعاود لإدارة وتشغيل وصيانة الممتلكات" : "Tawod Property Management, Operations & Maintenance", url: siteUrl, inLanguage: ["ar-SA", "en-SA"], publisher: { "@id": siteUrl + "/#organization" } },
    { "@type": "Service", "@id": siteUrl + "/#service", name: d.title.home, serviceType: lang === "ar" ? "إدارة الأملاك والتأجير ومتابعة التحصيل والتشغيل والصيانة" : "Property management, leasing, rent follow-up, operations and maintenance", provider: { "@id": siteUrl + "/#organization" }, areaServed: { "@type": "City", name: "Riyadh" }, url: siteUrl + pageUrl(lang), description: d.description },
    ...(page !== "home" ? [{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: lang === "ar" ? "الرئيسية" : "Home", item: siteUrl + pageUrl(lang) }, { "@type": "ListItem", position: 2, name: routeLabels[lang][page], item: siteUrl + pageUrl(lang, page) }] }] : []),
  ] };
}

