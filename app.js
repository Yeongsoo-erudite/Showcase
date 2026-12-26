const $ = id => document.getElementById(id), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const code = w => `https://github.com/${OWNER}/${w.repo}` + (w.path ? `/tree/main/${w.path}` : '');
const shot = w => `assets/shots/${w.shot}.webp`;
const day = iso => new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', timeZone: 'Asia/Seoul' }).format(new Date(iso));
const fullDay = iso => new Intl.DateTimeFormat('ko-KR', { dateStyle: 'long', timeZone: 'Asia/Seoul' }).format(new Date(iso));

/* 첫 화면: 제목을 고르면 창과 배경색이 함께 바뀐다 */
const links = WORKS.map((w, i) => {
  const a = el('a', { href: w.url, textContent: w.short });
  a.dataset.work = '';
  let wasCurrent = true;
  a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && show(i));
  a.addEventListener('pointerdown', () => { wasCurrent = current === i; });
  a.addEventListener('focus', () => a.matches(':focus-visible') && show(i));
  // 터치에서는 첫 번째로 누르면 고르고, 이미 고른 것을 다시 누르면 연다
  a.addEventListener('click', e => { if (!wasCurrent) { e.preventDefault(); show(i); } wasCurrent = true; });
  $('titles').append(el('li', {}, a));
  return a;
});
root.style.setProperty('--n', WORKS.length); // 작품이 늘면 제목이 한 화면에 들어오게 작아진다
let current = -1;
function show(i) {
  if (i === current) return;
  const w = WORKS[i], first = current < 0;
  current = i;
  links.forEach((a, n) => n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  root.style.setProperty('--field', w.field); root.style.setProperty('--ink', w.ink);
  document.querySelector('meta[name=theme-color]').content = w.field;
  $('line').textContent = w.line;
  $('open').href = $('open-shot').href = w.url;
  $('open').setAttribute('aria-label', `${w.title} 열기`);
  $('still').src = shot(w);
  if (!first) glass.to(i);
}

/* 픽셀 전환: 화면이 굵은 픽셀로 뭉개졌다가 다음 작품으로 다시 맺힌다 */
const glass = (() => {
  const cv = $('glass'), gl = cv.getContext('webgl', { alpha: false, antialias: false });
  const off = { ok: false, to() {}, load() {} };
  if (!gl) return off;
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const p = gl.createProgram();
  gl.attachShader(p, make(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0,1);}'));
  gl.attachShader(p, make(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D A,B;uniform float t;
    float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){
      float k=1.-abs(t*2.-1.);
      float size=exp2(floor(k*6.5));              // 1, 2, 4 … 64픽셀
      vec2 res=vec2(1280.,800.),cell=floor(v*res/size),uv=(cell+.5)*size/res;
      if(size<1.5)uv=v;
      float gate=smoothstep(.3,.7,t);
      float pick=step(rnd(floor(v*res/64.))*.98+.01,gate);
      gl_FragColor=mix(texture2D(A,uv),texture2D(B,uv),pick);
    }`));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return off;
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(p, n), T = u('t');
  gl.uniform1i(u('A'), 0); gl.uniform1i(u('B'), 1);
  const tex = [];
  const load = i => new Promise(done => {
    if (tex[i]) return done();
    const im = new Image();
    im.onload = () => {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      for (const [k, x] of [['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[x]);
      tex[i] = t; done();
    };
    im.onerror = done; im.src = shot(WORKS[i]);
  });
  let shown = 0, run = 0, lost = false;
  cv.addEventListener('webglcontextlost', () => { lost = true; cv.style.visibility = 'hidden'; });
  return {
    ok: true, load,
    async to(i) {
      const me = ++run;
      if (calm.matches || lost) { shown = i; cv.style.visibility = 'hidden'; return; }
      await Promise.all([load(shown), load(i)]);
      if (me !== run) return;
      if (!tex[shown] || !tex[i]) { shown = i; cv.style.visibility = 'hidden'; return; }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[shown]);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[i]);
      const t0 = performance.now(), ms = 620;
      const draw = now => {
        if (me !== run || lost) return;
        const t = Math.min(1, Math.max(0, (now - t0) / ms));
        gl.uniform1f(T, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); cv.style.visibility = 'visible';
        if (t > .5) shown = i;
        if (t < 1) requestAnimationFrame(draw); else cv.style.visibility = 'hidden';
      };
      requestAnimationFrame(draw);
    },
  };
})();

show(0);
addEventListener('load', () => WORKS.forEach((_, i) => glass.load(i)));

/* 전체 목록 */
const morph = change => document.startViewTransition && !calm.matches ? document.startViewTransition(change) : (change(), null);
function card(w, i) {
  const pic = el('a', { className: 'shot', href: w.url, tabIndex: -1 });
  pic.setAttribute('aria-hidden', 'true'); pic.dataset.work = '';
  pic.append(w.shot ? el('img', { src: shot(w), alt: '', width: 1280, height: 800, loading: 'lazy' }) : el('b', { textContent: w.title }));
  const name = el('a', { href: w.url, textContent: w.title }), go = el('a', { href: w.url, textContent: '열기' });
  name.dataset.work = go.dataset.work = '';
  go.setAttribute('aria-label', `${w.title} 열기`);
  const row = el('div', { className: 'links' }, go);
  if (w.more) { const b = el('button', { type: 'button', textContent: '자세히' }); b.setAttribute('aria-label', `${w.title} 자세히`); b.onclick = () => openDetail(w, li); row.append(b); }
  else row.append(el('a', { href: code(w), textContent: '코드 보기' }));
  const time = el('time', { dateTime: w.updated, textContent: `${day(w.updated)} 수정` });
  row.append(time);
  const li = el('li', { className: 'card' }, el('div', { className: 'inner' }, pic, el('div', { className: 'txt' }, el('h3', {}, name), el('p', { textContent: w.line }), row)));
  li.style.setProperty('--c', w.field); li.style.setProperty('--i', w.ink); li.style.viewTransitionName = 'card-' + i;
  li.dataset.kind = w.kind; w.time = time;
  return li;
}
WORKS.forEach((w, i) => $('grid').append(card(w, i)));

[['all', '전체'], ['game', '게임'], ['tool', '도구'], ['info', '지도와 통계']].forEach(([k, name], n) => {
  const b = el('button', { type: 'button', textContent: name });
  b.setAttribute('aria-pressed', n === 0);
  b.onclick = () => {
    for (const x of $('filters').children) x.setAttribute('aria-pressed', x === b);
    morph(() => { for (const c of $('grid').children) c.hidden = k !== 'all' && c.dataset.kind !== k; });
  };
  $('filters').append(b);
});

/* 상세 창: 카드 그림이 창 그림으로 자라난다 */
const dlg = $('detail'); let from = null;
function openDetail(w, li) {
  from = li;
  const img = li.querySelector('img');
  $('d-shot').src = shot(w); $('d-title').textContent = w.title; $('d-line').textContent = w.line;
  $('d-more').replaceChildren(...w.more.map(t => el('li', { textContent: t })));
  $('d-type').textContent = w.type; $('d-made').textContent = w.made; $('d-date').textContent = fullDay(w.updated);
  $('d-open').href = w.url; $('d-code').href = code(w);
  dlg.style.setProperty('--c', w.field); dlg.style.setProperty('--i', w.ink);
  img.style.viewTransitionName = 'shot';
  const vt = morph(() => { img.style.viewTransitionName = ''; $('d-shot').style.viewTransitionName = 'shot'; dlg.showModal(); dlg.scrollTop = 0; });
  if (!vt) img.style.viewTransitionName = '';
}
function closeDetail() {
  const img = from?.querySelector('img');
  const vt = morph(() => { $('d-shot').style.viewTransitionName = ''; if (img) img.style.viewTransitionName = 'shot'; dlg.close(); });
  const tidy = () => { if (img) img.style.viewTransitionName = ''; };
  vt ? vt.finished.then(tidy, tidy) : tidy();
}
$('d-close').onclick = closeDetail;
dlg.addEventListener('cancel', e => { e.preventDefault(); closeDetail(); });
dlg.addEventListener('click', e => { if (e.target === dlg) closeDetail(); });

/* 밝기 선택 기억 */
try { const t = localStorage.getItem('showcase-theme'); if (t) document.querySelector(`#theme [value="${CSS.escape(t)}"]`).checked = true; } catch {}
$('theme').addEventListener('change', e => { try { localStorage.setItem('showcase-theme', e.target.value); } catch {} });

/* 이 브라우저가 실제로 지원하는지 확인해 표시 */
const css = (...a) => CSS.supports(...a);
[
  ['WebGL 셰이더', '첫 화면의 그림이 픽셀로 뭉개졌다가 다음 작품으로 맺힙니다.', glass.ok],
  ['뷰 전환', '종류를 고르거나 ‘자세히’를 누르면 카드가 새 자리로 이어서 움직입니다.', !!document.startViewTransition],
  ['스크롤 연동 애니메이션', '위쪽 진행 막대와 카드 그림이 스크롤한 만큼 움직입니다.', css('animation-timeline', 'view()')],
  ['등록한 색 변수', '작품을 바꾸면 배경색이 중간색을 거쳐 이어집니다.', 'registerProperty' in CSS],
  ['OKLCH 색 섞기', '페이지 바탕에 지금 고른 작품의 색이 옅게 섞입니다.', css('color', 'color-mix(in oklch, red, blue)')],
  ['밝기별 색 한 줄 지정', '밝은 화면과 어두운 화면의 색을 한곳에서 정합니다.', css('color', 'light-dark(red, blue)')],
  ['컨테이너 쿼리', '첫 화면의 제목과 설명이 화면이 아닌 자기 칸의 너비에 맞춰 커지고 접힙니다.', css('container-type', 'inline-size')],
  ['서브그리드', '옆 카드와 제목 줄, 링크 줄의 높이가 맞습니다.', css('grid-template-rows', 'subgrid')],
  ['팝오버와 앵커 위치', '밝기 선택 창이 단추 바로 아래에 붙어 열립니다.', 'popover' in HTMLElement.prototype && css('position-area', 'bottom')],
  ['미리 받기 규칙', '링크에 마우스를 올리면 그 페이지를 먼저 받아 둡니다.', !!HTMLScriptElement.supports?.('speculationrules')],
].forEach(([name, what, on]) => $('tech').append(el('li', {}, el('b', { textContent: name }), el('span', { textContent: what }), el('i', { className: on ? 'on' : '', textContent: on ? '작동 중' : '미지원' }))));

/* GitHub에서 수정일을 새로 받고, 새로 공개한 페이지가 있으면 목록 끝에 붙인다. 실패하면 적어 둔 값 그대로 둔다 */
(async () => {
  let repos;
  try { const c = JSON.parse(sessionStorage.getItem('showcase-repos')); if (c && Date.now() - c.at < 6e5) repos = c.repos; } catch {}
  if (!repos) {
    const r = await fetch(`https://api.github.com/users/${OWNER}/repos?per_page=100&sort=pushed`);
    if (!r.ok) return;
    repos = (await r.json()).map(({ name, description, pushed_at, has_pages, fork }) => ({ name, description, pushed_at, has_pages, fork }));
    try { sessionStorage.setItem('showcase-repos', JSON.stringify({ at: Date.now(), repos })); } catch {}
  }
  for (const w of WORKS) {
    const r = repos.find(r => r.name === w.repo);
    if (r) { w.updated = r.pushed_at; w.time.dateTime = r.pushed_at; w.time.textContent = `${day(r.pushed_at)} 수정`; }
  }
  const known = new Set([...WORKS.map(w => w.repo), 'Showcase']);
  repos.filter(r => r.has_pages && !r.fork && !known.has(r.name)).forEach((r, n) => {
    const { field, ink } = WORKS[n % WORKS.length];
    $('grid').append(card({ repo: r.name, title: r.name, line: r.description || '새로 공개한 작품입니다.', url: `${SITE}${r.name}/`, updated: r.pushed_at, field, ink, kind: 'new' }, 'new-' + n));
  });
})().catch(() => {});
