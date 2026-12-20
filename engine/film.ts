import type MatterModule from 'matter-js';
import { createCharacter, STILL, type Draw, type Pose } from './character';
import { measureRoad, type Spot } from './road';

type El = HTMLElement;
type Layout = { s: number; x: number; y: number; tall: boolean; f: number; ny: number; ze: number; ki: number; fl: number; end: number;
  door: { l: number; r: number; t: number; b: number }; mini: { w: number; h: number; x: number; y: number; s: number; pad: number };
  about: { k: number; x: number; y: number }; touch: { k: number; x: number; y: number; fade: number } };
type Rect = [number, number, number, number];
type Spring = { v: number; t: number; s: number; k: number; d: number };
type Pill = MatterModule.Body & { li: El; w: number; h: number };
type Hit = MatterModule.Body & { him?: boolean };

/* Runs the whole page: the opening, the film you scroll through, the character and the falling tools.
   React draws the page once; from there only this file moves things, so no component ever re-renders. */
export function startFilm(): () => void {
const $ = <T extends Element = El>(id: string) => document.getElementById(id) as unknown as T;
let dead = false;
const bye = new AbortController(), on = { signal: bye.signal }, soft = { signal: bye.signal, passive: true }, timers = new Set<number>();
const later = (f: () => void, ms: number) => { const t = window.setTimeout(() => { timers.delete(t); f(); }, ms); timers.add(t); return t; };
/* Writes a style only when it really changed: an untouched value costs the browser nothing. */
const old = new WeakMap<Element, Record<string, string>>();
const put = (el: El | SVGElement, name: string, v: string) => { let o = old.get(el); if (!o) old.set(el, o = {}); if (o[name] === v) return; o[name] = v; el.style.setProperty(name, v); };
const flag = (el: Element, name: string, v: boolean) => { let o = old.get(el); if (!o) old.set(el, o = {}); const k = '.' + name, t = v ? '1' : '0'; if (o[k] === t) return; o[k] = t; el.classList.toggle(name, v); };

const stage = $('stage'), cv = $<HTMLCanvasElement>('zeki'), body = document.body, css = stage.style, film = $('film'), hero = $('hero');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm');      // the second: the plain page already took over, so stay with it
document.documentElement.classList.remove('bare'); if (calm) document.documentElement.classList.add('calm');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

/* Places in the 1536 px picture */
const HAIR = 123, FACE = [763, 600], CHIN = 900, HEADW = 680, CUT = 1215;
const root = getComputedStyle(document.documentElement), BIG = root.getPropertyValue('--font-display') || 'Unbounded', WORDS = root.getPropertyValue('--font-text') || 'sans-serif';

/* ---------- layout ---------- */
type Em = { ze: number; ki: number; k: number; z: number; i: { l: number; r: number; up: number; down: number }; base: number };
let W = 0, H = 0, L = {} as Layout, em = null as Em | null, sharp = 2; const U = { w: 0, h: 1 };
function measure() {                       // width of each half of the name at 1 px font size
  const c = document.createElement('canvas').getContext('2d')!;
  c.font = `900 200px ${BIG}, "Arial Black", sans-serif`;
  const w = (t: string) => [...t].reduce((n, ch) => n + c.measureText(ch).width / 200 - .045, 0);
  const m = c.measureText('I');
  em = { ze: w('ZE'), ki: w('KI'), k: w('K'), z: w('Z'),
    i: { l: -m.actualBoundingBoxLeft / 200, r: m.actualBoundingBoxRight / 200, up: m.actualBoundingBoxAscent / 200, down: m.actualBoundingBoxDescent / 200 },
    base: .5 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 400 };     // where the letters stand inside one line
}
function layout() {
  W = hero.clientWidth; H = hero.clientHeight; if (!em) measure(); const m = em!;
  const pad = clamp(W * .032, 20, 52), tall = W / H < .92 || W < 720;
  body.classList.toggle('tall', tall); body.classList.toggle('short', tall ? H < 700 : H < 540);
  if (tall) {
    const f = Math.min((W - pad * 2 + 6) / (m.ze + m.ki), H * .2), top = 66 + f * -.12, ny = top;
    const words = document.querySelector<El>('.lead')!.offsetHeight + document.querySelector<El>('.act')!.offsetHeight + 16 + pad, hair = top + f * .74;
    const s = Math.min(W * .86 / HEADW, (H - words - hair + 8) / (CHIN - HAIR + 95));
    const left = (W - f * (m.ze + m.ki)) / 2;
    L = { s, x: W / 2, y: hair, tall, f, ny, ze: left, ki: left + f * m.ze, fl: words + 34 } as Layout;
    css.setProperty('--f', f + 'px'); css.setProperty('--ny', ny + 'px');
    css.setProperty('--zl', left + 'px'); css.setProperty('--kl', left + f * m.ze + 'px');
    css.setProperty('--fl', words + 34 + 'px');
  } else {
    const s = Math.min(H * .865 / (CUT - HAIR), W * .4 / HEADW), gap = HEADW * s * .49;
    const f = Math.min((W - pad * 2 - gap * 2) / (m.ze + m.ki), H * .42);
    L = { s, x: W / 2 + (m.ze - m.ki) * f / 2, y: H - (CUT - HAIR) * s, tall, fl: 0 } as Layout;    // ZE is wider than KI, so he stands a touch right of centre
    css.setProperty('--f', f + 'px'); css.setProperty('--gap', gap + 'px');
    L.f = f; L.ny = L.y + (520 - HAIR) * s - f * .5; L.ze = L.x - gap - f * m.ze; L.ki = L.x + gap;
    css.setProperty('--ny', L.ny + 'px');
  }
  // the last letter is a door: these are its edges
  const ix = L.ki + L.f * m.k, by = L.ny + L.f * m.base;
  L.door = { l: ix + L.f * m.i.l, r: ix + L.f * m.i.r, t: by - L.f * m.i.up, b: by + L.f * m.i.down };
  // the next project waits in the corner as a small copy of itself
  const mw = tall ? clamp(W * .19, 58, 120) : clamp(W * .15, 130, 260), mh = mw * H / W;
  L.mini = { w: mw, h: mh, x: W - pad - mw, y: H - pad - mh, s: mw / W, pad };
  css.setProperty('--mw', mw + 'px');
  L.end = tall ? Math.min(W * .56 / HEADW, H * (H < 700 ? .25 : Math.min(.33, .28 + (H - 700) / 2000)) / 777) : Math.min(H * .8 / (CUT - HAIR), W * .31 / HEADW); css.setProperty('--hb', 930 * L.end + 'px');
  // where he stands on the about and contact screens
  L.about = tall ? { k: Math.min(W * .5 / HEADW, H * .3 / 777), x: W * .5, y: 0 } : { k: Math.min(H * .74 / (CUT - HAIR), W * .3 / HEADW), x: W * .79, y: 0 }; L.about.y = H - (tall ? 930 : CUT - HAIR) * L.about.k;
  L.touch = { k: L.s, x: L.x, y: L.y, fade: 9999 };
  if (tall) { const top = $('contact').querySelector('h2')!.offsetTop || H * .6, k = Math.min(W * .86 / HEADW, (top - L.y + 8) / (CHIN - HAIR + 95)); L.touch = { k, x: W / 2, y: L.y, fade: (top - 4 - L.y) / k + HAIR }; }
  css.setProperty('--ps', clamp(tall ? Math.min(W * .046, H * .026) : Math.min(W * .0205, H * .036), 14, 44) + 'px'); dry();
  if (W !== U.w || Math.abs(H - U.h) > U.h * .3) { U.w = W; U.h = H; }          // a phone's address bar sliding away must not move the film
  if (!calm) film.style.height = `calc(${END * U.h}px + 100dvh)`;
  css.setProperty('--cx', L.x + 'px'); held = ''; inks.length = 0;
  if (calm) $('me').style.transform = `translate(${L.touch.x - 763 * L.touch.k}px,${L.touch.y - HAIR * L.touch.k}px) scale(${L.touch.k})`;
  if (!body.classList.contains('loading')) findTop();
  size();
}
let lastPose: Pose | null = null;
function size() {                                                                // only when it really changed: a new size wipes the drawing
  const d = Math.min(devicePixelRatio || 1, sharp), w = Math.round(W * d), h = Math.round(H * d);
  if (cv.width === w && cv.height === h) return;
  cv.width = w; cv.height = h; if (draw && lastPose) draw(lastPose, W, H);
}

/* ---------- the film: scrolling opens one project after another ---------- */
const worlds = [...document.querySelectorAll<El>('.world')], shows = worlds.map(w => w.querySelector<El>('.show')), N = worlds.length, OPEN = [.08, 1.45], HOLD = 1.1, GROW = 1.15;
const LAST = 4, ABOUT = 5, TOUCH = 6;                                              // the last project, then the two screens about me
const full = (i: number): number => i <= LAST ? OPEN[1] + (HOLD + GROW) * i : i === ABOUT ? full(LAST) + 2.3 : full(ABOUT) + 2.7;
const start = (i: number): number => i === 0 ? OPEN[0] : i <= LAST ? full(i) - GROW : i === ABOUT ? full(LAST) + .75 : full(ABOUT) + 1.4, END = full(N - 1) + .25;
const TIE = [[735,951],[785,951],[801,975],[782,1004],[793,1045],[799,1090],[799,1130],[785,1170],[765,1228],[755,1215],[738,1165],[728,1130],[730,1080],[737,1040],[747,1005],[729,975]], KNOT = [765, 1096];
const F = { cur: 0, act: -1, e: worlds.map(() => 0), ap: worlds.map(() => 0), push: 0, hx: 0, hy: 0, at: [0, 0, 1] as [number, number, number], rects: [] as (Rect | null)[] };
const RIDE = worlds.indexOf($('peace')), route = $<SVGPathElement>('route'), car = $('car'), next = $('next'), top = document.querySelector<El>('.top')!;
const w0 = worlds[0], show0 = shows[0]!, text0 = [w0.querySelector<El>('h2')!, w0.querySelector<El>('.say')!], text5 = [worlds[ABOUT].querySelector<El>('h2')!, worlds[ABOUT].querySelector<El>('.bio')!];
const letters = { ki: [...$('ki').children] as El[], ze: [...$('ze').children] as El[] };
let road: Spot[] | null = null, driven = -1;
const top100 = [...document.querySelectorAll<El>('.top > *')], inks: string[] = [];
function reel(dt: number) {
  const want = scrollY / U.h; F.cur += (want - F.cur) * (1 - Math.exp(-dt * 9)); if (Math.abs(want - F.cur) < .0006) F.cur = want;
  const c = F.cur, M = L.mini, D = L.door;
  let act = -1; for (let i = 0; i < N; i++) if (c >= full(i) - .002) act = i;
  if (act !== F.act) { if (Math.min(act, F.act) < ABOUT) { S.peek.v = act === LAST && F.act > act ? 1 : 0; S.peek.s = 0; } F.act = act; cv.style.zIndex = still.style.zIndex = String(act < 0 ? 1 : (act + 1) * 10 + 5); }
  flag(body, 'moved', c > .04);

  /* the door */
  const e = clamp((c - OPEN[0]) / (OPEN[1] - OPEN[0]), 0, 1), eh = ease(clamp(L.tall ? e / .6 : (e - .2) / .8, 0, 1)), ev = ease(clamp(L.tall ? (e - .22) / .78 : e / .42, 0, 1)), et = L.tall ? ease(clamp(e / .4, 0, 1)) : ev;
  const l = mix(D.l, 0, eh), rr = mix(D.r, W, et), tp = mix(D.t, 0, et), bt = mix(D.b, H, ev);
  F.rects[0] = e > 0 ? [l, tp, rr, bt] : null; F.e[0] = e;
  put(w0, 'clip-path', e > 0 && e < 1 ? `inset(${tp}px ${W - rr}px ${H - bt}px ${l}px)` : '');
  const white = 1 - ease(clamp((e - .12) / .34, 0, 1)); put(w0, '--w', white.toFixed(3));      // the letter is white, the room behind it is not
  put(show0, 'transform', `translateY(${(1 - ease(clamp((e - .45) / .55, 0, 1))) * 62}%)`);
  for (const el of text0) put(el, 'opacity', String(ease(clamp((e - .7) / .3, 0, 1))));
  if (Math.abs(c - full(RIDE)) < 3) {                                            // the drive across the Peace Ride map
    const t = ease(clamp((c - full(RIDE) + .55) / 1.25, 0, 1));
    road ||= measureRoad(400);
    if (t !== driven) {                                                          // the road is measured once, then only looked up
      driven = t; const i = Math.min(399, Math.floor(t * 400)), f = t * 400 - i, a = road[i], b = road[i + 1], turn = ((b[2] - a[2] + 540) % 360) - 180;
      car.setAttribute('transform', `translate(${mix(a[0], b[0], f)} ${mix(a[1], b[1], f)}) rotate(${a[2] + turn * f})`); put(route, 'stroke-dashoffset', String(1 - t));
    }
  }

  /* what the door pushes: first the letters, then him */
  const kx = Math.min(0, l - D.l), set = (id: 'ki' | 'ze', n: number, x: number, a: number) => { const el = letters[id][n]; put(el, 'translate', x ? x + 'px' : ''); put(el, 'rotate', a ? a + 'deg' : ''); };
  let hx = 0, ex = 0, zx = 0; const m = em!;
  if (L.tall) { ex = kx; zx = kx; F.hy = Math.max(0, bt - D.b - 26); F.hx = 0; }
  else {
    const half = HEADW * L.s * .5, kl = L.ki + L.f * .04 + kx; hx = Math.min(0, kl - (L.x + half) + 14);
    const er = L.ze + L.f * m.ze - L.f * .05; ex = Math.min(0, L.x + hx - half - er + 14); zx = Math.min(0, ex + 8); F.hx = hx; F.hy = 0;
  }
  F.push = e > 0 && e < 1 ? clamp(L.tall ? F.hy / 60 : -hx / 60, 0, 1) : 0;
  set('ki', 0, kx, kx ? -2.5 : 0); set('ze', 1, ex, ex ? -2 : 0); set('ze', 0, zx, zx ? -3 : 0);

  /* the waiting projects */
  for (let i = 1; i <= LAST; i++) {
    const g = ease(clamp((c - start(i)) / GROW, 0, 1)), ap = ease(clamp((c - full(i - 1) + .22) / .34, 0, 1)), w = worlds[i];
    const s = Math.pow(M.s, 1 - g), k = (1 - s) / (1 - M.s), x = M.x * k, y = M.y * k + (1 - ap) * (M.h + M.pad + 20);
    F.e[i] = g; F.ap[i] = ap; F.rects[i] = ap > 0 ? [x, y, x + W * s, y + H * s] : null;
    put(w, 'transform', g < 1 ? `translate(${x}px,${y}px) scale(${s})` : ''); put(w, 'border-radius', g < 1 ? mix(14, 0, g * g) / s + 'px' : ''); flag(w, 'near', i === act + 1);
  }
  /* his tie becomes the next screen */
  const e5 = clamp((c - start(ABOUT)) / (full(ABOUT) - start(ABOUT)), 0, 1), e6 = clamp((c - start(TOUCH)) / (full(TOUCH) - start(TOUCH)), 0, 1), aw = worlds[ABOUT], up = ease(e6);
  F.e[ABOUT] = e5; F.e[TOUCH] = e6; F.rects[ABOUT] = e5 > 0 && e6 < 1 ? (e5 < .93 ? [0, 0, -1, -1] : [0, 0, W, H - up * H * 1.06]) : null; F.rects[TOUCH] = e6 > 0 ? [0, 0, W, H] : null;
  put(aw, 'opacity', e5 < 1 ? String(ease(clamp((e5 - .12) / .4, 0, 1))) : '');
  put(aw, 'transform', e6 > 0 ? `translateY(${-up * 106}%)` : ''); put(aw, 'border-radius', e6 > 0 ? `0 0 50% 50%/0 0 ${14 * Math.min(1, up * 2.5)}vh ${14 * Math.min(1, up * 2.5)}vh` : '');
  flag(top, 'away', e5 > .28 && e5 < .95);
  const txt = ease(clamp((e5 - .84) / .16, 0, 1)); for (const el of text5) put(el, 'opacity', String(txt));
  flag(worlds[TOUCH], 'in', e6 > .42);

  worlds.forEach((w, i) => {
    const seen = !!F.rects[i] && i >= act, show = shows[i];
    flag(w, 'on', seen); flag(w, 'live', i === act); put(w, 'z-index', String(i === TOUCH && act < TOUCH ? 59 : (i + 1) * 10));
    if (!show) return;
    if (i >= act - 1 && i <= act + 1) put(show, '--p', ease(clamp((c - full(i) + .1) / (HOLD + .45), 0, 1)).toFixed(4));
    if (seen) { put(show, '--tx', S.hx.v.toFixed(3)); put(show, '--ty', S.hy.v.toFixed(3)); }      // the screens tilt with the mouse, only those on show
  });

  /* a button over the small copy */
  const n = act + 1, idle = act >= 0 && n <= LAST && F.ap[n] > .98 && F.e[n] < .02;
  put(next, 'visibility', idle ? 'visible' : 'hidden');
  if (idle) { put(next, 'width', M.w + 'px'); put(next, 'height', M.h + 'px'); put(next, 'transform', `translate(${M.x}px,${M.y}px)`); }
  S.peek.t = act >= LAST ? 1 : idle ? 1 : 0;
  if (act === ABOUT && e6 < .5) rain(dt); else if (rained) dry();

  /* the menu takes the colour that reads on whatever is under it */
  top100.forEach((el, i) => {
    const b = boxes[i]; if (!b) return; let ink = '#ffffff';
    F.rects.forEach((q, j) => { if (q && j >= act && !(j === TOUCH && F.rects[ABOUT] && b[1] < F.rects[ABOUT]![3]) && b[0] > q[0] && b[0] < q[2] && b[1] > q[1] && b[1] < q[3]) ink = j === 0 && white > .4 ? '#0b1c5c' : worlds[j].dataset.ink!; });
    if (inks[i] !== ink) { inks[i] = ink; el.style.color = ink; }
  });
}
let boxes: ([number, number] | null)[] = []; const findTop = () => { if (dead) return; boxes = top100.map(el => { const q = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); return q.width ? [q.left + q.width / 2 - s.left, q.top + q.height / 2 - s.top] : null; }); };
let wiping = false;
function go(i: number) {
  if (calm) return (i < 0 ? hero : worlds[i]).scrollIntoView();
  const top = i < 0 ? 0 : (full(i) + .2) * U.h, far = Math.abs(top - scrollY) / U.h;
  if (far < 3.6) return scrollTo({ top, behavior: 'smooth' });
  if (wiping) return; wiping = true;                                             // far away: a curtain instead of racing past everything
  const w = $('wipe'), o = { duration: 420, easing: 'cubic-bezier(.76,0,.18,1)', fill: 'forwards' as const };
  w.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], o).finished.then(() => {
    scrollTo(0, top); F.cur = top / U.h; later(() => { wiping = false; w.animate([{ transform: 'none' }, { transform: 'translateY(-110%)' }], o); }, 160);
  });
}

/* ---------- the tools: they rain on his head and can be thrown ---------- */
let M2: typeof MatterModule | null = null, asked = false, ouch = 0;
let rained: { en: MatterModule.Engine; all: Pill[]; left: number } | null = null;
const pills = $('pills'), lis = [...pills.children] as El[], bodies = new Map<El, Pill>();
const fetchTools = () => { if (asked) return; asked = true; import('matter-js').then(m => { M2 = m.default; }, () => { asked = false; pills.classList.add('flat'); }); };      // the physics arrive while you watch the first projects
function rain(dt: number) {
  if (calm) return; if (!M2) { if (!pills.classList.contains('flat')) fetchTools(); return; }
  pills.classList.remove('flat');
  if (!rained) {
    if (S.peek.v < .85) return;                                                  // wait until he is standing there
    const { Engine, Bodies, Composite, Events } = M2, en = Engine.create({ enableSleeping: false }), { k, x, y } = L.about, fix = { isStatic: true, friction: .25, restitution: .35 }, T = 400;
    en.gravity.y = 1.15;
    const p = (ix: number, iy: number): [number, number] => [x + (ix - 763) * k, y + (iy - HAIR) * k];
    const him = [Bodies.circle(...p(763, 452), 322 * k, fix), Bodies.circle(...p(763, 600), 300 * k, fix), Bodies.circle(...p(448, 625), 52 * k, fix), Bodies.circle(...p(1078, 625), 52 * k, fix), Bodies.circle(...p(580, 1080), 120 * k, fix), Bodies.circle(...p(946, 1080), 120 * k, fix), Bodies.rectangle(...p(763, 1300), 600 * k, 560 * k, fix)];
    him.forEach(b => { (b as Hit).him = true; });
    const box = [Bodies.rectangle(W / 2, H + T / 2 - 6, W * 3, T, fix), Bodies.rectangle(-T / 2, 0, T, H * 8, fix), Bodies.rectangle(W + T / 2, 0, T, H * 8, fix)];
    const all = lis.map((li, i) => {
      const w = li.offsetWidth, h = li.offsetHeight, near = i % 2 ? x + (Math.random() - .5) * 300 * k : W * (L.tall ? .12 + .76 * Math.random() : .52 + .44 * Math.random());
      const b = Bodies.rectangle(clamp(near, w / 2 + 4, W - w / 2 - 4), -h - i * h * 1.9, w, h, { chamfer: { radius: h / 2 - .5 }, restitution: .42, friction: .18, frictionAir: .012, density: .002, angle: (Math.random() - .5) * .7 }) as Pill;
      b.li = li; b.w = w; b.h = h; bodies.set(li, b); return b;
    });
    Composite.add(en.world, [...him, ...box, ...all]);
    Events.on(en, 'collisionStart', e => e.pairs.forEach(q => {                  // a hit on the head makes him blink
      const a = (q.bodyA as Hit).him ? q.bodyB : (q.bodyB as Hit).him ? q.bodyA : null, now = performance.now() / 1000;
      if (a && a.speed > 5 && a.position.y < y + 500 * k && now - ouch > .35) { ouch = now; blink = now; S.stretch.s -= 1.5; S.brow.v = .8; S.tilt.s += (x - a.position.x) / (HEADW * k) * -.9; }
    }));
    rained = { en, all, left: 0 }; pills.classList.add('in'); idle = [0, -.9]; idleT = performance.now() / 1000 + 1.6; lastMove = -9;
  }
  rained.left = Math.min(rained.left + dt, .06); const h = 1 / 120;
  while (rained.left >= h) { M2.Engine.update(rained.en, h * 1000); rained.left -= h; }
  for (const b of rained.all) {
    if (b.position.y > H + 300 || b.position.x < -300 || b.position.x > W + 300) { M2.Body.setPosition(b, { x: W / 2, y: -80 }); M2.Body.setVelocity(b, { x: 0, y: 0 }); }
    b.li.style.transform = `translate(${b.position.x - b.w / 2}px,${b.position.y - b.h / 2}px) rotate(${b.angle}rad)`;
  }
}
function dry() { if (!rained) return; drop(); M2!.Engine.clear(rained.en); rained = null; pills.classList.remove('in'); }
let grab: MatterModule.Constraint | null = null;
const at = (e: PointerEvent) => ({ x: e.clientX, y: e.clientY });                  // the stage always fills the window, so no measuring
function drop() { if (grab && rained) M2!.Composite.remove(rained.en.world, grab); grab = null; }
lis.forEach(li => li.addEventListener('pointerdown', e => {
  const b = bodies.get(li), q = at(e); if (!rained || !M2 || !b) return;
  if (e.pointerType === 'mouse') { e.preventDefault(); li.setPointerCapture(e.pointerId); }
  drop(); grab = M2.Constraint.create({ pointA: q, bodyB: b, pointB: { x: q.x - b.position.x, y: q.y - b.position.y }, length: 0, stiffness: .12, damping: .08 }); M2.Composite.add(rained.en.world, grab);      // on a phone: swipe sideways to throw, up and down still scrolls
}, on));
lis.forEach(li => li.addEventListener('click', () => {                            // a tap kicks it into the air
  const b = bodies.get(li); if (!rained || !M2 || !b || Math.hypot(b.velocity.x, b.velocity.y) > 3) return;
  M2.Body.setVelocity(b, { x: (Math.random() - .5) * 14, y: -Math.min(17, 9 + H / 110) }); M2.Body.setAngularVelocity(b, (Math.random() - .5) * .3);
}, on));
addEventListener('pointermove', e => { if (grab) grab.pointA = at(e); }, soft);
addEventListener('pointerup', drop, on); addEventListener('pointercancel', drop, on);

/* How long the counter runs, in seconds. Someone who already waited for a slow connection gets a quicker count. */
const COUNT = 1.25, shown = performance.getEntriesByName('first-contentful-paint')[0]?.startTime; let length = shown ? clamp(COUNT - (performance.now() - shown) / 1000 + .3, .6, COUNT) : COUNT;
const ze = $('ze'), ki = $('ki');

/* ---------- springs: everything he does is a target he eases to ---------- */
let draw: Draw | null = null;
const S = {} as Record<'gx' | 'gy' | 'hx' | 'hy' | 'brow' | 'smile' | 'hop' | 'stretch' | 'tilt' | 'peek', Spring>; const spring = (n: keyof typeof S, v: number, k: number, d: number) => S[n] = { v, t: v, s: 0, k, d };
spring('gx', 0, 260, 26); spring('gy', 0, 260, 26);          // eyes are quick
spring('hx', 0, 62, 11); spring('hy', 0, 62, 11.5);          // the head follows
spring('brow', 0, 170, 15); spring('smile', 0, 110, 15); spring('hop', 0, 300, 15); spring('stretch', 1, 330, 13); spring('tilt', 0, 70, 9); spring('peek', 0, 130, 12);
const moving = Object.values(S), step = (dt: number) => { for (const o of moving) { o.s += ((o.t - o.v) * o.k - o.s * o.d) * dt; o.v += o.s * dt; } };

let mode: 'load' | 'open' = 'load', pct = 0, t0 = 0, openAt = 0, ready = false, lookAt = null as [number, number] | null, lastMove = -9, idle: [number, number] = [0, 0], idleT = 0, blinkAt = 1.4, blink = -9, winkAt = -9, seen = 0;
const centre = (el: Element): [number, number] => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const lid = (t: number, a: number) => { const x = (t - a) / .24; return x < 0 || x > 1 ? 0 : x < .34 ? ease(x / .34) : x < .46 ? 1 : 1 - ease((x - .46) / .54); };
const wink = (t: number, a: number) => { const x = t - a; return x < 0 || x > .62 ? 0 : x < .09 ? ease(x / .09) : x < .4 ? 1 : 1 - ease((x - .4) / .22); };

function pose(now: number): Pose {
  // where he stands
  let k = L.s, x = L.x, y = L.y;
  const lk = L.s * (L.tall ? .96 : .88), p = pct / 100, show = mix(95, 900, p);
  const ly = H - show * lk;
  const lx = L.tall ? W / 2 : W * .4;
  if (mode === 'load') { k = lk; y = ly; x = lx; }
  else { const a = clamp((now - openAt) / 1.0, 0, 1), e = a >= 1 ? 1 : 1 + 2.1 * Math.pow(a - 1, 3) + 1.1 * Math.pow(a - 1, 2); k = mix(lk, L.s, e); y = mix(H - 900 * lk, L.y, e); x = mix(lx, L.x, ease(a)); }
  let cut = 9999, lean = 0, still1 = 1, fade = 9999;
  if (mode === 'open' && F.act < 0) { x += F.hx; y += F.hy; lean = F.push * (L.tall ? 0 : -.13); }
  else if (mode === 'open' && F.act < LAST) {                                  // he peeks over the next project
    const M = L.mini; k = M.w * (L.tall ? .9 : .64) / HEADW; x = M.x + M.w / 2; y = M.y - S.peek.v * 590 * k; cut = 800; if (S.peek.v < .01) y = H * 3;
  } else if (mode === 'open' && F.act === LAST) {                                // stands up on the last project, then the camera goes into his tie
    const e = F.e[ABOUT], rise = e > 0 ? Math.max(S.peek.v, ease(Math.min(1, e * 4))) : S.peek.v;
    k = L.end; x = W * (L.tall ? .6 : .79); y = H - rise * (L.tall ? 930 : CUT - HAIR) * k;
    if (e > 0) {
      const g = ease(e), big = Math.max(W / 58, H / 84), k2 = k * Math.pow(big / k, g), m = ease(Math.min(1, e * 1.5));
      const px = mix(x + (KNOT[0] - 763) * k, W / 2, m), py = mix(y + (KNOT[1] - HAIR) * k, H / 2, m);
      k = k2; x = px - (KNOT[0] - 763) * k; y = py - (KNOT[1] - HAIR) * k; still1 = 1 - Math.min(1, e * 5);
    }
    put(worlds[ABOUT], 'clip-path', e > 0 && e < 1 ? `polygon(${TIE.map(p => `${(x + (p[0] - 763) * k).toFixed(1)}px ${(y + (p[1] - HAIR) * k).toFixed(1)}px`)})` : '');
  } else if (mode === 'open') {                                                  // about, then back to the middle for the goodbye
    const a = L.about, c = L.touch, g = ease(F.e[TOUCH]), rise = F.act > ABOUT ? 1 : mix(S.peek.v, 1, g);
    k = mix(a.k, c.k, g); x = mix(a.x, c.x, g); y = mix(H - rise * (H - a.y), c.y, g); fade = g > .5 ? c.fade : 9999;
  }
  if (F.act !== LAST) put(worlds[ABOUT], 'clip-path', '');
  F.at = [x, y, k];

  // what he looks at
  let tx = 0, ty = 0;
  if (lookAt) {
    const fx = x, fy = y + (FACE[1] - HAIR) * k, dx = lookAt[0] - fx, dy = lookAt[1] - fy;
    const far = Math.max(260, Math.min(W, H) * .62);
    tx = dx / Math.hypot(far, dx) * 1.12; ty = dy / Math.hypot(far, dy) * 1.12;
  } else [tx, ty] = idle;
  if (mode === 'open' && F.act < 0 && F.e[0] > 0) { const g = Math.min(1, F.e[0] * 8); tx = mix(tx, L.tall ? .5 : 1, g); ty = mix(ty, L.tall ? -.9 : -.12, g); }   // the door!
  S.gx.t = clamp(tx, -1, 1); S.gy.t = clamp(ty, -1, 1); S.hx.t = tx; S.hy.t = ty;
  if (still1 < 1) { tx *= still1; ty *= still1; S.gx.t *= still1; S.gy.t *= still1; S.hx.t *= still1; S.hy.t *= still1; }
  const g = S.gx.v, f = S.gy.v;
  const b = lid(now, blink), down = Math.max(0, f) * .2;
  return {
    k, x, y: y - S.hop.v * k,
    yaw: S.hx.v * .34, pitch: S.hy.v * .22, roll: S.hx.v * S.hy.v * -.05 + S.tilt.v + lean, cut,
    gx: g, gy: f, brow: S.brow.v + Math.max(0, -f) * .6 + F.push, smile: clamp(S.smile.v, 0, 1.2), breath: Math.sin(now * 1.7) * still1, fade,
    stretch: S.stretch.v * (1 - (L.tall ? .1 * F.push : 0)), lift: S.hop.v * .12, l: clamp(Math.max(b, down + S.smile.v * .05), 0, 1), r: clamp(Math.max(b, down + S.smile.v * .05, wink(now, winkAt)), 0, 1),
  };
}
const still = $<HTMLImageElement>('still'), face = $('face'), bubble = $('bubble'), count = $('count');
function show(P: Pose) {
  lastPose = P; if (draw) draw(P, W, H);
  else { still.style.transform = `translate(${P.x - 763 * P.k}px,${P.y - HAIR * P.k}px) scale(${P.k})`; still.style.opacity = P.cut < 9999 ? '0' : '1'; }
}
let held = '';
function hold() {                                                                // the clickable face and its bubble go where he goes
  const [x, y, k] = F.at, small = F.act >= 0 && F.act < LAST, left = F.act >= 0 && F.act < TOUCH, yy = small ? L.mini.y - 590 * k : y, gone = x < -HEADW * k * .3 || y > H || mode === 'load' || k > L.s * 2, id = [F.act, gone, Math.round(x / 3), Math.round(yy / 3), Math.round(k * 200), H].join();
  if (id === held) return; held = id;
  put(face, 'visibility', gone ? 'hidden' : '');
  const f = (n: string, v: number) => put(face, n, v + 'px'), b = (n: string, v: number) => put(bubble, n, v + 'px');
  f('left', x); f('top', yy); f('width', HEADW * k); f('height', (small ? 580 : CHIN - HAIR) * k);
  flag(bubble, 'flip', left);
  if (left) { b('left', x - 290 * k); b('top', Math.max(70, yy - (small ? 6 : -60 * k))); }
  else { b('left', L.tall ? Math.min(x + 120 * k, W - 190) : x + 250 * k); b('top', L.tall ? Math.min(y + 800 * k, H - L.fl - 34) : y + 30 * k); }
}
/* A weak graphics card: draw him with fewer dots until it runs smoothly again. If that does not help, go back to sharp. */
let times: number[] = [], before = 0, settled = false;
function pace(gap: number) {
  if (settled || mode !== 'open' || gap > .25) return;
  times.push(gap); if (times.length < 50) return;
  const mid = times.sort((a, b) => a - b)[25]; times = [];
  if (before) { if (mid > before * .9) { sharp = 2; settled = true; size(); return; } before = 0; }
  const now = Math.min(devicePixelRatio || 1, sharp);
  if (mid > .024 && now > 1) { before = mid; sharp = Math.max(1, now * .72); size(); }
}
let last = 0, digits = '';
function frame(ms: number) {
  if (dead) return;
  const now = ms / 1000, dt = Math.min(.05, now - last || .016); if (last) pace(now - last); last = now;
  if (mode === 'load') {
    if (!t0) t0 = now;
    const t = clamp((now - t0 - .1) / length, 0, 1);
    let v = 100 * (t < .5 ? .5 * Math.pow(2 * t, 1.5) : 1 - .5 * Math.pow(2 * (1 - t), 2.1));
    v = Math.min(v, 10 + 90 * got); if (!ready) v = Math.min(v, 97);
    pct = Math.max(pct, v); const n = String(Math.round(pct)), key = n.length + '|' + W + '|' + H; if (count.textContent !== n) count.textContent = n;
    if (digits !== key || !lookAt) { digits = key; lookAt = centre(count); }
    if (pct >= 99.9) { pct = 100; count.textContent = '100'; if (!openAt) { openAt = now + .42; blink = now + .18; } lookAt = null; idle = [0, 0]; S.brow.t = .8; S.smile.t = .8; }
    if (openAt && now >= openAt) { mode = 'open'; openAt = now; body.classList.remove('loading'); later(findTop, 1800); later(rest5, 900); S.stretch.s = 3.4; lastMove = now; }
  } else {
    if (now - openAt > 1.4 && now - openAt < 1.5) { S.smile.t = .25; S.brow.t = 0; }
    if (now - lastMove > 3.2) {                                                   // nobody moving: he looks around, then back at you
      lookAt = null;
      if (now > idleT) { const home = Math.abs(idle[0]) > .1; idle = home ? [0, 0] : F.act >= 0 && Math.random() < .7 ? [-.75, -.4] : [(Math.random() < .5 ? -1 : 1) * (.45 + Math.random() * .4), Math.random() * .7 - .4]; idleT = now + (home ? 2.4 : 1.1) + Math.random() * 1.4; if (Math.random() < .5) blink = now; }
    }
  }
  if (now > blinkAt) { if (now - winkAt > 1) blink = now; blinkAt = now + 2.2 + Math.random() * 3.4; }
  for (let n = 3, i = 0; i < n; i++) step(dt / n);
  if (mode === 'open') reel(dt);
  const P = pose(now); show(P); hold();
  const d = L.tall ? 5 : 16, q = clamp(1 - F.cur / .08, 0, 1) * d;
  if (F.act < 0) { const t = `translate3d(${(-S.hx.v * q).toFixed(2)}px,${(-S.hy.v * q * .7).toFixed(2)}px,0)`; put(ze, 'transform', t); put(ki, 'transform', t); }
  seen = document.hidden ? 0 : requestAnimationFrame(frame);
}

/* ---------- things people do ---------- */
const pics = [...document.querySelectorAll<HTMLImageElement>('.world img')].filter(i => i.currentSrc || i.src), firsts = pics.filter(i => w0.contains(i)); let got = 0;
/* The counter waits only for what you see first: him, the letters and the first project. */
const loaded = Promise.race([Promise.all(firsts.map(i => i.decode().catch(() => 0).then(() => { got += 1 / firsts.length; }))), new Promise(r => later(() => r(0), 5000))]).then(() => { got = 1; });
/* Everything after that is made ready quietly, one at a time, while you look around. */
async function rest5() { fetchTools(); for (const i of pics) { if (dead) return; await i.decode().catch(() => 0); } }
let hush = 0;
function say(text: string, ms = 1900) { bubble.textContent = text; bubble.classList.add('on'); clearTimeout(hush); hush = later(() => { bubble.classList.remove('on'); }, ms); }
const look = (x: number, y: number) => { if (mode !== 'open') return; lookAt = [x, y]; lastMove = performance.now() / 1000; };
function listen() {
  addEventListener('pointermove', e => look(e.clientX, e.clientY), soft);
  addEventListener('pointerdown', e => look(e.clientX, e.clientY), soft);
  document.addEventListener('focusin', e => { 
    const el = e.target as El; if (!el.matches(':focus-visible')) return;
    const i = worlds.findIndex(w => w.contains(el)); if (i >= 0 && i !== F.act) go(i); else if (el.closest('.act') && F.act >= 0) go(-1);
    if (el !== face) look(...centre(el));
  }, on);
  document.querySelectorAll<El>('[data-go]').forEach(b => b.addEventListener('click', () => go(+b.dataset.go!), on));
  document.querySelectorAll<El>('[data-copy]').forEach(b => b.addEventListener('click', () => { const no = () => say('Please copy it by hand'); if (!navigator.clipboard) return no(); navigator.clipboard.writeText(b.dataset.copy!).then(() => { S.hop.s = 420; winkAt = performance.now() / 1000; say('Copied. Talk soon!'); }, no); }, on));
  next.addEventListener('click', () => go(F.act + 1), on);
  face.addEventListener('click', () => {
    const n = performance.now() / 1000; winkAt = n; blink = -9; S.hop.s = 620; S.stretch.s = 2.6; S.smile.t = 1; S.tilt.t = .07; lookAt = null; idle = [0, 0]; lastMove = n; idleT = n + 2.5;
    say('Selam, I’m Zeki'); later(() => { S.smile.t = .25; S.tilt.t = 0; }, 1300);
  }, on);
  $('again').addEventListener('click', () => {
    if (scrollY > 4) return go(-1); if (calm) return; bubble.classList.remove('on'); mode = 'load'; length = COUNT; pct = 0; t0 = 0; openAt = 0; body.classList.add('loading'); S.smile.t = S.brow.t = 0;
  }, on);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !calm && !seen) { last = 0; seen = requestAnimationFrame(frame); } }, on);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); draw = null; plain(); }, on);
  cv.addEventListener('webglcontextrestored', () => { setup().then(() => { still.hidden = true; cv.style.display = ''; held = ''; }, () => 0); }, on);      // the phone gave the graphics back
}
async function setup() { const d = await createCharacter(cv); if (!dead) draw = d; }
function plain() { still.src = STILL; still.hidden = false; cv.style.display = 'none'; held = ''; }
const rest = () => { mode = 'open'; pct = 100; openAt = -9; S.smile.v = S.smile.t = .25; show(pose(0)); hold(); };

if (calm) $<HTMLImageElement>('me').src = STILL;

layout(); listen();
const watch = new ResizeObserver(() => { layout(); if (calm) rest(); }); watch.observe(hero);
const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load(`900 200px ${BIG}`, 'ZEKI'), document.fonts.load(`300 200px ${BIG}`, '0123456789'), document.fonts.load(`500 20px ${WORDS}`)]).catch(() => 0), new Promise(r => later(() => r(0), 3500))]) : 0;
if (!calm) seen = requestAnimationFrame(frame);
setup().catch(e => { if (dead) return; console.warn(e); plain(); })
  .then(() => fonts).then(() => loaded).then(() => { if (dead) return; em = null; layout(); ready = true; if (calm) { body.classList.remove('loading'); rest(); } });
if (document.fonts) document.fonts.addEventListener('loadingdone', () => { em = null; layout(); }, on);

return () => { dead = true; bye.abort(); watch.disconnect(); cancelAnimationFrame(seen); timers.forEach(clearTimeout); dry(); };
}
