// Separate from sales and ad tracking. Only intake and status lookup are public.
// Admin requests verify the same short-lived session as tawod-analytics.
export {};
declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Promise<Response>): void;
};

const base = Deno.env.get('SUPABASE_URL')!;
const secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const table = '/rest/v1/tawod_opportunities';
const bucket = 'tawod-applications';
const origins = new Set(['https://tawodco.com','https://www.tawodco.com']);
const kinds = ['suppliers','subcontractors','careers'];
const statuses = ['new','review','contacted','approved','shortlisted','archived'];
const encoder = new TextEncoder();
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const fail = (status: number, error: string): never => { throw new Fault(status,error); };
class Fault extends Error { constructor(public status:number, message:string){super(message);} }

function call(path:string, init:RequestInit = {}) {
  return fetch(base + path, {...init, headers: {
    apikey:secret, Authorization:'Bearer ' + secret,'Content-Type':'application/json',...init.headers
  }});
}
async function read(path:string, init:RequestInit = {}) {
  const response = await call(path,init);
  if(!response.ok) throw new Error('backend');
  return response.json();
}
const post = (body:unknown) => ({method:'POST',body:JSON.stringify(body)});
function decodeUrl(value:string) {
  return Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
}
async function authorized(token: unknown) {
  if(typeof token!=='string'||token.length>1200||!/^[\w-]+\.[\w-]+$/.test(token)) return false;
  const [payload,sig] = token.split('.');
  const [row] = await read('/rest/v1/tawod_admin_config?config_key=eq.password_hash&select=value_hash');
  if(!/^[0-9a-f]{64}$/.test(row?.value_hash)) return false;
  const key = await crypto.subtle.importKey('raw',encoder.encode(secret+':'+row.value_hash+':tawod-admin-v1'),{name:'HMAC',hash:'SHA-256'},false,['verify']);
  try {
    if(!await crypto.subtle.verify('HMAC',key,decodeUrl(sig),encoder.encode(payload))) return false;
    const data = JSON.parse(new TextDecoder().decode(decodeUrl(payload)));
    return data.scope==='tawod-admin' && data.exp>Date.now();
  } catch { return false; }
}
async function limit(label:string, quota:number) {
  const hash = await crypto.subtle.digest('SHA-256',encoder.encode(secret+':tawod-intake:'+label));
  const key = Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
  if(await read('/rest/v1/rpc/tawod_opportunity_limit',post({p_key:key,p_limit:quota}))!==true) fail(429,'busy');
}
function field(v:unknown,max:number,min=0) {
  if (v!=null && typeof v!=='string') fail(400,'invalid');
  const value = String(v??'').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim();
  if(value.length<min||value.length>max) fail(400,'invalid');
  return value;
}
function digits(v:string) {
  return v.replace(/[٠-٩۰-۹]/g,ch=>String(ch.charCodeAt(0)&15));
}
function mobile(value:unknown) {
  const n = digits(field(value,26)).replace(/[\s()-]/g,'').replace(/^(?:\+?966|00966|0)/,'');
  if(!/^5\d{8}$/.test(n)) fail(400,'phone');
  return '966'+n;
}
function fileType(bytes:Uint8Array) {
  const starts = (...signature:number[]) => signature.every((v,i)=>v===bytes[i]);
  const part = (n:number,length:number)=>new TextDecoder().decode(bytes.subarray(n,n+length));
  if(part(0,5)==='%PDF-' && new TextDecoder().decode(bytes.slice(-1024)).includes('%%EOF')) return ['pdf','application/pdf'];
  if(starts(255,216,255) && bytes.at(-2)===255 && bytes.at(-1)===217) return ['jpg','image/jpeg'];
  if(starts(137,80,78,71,13,10,26,10)&&part(12,4)==='IHDR'&&part(bytes.length-8,4)==='IEND') return ['png','image/png'];
  if(part(0,4)==='RIFF' && part(8,4)==='WEBP' && part(12,3)==='VP8') return ['webp','image/webp'];
  return fail(400,'file');
}
async function submit(form:FormData) {
  const val = (key:string,max=110,min=0)=>field(form.get(key),max,min);
  const id = val('requestId',36);
  const kind=val('kind',16), language=val('language',2);
  if(!uuid.test(id)||!kinds.includes(kind)||!['ar','en'].includes(language)||val('consent')!=='yes'||val('website')) fail(400,'invalid');
  const phone = mobile(val('phone',26)), name=val('name',110,2), city=val('city',70,2), specialty=val('specialty',110,2);
  await limit('contact:'+kind+':'+phone,5);
  const details: Record<string,string> = {notes:val('notes',900)};
  let years:number|null = null;
  if(kind==='suppliers') {
    details.contact = val('contact',90,2);
    details.coverage = val('coverage',180,2);
    details.email = val('email',150);
    if(details.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) fail(400,'email');
    details.credit = val('credit',16,2);
    if(!['yes','no','discuss'].includes(details.credit)) fail(400,'invalid');
  } else {
    const experience = digits(val('years',2,1));
    if(!/^\d{1,2}$/.test(experience)||Number(experience)>75) fail(400,'invalid');
    years = Number(experience);
    details.availability=val('availability',90,2);
    if(kind==='careers') {
      details.qualification=val('qualification',90);
      details.salary=digits(val('salary',7));
      if(!/^\d*$/.test(details.salary)) fail(400,'invalid');
    } else {
      details.team=digits(val('team',5,1));
      if(!/^[1-9]\d{0,4}$/.test(details.team)) fail(400,'invalid');
      details.coverage=val('coverage',180,2);
    }
  }
  const incoming=form.getAll('files').filter((f):f is File=>f instanceof File && !!f.name);
  const maxFiles=kind==='careers'?1:kind==='suppliers'?2:3;
  if(incoming.length>maxFiles||incoming.reduce((n,f)=>n+f.size,0)>6291456) fail(400,'file');
  const attachments = [];
  for(const f of incoming) {
    if(f.size>3145728||f.size<20) fail(400,'file');
    const bytes=new Uint8Array(await f.arrayBuffer());
    const [ext,type]=fileType(bytes);
    if(type!==f.type||(kind==='careers' && ext!=='pdf')|| (kind==='subcontractors' && ext==='pdf')) fail(400,'file');
    attachments.push({bytes,type,path:kind+'/'+id+'/'+crypto.randomUUID()+'.'+ext});
  }
  const existing = async () => (await read(table+'?id=eq.'+id+'&phone=eq.'+phone+'&kind=eq.'+kind+'&select=reference'))[0];
  const prior = await existing();
  if(prior) return {reference:prior.reference};
  const files:string[]=[];
  const reference='TW-'+crypto.randomUUID().replaceAll('-','').slice(-16).toUpperCase();
  try {
    for(const a of attachments) {
      const upload=await call('/storage/v1/object/'+bucket+'/'+a.path,{method:'POST',headers:{'Content-Type':a.type,'Cache-Control':'no-store'},body:a.bytes});
      if(!upload.ok) fail(503,'upload');
      files.push(a.path);
    }
    const response = await call(table,post({id,kind,name,phone,city,specialty,years,details,language,files,reference,consent_version:'opportunities-v1'}));
    if(response.status===409) {
      const repeated=await existing();
      if(repeated) throw new Fault(409,'retried:'+repeated.reference);
      fail(409,'duplicate');
    }
    if(!response.ok) fail(503,'unavailable');
  } catch(error) {
    // Never discard files on an ambiguous network result after a committed insert.
    if(files.length && error instanceof Fault) {
      await call('/storage/v1/object/'+bucket,{method:'DELETE',body:JSON.stringify({prefixes:files})}).catch(()=>null);
    }
    if(error instanceof Fault && error.message.startsWith('retried:')) return {reference:error.message.slice(8)};
    throw error;
  }
  return {reference};
}
type Input = Record<string,unknown>;
function searchTerm(input:unknown){
  return digits(field(input,110)).replace(/[^\p{L}\p{N} \-]/gu,' ').trim();
}
async function count(where:string) {
  const r=await call(table+'?select=id&limit=1&'+where,{method:'HEAD',headers:{Prefer:'count=exact'}});
  if(!r.ok) fail(503,'unavailable');
  return Number(r.headers.get('Content-Range')?.split('/')[1]||0);
}
async function admin(body:Input) {
  if(!await authorized(body.token)) fail(401,'unauthorized');
  const action=body.action;
  if(action==='badge') return {count:await count('status=eq.new')};
  if(action==='list') {
    const q = new URLSearchParams({order:'created_at.desc,id',limit:'50',offset:String(Math.min(100000,Math.max(0,Math.trunc(Number(body.offset)||0))))});
    const kind=field(body.kind,30), status=field(body.status,20);
    if(kinds.includes(kind)) q.set('kind','eq.'+kind);
    if(statuses.includes(status)) q.set('status','eq.'+status);
    for(const column of ['city','specialty']) {
      const term=searchTerm(body[column]);
      if(term) q.set(column,'ilike.*'+term+'*');
    }
    if(body.years && /^\d{1,2}$/.test(String(body.years))) q.set('years','gte.'+Number(body.years));
    const term=searchTerm(body.search);
    if(term) {
      const phoneTerm=term.replace(/[ -]/g,'').replace(/^05/,'9665');
      q.set('or','(name.ilike.*'+term+'*,reference.ilike.*'+term+'*,specialty.ilike.*'+term+'*,details->>contact.ilike.*'+term+'*,phone.like.*'+(phoneTerm||term)+'*)');
    }
    const r=await call(table+'?'+q,{headers:{Prefer:'count=exact'}});
    if(!r.ok) fail(503,'unavailable');
    const totals = body.summary ? await Promise.all(kinds.map(async k=>({kind:k,total:await count('kind=eq.'+k),fresh:await count('kind=eq.'+k+'&status=eq.new')}))) : undefined;
    return {rows:await r.json(),total:Number(r.headers.get('Content-Range')?.split('/')[1]||0),totals};
  }
  const id=field(body.id,36);
  if(!uuid.test(id)) fail(400,'invalid');
  if(action==='update') {
    const status=field(body.status,20),rating=Number(body.rating),version=Number(body.version);
    if(!statuses.includes(status)||!Number.isInteger(version)||version<1||!Number.isInteger(rating)||rating<0||rating>5) fail(400,'invalid');
    const r=await call(table+'?id=eq.'+id+'&version=eq.'+version+'&select=id',{
      method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({
        internal_notes:field(body.notes,2400),status,rating,version:version+1,updated_at:new Date().toISOString()
      })
    });
    if(r.status===409||r.status===400) fail(409,'conflict');
    if(!r.ok) fail(503,'unavailable');
    if(!(await r.json()).length) fail(409,'conflict');
    return {saved:true};
  }
  if(action==='file') {
    const [row]=await read(table+'?select=files,kind&id=eq.'+id);
    const index=Number(body.index);
    const path=row?.files?.[index];
    if(!Number.isInteger(index)||!path||!path.startsWith(row.kind+'/'+id+'/')||!/^[-a-z0-9/]+\.(pdf|jpg|png|webp)$/.test(path)) fail(404,'missing');
    const signed=await read('/storage/v1/object/sign/'+bucket+'/'+path,post({expiresIn:90}));
    if(!signed.signedURL?.startsWith('/object/sign/'+bucket+'/')) fail(503,'unavailable');
    return {url:base+'/storage/v1'+signed.signedURL};
  }
  fail(400,'invalid');
}
async function handle(req:Request) {
  const origin=req.headers.get('Origin')||'';
  const headers={
    'Access-Control-Allow-Origin':origins.has(origin)?origin:'null','Vary':'Origin',
    'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type',
    'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'
  };
  const json=(data:unknown,status=200)=>Response.json(data,{status,headers});
  if(!origins.has(origin)) return json({error:'origin'},403);
  if(req.method==='OPTIONS') return new Response(null,{status:204,headers});
  if(req.method!=='POST') return json({error:'invalid'},405);
  try {
    const ip=req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')?.split(',')[0].trim()||'shared';
    const fileRequest=req.headers.get('content-type')?.startsWith('multipart/form-data');
    const size=Number(req.headers.get('content-length'));
    if(size>(fileRequest?6400000:16000)) fail(413,'file');
    if(fileRequest) {
      await limit('apply:'+ip,ip==='shared'?120:18);
      const form=await req.formData().catch(()=>fail(400,'invalid'));
      return json(await submit(form));
    }
    if(!req.headers.get('content-type')?.includes('application/json')) fail(400,'invalid');
    const body=await req.json().catch(()=>null);
    if(!body||typeof body!=='object') fail(400,'invalid');
    if(body.action==='track'){
      await limit('track:'+ip,ip==='shared'?180:40);
      const code=field(body.reference,24).toUpperCase();
      const phone=mobile(body.phone);
      if(!/^TW-[A-F0-9]{16}$/.test(code)) fail(404,'missing');
      const [row]=await read(table+'?reference=eq.'+code+'&phone=eq.'+phone+'&select=status,updated_at');
      if(!row) fail(404,'missing');
      return json({status:row.status,updated:row.updated_at.slice(0,10)});
    }
    return json(await admin(body));
  } catch(error) {
    return error instanceof Fault?json({error:error.message},error.status):json({error:'unavailable'},503);
  }
}
Deno.serve(handle);
