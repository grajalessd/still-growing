/* Still Growing: recorrido, gestos, recuerdos, stickers y cancion. Un solo motor. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mz = (a, b, t) => a + (b - a) * t;
const sm = (x, a, b) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const quieto = matchMedia('(prefers-reduced-motion:reduce)');

/* ---------- material ---------- */
const DIM = [[1320,1483],[919,1500],[880,769],[1320,980],[1320,949],[1320,946],[1320,958],[1144,1500],[1320,940],[1320,942],[1320,942],[1320,1203],[1194,1500],[1190,1500],[1237,1500],[1320,946],[1334,751],[1334,751],[1500,844],[1500,844],[1334,751],[1334,751],[750,1334],[1334,751],[844,1500],[844,1500],[1334,751],[1334,751],[1320,954],[756,1500],[1500,844]];
const VDIM = [[464,832],[576,1024],[464,832],[576,1024],[576,1024],[1024,576],[1024,576],[480,848],[480,848],[480,848],[576,1024]];
/* capitulos en el orden del recorrido: titulo, frase, recuerdos, stickers */
const CAPS = [
  ['Lake days', 'Cold water, warm sun, and you.', [28, 5, 25, 8], ['flotador', 'concha']],
  ['Passenger seat', 'My favorite place was always next to you.', [17, 'v5', 23, 'v6', 27, 29], ['camara', 'mariposa'], 'Thank you for every one of these, Britney.'],
  ['Castle nights', 'With you, I never had to outgrow the magic.', [0, 14, 24, 'v2', 19, 'v3'], ['castillo', 'calabaza']],
  ['In costume', 'Every version of us still matched.', [12, 'v0', 15, 30], ['cinta', 'estrella'], 'You make ordinary days worth keeping.'],
  ['Up too late', 'The nights I would live all over again.', [20, 'v7', 'v8', 2, 16, 4, 'v4', 22, 11, 26, 'v1'], ['pizza', 'oso']],
  ['Out in the world', 'Anywhere is good, as long as you’re in it.', [9, 10, 3, 6, 18], ['gafas', 'rosa'], 'I would choose you again, every single time.']];
const TODO = [7, 'v9', 28, 5, 25, 8, 17, 'v5', 23, 'v6', 27, 29, 0, 14, 24, 'v2', 19, 'v3', 13, 12, 'v0', 15, 30, 20, 'v7', 'v8', 2, 16, 4, 'v4', 22, 11, 26, 'v1', 9, 10, 3, 6, 18, 'v10', 1, 21];
const ALT = ['A giant smiling pumpkin','Standing in the snow','An instant photo with friends','At a concert','Friends with mugs','A boat on the lake','A selfie in the sun','Two little girls in costume','Friends at the lake','Hay and pumpkins','Hay and pumpkins, laughing','A mirror photo','Matching costumes','Britney in a green sweater','A castle lit up at night','Costumes in pink light','Pink light and flower crowns','In the car, leaning close','With friends among the trees','Breakfast with a famous mouse','Pizza night','Puppy filters','Dinner','Flower crowns in the car','Holding hands at the park','A drink by the water','Close together at night','Puppy filters in the car','Floating on the lake','An instant photo in the car','Dressed up at night'];
const VALT = ['Dancing in a turquoise costume','In a red sweater','Running through a stone hallway','A night out with a glowing light','In front of the mirror','Singing in the car','A drive together','Pre-game in the kitchen','In the kitchen','Hand up in class','Looking up at the trees'];
const DESEOS = [['Happiness.', 'The kind you don’t have to look for.'], ['Friendship.', 'Mine, for a start. Always.'], ['Love.', 'As much as you give.'], ['Peace.', 'On the ordinary days too.'], ['Money.', 'Enough to say yes.'], ['Health.', 'To be here for all of it.']];
/* seccion, nombre, x, y (0 a 1), giro, desde, hasta: solo adornan */
const vw0 = innerWidth < 900, bajo = vw0 && innerHeight < 700;
const PEGAS = [['seed','brote',.14,bajo?.04:.16,-12,.02,.24],['seed','mariposa',.74,.76,14,.02,.24],['seed','zorro',.10,bajo?.77:.70,-10,.02,.24],
  ['roots','hongo',.72,.13,10,.05,.24],['roots','oso',.10,.15,-8,.05,.24],['snow','pino',.12,.12,-6,.45,.57],['snow','copo',vw0?.70:.42,.14,12,.45,.57],
  ['snow','zapatillas',.70,.03,12,.7,.9],['snow','rosa',.09,.2,-10,.7,.9],['stars','estrella',vw0?.04:.40,bajo?.5:vw0?.58:.78,10,.08,.94]];

/* ---------- estado ---------- */
const S = {}; $$('.altura').forEach(e => S[e.id] = { e, p: 0 });
let ys = scrollY, vh = innerHeight, vw = innerWidth, pideC = 0, ant = 0, activo = false, esc = 1, lento = 9, T = 0, hay = false;
const m = { x: .5, y: .5, tx: .5, ty: .5, vx: 0, vy: 0 };
const st = { ang: 0, va: 0, giro: 0, vg: .35, B: 0, mece: 0, vm: 0 };
const sec = n => S[n].p;
function mideTodo() {
  vh = innerHeight; vw = innerWidth; const base = scrollY;
  for (const k in S) { const r = S[k].e.getBoundingClientRect(); S[k].t = r.top + base; S[k].h = r.height; }
  if (hay) { const c = $('#bosque'), d = Math.min(devicePixelRatio || 1, vw < 900 ? 1.6 : 1.4) * esc; Mundos.mide(Math.round(c.clientWidth * d), Math.round(c.clientHeight * d)); }
}

/* ---------- mundos segun la altura ---------- */
const ORDEN = ['copas', 'tierra', 'lluvia', 'nieve'];
function trae() {
  if (!hay) return; const ya = n => Mundos.carga(n).then(sigue).catch(() => {});
  ya('copas').then(() => { if (sec('seed') > .02 || T > 2.5) return ya('tierra'); });
  if (sec('seed') > .01) ya('tierra').then(() => sec('seed') > .4 && ya('lluvia'));
  if (sec('rain') > .5) ya('nieve');
  if (sec('roots') > .1) ya('lluvia');
}
function pintaMundos() {
  const g = { mx: m.x, my: m.y, vx: m.vx, vy: m.vy, T, B: st.B }, P = Mundos.pinta;
  const sd = sec('seed'), ro = sec('roots'), ri = sec('rings'), ra = sec('rain'), li = sec('light'), sn = sec('snow'), es = sec('stars'), fi = sec('end');
  const copas = (N, Z, A) => P('copas', g, { N, Z, A }), tierra = (E, G) => P('tierra', g, { E, G, PU: sm(sec('roots'), .3, .5) });
  const lluvia = v => P('lluvia', g, { NIVEL: 1.3, CAM: .28, SOL: 1, PEGA: 0, COPA: 0, ...v }), nieve = (F, A) => P('nieve', g, { F, A, ANG: st.ang, GIRO: st.giro });
  if (fi > 0) {
    if (fi < .24) { copas(1, 1.06, 1); if (fi > .1) nieve(0, sm(fi, .1, .24)); }
    else if (fi < .4) { nieve(0, 1); if (fi > .28) { lluvia({}); nieve(0, 1 - sm(fi, .28, .4)); } }
    else if (fi < .66) { const u = sm(fi, .4, .5); lluvia({ NIVEL: 1.15 - 1.3 * u, CAM: mz(.25, .88, sm(fi, .42, .66)) }); if (fi > .56) tierra(1.12 - 1.3 * sm(fi, .56, .66), 1); }
    else { lluvia({}); tierra(-.18 + 1.35 * sm(fi, .73, .83), 1); }
  } else if (es > 0) copas(1, 1.02 + es * .04, 1);
  else if (sn > .9) { nieve(2, 1); copas(1, 1.02, sm(sn, .9, 1)); }
  else if (sn > 0) nieve(sm(sn, .33, .44) + sm(sn, .58, .68), 1);
  else if (li > 0) { lluvia({}); if (li > .92) nieve(0, sm(li, .92, 1)); }
  else if (ra > 0) {
    const q = (ra - .30) / .70, entra = sm(q, .12, .36), sale = sm(q, .83, .95);
    lluvia({ NIVEL: q < .6 ? 1.14 - 1.3 * entra : -.16 + 1.32 * sale, SOL: q > .6 ? 1 : 0, CAM: .9 - .625 * sm(q, .22, .7), PEGA: q > .6 ? 1 - sm(q, .93, .995) : 1, COPA: sm(ra, .1, .24) * (1 - sm(ra, .37, .43)) });
  } else if (ri > 0) lluvia({ SOL: 1 - sm(ri, .6, .98) });
  else if (ro > .86) { lluvia({}); tierra(-.18 + 1.35 * sm(ro, .87, 1), 1); }
  else if (ro > 0) tierra(-.2, sm(ro, .05, .32));
  else { copas(.62, 1.12 - .1 * sd, 1); if (sd > .4) tierra(1.12 - 1.32 * sm(sd, .42, .97), 0); }
  const q = (ra - .30) / .70; sumerge((q > .25 && q < .89 && li <= 0) || (fi > .45 && fi < .75) || (sd > .75 && ro < .92));
}

/* ---------- textos ---------- */
const tiempos = $$('[data-de]').map(e => ({ e, s: e.closest('.altura').id, de: +e.dataset.de, a: e.dataset.a ? +e.dataset.a : 9, v: null }));
function textos() {
  for (const t of tiempos) { let v = sec(t.s) >= t.de && sec(t.s) <= t.a; if (v !== t.v) { t.v = v; t.e.classList.toggle('ve', v); const c = t.e.matches('.foto') && $('video', t.e); if (c) { c._ve = v; v && !quieto.matches && !visor.open ? c.play().catch(() => {}) : c.pause(); } } }
  const f = sec('end') > .8; if (f !== S.end._f) { S.end._f = f; S.end.e.classList.toggle('fin', f); }
  $('.muestra i').style.transform = `translateY(${(1 - cl(ys / (S.archive.t + S.archive.h - vh))) * $('.muestra').clientHeight}px)`;
}

/* ---------- recuerdos colgados entre los dos arboles ---------- */
const dato = id => { const v = typeof id === 'string', n = v ? +id.slice(1) : id, [w, h] = v ? VDIM[n] : DIM[n], b = v ? `assets/videos/v${n}` : `assets/fotos/f${n}`; return { id, v, n, w, h, r: w / h, alt: v ? VALT[n] + ', video' : ALT[n], s: b + '-s.webp', m: v ? b + '.webp' : b + '-m.webp', g: v ? b + '.mp4' : b + '.webp' }; };
const cine = new IntersectionObserver(L => L.forEach(({ target: v, isIntersecting: i }) => { if (i && !quieto.matches && !visor.open) v.play().catch(() => {}); else v.pause(); v._ve = i; }), { threshold: .15 });
/* todo video a la vista sigue desde donde iba: al cerrar el visor, al volver a la pestana o con el primer toque si el celular lo freno */
const revive = () => { if (!quieto.matches && !visor.open && !document.hidden) $$('main video').forEach(v => v._ve && v.paused && v.play().catch(() => {})); };
const mudo = (o, src) => { const v = document.createElement('video'); v.defaultMuted = true; Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', poster: src ? o.s : o.m, src: src || o.g, width: o.w, height: o.h }); v.tabIndex = -1; return v; };
const llega = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); llega.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
function pieza(o, ancho) {
  const b = document.createElement('button'); b.dataset.ver = o.id; b.setAttribute('aria-label', 'Open: ' + o.alt);
  if (o.v) { const v = mudo(o); b.append(v); b.classList.add('es-video'); cine.observe(v); }
  else { const i = new Image(o.w, o.h); i.loading = 'lazy'; i.decoding = 'async'; i.alt = o.alt; i.sizes = Math.round(ancho) + 'px'; i.srcset = `${o.m} ${Math.round(o.w * Math.min(1, 820 / Math.max(o.w, o.h)))}w,${o.g} ${o.w}w`; i.src = o.m; b.append(i); }
  return b;
}
function filas(L, W, H, g, tope, min = 0) { const R = []; let f = [], s = 0; const cierra = ult => { let h = (W - g * (f.length - 1)) / s; if (ult || h > tope) h = Math.min(h, ult ? H : tope); R.push({ f, h, w: s * h + g * (f.length - 1) }); f = []; s = 0; }; for (const o of L) { if (f.length && s * H > W * .4 && (W - g * f.length) / (s + o.r) < H * min) cierra(false); f.push(o); s += o.r; if (s * H + g * (f.length - 1) >= W * .92) cierra(false); } if (f.length) cierra(true); return R; }
const caps = $('#capitulos'), muro = $('#muro'); let colgados = [], cual = 'todo', anchoHecho = 0;
function cuelga() {
  colgados = []; const W = document.documentElement.clientWidth, mv = W < 900, lado = mv ? 22 : W * .08, util = W - lado * 2, H = mv ? Math.min(250, vh * .36) : Math.min(430, vh * .5), g = mv ? 16 : 44, sag = mv ? 24 : 62;
  caps.replaceChildren(...CAPS.map(([t, f, L, st2, carta], c) => {
    const a = document.createElement('article'); a.innerHTML = `<header class="sube"><h3>${t}</h3><p>${f}</p>${st2.map((s, i) => `<img class="adorno a${i}" src="assets/stickers/${s}.webp" width="256" height="256" alt="" loading="lazy">`).join('')}</header>`;
    filas(L.map(dato), util, H, g, mv ? vh * .5 : vh * .62, .74).forEach((R, k) => {
      const d = document.createElement('div'); d.className = 'cordel'; const y = x => 14 + 4 * sag * (x / W) * (1 - x / W); d.style.height = R.h + sag + (mv ? 46 : 90) + 'px';
      let luz = ''; const paso = mv ? 47 : 80; for (let x = paso * .6 + (k % 2) * 12; x < W; x += paso) luz += `<g style="--d:${-(x * 7 % 40) / 10}s"><circle class="halo" cx="${x.toFixed(0)}" cy="${(y(x) + 8).toFixed(1)}" r="17" fill="url(#luz)"/><circle cx="${x.toFixed(0)}" cy="${(y(x) + 8).toFixed(1)}" r="3.400"/></g>`;
      const p = `M-5 14Q${W / 2} ${14 + sag * 2} ${W + 5} 14`; d.innerHTML = `<svg width="${W}" height="${sag + 40}" aria-hidden="true"><defs><radialGradient id="luz"><stop offset="0" stop-color="#ffd98a"/><stop offset=".35" stop-color="#ffbe55" stop-opacity=".5"/><stop offset="1" stop-color="#ffb040" stop-opacity="0"/></radialGradient></defs><path d="${p}"/><path class="hebra" d="${p}"/>${luz}</svg>`;
      let x = (W - R.w) / 2; R.f.forEach((o, i) => { const w = o.r * R.h, b = pieza(o, w); b.className += ' cuelga'; b.style.cssText = `left:${x}px;top:${y(x + w / 2) + 3}px;width:${w}px;height:${R.h}px`; d.append(b); colgados.push({ b, d, g: ((c * 7 + k * 5 + i * 3) % 5 - 2) * .55, k: .8 + ((k + i) % 3) * .25 }); x += w + g; });
      a.append(d); mira.observe(d);
    });
    if (carta) a.insertAdjacentHTML('beforeend', `<p class="carta sube">${carta}</p>`); return a;
  }));
  pintaMuro(); $$('.sube').forEach(e => llega.observe(e)); anchoHecho = W;
}
const mira = new IntersectionObserver(L => L.forEach(e => { e.target._ve = e.isIntersecting; if (e.isIntersecting) e.target.classList.add('in'); }), { rootMargin: '10% 0px' });
function pintaMuro() {
  const W = muro.clientWidth, mv = W < 860, L = TODO.filter(i => cual === 'todo' || (typeof i === 'string') === (cual === 'video')).map(dato);
  muro.replaceChildren(...filas(L, W, mv ? 150 : 270, mv ? 5 : 9, mv ? 330 : 420).map(R => { const d = document.createElement('div'); d.className = 'fila'; R.f.forEach(o => { const b = pieza(o, o.r * R.h); b.style.width = o.r * R.h + 'px'; b.style.height = R.h + 'px'; d.append(b); }); llega.observe(d); return d; }));
}
$$('[data-cual]').forEach(b => b.onclick = () => { cual = b.dataset.cual; $$('[data-cual]').forEach(x => x.setAttribute('aria-pressed', x === b)); muro.style.opacity = 0; setTimeout(() => { pintaMuro(); mideTodo(); muro.style.opacity = 1; }, 380); });

/* ---------- el corazon: los 42 juntos ---------- */
const cora = $('#corazon');
{ const M = ['XXX..XXX', 'XXXXXXXX', 'XXXXXXXX', 'XXXXXXXX', '.XXXXXX.', '..XXXX..', '...XX...'], C = []; M.forEach((f, y) => [...f].forEach((q, x) => q === 'X' && C.push([x, y])));
  const orden = TODO.map((id, i) => [id, (i * 17) % 42]).sort((a, b) => a[1] - b[1]).map(a => a[0]); const k7 = orden.indexOf(7), med = C.findIndex(c => c[0] === 3 && c[1] === 3); [orden[k7], orden[med]] = [orden[med], orden[k7]];
  cora.innerHTML = C.map(([x, y], i) => { const o = dato(orden[i]), dy = [.42, .06, .12, .3, .3, .12, .06, .42][x] * (y < 2 ? 1 - y * .5 : 0), e = [Math.sqrt(1.18 * o.r)], a = (i * 137) % 360 * Math.PI / 180;
    return `<button data-ver="${o.id}" aria-label="Open: ${o.alt}" style="left:${(x + .5) / 8 * 100}%;top:${(y + .5 + dy) / 7.200 * 100}%;width:${e[0] / 8 * 100}%;aspect-ratio:${o.w}/${o.h};--x:${(Math.cos(a) * 60).toFixed(0)}vw;--y:${(Math.sin(a) * 50).toFixed(0)}vh;--g:${(i * 5) % 9 - 4}deg;--t:${(i * 11 % 42) * 28}ms"><img src="${o.s}" width="${o.w}" height="${o.h}" alt="" loading="lazy"></button>`; }).join('');
  $$('button', cora).forEach(b => { const o = dato(TODO.find(x => String(x) === b.dataset.ver)); if (o.v) b.replaceChildren(mudo(o, o.g.replace('.mp4', '-s.mp4'))); });
  new IntersectionObserver(L => L.forEach(e => cora.classList.toggle('in', e.isIntersecting || e.boundingClientRect.top < 0)), { threshold: .3 }).observe(cora); }

/* ---------- ver en grande ---------- */
const visor = $('#visor'), carril = $('.carril', visor); let cualV = -1;
carril.innerHTML = TODO.map(dato).map(o => `<figure>${o.v ? `<video data-src="${o.g}" poster="${o.m}" width="${o.w}" height="${o.h}" controls loop playsinline preload="none" aria-label="${o.alt}"></video>` : `<img data-src="${o.g}" width="${o.w}" height="${o.h}" alt="${o.alt}">`}</figure>`).join('');
const hojas = [...carril.children]; hojas.forEach(h => { const v = $('video', h); if (v) v.onplay = v.onpause = v.onvolumechange = turno; });
const trae1 = i => { const e = hojas[i] && hojas[i].firstChild; if (e && !e.src) e.src = e.dataset.src; };
function enVisor(i, desde) {
  if (i === cualV) return; const a = hojas[cualV] && $('video', hojas[cualV]); a && a.pause(); cualV = i; [i, i + 1, i - 1].forEach(trae1);
  const o = dato(TODO[i]), v = $('video', hojas[i]); if (v) { if (desde) { const t = desde; v.readyState ? v.currentTime = t : v.addEventListener('loadedmetadata', () => { v.currentTime = t; }, { once: true }); } v.play().catch(() => { if (visor.open && cualV === i) { v.muted = true; v.play().catch(() => {}); } }); } $('.cuenta', visor).textContent = `${i + 1} of ${TODO.length}`;
  const g = $('.guarda', visor); g.href = o.g; g.download = `us-${String(i + 1).padStart(2, '0')}.${o.v ? 'mp4' : 'webp'}`; $('[data-paso="-1"]', visor).disabled = !i; $('[data-paso="1"]', visor).disabled = i === TODO.length - 1;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-ver]'); if (!b) return; const k = b.dataset.ver, i = TODO.findIndex(x => String(x) === k); const suyo = b.matches('video') ? b : $('video', b); $$('main video').forEach(v => v.pause()); cualV = -1; visor.showModal(); carril.scrollTo({ left: i * carril.clientWidth, behavior: 'instant' }); enVisor(i, suyo && suyo.currentTime); carril.focus({ preventScroll: true }); });
let tv = 0; carril.addEventListener('scroll', () => { clearTimeout(tv); tv = setTimeout(() => visor.open && enVisor(Math.round(carril.scrollLeft / carril.clientWidth)), 90); }, { passive: true });
const paso = d => carril.scrollTo({ left: cl(cualV + d, 0, TODO.length - 1) * carril.clientWidth, behavior: quieto.matches ? 'instant' : 'smooth' });
$$('[data-paso]', visor).forEach(b => b.onclick = () => paso(+b.dataset.paso));
visor.addEventListener('keydown', e => { if (e.target.matches('video')) return; if (e.key === 'ArrowRight') { e.preventDefault(); paso(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); paso(-1); } });
$('.cierra', visor).onclick = () => visor.close();
visor.addEventListener('close', () => { hojas.forEach(h => { const v = $('video', h); v && v.pause(); }); revive(); turno(); });

/* ---------- deseos: se encienden al bajar ---------- */
const con = $('#constela'), PT = [[27, 14], [8, 52], [50, 52], [73, 8], [92, 52], [50, 88]], LN = [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [2, 4]];
$('svg', con).innerHTML = LN.map(([a, b]) => `<path d="M${PT[a]}L${PT[b]}"/>`).join('') + '<path d="M28 52C28 70 40 76 50 88"/><path d="M72 52C72 70 60 76 50 88"/>';
con.insertAdjacentHTML('beforeend', PT.map(([x, y], i) => `<i class="estrella" style="left:${x}%;top:${y}%;--d:${-i * .7}s"></i>`).join(''));
$('#deseos').innerHTML = DESEOS.map(d => `<p><b>${d[0]}</b><span>${d[1]}</span></p>`).join('');
const rayas = $$('path', con), soles = $$('.estrella', con), dichos = $$('#deseos p'); let dv = -2;
function deseos() { const p = sec('stars'), n = p < .1 ? -1 : Math.min(5, Math.floor((p - .1) / .135)); if (n === dv) return; dv = n; soles.forEach((s, i) => s.classList.toggle('ve', i <= n)); dichos.forEach((d, i) => d.classList.toggle('ve', i === n)); rayas.forEach((r, k) => r.classList.toggle('ve', k > 5 ? n === 5 : n >= Math.max(...LN[k]))); }

/* ---------- stickers que adornan ---------- */
const pegas = PEGAS.map(([s, n, x, y, r, de, a], i) => { const b = document.createElement('i'); b.className = 'pega'; b.innerHTML = `<img src="assets/stickers/${n}.webp" width="256" height="256" alt="" style="--d:${-i * 1.300}s">`; b.style.cssText = `left:${x * 100}%;top:${y * 100}%;rotate:${r}deg`; $('#pegados').append(b); return { b, s, de, a, v: false }; });
let donde = '';
function verPegas() { for (const o of pegas) { const v = sec(o.s) >= o.de && sec(o.s) <= o.a; if (v !== o.v) { o.v = v; o.b.classList.toggle('ve', v); } } }

/* ---------- mapa ---------- */
const mapa = $('#mapa'); $('#alturas').innerHTML = $$('[data-nombre]').map(e => `<li><button data-va="${e.id}">${e.dataset.nombre}</button></li>`).join('');
const LLEGA = { roots: .06, rings: 0, rain: .05, light: .06, snow: .07, stars: .12, archive: 0 };
$('.muestra').onclick = () => { $$('[data-va]').forEach(b => { const p = sec(b.dataset.va); b.classList.toggle('aqui', p > 0 && p < 1); }); mapa.showModal(); };
$('.cierra', mapa).onclick = () => mapa.close(); mapa.addEventListener('click', e => { const b = e.target.closest('[data-va]'); if (!b) return; mapa.close(); salta(b.dataset.va); });
function salta(k) { const s = S[k]; scrollTo(0, s.t + (s.e.matches('.corrido') ? vh : (s.h - vh) * LLEGA[k])); ys = scrollY - Math.sign(scrollY - ys) * Math.min(Math.abs(scrollY - ys), vh); }
$('#irArchivo').onclick = () => salta('archive');

/* ---------- cancion ---------- */
/* 'quiere' es lo que ella pidio; mientras suena un video la cancion espera en pausa y luego sigue desde donde iba */
let ac, fil, vol, hundido = false, quiere = false, reloj = 0; const au = $('#home'), bt = $('.cancion'), pl = window.PULSO || '', MUDOS = ['v1'];
function sumerge(si) { if (si === hundido) return; hundido = si; if (fil) fil.frequency.setTargetAtTime(si ? 560 : 19000, ac.currentTime, si ? .5 : .18); }
const conVoz = () => visor.open && hojas.some((h, i) => { const v = $('video', h); return v && !v.paused && !v.muted && v.volume > 0 && !MUDOS.includes(TODO[i]); });
function turno() { clearTimeout(reloj); if (ac) reloj = setTimeout(ajusta, conVoz() ? 0 : 220); }
function ajusta() {
  clearTimeout(reloj); if (!ac) return;
  if (quiere && !conVoz()) {
    if (ac.state !== 'running') ac.resume();
    const sube = () => vol.gain.setTargetAtTime(.85, ac.currentTime, .5);
    if (au.paused) au.play().then(() => quiere && !conVoz() ? sube() : ajusta()).catch(() => {}); else sube();
  } else if (!au.paused) { vol.gain.setTargetAtTime(0, ac.currentTime, .12); reloj = setTimeout(() => (!quiere || conVoz()) ? au.pause() : ajusta(), 500); }
}
function suena(on) {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); fil = ac.createBiquadFilter(); vol = ac.createGain(); fil.type = 'lowpass'; fil.frequency.value = hundido ? 560 : 19000; vol.gain.value = 0; ac.createMediaElementSource(au).connect(fil).connect(vol).connect(ac.destination); }
  quiere = on; bt.setAttribute('aria-pressed', on); $('span', bt).textContent = on ? 'Pause' : 'Play our song'; ajusta();
}
bt.onclick = () => suena(!quiere);
/* si el celular freno un video o la cancion, el siguiente toque o volver a la pestana los retoma */
addEventListener('click', () => { revive(); if (quiere && au.paused) turno(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { revive(); turno(); } });

/* ---------- entrada, respuesta ---------- */
let viaje = 0;
function viaja(a, s) { cancelAnimationFrame(viaje); if (quieto.matches) return scrollTo(0, a); const b = scrollY, t0 = performance.now(); const f = t => { const k = cl((t - t0) / (s * 1000)); scrollTo(0, mz(b, a, k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k))); if (k < 1) viaje = requestAnimationFrame(f); }; viaje = requestAnimationFrame(f); }
for (const n of ['wheel', 'touchstart', 'keydown']) addEventListener(n, () => cancelAnimationFrame(viaje), { passive: true });
const empieza = () => viaja(S.roots.t + (S.roots.h - vh) * .06, 5.5);
$('#con').onclick = () => { suena(true); empieza(); };
$('#otra').onclick = () => { scrollTo(0, 0); ys = Math.min(ys, vh * 2); };

/* ---------- motor ---------- */
function cuadro(t) {
  pideC = 0; const real = t - ant, dt = cl(real / 1000, .001, .04); ant = t; const q = quieto.matches; if (!q) T += dt;
  const o = scrollY; ys += (o - ys) * (q ? 1 : 1 - Math.exp(-dt * 6)); if (Math.abs(o - ys) < .3) ys = o;
  for (const k in S) { const s = S[k]; s.p = cl((ys - s.t) / (s.h - vh)); }
  const ax = m.x, ay = m.y, k = 1 - Math.exp(-dt * 7), kv = 1 - Math.exp(-dt * 3.2); m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k; m.vx += (cl((m.x - ax) / dt, -1.6, 1.6) - m.vx) * kv; m.vy += (cl((m.y - ay) / dt, -1.6, 1.6) - m.vy) * kv;
  st.va += (-st.ang * 14 - st.va * 1.1) * dt + (q ? 0 : Math.sin(T * 1.1) * .06 * dt); st.ang = cl(st.ang + st.va * dt * .35, -.16, .16); st.giro += st.vg * dt;
  /* las fotos se mecen con el scroll y con la brisa */
  st.vm += (cl((o - ys) / vh, -1, 1) * 16 - st.mece * 26 - st.vm * 3.2) * dt; st.mece += st.vm * dt;
  if (!q && sec('rings') > 0 && sec('rings') < 1) { for (const c of colgados) if (c.d._ve) c.b.style.transform = `rotate(${(c.g + (st.mece * 5 + Math.sin(T * .9 + c.k * 9) * .5) * c.k).toFixed(3)}deg)`; $('.rueda').style.transform = `rotate(${(ys - S.rings.t) * .05}deg)`; }
  const b = au.paused ? 0 : (pl.charCodeAt(Math.floor(au.currentTime * 10)) - 48) / 40 || 0; st.B += (b - st.B) * (1 - Math.exp(-dt * 6));
  if (hay) pintaMundos(); textos(); deseos(); verPegas(); const en = scrollY < vh * .5 ? 'inicio' : scrollY > S.archive.t + vh * .5 ? 'en-archivo corre' : scrollY > S.rings.t + vh * .5 && scrollY < S.rain.t - vh * .5 ? 'corre' : ''; if (en !== donde) { donde = en; document.body.className = en; } trae();
  lento = lento * .95 + (real < 200 ? real : 16) * .05; if (hay && lento > 24 && esc > .5 && T > 3) { esc *= .82; lento = 14; mideTodo(); }
  if (!q || ys !== o) sigue();
}
const sigue = () => { if (!pideC && !document.hidden) pideC = requestAnimationFrame(cuadro); };
addEventListener('pointermove', e => { m.tx = e.clientX / vw; m.ty = e.clientY / vh; }, { passive: true });
addEventListener('touchmove', e => { const t = e.touches[0]; m.tx = t.clientX / vw; m.ty = t.clientY / vh; }, { passive: true });
addEventListener('scroll', sigue, { passive: true }); addEventListener('click', sigue); quieto.addEventListener('change', sigue);
document.addEventListener('visibilitychange', () => { ant = performance.now(); sigue(); });
let an = vw; addEventListener('resize', () => { if (innerWidth === an && Math.abs(innerHeight - vh) < 130 && 'ontouchstart' in window) return; an = innerWidth; vh = innerHeight; if (document.documentElement.clientWidth !== anchoHecho) { cine.disconnect(); cuelga(); $$('video', cora).forEach(v => cine.observe(v)); } mideTodo(); if (visor.open) carril.scrollTo({ left: cualV * carril.clientWidth, behavior: 'instant' }); sigue(); });

/* ---------- arranque: la semilla ---------- */
const forma = t => 1 + .035 * Math.sin(2 * t + .6) + .022 * Math.sin(3 * t + 2.1) + .012 * Math.sin(5 * t + .9) + .006 * Math.sin(9 * t + 4);
const anillo = (q, R) => { let d = ''; for (let i = 0; i <= 90; i++) { const t = i / 90 * Math.PI * 2, r = q * R * forma(t); d += (i ? 'L' : 'M') + (r * Math.cos(t)).toFixed(1) + ' ' + (r * Math.sin(t)).toFixed(1); } return d + 'Z'; };

const sem = $('#semilla'); $('svg', sem).innerHTML = [6, 17, 29, 42, 56, 71, 86].map((r, i) => `<path pathLength="1" style="--i:${i}" d="${anillo(1, r)}"/>`).join('');
hay = !!window.Mundos && Mundos.abre($('#bosque')); if (!hay) document.documentElement.classList.add('sin-gl');
cuelga(); $$('video', cora).forEach(v => cine.observe(v)); mideTodo(); new ResizeObserver(() => { mideTodo(); sigue(); }).observe($('main')); ys = scrollY; ant = performance.now(); sigue();
const minimo = new Promise(r => setTimeout(r, 1450)), tope = new Promise(r => setTimeout(r, 5000));
Promise.all([minimo, Promise.race([tope, hay ? Mundos.carga('copas').catch(() => { document.documentElement.classList.add('sin-gl'); }) : 0])]).then(() => sem.classList.add('abre'));
if (location.search.includes('dev')) window.__s = { st, S, sec, va: (n, p) => { scrollTo(0, S[n].t + (S[n].h - vh) * p); ys = scrollY; sigue(); } };
})();
