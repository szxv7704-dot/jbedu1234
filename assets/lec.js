// 연수 자료실 두 페이지(강의안 · 업무도구) 공용. <body data-page="deck | tool">이 어느 데이터를 읽을지 정한다
(() => {
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// 데이터에 적는 경로는 저장소 뿌리 기준(lectures/{id}/slides.html). 페이지도 뿌리에 있어 그대로 쓴다. 바깥 주소도 그대로
const href = p => /^(https?:)?\/\//.test(p) ? p : String(p).replace(/^\.?\//, '');
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  deck: svg('<path d="M3 4h18"/><path d="M4 4v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-10"/><path d="M12 16v4"/><path d="M9 20h6"/><path d="M8 12l3 -3l2 2l3 -3"/>'),
  tool: svg('<path d="M7 10h3v-3l-3.5 -3.5a6 6 0 0 1 8 8l6 6a2 2 0 0 1 -3 3l-6 -6a6 6 0 0 1 -8 -8l3.5 3.5"/>'),
  out: svg('<path d="M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6"/><path d="M11 13l9 -9"/><path d="M15 4h5v5"/>'),
  down: svg('<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2"/><path d="M7 11l5 5l5 -5"/><path d="M12 4v12"/>')
};
const PAGE = {
  deck: {data: 'lectures.json', unit: '강의', empty: '아직 올린 강의안이 없습니다.<br>강의안이 올라오면 여기에 보입니다.'},
  tool: {data: 'tools.json', unit: '도구', empty: '아직 올린 업무도구가 없습니다.<br>도구와 예제파일이 올라오면 여기에 보입니다.'}
};
const page = document.body.dataset.page, P = PAGE[page];

// 날짜는 'YYYY-MM-DD'를 그대로 읽는다(new Date('2026-11-24')는 UTC로 읽혀 하루 밀릴 수 있다)
const DOW = '일월화수목금토';
const ymd = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const fmt = s => { const t = ymd(s); return `${t.getFullYear()}. ${t.getMonth() + 1}. ${t.getDate()}.(${DOW[t.getDay()]})`; };
const today = (() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); })();
// 예정 · 오늘 · 완료는 적지 않고 날짜로 정한다
const stateOf = x => { if (!x.date) return ''; const t = ymd(x.date); return t > today ? 'soon' : +t === +today ? 'today' : 'done'; };
const BADGE = {soon: '예정', today: '오늘', done: '완료'};

const when = x => x.date ? `<div class="when"><time datetime="${esc(x.date)}">${esc(fmt(x.date))}</time>${page === 'deck' ? `<span class="badge ${stateOf(x)}">${BADGE[stateOf(x)]}</span>` : ''}</div>` : '';
const meta = xs => (xs = xs.filter(Boolean)).length ? `<ul class="meta">${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
const tags = x => (x.tags || []).length ? `<div class="tags">${x.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : '';
const files = x => (x.files || []).map(f => `<a class="btn ghost" href="${esc(href(f.href))}" download>${ICON.down} ${esc(f.name)}${f.kind ? ` <small>${esc(f.kind)}</small>` : ''}</a>`);

// 강의안을 실습 자료처럼 한 줄씩: rows = [{name, files:[{label?, format?, href}]}]. html은 새 탭, 나머지는 내려받기
const rowFile = f => {
  const open = !f.download && /\.html(\?|#|$)/i.test(f.href);
  const dl = f.download ? ` download="${esc(f.download)}"` : ' download';
  return `<a class="practice-file" href="${esc(href(f.href))}"${open ? ' target="_blank" rel="noopener"' : dl}>${f.label ? `<span class="pf-label">${esc(f.label)}</span>` : ''}${f.format ? `<span class="pf-format">${esc(f.format)}</span>` : ''}<span class="pf-act">${open ? '열기 ↗' : '받기 ↓'}</span></a>`;
};
const deckRows = x => `<li class="deck-block" id="${esc(x.id || '')}"><div class="deck-hd"><h3>${esc(x.title)}</h3>${meta([x.time, x.audience])}${x.id === 'ai-work-simplify' ? '<a class="deck-jump" href="#practice">실습 자료 받기 ↓</a>' : ''}</div>
  <ul class="practice-list">${x.rows.map(r => `<li class="practice-row${r.main ? ' main' : ''}"><h3 class="practice-name">${esc(r.name)}</h3><div class="practice-files">${(r.files || []).map(rowFile).join('')}</div></li>`).join('')}</ul></li>`;

const CARD = {
  deck(x){
    if (x.rows) return deckRows(x);
    const s = stateOf(x), a = [];
    if (x.deck) a.push(`<a class="btn" href="${esc(href(x.deck))}" target="_blank" rel="noopener">강의안 열기 ${ICON.out}</a>`);
    if (x.id === 'ai-work-simplify') a.push('<a class="btn ghost" href="#practice">실습 자료 받기</a>');
    if (x.pdf) a.push(`<a class="btn ghost" href="${esc(href(x.pdf))}" download>${ICON.down} 강의안 다운받기</a>`);
    a.push(...files(x));
    if (!a.length) a.push(`<span class="btn ghost" aria-disabled="true">${s === 'done' || !s ? '자료 정리 중' : '강의 후 올라옵니다'}</span>`);
    return `<li class="item${s === 'done' ? ' done' : ''}" id="${esc(x.id || '')}"><span class="ico">${ICON.deck}</span><div>${when(x)}<h3>${esc(x.title)}</h3>
      ${x.desc ? `<p>${esc(x.desc)}</p>` : ''}${meta([x.time, x.place, x.audience])}${tags(x)}<div class="acts">${a.join('')}</div></div></li>`;
  },
  tool(x){
    const a = [];
    if (x.href) a.push(`<a class="btn" href="${esc(href(x.href))}" target="_blank" rel="noopener">${esc(x.open || '도구 열기')} ${ICON.out}</a>`);
    a.push(...files(x));
    if (!a.length) a.push('<span class="btn ghost" aria-disabled="true">준비 중</span>');
    return `<li class="item" id="${esc(x.id || '')}"><span class="ico">${ICON.tool}</span><div>${x.version || x.date ? `<div class="when">${esc([x.version, x.date && fmt(x.date) + ' 갱신'].filter(Boolean).join(' · '))}</div>` : ''}<h3>${esc(x.title)}</h3>
      ${x.desc ? `<p>${esc(x.desc)}</p>` : ''}${meta([x.how])}${tags(x)}<div class="acts">${a.join('')}</div></div></li>`;
  }
};
let data = null, pick = '';
function render(){
  const items = data.items;
  let rows = items;
  if (page === 'deck') {
    const soon = items.filter(x => stateOf(x) && stateOf(x) !== 'done').sort((a, b) => ymd(a.date) - ymd(b.date));   // 가까운 강의부터
    const rest = items.filter(x => !soon.includes(x)).sort((a, b) => (b.date ? ymd(b.date) : 0) - (a.date ? ymd(a.date) : 0));   // 지난 강의는 최근부터
    const n = {'': items.length, soon: soon.length, done: rest.length};
    document.querySelectorAll('#seg button').forEach(b => { b.querySelector('em').textContent = n[b.dataset.s]; b.setAttribute('aria-pressed', b.dataset.s === pick); });
    $('#seg').hidden = !soon.length || !rest.length;
    rows = pick === 'soon' ? soon : pick === 'done' ? rest : soon.concat(rest);
  } else if (items.some(x => x.date)) {
    rows = items.slice().sort((a, b) => (b.date ? ymd(b.date) : 0) - (a.date ? ymd(a.date) : 0));   // 최근부터
  }
  $('#list').innerHTML = (rows.length ? rows.map(CARD[page]).join('') : `<li class="empty"><span class="ico">${ICON[page]}</span>${P.empty}</li>`);
}

$('#seg')?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pick = b.dataset.s; render(); });

fetch('data/' + P.data, {cache: 'no-cache'}).then(r => r.json()).then(d => {
  data = d; d.items = d.items || [];
  const n = d.items.length;
  $('#total').textContent = n ? n + '개' : '';
  if (page === 'deck' && n) {
    const k = d.items.filter(x => stateOf(x) === 'done').length, s = d.items.filter(x => stateOf(x) && stateOf(x) !== 'done').length;
    if (k || s) $('#summary').textContent = `강의 ${n}개` + (k ? ` · 완료 ${k}` : '') + (s ? ` · 예정 ${s}` : '');   // 날짜 없는 강의만이면 제목 옆 개수로 충분
  }
  if (d.updated) $('#stamp').textContent = ' · ' + fmt(d.updated).replace(/\(.\)$/, '') + ' 기준';
  render();
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}).catch(() => { $('#list').innerHTML = `<li class="empty">목록을 불러오지 못했습니다.</li>`; });
})();
