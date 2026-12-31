(() => {
  'use strict';
  const api='https://vddoeiggfcwllfxpirep.supabase.co/functions/v1/tawod-opportunities';
  const lang=document.documentElement.lang;
  const t=(ar,en)=>lang==='ar'?ar:en;
  const form=document.querySelector('form[data-kind]');
  const button=form.querySelector('button[type=submit]');
  const original=button.textContent;
  const tracking=form.dataset.kind==='track';
  const alert=document.getElementById('error'),result=document.getElementById('result');
  const states={
    new:t('استلمنا طلبك','Request received'),
    review:t('طلبك قيد المراجعة','Under review'),
    contacted:t('سجّل الفريق تواصلًا معك','Contact recorded'),
    shortlisted:t('تم ترشيحك للمرحلة التالية','Shortlisted'),
    approved:t('تم اعتماد التسجيل','Registration approved'),
    archived:t('انتهت مراجعة الطلب وأُغلق','Review complete. Request closed.')
  };
  const messages={
    invalid:t('راجع الحقول المطلوبة، واكتب اسمًا وتخصصًا من حرفين على الأقل.','Check the required fields. Use at least two characters for names and specialties.'),
    phone:t('أدخل رقم جوال سعودي يبدأ بـ 05 أو ‎+9665.','Enter a Saudi mobile number starting with 05 or +9665.'),
    email:t('راجع البريد الإلكتروني.','Please check the email address.'),
    missing:t('لم نجد طلبًا بهذه البيانات. راجع رقم الطلب والجوال المستخدم عند التقديم.','No matching request. Check the reference and the mobile used when applying.'),
    file:t('راجع عدد المرفقات وصيغتها. الحد 3 م.ب للملف و6 م.ب للمجموع.','Check the number and format of the attachments. Maximum 3 MB each and 6 MB total.'),
    duplicate:t('لديك طلب سابق بنفس البيانات. استخدم رقم الطلب السابق للمتابعة.','A request with these details already exists. Track it with your previous reference.'),
    busy:t('طلبات كثيرة خلال وقت قصير. حاول بعد 15 دقيقة.','Too many requests. Try again in 15 minutes.'),
    upload:t('تعذّر رفع المرفقات. حاول مرة أخرى أو قدّم بدونها.','The upload could not be completed. Retry or apply without attachments.'),
    unavailable:t('تعذّر تأكيد الطلب الآن. بياناتك ما زالت هنا، حاول مرة أخرى.','Could not confirm your request. Your entries are still here. Try again.')
  };
  const digits=v=>v.replace(/[٠-٩۰-۹]/g,ch=>String(ch.charCodeAt(0)&15));
  let id='',pending=false;
  form.addEventListener('input',()=>{if(!pending)id='';alert.hidden=true;});
  function say(message,field){
    alert.textContent=message;alert.hidden=false;
    if(field) {
      field.setCustomValidity(message);
      field.addEventListener('input',()=>field.setCustomValidity(''),{once:true});
      field.reportValidity();
    } else alert.focus();
  }
  function add(tag,text){
    const el=document.createElement(tag);
    el.textContent=text;result.append(el);return el;
  }
  function show(data) {
    result.replaceChildren();form.hidden=true;result.hidden=false;
    if(tracking) {
      add('h2',states[data.status]);
      add('p',t('آخر تحديث ','Last updated ')+data.updated);
      add('p',t('عند الحاجة لأي معلومات إضافية سيتواصل معك الفريق على الجوال المسجّل.','Our team will use your registered mobile if we need more information.'));
      add('button',t('متابعة طلب آخر','Check another request')).onclick=()=>{
        form.reset();result.hidden=true;form.hidden=false;form.elements.reference.focus();
      };
    } else {
      form.reset();
      add('h2',t('وصل طلبك إلى تعاود','Tawod received your request'));
      add('p',t('احفظ رقم الطلب. تحتاجه مع رقم جوالك لمتابعة الحالة.','Save this reference. You will need it and your mobile number to track the status.'));
      const ref=add('strong',data.reference);
      ref.dir='ltr';
      const copy=add('button',t('نسخ رقم الطلب','Copy reference'));copy.className='primary';
      copy.onclick=async()=>{
        try {await navigator.clipboard.writeText(data.reference);copy.textContent=t('تم النسخ','Copied');}
        catch {window.getSelection()?.selectAllChildren(ref);copy.textContent=t('انسخ الرقم المحدد','Copy the selected reference');}
      };
      add('p',t('سيتواصل معك الفريق عند توفر فرصة مناسبة. لا حاجة للاتصال أو إعادة إرسال الطلب عبر واتساب.','The team will contact you if a suitable opportunity arises. No need to call or resend on WhatsApp.'));
      add('a',t('متابعة حالة الطلب','Track request')).href='../track/';
    }
    result.focus();
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(pending)return;
    const data=new FormData(form);
    alert.hidden=true;
    const phone=digits(data.get('phone')).replace(/[\s()-]/g,'');
    if(!/^(?:\+?966|00966|0)?5\d{8}$/.test(phone))return say(messages.phone,form.elements.phone);
    data.set('phone',phone);
    if(!tracking){
      const files=form.elements.files;
      if(files.files.length>Number(files.dataset.max)||Array.from(files.files).some(f=>f.size>3145728||!f.size)||
        Array.from(files.files).reduce((s,f)=>s+f.size,0)>6291456) return say(messages.file,files);
      for(const key of ['years','team','salary']){
        if(!data.has(key))continue;
        const value=digits(data.get(key)).trim();
        if(key==='salary'&&!value)continue;
        if(!/^\d+$/.test(value)||(key==='years'&&+value>75)||(key==='team'&&+value<1)){
          return say(key==='years'?t('أدخل عدد سنوات من 0 إلى 75.','Enter 0 to 75 years.'):t('أدخل عددًا صحيحًا.','Enter a whole number.'),form.elements[key]);
        }
        data.set(key,value);
      }
      if(!id)id=crypto.randomUUID();
      data.set('requestId',id);data.set('kind',form.dataset.kind);data.set('language',lang);
    }
    pending=true;form.setAttribute('aria-busy','true');button.textContent=t('جاري التأكيد…','Please wait…');
    const fields=Array.from(form.elements).filter(x=>!x.disabled);
    fields.forEach(x=>x.disabled=true);
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),55000);
    try {
      const options=tracking?{headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'track',reference:data.get('reference').trim(),phone})}:{body:data};
      const response=await fetch(api,{...options,method:'POST',cache:'no-store',credentials:'omit',signal:controller.signal});
      const reply=await response.json();
      if(!response.ok)return say(messages[reply.error]||messages.unavailable);
      if(tracking?!Object.hasOwn(states,reply.status):!/^TW-[A-F0-9]{16}$/.test(reply.reference))throw new Error();
      show(reply);
    }catch{say(messages.unavailable);}
    finally{clearTimeout(timer);pending=false;fields.forEach(x=>x.disabled=false);button.textContent=original;form.removeAttribute('aria-busy');}
  });
  button.disabled=false;
})();
