import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function buildPrivacy(directory, en, css) {
  const t = (ar, english) => en ? english : ar;
  const root = en ? '/en/' : '/', base = root + 'opportunities/', rights = base + 'rights/';
  function page(path, title, content, script = '') {
    const folder = join(directory, path);
    mkdirSync(folder, { recursive: true });
    writeFileSync(
      join(folder, 'index.html'),
      `<!doctype html>
<html lang="${t('ar', 'en')}" dir="${t('rtl', 'ltr')}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,nofollow">
<title>${title} | ${t('تعاود', 'Tawod')}</title><link rel="stylesheet" href="${css}">
${script ? '<script defer src="/assets/js/' + script + '.js"></script>' : ''}</head>
<body><header><a class="logo" href="${root}"><img alt="${
        t('تعاود', 'Tawod')
      }" src="/images/logo/tawod-logo-180.webp" width="135" height="60"></a><a class="brand" href="${base}">${
        t('بوابة فرص تعاود', 'Tawod opportunities')
      }</a>
${
        path.includes('desk')
          ? ''
          : '<a class="language" href="' + (en ? path.slice(3) : '/en' + path) + '">' +
            t('English', 'العربية') + '</a>'
      }</header>
<main class="privacy"><span class="kicker">${
        t('نسخة تجريبية · بيانات وهمية فقط', 'Test environment · synthetic data only')
      }</span>
<h1>${title}</h1>${content}</main><footer><a href="${base}">${
        t('العودة للبوابة', 'Back to opportunities')
      }</a><a href="${base}privacy/">${t('الخصوصية', 'Privacy')}</a><a href="${rights}">${
        t('حقوق بياناتي', 'My data rights')
      }</a></footer></body></html>`,
    );
  }
  const options = [
    ['access', 'الاطلاع على بياناتي', 'Access my data'],
    ['copy', 'الحصول على نسخة', 'Get a copy'],
    ['correct', 'تحديث بياناتي أو تصحيحها', 'Correct or update my data'],
    ['future', 'إيقاف التواصل لفرص لاحقة', 'Withdraw future contact consent'],
    ['withdraw', 'سحب الموافقة على مراجعة الطلب', 'Withdraw application consent'],
    ['erase', 'طلب إتلاف البيانات', 'Request erasure'],
  ].map(([v, a, e]) => `<option value="${v}">${t(a, e)}</option>`).join('');
  page(
    rights,
    t('حقوق بياناتي', 'My data rights'),
    `
  <section><p>${
      t(
        'اختر الطلب المعني. لسحب موافقة الفرص اللاحقة فقط، اختر إيقاف التواصل. سحب موافقة المراجعة يوقف دراسة الطلب الحالي.',
        'Choose the application concerned. Withdrawing future contact consent leaves the current review active. Withdrawing application consent stops it.',
      )
    }</p>
  <form id="rightsStart" method="post">
  <label class="wide">${t('الخدمة', 'Request')}<select name="right">${options}</select></label>
  <label>${
      t('رقم الطلب', 'Application reference')
    }<input name="reference" dir="ltr" maxlength="19" required pattern="TW-[a-fA-F0-9]{16}" placeholder="TW-XXXXXXXXXXXXXXXX"></label>
  <label>${
      t('الجوال المسجل', 'Registered mobile')
    }<input name="phone" type="tel" dir="ltr" required maxlength="26"></label>
  <button class="primary wide" disabled>${t('طلب رمز التحقق', 'Request verification code')}</button></form>
  <form id="rightsVerify" method="post" hidden><label class="wide">${
      t('رمز التحقق خلال خمس دقائق', 'Verification code within five minutes')
    }<input name="otp" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6}" required maxlength="6"></label>
  <button class="primary wide">${t('تأكيد الطلب', 'Confirm request')}</button></form>
  <p id="rightsMessage" role="status" tabindex="-1"></p>
  <details><summary>${t('متابعة طلب خصوصية', 'Track a privacy request')}</summary>
  <form id="rightsTrack" method="post" autocomplete="off">
  <label>${t('رقم الحالة', 'Case ID')}<input name="id" dir="ltr" required maxlength="36"></label>
  <label>${
      t('رمز المتابعة الخاص', 'Private tracking key')
    }<input name="ticket" type="password" required maxlength="36"></label>
  <button class="primary wide" disabled>${t('متابعة', 'Track')}</button></form></details></section>
  <section><h2>${t('فقدت رقم الطلب أو تغيّر جوالك؟', 'Lost the reference or changed your phone?')}</h2>
  <p>${
      t(
        'يمكنك طلب التحقق اليدوي بالبريد أو الهاتف دون إرسال صورة هوية. نراجع الطلبات الشفهية والكتابية من تاريخ استلامها، بما فيها الطلبات المتعلقة بأكثر من ملف.',
        'Ask for manual verification by phone or email without sending identity documents. We record oral and written requests from receipt, including those covering multiple records.',
      )
    }</p>
  <bdi>info@tawodco.com · 0551128884</bdi></section>`,
    'tawod-rights',
  );
  const sections = [
    [
      'المسؤول عن بياناتك',
      'Data controller',
      'شركة تعاود للمقاولات العامة، 4206 طريق عثمان بن عفان الفرعي، الرياض، المملكة العربية السعودية. للتواصل بشأن الخصوصية عبر info@tawodco.com أو 0551128884.',
      'Tawod General Contracting, 4206 Uthman Bin Affan Branch Road, Riyadh, Saudi Arabia. Contact info@tawodco.com or 0551128884 for privacy matters.',
    ],
    [
      'البيانات المطلوبة والاختيارية',
      'Required and optional data',
      'نجمع منك الاسم والجوال والمدينة والتخصص. يحتاج التوظيف ومقاولو الباطن إلى الخبرة والمباشرة. يحتاج المقاول أيضاً إلى حجم الفريق والتغطية، والمورد إلى مسؤول التواصل والتغطية وإمكانية التوريد بالآجل. الحقول المطلوبة لازمة للتسجيل. المؤهل والراتب المتوقع وبريد المورد والملاحظات والسيرة أو الكتالوج أو صور الأعمال اختيارية. لا ترسل هويات أو معلومات صحية أو بنكية أو معلومات تخص الآخرين دون مسوّغ.',
      'We collect your name, mobile, city and specialty. Candidates and subcontractors provide experience and availability. Contractors also provide team size and coverage. Suppliers provide a contact, coverage and deferred payment availability. Required fields are needed to register. Qualifications, expected pay, supplier email, notes, CVs, catalogues and photos are optional. Omit ID, health and banking documents and unauthorised third-party information.',
    ],
    [
      'الغرض والموافقة',
      'Purpose and consent',
      'نراجع طلبك ونتواصل بشأنه بموافقتك. نسجل رقمه وحالته وتواريخه ولغته والموافقات وتقييم الفريق وملاحظاته. نستخدم مؤشرات مشتقة من الجوال وعنوان الاتصال لمكافحة الإساءة حمايةً لمصلحتنا المشروعة في أمن البوابة ونعالج طلبات الحقوق وفاءً بالالتزام النظامي. لا نستخدم الطلبات للإعلانات.',
      'We use consent to review your application and contact you about it. We record the reference, status, dates, language, consents and staff ratings and notes. Derived mobile and network identifiers serve our legitimate interest in preventing abuse. We handle rights requests to meet legal duties. Applications are not used for advertising.',
    ],
    [
      'التخزين والمشاركة',
      'Storage and transfers',
      'نستخدم Supabase في فرانكفورت بألمانيا خارج المملكة لحفظ الطلبات والمرفقات الخاصة. يصل الفريق المختص إليها حسب عمله وقد يستخدم عرضاً محدوداً. تُراجع جهات المعالجة والنقل اللاحق وضمانات النقل قبل التشغيل. قد نفصح عن بيانات عند إلزامنا نظاماً. لا نبيع بياناتك.',
      'Supabase stores applications and private files in Frankfurt, Germany, outside Saudi Arabia. Authorised staff can access the relevant records and limited working views. Processors, onward transfers and safeguards are subject to review before launch. We may disclose data where legally required. We do not sell your information.',
    ],
    [
      'مدة الحفظ',
      'Retention',
      'تستمر المراجعة لحين البت وإبلاغ النتيجة. نراجع الحاجة كل 30 يوماً ونوقف الاستخدام بعد 90 يوماً دون مبرر موثق للاستمرار. نتلف ما انتهى غرضه دون تأخير بما فيه الملفات ونسخ العمل والنسخ الاحتياطية، إلا ما يلزم حفظه نظاماً أو لقضية منظورة. بموافقة مستقلة نحتفظ للجديد بالجوال والتخصص والمدينة فقط حتى ستة أشهر من الموافقة أو السحب أو انتهاء الغرض أيها أقرب.',
      'We review necessity every 30 days until decision and notification, pausing ordinary access after 90 days unless continued need is documented. We erase unneeded data without delay, including files, working copies and backups, subject to statutory or pending judicial requirements. With separate consent we keep only your mobile, specialty and city for future opportunities for up to six months from consent or until earlier withdrawal or end of purpose.',
    ],
    [
      'حقوقك',
      'Your rights',
      'يحق لك العلم والوصول وطلب نسخة والتصحيح والاستكمال والتحديث والإتلاف وسحب كل موافقة بصورة مستقلة. لا يؤثر السحب في مشروعية المعالجة السابقة، وقد يوقف المراجعة الحالية. نتحقق من هويتك وننفذ الطلب خلال 30 يوماً من تلقيه، مع تمديد مسبب عند انطباق الشروط حتى 30 يوماً إضافية بإشعار مسبق. يمكنك الشكوى عبر منصة حوكمة البيانات الوطنية.',
      'You can be informed, access or obtain a copy, correct, complete, update or request erasure, and withdraw each consent independently. Withdrawal does not affect prior lawful processing and may stop the current review. We verify identity and act within 30 days of receipt. A permitted extension of up to 30 more days requires advance notice with reasons. You may complain via the National Data Governance Platform.',
    ],
  ];
  if (en) {
    sections.push([
      '',
      'Other website services',
      '',
      'Enquiries may include contact details and project information, sent via FormSubmit and email providers for replies, estimates and follow-up with consent or to perform our agreement. Site measurement may use Google Analytics and Supabase for events, device, campaign, page, referrer and random visitor and session IDs under legitimate interests or consent where required. Hosting and email providers may process information abroad. We restrict access, use safeguards, retain only for the stated need and then erase or anonymise subject to legal retention. Updates appear on the policy page.',
    ]);
  }
  page(
    base + 'privacy/',
    t('سياسة خصوصية الفرص', 'Privacy notice'),
    `<p><a href="${rights}">${
      t('ممارسة حقوقي أو سحب موافقتي', 'Exercise rights or withdraw consent')
    }</a></p>` +
      sections.map(([h, j, a, e]) => `<section><h2>${t(h, j)}</h2><p>${t(a, e)}</p></section>`).join('') +
      '<a href="/privacy-policy.html">' +
      t('سياسة الموقع العامة', 'General website policy in Arabic') + '</a>',
  );
  if (!en) {
    page(
      '/opportunities/desk/',
      'متابعة طلبات الخصوصية',
      `<section>
  <p>تتطلب هذه الصفحة جلسة موظف فردية وتحققاً إضافياً. لا يملك حساب اللوحة المشترك أي صلاحية اعتماد.</p>
  <button id="reload" class="primary">تحديث قائمة العمل</button><p role="status" id="feedback"></p><div id="queue"></div>
  <details><summary>تسجيل طلب شفهي أو بريدي</summary><form id="manual" method="post">
  <label>القناة<select name="channel"><option value="phone">هاتف</option><option value="email">بريد</option></select></label>
  <label>الحق<select name="right">${options}</select></label><label>وقت الاستلام المحلي<input type="datetime-local" name="opened" required></label>
  <button class="primary">تسجيل</button></form></details></section>`,
      'tawod-privacy-desk',
    );
  }
}
