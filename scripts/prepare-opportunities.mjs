import { buildPrivacy } from './prepare-privacy.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { routes, opportunityIcon } from '../lib/opportunity-links.mjs';

function asset(path) {
  return '/' + path + '?v=' + createHash('sha256').update(readFileSync(path)).digest('hex').slice(0,12);
}

export function buildOpportunities(directory) {
  const css=asset('assets/css/tawod-opportunities.css'), js=asset('assets/js/tawod-opportunities.js');
  for (const en of [false,true]) {
    buildPrivacy(directory,en,css);
    const t=(ar,english)=>en?english:ar;
    const home=en?'/en/':'/', prefix=home+'opportunities/';
    const links=[
      ...routes.map(([slug,ar,english])=>[slug,t(ar,english)]),
      ['track',t('متابعة طلب','Track request')]
    ];
    const options = {
      suppliers: [
        'حديد وتسليح','خرسانة ومواد بناء','كهرباء وإنارة','سباكة وأدوات صحية','تكييف وتهوية','أخشاب وأبواب','ألمنيوم وزجاج','رخام وسيراميك','دهانات وعزل','تأجير معدات'
      ],
      careers:['مهندس مدني','مهندس معماري','مهندس كهرباء','مهندس ميكانيكا','حاسب كميات','مدير مشروع','مشرف موقع','مراقب أعمال','فني كهرباء','فني سباكة','نجار','حداد','عامل','إداري','محاسب'],
      subcontractors:['حفر وردم','أعمال العظم','لياسة ودهانات','تشطيبات','عزل','كهرباء','سباكة','تكييف وتهوية','ألمنيوم وزجاج','جبس بورد','واجهات','أرضيات','نجارة']
    };
    const english={
      suppliers:['Steel and rebar','Concrete and building materials','Electrical and lighting','Sanitary ware','HVAC','Timber and doors','Aluminium and glass','Marble and tiles','Paint and insulation','Equipment rental'],
      careers:['Civil engineer','Architect','Electrical engineer','Mechanical engineer','Quantity surveyor','Project manager','Site supervisor','Foreman','Electrician','Plumber','Carpenter','Steel fixer','Labourer','Administrator','Accountant'],
      subcontractors:['Excavation and backfill','Structural works','Plaster and paint','Finishing','Waterproofing','Electrical','Plumbing','HVAC','Aluminium and glass','Gypsum board','Facades','Flooring','Carpentry']
    };
    const info={
      careers:[t('انضم إلى فريق تعاود','Work at Tawod'),t('سجّل تخصصك وخبرتك لنرجع إليك عند توفر فرصة مناسبة. تقدر تقدّم حتى لو ما عندك سيرة ذاتية جاهزة.','Tell us about your skills and experience for future openings. You can apply without a CV.'),'interior-01'],
      suppliers:[t('سجّل منشأتك كمورّد','Register as a supplier'),t('عرّف فريق المشتريات بمنتجاتك والمدن التي تغطيها. يمكنك إرفاق ملف المنشأة أو كتالوج المنتجات.','Tell our purchasing team what you supply and where you deliver. Add your company profile or catalogue if available.'),'modon-eight-warehouses-01-editorial'],
      subcontractors:[t('سجّل فريقك كمقاول باطن','Register as a subcontractor'),t('حدّد الأعمال التي ينفذها فريقك ومتى تقدرون تبدأون. اختر صورًا من مشاريعكم توضّح جودة التنفيذ.','Describe your trade, team and availability. You can include photos of your previous work.'),'construction-01'],
      track:[t('متابعة طلبك','Track your request'),t('استخدم الرقم الذي ظهر لك بعد الإرسال مع نفس الجوال المسجّل في الطلب.','Enter your reference and the same mobile number you used when applying.'),'arouba-mosque-villas-01'],
      '':[t('بوابة فرص تعاود','Tawod opportunities'),t('اختر نوع طلبك عشان يوصل للفريق المختص مباشرة. بعد الإرسال تقدر تتابع حالة طلبك هنا دون اتصال.','Choose the right team for your request. After submitting, track its status here without calling.'),'construction-01']
    };
    const tab=(slug,title,selected)=>`<a href="${prefix}${slug}/" ${selected===slug?'aria-current="page"':''}>${opportunityIcon(slug)}<span>${title}</span></a>`;
    function input(name,label,extra='',required=true,max=110,full=false){
      return `<label class="${full?'wide':''}"><span>${label}${required?'':` <small>${t('(اختياري)','(optional)')}</small>`}</span><input name="${name}" ${required?'required':''} maxlength="${max}" ${extra}></label>`;
    }
    function form(slug) {
      const track=slug==='track', supply=slug==='suppliers', job=slug==='careers';
      const phone=input('phone',t('رقم الجوال السعودي','Saudi mobile number'),'type="tel" dir="ltr" inputmode="tel" placeholder="05X XXX XXXX" autocomplete="tel"',true,26,track);
      const cities=t('الرياض، الدمام، ...','Riyadh, Dammam, ...');
      const coverage=input('coverage',t('المدن التي تغطيها','Areas served'),`placeholder="${cities}" minlength="2"`,true,180);
      const names=t(supply?'اسم المنشأة':job?'الاسم الكامل':'الاسم أو اسم المؤسسة',supply?'Company name':job?'Full name':'Name or company');
      const specialty=t(supply?'المنتجات أو المواد':job?'المسمى الوظيفي':'تخصص الفريق',supply?'Products or materials':job?'Job title':'Trade');
      const amount=job?1:supply?2:3;
      const files=t(job?'السيرة الذاتية':supply?'ملف الشركة أو الكتالوج':'صور من أعمالك',job?'CV':supply?'Company profile or catalogue':'Project photos');
      const formats=job?'PDF':supply?'PDF, JPG, PNG, WebP':'JPG, PNG, WebP';
      const fieldset=track?input('reference',t('رقم الطلب','Reference number'),'dir="ltr" placeholder="TW-XXXXXXXXXXXXXXXX" autocapitalize="characters" autocomplete="off"',true,24,true)+phone:`
        ${input('name',names,`autocomplete="${supply?'organization':'name'}" minlength="2"`)}
        ${supply?input('contact',t('اسم مسؤول التواصل','Contact person'),'autocomplete="name" minlength="2"',true,90):''}
        ${phone}
        ${supply?input('email',t('البريد الإلكتروني','Email'),'type="email" autocomplete="email" dir="ltr"',false,150):''}
        ${input('city',t('المدينة','City'),'minlength="2" autocomplete="address-level2"',true,70)}
        ${input('specialty',specialty,`list="trades" minlength="2" placeholder="${t('اختر أو اكتب التخصص','Select or type your own')}"`)}
        <datalist id="trades">${(en?english:options)[slug].map(x=>`<option value="${x}"></option>`).join('')}</datalist>
        ${supply?`${coverage}<label><span>${t('التوريد بالآجل','Supply on credit')}</span><select required name="credit"><option value="">${t('اختر','Choose')}</option><option value="yes">${t('متاح','Available')}</option><option value="discuss">${t('حسب الاتفاق','By agreement')}</option><option value="no">${t('غير متاح','Unavailable')}</option></select></label>`:`
        ${input('years',t('سنوات الخبرة','Years of experience'),'inputmode="numeric" placeholder="0 – 75" dir="ltr"',true,2)}
        ${job?input('qualification',t('المؤهل أو الشهادة','Qualification'),'minlength="2"',false,90):input('team',t('عدد أفراد الفريق','Team size'),'inputmode="numeric"',true,5)}
        ${input('availability',t('موعد المباشرة','Availability'),`minlength="2" placeholder="${t('فورًا أو بعد أسبوعين مثلًا','Immediately, in two weeks…')}"`,true,90)}
        ${job?input('salary',t('الراتب الشهري المتوقع بالريال','Expected monthly pay in SAR'),'inputmode="numeric"',false,7):coverage}`}
        <label class="wide"><span>${t('ملاحظات','Notes')} <small>${t('(اختياري)','(optional)')}</small></span><textarea maxlength="900" rows="2" name="notes"></textarea></label>
        <label class="wide file"><span>${files} <small>${t('(اختياري)','(optional)')}</small></span>
          <input type="file" name="files" accept="${job?'application/pdf':(supply?'application/pdf,':'')+'image/jpeg,image/png,image/webp'}" ${job?'':'multiple'} data-max="${amount}">
          <small><bdi>${formats}</bdi> · ${t((job?'ملف واحد':supply?'ملفان كحد أقصى':'حتى 3 صور')+' · 3 م.ب للملف'+(job?'':' و6 م.ب للإجمالي'),`Up to ${amount} file(s) · 3 MB each${job?'':', 6 MB total'}`)}</small>
        </label>
        <input name="website" hidden tabindex="-1" autocomplete="off">
        <input type="hidden" name="notice" value="opportunities-v2">
        <div class="wide disclosure">${t('تحفظ شركة تعاود للمقاولات العامة طلبك ومرفقاتك الاختيارية لدى Supabase في ألمانيا لمراجعته والتواصل بشأنه. نتلفها عند انتهاء الحاجة ما لم يلزم حفظها نظاماً. تجنب إرفاق الهوية والبيانات البنكية والصحية.','Tawod General Contracting stores your application and optional files with Supabase in Germany for review and related contact. We erase them when no longer needed unless required by law. Omit ID, health and banking information.')}
        <a href="${prefix}privacy/" target="_blank" rel="noopener">${t('سياسة الخصوصية','Privacy notice')}</a> ·
        <a href="${prefix}rights/" target="_blank" rel="noopener">${t('حقوقي وسحب الموافقة','My rights and withdrawal')}</a></div>
        <label class="wide consent"><input type="checkbox" name="consent" value="yes" required><span>${t('أوافق على معالجة بياناتي ومرفقاتي لمراجعة هذا الطلب والتواصل معي بشأنه.','I consent to processing my information and attachments to review this application and contact me about it.')}</span></label>
        <label class="wide consent"><input type="checkbox" name="future" value="yes"><span>${t('اختياري · أوافق على حفظ الجوال والتخصص والمدينة للتواصل بشأن فرص مماثلة لمدة تصل إلى ستة أشهر من موافقتي.','Optional · Keep my mobile number, specialty and city to contact me about similar opportunities for up to six months from my consent.')}</span></label>`;
      return `<form method="post" data-kind="${slug}">
        <h2 class="wide">${track?t('بيانات المتابعة','Request details'):t(job?'بيانات المتقدّم':supply?'بيانات المورّد':'بيانات المقاول',job?'Applicant details':supply?'Supplier details':'Contractor details')}</h2>
        ${fieldset}
        <div class="wide" role="alert" tabindex="-1" id="error" hidden></div>
        <button class="wide primary" type="submit" disabled>${track?t('عرض حالة الطلب','Check status'):t('إرسال الطلب','Submit application')}</button>
        <noscript>${t('فعّل جافاسكربت لإرسال الطلب.','Enable JavaScript to submit.')}</noscript>
      </form>
      <div id="result" role="status" tabindex="-1" hidden></div>`;
    }
    for(const slug of ['',...links.map(row=>row[0])]) {
      const [title,intro,photo]=info[slug];
      const path='opportunities/'+(slug?slug+'/':'');
      const root='https://tawodco.com/';
      const portal=t('بوابة فرص تعاود','Tawod opportunities');
      const dest=join(directory,en?'en':'',path);
      const html=`<!doctype html>
<html lang="${t('ar','en')}" dir="${t('rtl','ltr')}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,follow">
<title>${title} | ${t('تعاود للمقاولات العامة','Tawod General Contracting')}</title>
<meta name="description" content="${intro}"><link rel="canonical" href="${root}${en?'en/':''}${path}">
<link rel="alternate" hreflang="ar-SA" href="${root}${path}"><link rel="alternate" hreflang="en-SA" href="${root}en/${path}"><link rel="alternate" hreflang="x-default" href="${root}${path}">
<link rel="stylesheet" href="${css}">${slug?`<script src="${js}" defer></script>`:''}</head>
<body><header><a class="logo" href="${home}"><img src="/images/logo/tawod-logo-180.webp" width="135" height="60" alt="${t('تعاود الرئيسية','Tawod home')}"></a>
<a class="brand" href="${prefix}">${portal}</a><a class="language" href="${en?'/':'/en/'}${path}">${t('English','العربية')}</a></header>
<main>
<nav aria-label="${portal}">${links.map(([key,name])=>tab(key,name,slug)).join('')}</nav>
<div class="columns">
  <aside><img src="/images/projects/${photo}.webp" alt="" width="520" height="360"><div>
    <span class="kicker">${t('تعاود للمقاولات العامة','Tawod General Contracting')}</span><h1>${title}</h1><p>${intro}</p>
    ${slug&&slug!=='track'?`<p class="note">${t('بعد الإرسال احفظ رقم طلبك للمتابعة. ما تحتاج تتصل أو ترسله مرّة ثانية على واتساب.','Keep your reference to check progress. No call or WhatsApp follow-up is needed.')}</p>`:''}
  </div></aside>
  <section>${slug?form(slug):`<h2>${t('اختر نوع الطلب','Choose a request')}</h2><div class="choices">${links.map(([key])=>tab(key,info[key][0],slug)).join('')}</div>`}</section>
</div></main>
<footer><a href="${home}">${t('العودة للرئيسية','Back to home')}</a><a href="${prefix}rights/">${t('حقوق بياناتي','My data rights')}</a><a href="${prefix}privacy/">${t('سياسة الخصوصية','Privacy notice')}</a></footer>
</body></html>`;
      mkdirSync(dest,{recursive:true});
      writeFileSync(join(dest,'index.html'),html);
    }
  }
}
