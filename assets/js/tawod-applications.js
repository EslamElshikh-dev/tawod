(() => {
  'use strict';
  const api='https://vddoeiggfcwllfxpirep.supabase.co/functions/v1/tawod-opportunities';
  const el=id=>document.getElementById(id);
  const token=()=>sessionStorage.getItem('tawodAdminToken');
  const kinds={suppliers:'الموردون',subcontractors:'مقاولو الباطن',careers:'التوظيف'};
  const status={new:'جديد',review:'قيد المراجعة',contacted:'تم التواصل',approved:'معتمد',shortlisted:'مرشح',archived:'مؤرشف'};
  const extra={contact:'مسؤول التواصل',email:'البريد',coverage:'نطاق العمل',credit:'التوريد بالآجل',team:'حجم الفريق',qualification:'المؤهل',salary:'الراتب المتوقع بالريال',availability:'المباشرة',notes:'ملاحظات مقدّم الطلب'};
  const terms={yes:'متاح',no:'غير متاح',discuss:'حسب الاتفاق'};
  const filters=el('applicationFilters'), review=el('applicationReview'), dialog=el('applicationDialog');
  const list=el('applicationList'),message=el('applicationMessage'),totals=el('applicationTotals');
  const error=el('applicationError'),detail=el('applicationDetail');
  let current=null,offset=0,ticket=0,session=0,badgeTicket=0;
  const date=value=>new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn',{dateStyle:'medium',timeZone:'Asia/Riyadh'}).format(new Date(value));
  function create(tag,text,parent){
    const n=document.createElement(tag);if(text!=null)n.textContent=text;
    if(parent)parent.append(n);
    return n;
  }
  Object.entries(status).forEach(([key,title])=>filters.elements.status.add(new Option(title,key)));
  async function request(body){
    const auth=token(),start=session;
    if(!auth)throw new Error('unauthorized');
    const result=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,token:auth}),credentials:'omit',cache:'no-store'});
    const data=await result.json();
    if(start!==session||auth!==token())throw new Error('expired');
    if(!result.ok)throw new Error(data.error||'failed');
    return data;
  }
  const explain=e=>e.message==='conflict'?'تغيّر الطلب منذ فتحه. حدّث القائمة وأعد المراجعة.':e.message==='unauthorized'?'سجّل الدخول مجددًا لعرض الطلبات.':'تعذر إكمال العملية، حاول مرة أخرى.';
  function notify(count) {
    const b=el('navApplications'), a=el('newApplications');
    b.hidden=a.hidden=!count;
    b.textContent=String(count);a.textContent='الموردون والتوظيف · طلبات جديدة ('+count+')';
  }
  async function badge(){
    const key=++badgeTicket;
    try{const data=await request({action:'badge'});if(key===badgeTicket)notify(data.count);}
    catch{/* A dashboard refresh must not interrupt a review. */}
  }
  function clear(){
    session++;ticket++;badgeTicket++;
    if(dialog.open)dialog.close();
    current=null;offset=0;
    review.reset();filters.reset();
    list.replaceChildren();totals.replaceChildren();detail.replaceChildren();notify(0);
    message.textContent='';error.textContent='';el('applicationTitle').textContent='';
  }
  function fields(row){
    const rows=[['رقم الطلب',row.reference],['المسار',kinds[row.kind]],['الاسم',row.name],['الجوال',row.phone],['المدينة',row.city],['التخصص',row.specialty],['سنوات الخبرة',row.years]];
    for(const [key,title] of Object.entries(extra))rows.push([title,key==='credit'?terms[row.details.credit]:row.details[key]]);
    return [...rows,['تاريخ الطلب',date(row.created_at)],['الحالة',status[row.status]],['تقييم الإدارة',row.rating||''],['ملاحظات الإدارة',row.internal_notes]];
  }
  function renderTotals(items) {
    totals.replaceChildren();notify(items.reduce((n,item)=>n+item.fresh,0));
    items.forEach(item=>{
      const card=create('button',kinds[item.kind],totals);
      card.type='button';
      card.dataset.kind=item.kind;
      card.setAttribute('aria-pressed',String(filters.elements.kind.value===item.kind));
      create('strong',item.total,card);
      create('span','جديد · '+item.fresh,card);
      card.onclick=()=>{
        const target=filters.elements.kind.value===item.kind?'':item.kind;
        filters.reset();filters.elements.kind.value=target;
      };
    });
  }
  async function load(){
    if(!token())return;
    const key=++ticket;
    message.textContent='جارٍ تحميل الطلبات…';
    const next=el('nextApplications'),prev=el('previousApplications');
    next.hidden=prev.hidden=true;
    try{
      const data=await request({...Object.fromEntries(new FormData(filters)),action:'list',offset,summary:true});
      if(key!==ticket)return;
      if(!data.rows.length&&offset){offset=0;return load();}
      list.replaceChildren();renderTotals(data.totals);
      message.textContent=data.total?`عرض ${offset+1}–${offset+data.rows.length} من ${data.total} طلب · الأحدث أولًا`:'لا توجد طلبات مطابقة.';
      for(const row of data.rows){
        const entry=create('button',null,list);
        entry.className='application-row';entry.type='button';
        const name=create('span',null,entry);
        create('b',row.name,name);create('small',kinds[row.kind]+' · '+row.city,name);
        const field=create('span',row.specialty,entry);create('small',row.reference,field).dir='ltr';
        const when=create('span',date(row.created_at),entry);
        create('small',(row.files.length?'مرفقات '+row.files.length:'بدون مرفقات')+(row.rating?' · '+row.rating+'/5':''),when);
        create('em',status[row.status],entry).dataset.state=row.status;
        entry.onclick=()=>open(row);
      }
      next.hidden=offset+data.rows.length>=data.total;prev.hidden=offset===0;
    }catch(e){if(ticket===key){list.replaceChildren();message.textContent=explain(e);}}
  }
  function open(row) {
    current=row;detail.replaceChildren();error.textContent='';
    el('applicationTitle').textContent=row.name;
    const dl=create('dl',null,detail);
    for(const [label,value] of fields(row).slice(0,-3)){
      if(value==null||value==='')continue;
      const group=create('div',null,dl);
      create('dt',label,group);create('dd',value,group).dir='auto';
    }
    const actions=create('div',null,detail);actions.className='application-buttons';
    for(const [title,href] of [['اتصال','tel:+'+row.phone],['واتساب','https://wa.me/'+row.phone]]){
      const a=create('a',title,actions);a.href=href;a.target='_blank';a.rel='noopener noreferrer';
    }
    row.files.forEach((path,index)=>{
      const file=create('button','عرض المرفق '+(index+1)+' · '+path.split('.').pop().toUpperCase(),actions);
      file.type='button';
      file.onclick=async()=>{
        file.disabled=true;error.textContent='';
        const win=window.open('about:blank','_blank');
        if(win)win.opener=null;
        try{
          const data=await request({action:'file',id:row.id,index});
          if(current!==row||!dialog.open||!data.url.startsWith(new URL(api).origin+'/storage/v1/object/sign/tawod-applications/'))throw new Error('expired');
          if(win)win.location.replace(data.url);
          else {
            const link=create('a','فتح المرفق الآن',actions);
            link.href=data.url;link.target='_blank';link.rel='noopener noreferrer';
            setTimeout(()=>link.remove(),85000);
          }
        }catch(e){if(win)win.close();if(current===row)error.textContent=explain(e);}
        finally{file.disabled=false;}
      };
    });
    review.elements.status.replaceChildren();
    for(const [value,label] of Object.entries(status)){
      if(value===(row.kind==='careers'?'approved':'shortlisted'))continue;
      review.elements.status.add(new Option(label,value));
    }
    review.elements.status.value=row.status;
    review.elements.rating.value=row.rating;
    review.elements.notes.value=row.internal_notes;
    dialog.showModal();dialog.scrollTop=0;
  }
  review.onsubmit=async event=>{
    event.preventDefault();if(!current)return;
    const row=current,button=review.querySelector('button');
    button.disabled=true;error.textContent='';
    try{
      await request({action:'update',id:row.id,version:row.version,...Object.fromEntries(new FormData(review))});
      if(current===row)dialog.close();
      await load();
    } catch(e){if(current===row)error.textContent=explain(e);}
    finally{button.disabled=false;}
  };
  dialog.onclose=()=>{current=null;review.reset();detail.replaceChildren();el('applicationTitle').textContent='';error.textContent='';};
  el('applicationClose').onclick=()=>dialog.close();
  dialog.onclick=e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
  };
  filters.onsubmit=e=>{e.preventDefault();offset=0;load();};
  filters.onreset=()=>queueMicrotask(()=>{if(token()){offset=0;load();}});
  filters.onchange=e=>{if(e.target.tagName==='SELECT'){offset=0;load();}};
  el('previousApplications').onclick=()=>{offset=Math.max(0,offset-50);load();};
  el('nextApplications').onclick=()=>{offset+=50;load();};
  el('newApplications').onclick=()=>{filters.reset();filters.elements.status.value='new';};
  window.TawodApplications={load,clear,badge};

  // A single, uncompressed OOXML sheet. Inline text keeps mobile numbers and
  // arbitrary applicant-supplied strings literal, including leading '=' signs.
  function workbook(rows) {
    const xml=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    const sheet=rows.map((row,i)=>`<row r="${i+1}">${row.map((v,j)=>`<c r="${String.fromCharCode(65+j)}${i+1}" t="inlineStr"><is><t>${xml(v)}</t></is></c>`).join('')}</row>`).join('');
    const ns='http://schemas.openxmlformats.org/',rel=ns+'officeDocument/2006/relationships';
    const relationship=(path,type)=>`<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${rel}/${type}" Target="${path}"/></Relationships>`;
    const files={
      '[Content_Types].xml':`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
      '_rels/.rels':relationship('xl/workbook.xml','officeDocument'),
      'xl/workbook.xml':`<workbook xmlns="${ns}spreadsheetml/2006/main" xmlns:r="${rel}"><sheets><sheet name="طلبات تعاود" sheetId="1" r:id="rId1"/></sheets></workbook>`,
      'xl/_rels/workbook.xml.rels':relationship('worksheets/sheet1.xml','worksheet'),
      'xl/worksheets/sheet1.xml':`<worksheet xmlns="${ns}spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0" rightToLeft="1"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="${rows[0].length}" width="26" customWidth="1"/></cols><sheetData>${sheet}</sheetData><autoFilter ref="A1:${String.fromCharCode(64+rows[0].length)}${rows.length}"/></worksheet>`
    };
    const encode=s=>new TextEncoder().encode(s);
    const u16=v=>[v&255,(v>>>8)&255],u32=v=>[...u16(v),...u16(v>>>16)];
    const parts=[],directory=[];
    let start=0;
    for(const [path,body] of Object.entries(files)){
      const name=encode(path),data=encode(body);
      let crc=0xffffffff;
      for(const byte of data){crc^=byte;for(let b=0;b<8;b++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
      const base=[...u16(20),0,0,0,0,0,0,33,0,...u32(~crc),...u32(data.length),...u32(data.length),...u16(name.length),0,0];
      const header=new Uint8Array([80,75,3,4,...base,...name]);
      parts.push(header,data);
      directory.push(80,75,1,2,20,0,...base,0,0,0,0,0,0,0,0,0,0,...u32(start),...name);
      start+=header.length+data.length;
    }
    const count=Object.keys(files).length;
    return new Blob([...parts,new Uint8Array(directory),new Uint8Array([80,75,5,6,0,0,0,0,...u16(count),...u16(count),...u32(directory.length),...u32(start),0,0])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  }
  el('applicationExport').onclick=async event=>{
    const button=event.currentTarget;
    button.disabled=true;
    const params=Object.fromEntries(new FormData(filters)), records=new Map(),start=session;
    try{
      let total=0,i=0;
      do {
        const data=await request({...params,action:'list',offset:i});
        if(session!==start)return;
        for(const row of data.rows)records.set(row.id,fields(row));
        total=data.total;i+=data.rows.length;
        if(!data.rows.length)break;
        message.textContent='جارٍ تجهيز '+records.size+' من '+total;
      }while(i<total);
      const rows=[...records.values()];
      if(!rows.length){message.textContent='لا توجد طلبات للتصدير.';return;}
      const blob=workbook([rows[0].map(([title])=>title),...rows.map(row=>row.map(([,v])=>v))]);
      const link=create('a');link.href=URL.createObjectURL(blob);
      link.download='Tawod-Applications-'+new Date().toISOString().slice(0,10)+'.xlsx';
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),20000);
      message.textContent='تم تجهيز '+records.size+' طلب في ملف Excel. يحتوي الملف على بيانات خاصة.';
    }catch(e){if(session===start)message.textContent=explain(e);}
    finally{button.disabled=false;}
  };
})();
