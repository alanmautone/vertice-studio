/* Vértice Studio · sitio
   Película: secuencia prerenderizada en Blender que avanza con el scroll (no lo secuestra: solo lo sigue).
   Nunca mezcla cuadros no consecutivos: dibuja siempre un cuadro entero, el más cercano ya cargado. */

const BASE = import.meta.env.BASE_URL;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };

/* ---------------- película ---------------- */
function film(root: HTMLElement) {
  const N = Number(root.dataset.frames) || 1;
  const canvas = root.querySelector<HTMLCanvasElement>('.film-canvas')!;
  const ctx = canvas.getContext('2d', { alpha: false })!;
  const chapters = [...root.querySelectorAll<HTMLElement>('.ch')].map((el) => ({ el, from: +el.dataset.from!, to: +el.dataset.to! }));
  const index = [...root.querySelectorAll<HTMLAnchorElement>('.film-index a')];
  const marks = index.map((a) => +a.dataset.go!);
  const mobile = () => innerWidth <= 760;
  let set = mobile() ? 'm' : 'd';
  let frames: (HTMLImageElement | null)[] = new Array(N).fill(null);
  let fails = new Map<number, number>();
  let gen = 0;

  /* carga progresiva: primero 1 de cada 32 cuadros, después 16, 8, 4, 2 y todos */
  function load() {
    const my = ++gen;
    frames = new Array(N).fill(null);
    fails = new Map();
    const order: number[] = [];
    const seen = new Set<number>();
    for (const s of [32, 16, 8, 4, 2, 1]) for (let i = 0; i < N; i += s) if (!seen.has(i)) { seen.add(i); order.push(i); }
    if (!seen.has(N - 1)) order.push(N - 1);
    let next = 0;
    const one = (): Promise<void> | void => {
      if (my !== gen || next >= order.length) return;
      const i = order[next++];
      const img = new Image();
      img.decoding = 'async';
      img.src = `${BASE}film/${set}/f_${String(i).padStart(4, '0')}.webp`;
      return img.decode().then(() => { if (my === gen) { frames[i] = img; dirty = true; } })
        .catch(() => { fails.set(i, (fails.get(i) || 0) + 1); })
        .then(one);
    };
    for (let k = 0; k < 6; k++) one();
  }
  /* los cuadros que fallaron se vuelven a pedir (por ejemplo, mientras la película todavía se renderiza) */
  setInterval(() => {
    if (!fails.size) return;
    const my = gen;
    [...fails.entries()].filter(([, n]) => n < 40).slice(0, 12).forEach(([i]) => {
      const img = new Image();
      img.src = `${BASE}film/${set}/f_${String(i).padStart(4, '0')}.webp`;
      img.decode().then(() => { if (my === gen) { frames[i] = img; fails.delete(i); dirty = true; } }).catch(() => fails.set(i, (fails.get(i) || 0) + 1));
    });
  }, 5000);

  const nearest = (f: number) => {
    for (let d = 0; d < N; d++) {
      if (f - d >= 0 && frames[f - d]) return f - d;
      if (f + d < N && frames[f + d]) return f + d;
    }
    return -1;
  };

  let cur = 0, target = 0, drawn = -1, dirty = true, cw = 0, ch = 0;
  function size() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cw = Math.round(r.width * dpr); ch = Math.round(r.height * dpr);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; dirty = true; }
    const s = mobile() ? 'm' : 'd';
    if (s !== set) { set = s; load(); }
  }
  function draw(i: number) {
    const img = frames[i]!;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    // cubre el recuadro; en el celular el recorte se corre a la derecha, donde está la laptop
    const k = Math.max(cw / iw, ch / ih);
    const w = iw * k, h = ih * k, fx = mobile() ? 1 : 0.5; // en celular: el recuadro muestra del 27 % al 100 % del ancho, donde están la laptop y el teléfono
    ctx.fillStyle = '#050607';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, (cw - w) * fx, (ch - h) / 2, w, h);
    drawn = i;
    if (!root.classList.contains('ready')) root.classList.add('ready');
  }
  const stage = root.querySelector<HTMLElement>('.film-stage')!;
  const top = () => parseFloat(getComputedStyle(stage).top) || 0;
  const span = () => root.offsetHeight - stage.offsetHeight;
  function progress() {
    const total = span();
    return total > 0 ? clamp((top() - root.getBoundingClientRect().top) / total) : 0;
  }
  function copy(f: number) {
    for (const c of chapters) {
      const a = c.from <= 0 ? 1 : smooth((f - (c.from - 10)) / 14);
      const b = c.to >= N ? 1 : 1 - smooth((f - (c.to - 8)) / 12);
      const o = a * b;
      const y = (1 - a) * 26 - (1 - b) * 26;
      c.el.style.opacity = o.toFixed(3);
      c.el.style.setProperty('--y', y.toFixed(1) + 'px');
      c.el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      c.el.toggleAttribute('inert', o < 0.5);
    }
    index.forEach((a, i) => {
      const s = marks[i], e = i + 1 < marks.length ? marks[i + 1] : N - 1;
      const on = f >= (i === 0 ? -1 : s - 20) && (i + 1 >= marks.length || f < e - 20);
      a.classList.toggle('on', on);
      a.style.setProperty('--f', clamp((f - (i === 0 ? 0 : s - 20)) / Math.max(1, e - 20 - (i === 0 ? 0 : s - 20))).toFixed(3));
    });
    root.classList.toggle('moved', f > 3);
  }
  function tick() {
    target = progress() * (N - 1);
    cur = reduce ? target : cur + (target - cur) * 0.2;
    if (Math.abs(target - cur) < 0.02) cur = target;
    const want = Math.round(cur);
    const i = nearest(want);
    if (i >= 0 && (i !== drawn || dirty)) { draw(i); dirty = false; }
    copy(cur);
    requestAnimationFrame(tick);
  }
  index.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    scrollTo({ top: root.offsetTop - top() + (+a.dataset.go! / (N - 1)) * span(), behavior: reduce ? 'auto' : 'smooth' });
  }));
  addEventListener('resize', size);
  size();
  load();
  requestAnimationFrame(tick);
}

/* ---------------- barra: transparente sobre la película, sólida después ---------------- */
function bar() {
  const el = document.querySelector<HTMLElement>('[data-bar]');
  const f = document.querySelector<HTMLElement>('[data-film]');
  if (!el) return;
  const upd = () => {
    const end = f ? f.offsetTop + f.offsetHeight - innerHeight - 8 : 0;
    el.classList.toggle('solid', !f || innerWidth <= 760 || scrollY > end);
  };
  addEventListener('scroll', upd, { passive: true });
  addEventListener('resize', upd);
  upd();
}

/* ---------------- Pro: la captura de la derecha sigue al texto ---------------- */
function pro(root: HTMLElement) {
  const items = [...root.querySelectorAll<HTMLElement>('.pro-item')];
  const imgs = [...root.querySelectorAll<HTMLImageElement>('[data-shot-img]')];
  const show = (id: string) => {
    items.forEach((it) => it.classList.toggle('on', it.dataset.shot === id));
    imgs.forEach((im) => im.classList.toggle('on', im.dataset.shotImg === id));
  };
  show(items[0].dataset.shot!);
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) show((e.target as HTMLElement).dataset.shot!); }), { rootMargin: '-45% 0px -45% 0px' });
  items.forEach((it) => io.observe(it));
}

const fr = document.querySelector<HTMLElement>('[data-film]');
if (fr) film(fr);
const pr = document.querySelector<HTMLElement>('[data-pro]');
if (pr) pro(pr);
bar();

/* Al tocar un botón de descarga el .exe baja directo; un aviso confirma que empezó y explica el cartel de Windows.
   Vértice Studio es solo de 64 bits: si el navegador indica Windows de 32 bits, se avisa antes de bajar 400 MB que no van a servir.
   La detección no es segura en todos los navegadores, así que siempre queda «Descargar igual». */
async function windows32(): Promise<boolean> {
  const uad = (navigator as Navigator & { userAgentData?: { getHighEntropyValues(h: string[]): Promise<Record<string, string>> } }).userAgentData;
  if (uad) {
    try {
      const v = await uad.getHighEntropyValues(['platform', 'bitness']);
      return v.platform === 'Windows' && v.bitness === '32';
    } catch {
      return false;
    }
  }
  // Firefox: en Windows de 64 bits el agente dice Win64 o WOW64
  const ua = navigator.userAgent;
  return /Windows NT/.test(ua) && !/Win64|WOW64|x64|ARM64|aarch64/i.test(ua);
}

const WIN64_HELP = 'Para ver qué Windows tenés: Configuración → Sistema → Información → Tipo de sistema.';

function downloads() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-download]')].filter((a) => a.href.endsWith('.exe'));
  if (!links.length) return; // sin link directo (compilado sin conexión): los botones abren la página del release
  let toast: HTMLElement | null = null;
  let timer = 0;
  let is32 = false;
  const show = (html: string, hide: boolean) => {
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'dl-toast';
      toast.setAttribute('role', 'status');
      document.body.append(toast);
    }
    toast.innerHTML = html + '<button type="button" class="dl-close" aria-label="Cerrar aviso">×</button>';
    toast.querySelector('.dl-close')!.addEventListener('click', () => toast!.classList.remove('on'));
    toast.querySelector<HTMLAnchorElement>('[data-anyway]')?.addEventListener('click', started);
    requestAnimationFrame(() => toast!.classList.add('on'));
    clearTimeout(timer);
    if (hide) timer = window.setTimeout(() => toast!.classList.remove('on'), 12000);
  };
  const started = () => show('<p><b>Tu descarga empezó.</b> Cuando termine, abrí el instalador.</p><p>Si Windows muestra «Windows protegió tu PC», tocá <b>Más información → Ejecutar de todas formas</b>.</p>', true);
  links.forEach((a) =>
    a.addEventListener('click', (e) => {
      if (!is32) return started();
      e.preventDefault();
      show(`<p><b>Tu Windows parece ser de 32 bits.</b> Vértice Studio necesita Windows de 64 bits, así que en esta PC no se va a poder instalar.</p><p>${WIN64_HELP}</p><p><a href="${a.href}" data-anyway>Mi Windows es de 64 bits: descargar igual</a></p>`, false);
    })
  );
  windows32().then((v) => {
    is32 = v;
    if (!v) return;
    const info = document.querySelector('.dl-info');
    if (info && !document.querySelector('.dl-warn')) {
      const p = document.createElement('p');
      p.className = 'dl-warn';
      p.innerHTML = `<b>Tu Windows parece ser de 32 bits.</b> Vértice Studio necesita Windows de 64 bits. ${WIN64_HELP}`;
      info.after(p);
    }
  });
}
downloads();
