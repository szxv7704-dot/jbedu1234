// 자료는 data/practice.json에서 관리합니다. 한 묶음 = 한 줄, files 안의 자료가 줄 오른쪽에 버튼으로 붙습니다.
(() => {
 const root = document.getElementById('practice-list');
 if (!root) return;
 function text(tag, value, cls) { const el=document.createElement(tag); el.textContent=value; if(cls) el.className=cls; return el; }
 function fileUrl(path) {
  if (!path || typeof path !== 'string') return null;
  const u=new URL(path,document.baseURI);
  return u.origin===location.origin && /\.(hwpx|xlsx|html|pdf|zip|mp3)$/i.test(u.pathname) ? u : null;
 }
 function fileLink(f) {
  const url=fileUrl(f.href);
  if(!url){const s=text('span',f.label,'practice-file pending');s.setAttribute('aria-disabled','true');s.title='준비 중';return s;}
  const a=text('a','', 'practice-file');a.href=url.href;
  a.append(text('span',f.label,'pf-label'));
  if(f.format)a.append(text('span',f.format,'pf-format'));
  // html은 새 탭에서 열고, 나머지는 내려받는다
  if(/\.html$/i.test(url.pathname)){a.target='_blank';a.rel='noopener';a.append(text('span','열기 ↗','pf-act'));a.setAttribute('aria-label',f.label+' 새 탭에서 열기');}
  else{a.download='';a.append(text('span','받기 ↓','pf-act'));a.setAttribute('aria-label',f.label+' 다운로드');}
  return a;
 }
 fetch('data/practice.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{
  root.replaceChildren();
  for(const item of data.items || []) {
   const files=item.files || (item.href ? [{label:item.name,format:item.format,href:item.href}] : []);
   const row=text('li','','practice-row'); row.id=item.id;
   row.append(text('h3',item.name,'practice-name'));
   const box=text('div','','practice-files');
   for(const f of files) box.append(fileLink(f));
   row.append(box); root.append(row);
  }
  if(!root.children.length)root.append(text('li','실습 자료를 준비하고 있습니다.','practice-row'));
 }).catch(()=>{root.replaceChildren(text('li','실습 자료 목록을 불러오지 못했습니다. 페이지를 새로고침해 주세요.','practice-row'));});
})();
