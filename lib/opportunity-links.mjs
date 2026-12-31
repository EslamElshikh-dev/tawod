const drawings = {
  careers:'M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2 M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z M2 11q10 6 20 0 M12 12v4',
  suppliers:'M1 5h13v12H7m-5 0H1V5m13 4h5l4 5v3h-2m-4 0h-3 M7 18a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 1 1 4.6 0m14 0a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 1 1 4.6 0M18 9v5h5',
  subcontractors:'M3 16v-2a9 9 0 0 1 6-8.5M15 5.5A9 9 0 0 1 21 14v2M9 11V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6 M2 16h20v3H2z',
  track:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6M7 10l2 2 4-4'
};
export const opportunityIcon = key => `<svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${drawings[key]}"/></svg>`;
export const routes = [
  ['careers','طلب توظيف','Careers'],
  ['suppliers','تسجيل مورّد','Suppliers'],
  ['subcontractors','مقاول باطن','Subcontractors']
];
const style = `
.tw-entries{box-sizing:content-box;max-width:1380px;width:calc(100% - 48px);margin:auto;padding:116px 0 0;position:relative;z-index:3}
.tw-entries nav{display:flex;align-items:center;gap:20px;padding:7px 24px;background:#202129;color:#fff;border-radius:16px;font-size:14px;line-height:1.5}
.tw-entries strong{font-size:13px;font-weight:500;color:#fff}
.tw-entries div{display:flex;flex:1;max-width:760px;margin-inline:auto}
.tw-entries nav a{color:#fff!important;font-size:14px!important;font-weight:500;display:flex;align-items:center;justify-content:center;gap:10px;min-height:44px;flex:1;border-radius:10px;white-space:nowrap;text-decoration:none;padding:0 10px;transition:background .15s}
.tw-entries div a+a{position:relative}
.tw-entries div a+a:before{position:absolute;inset-inline-start:0;content:"";height:23px;width:1px;background:#ffffff38}
.tw-entries svg{color:#f5b674;flex:none}
.tw-entries nav>a{color:#ffc98d!important;flex:none;font-size:12px!important}
.tw-entries nav a:is(:hover,:focus-visible){background:#393941;outline:2px solid #e9ac70}
body.tawod-contracting #main>.tw-entries+section:is(.hero,.page-hero){padding-top:54px!important}
@media(max-width:1250px) and (min-width:1101px){body.tawod-contracting .header nav .nav-links{gap:13px!important}body.tawod-contracting .header .contracting-brand-copy{display:none}}
@media(max-width:1100px){.tw-entries{padding-top:107px;width:calc(100% - 40px)}.tw-entries nav{padding:6px 12px;gap:6px}.tw-entries nav a{font-size:13px!important}.tw-entries strong{font-size:12px}}
@media(max-width:860px){.tw-entries nav{display:grid;grid-template-columns:1fr auto;gap:2px 0;padding:2px 8px 6px;border-radius:14px}.tw-entries nav>strong{padding-inline:8px;font-size:11px}.tw-entries nav>a{grid-column:2;grid-row:1;font-size:11px!important;min-height:36px;padding:0 6px;gap:6px}.tw-entries nav>a svg{width:15px;height:15px}.tw-entries div{grid-column:1/-1;width:100%;border-top:1px solid #ffffff2b;padding-top:3px}.tw-entries div a{padding:0 2px;gap:6px;font-size:clamp(11px,3.15vw,14px)!important}.tw-entries div svg{width:18px;height:18px}}
@media(max-width:767px){.tw-entries{width:calc(100% - 28px);padding-top:93px}body.tawod-contracting #main>.tw-entries+section:is(.hero,.page-hero){padding-top:38px!important}}
@media(max-width:360px){.tw-entries div a{flex-direction:column;gap:3px;min-height:53px}.tw-entries div a+a:before{height:33px}.tw-entries nav>strong,.tw-entries nav>a{font-size:10px!important}}
`;

export function addOpportunityLinks(path, html) {
  if(/^(maintenance\/|admin\.html|404\.html|(?:en\/)?thank-you\.html)/.test(path)||html.includes('data-tw-portal'))return html;
  const en=path.startsWith('en/'), root=en?'/en/opportunities/':'/opportunities/';
  const label=en?'Jobs & suppliers':'التوظيف والموردون';
  const landing=['index.html','contact.html','en/index.html','en/contact/index.html'].includes(path);
  const link=`<a data-tw-portal href="${root}">${label}</a>`;
  html=html.replace(/<footer\b[\s\S]*?<\/footer>/i,f=>{
    const item=`<li>${link}</li>`;
    if(/<ul class=["']footer-links["']/.test(f))return f.replace(/(<ul class=["']footer-links["'][^>]*>[\s\S]*?)(<\/ul>)/,'$1'+item+'$2');
    return f.replace(/<\/footer>/,`<div style="text-align:center;padding:12px;color:inherit">${link}</div></footer>`);
  });
  html=html.replace(/(<nav class=["']sidebar-nav["'][^>]*>[\s\S]*?)(<\/nav>)/,'$1'+link+'$2');
  html=html.replace(/<header\b[\s\S]*?<\/header>/i,h=>h.replace(/(<ul class=["']nav-links["'][^>]*>[\s\S]*)(<\/ul>\s*<\/nav>)/,`$1<li>${link.replace(label,en?'Join us':'فرص تعاود')}</li>$2`));
  if(!landing)return html;
  const entries=routes.map(([key,ar,english])=>`<a href="${root}${key}/">${opportunityIcon(key)}${en?english:ar}</a>`).join('');
  const bar=`<div class="tw-entries" data-tw-portal><nav aria-label="${label}"><strong>${en?'Apply online, no call needed':'قدّم طلبك هنا دون اتصال'}</strong><div>${entries}</div><a href="${root}track/">${opportunityIcon('track')}${en?'Track request':'متابعة طلب'}</a></nav></div>`;
  return html.replace('</head>',`<style>${style}</style></head>`).replace(/<main\b[^>]*>/i,'$&'+bar);
}
