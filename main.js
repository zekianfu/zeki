(() => {
'use strict';
const $ = id => document.getElementById(id);
const R = window.ZEKI_RIG, stage = $('stage'), cv = $('zeki'), body = document.body, css = stage.style, film = $('film'), hero = $('hero');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (calm) document.documentElement.classList.add('calm');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);

/* Places in the 1536 px picture */
const HAIR = 123, FACE = [763, 600], CHIN = 900, HEADW = 680, CUT = 1215;

/* ---------- layout ---------- */
let W = 0, H = 0, L = {}, em = null; const U = { w: 0, h: 1 };
function measure() {                       // width of each half of the name at 1 px font size
  const c = document.createElement('canvas').getContext('2d');
  c.font = '900 200px Unbounded, "Arial Black", sans-serif';
  const w = t => [...t].reduce((n, ch) => n + c.measureText(ch).width / 200 - .045, 0);
  const m = c.measureText('I'), z = c.measureText('Z');
  em = { ze: w('ZE'), ki: w('KI'), k: w('K'), z: w('Z'),
    i: { l: -m.actualBoundingBoxLeft / 200, r: m.actualBoundingBoxRight / 200, up: m.actualBoundingBoxAscent / 200, down: m.actualBoundingBoxDescent / 200 },
    base: .5 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 400 };     // where the letters stand inside one line
}
function layout() {
  W = hero.clientWidth; H = hero.clientHeight; if (!em) measure();
  const pad = clamp(W * .032, 20, 52), tall = W / H < .92 || W < 720;
  body.classList.toggle('tall', tall); body.classList.toggle('short', tall ? H < 700 : H < 540);
  if (tall) {
    const f = Math.min((W - pad * 2 + 6) / (em.ze + em.ki), H * .2), top = 66 + f * -.12, ny = top;
    const words = document.querySelector('.lead').offsetHeight + document.querySelector('.act').offsetHeight + 16 + pad, hair = top + f * .74;
    const s = Math.min(W * .86 / HEADW, (H - words - hair + 8) / (CHIN - HAIR + 95));
    const left = (W - f * (em.ze + em.ki)) / 2;
    L = { s, x: W / 2, y: hair, tall, f, ny, ze: left, ki: left + f * em.ze };
    css.setProperty('--f', f + 'px'); css.setProperty('--ny', ny + 'px');
    css.setProperty('--zl', left + 'px'); css.setProperty('--kl', left + f * em.ze + 'px');
    css.setProperty('--fl', words + 34 + 'px');
  } else {
    const s = Math.min(H * .865 / (CUT - HAIR), W * .4 / HEADW), gap = HEADW * s * .49;
    const f = Math.min((W - pad * 2 - gap * 2) / (em.ze + em.ki), H * .42);
    L = { s, x: W / 2 + (em.ze - em.ki) * f / 2, y: H - (CUT - HAIR) * s, tall };    // ZE is wider than KI, so he stands a touch right of centre
    css.setProperty('--f', f + 'px'); css.setProperty('--gap', gap + 'px');
    L.f = f; L.ny = L.y + (520 - HAIR) * s - f * .5; L.ze = L.x - gap - f * em.ze; L.ki = L.x + gap;
    css.setProperty('--ny', L.ny + 'px');
  }
  // the last letter is a door: these are its edges
  const ix = L.ki + L.f * em.k, by = L.ny + L.f * em.base;
  L.door = { l: ix + L.f * em.i.l, r: ix + L.f * em.i.r, t: by - L.f * em.i.up, b: by + L.f * em.i.down };
  // the next project waits in the corner as a small copy of itself
  const mw = tall ? clamp(W * .19, 58, 120) : clamp(W * .15, 130, 260), mh = mw * H / W;
  L.mini = { w: mw, h: mh, x: W - pad - mw, y: H - pad - mh, s: mw / W, pad };
  css.setProperty('--mw', mw + 'px');
  L.end = tall ? Math.min(W * .56 / HEADW, H * (H < 700 ? .25 : .33) / 777) : Math.min(H * .8 / (CUT - HAIR), W * .31 / HEADW); css.setProperty('--hb', 930 * L.end + 'px');
  // where he stands on the about and contact screens
  L.about = tall ? { k: Math.min(W * .5 / HEADW, H * .3 / 777), x: W * .5 } : { k: Math.min(H * .74 / (CUT - HAIR), W * .3 / HEADW), x: W * .79 }; L.about.y = H - (tall ? 930 : CUT - HAIR) * L.about.k;
  L.touch = { k: L.s, x: L.x, y: L.y, fade: 9999 };
  if (tall) { const top = $('contact').querySelector('h2').offsetTop || H * .6, k = Math.min(W * .86 / HEADW, (top - L.y + 8) / (CHIN - HAIR + 95)); L.touch = { k, x: W / 2, y: L.y, fade: (top - 4 - L.y) / k + HAIR }; }
  css.setProperty('--ps', clamp(tall ? Math.min(W * .046, H * .026) : Math.min(W * .0205, H * .036), 14, 44) + 'px'); dry();
  if (W !== U.w || Math.abs(H - U.h) > U.h * .3) { U.w = W; U.h = H; }          // a phone's address bar sliding away must not move the film
  if (!calm) film.style.height = `calc(${END * U.h}px + 100dvh)`;
  css.setProperty('--cx', L.x + 'px'); held = '';
  if (calm) $('me').style.transform = `translate(${L.touch.x - 763 * L.touch.k}px,${L.touch.y - HAIR * L.touch.k}px) scale(${L.touch.k})`;
  if (!body.classList.contains('loading')) findTop();
  const d = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(W * d); cv.height = Math.round(H * d);
}

/* ---------- the film: scrolling opens one project after another ---------- */
const worlds = [...document.querySelectorAll('.world')], N = worlds.length, OPEN = [.08, 1.45], HOLD = 1.1, GROW = 1.15;
const LAST = 4, ABOUT = 5, TOUCH = 6;                                              // the last project, then the two screens about me
const full = i => i <= LAST ? OPEN[1] + (HOLD + GROW) * i : i === ABOUT ? full(LAST) + 2.3 : full(ABOUT) + 2.7;
const start = i => i === 0 ? OPEN[0] : i <= LAST ? full(i) - GROW : i === ABOUT ? full(LAST) + .75 : full(ABOUT) + 1.4, END = full(N - 1) + .25;
const TIE = [[735,951],[785,951],[801,975],[782,1004],[793,1045],[799,1090],[799,1130],[785,1170],[765,1228],[755,1215],[738,1165],[728,1130],[730,1080],[737,1040],[747,1005],[729,975]], KNOT = [765, 1096];
const F = { cur: 0, act: -1, e: worlds.map(() => 0), ap: worlds.map(() => 0), push: 0, hx: 0, hy: 0, live: -2, rects: [] };
const RIDE = worlds.indexOf($('peace')), route = $('route'), car = $('car'), next = $('next');
const top100 = [...document.querySelectorAll('.top > *')], inks = [];
function reel(dt) {
  const want = scrollY / U.h; F.cur += (want - F.cur) * (1 - Math.exp(-dt * 9)); if (Math.abs(want - F.cur) < .0006) F.cur = want;
  const c = F.cur, M = L.mini, D = L.door;
  let act = -1; for (let i = 0; i < N; i++) if (c >= full(i) - .002) act = i;
  if (act !== F.act) { if (Math.min(act, F.act) < ABOUT) { S.peek.v = act === LAST && F.act > act ? 1 : 0; S.peek.s = 0; } F.act = act; cv.style.zIndex = $('still').style.zIndex = act < 0 ? 1 : (act + 1) * 10 + 5; }
  body.classList.toggle('moved', c > .04);

  /* the door */
  const e = clamp((c - OPEN[0]) / (OPEN[1] - OPEN[0]), 0, 1), eh = ease(clamp(L.tall ? e / .6 : (e - .2) / .8, 0, 1)), ev = ease(clamp(L.tall ? (e - .22) / .78 : e / .42, 0, 1)), et = L.tall ? ease(clamp(e / .4, 0, 1)) : ev;
  const l = mix(D.l, 0, eh), rr = mix(D.r, W, et), tp = mix(D.t, 0, et), bt = mix(D.b, H, ev);
  F.rects[0] = e > 0 ? [l, tp, rr, bt] : null; F.e[0] = e;
  const w0 = worlds[0];
  if (e > 0 && e < 1) w0.style.clipPath = `inset(${tp}px ${W - rr}px ${H - bt}px ${l}px)`; else w0.style.clipPath = '';
  const white = 1 - ease(clamp((e - .12) / .34, 0, 1)); w0.style.setProperty('--w', white);      // the letter is white, the room behind it is not
  w0.querySelector('.show').style.transform = `translateY(${(1 - ease(clamp((e - .45) / .55, 0, 1))) * 62}%)`;
  w0.querySelector('h2').style.opacity = w0.querySelector('.say').style.opacity = ease(clamp((e - .7) / .3, 0, 1));
  if (Math.abs(c - full(RIDE)) < 3) {                                            // the drive across the Peace Ride map
    const t = ease(clamp((c - full(RIDE) + .55) / 1.25, 0, 1)), n = route.len || (route.len = route.getTotalLength()), a = route.getPointAtLength(t * n), b = route.getPointAtLength(Math.min(n, t * n + 4)), z = route.getPointAtLength(Math.max(0, t * n - 4)); car.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - z.y, b.x - z.x) * 180 / Math.PI})`);
    worlds[RIDE].style.setProperty('--r', t);
  }

  /* what the door pushes: first the letters, then him */
  const kx = Math.min(0, l - D.l), set = (id, n, x, a) => { const s = $(id).children[n].style; s.translate = x ? x + 'px' : ''; s.rotate = a ? a + 'deg' : ''; };
  let hx = 0, ex = 0, zx = 0;
  if (L.tall) { ex = kx; zx = kx; F.hy = Math.max(0, bt - D.b - 26); F.hx = 0; }
  else {
    const half = HEADW * L.s * .5, kl = L.ki + L.f * .04 + kx; hx = Math.min(0, kl - (L.x + half) + 14);
    const er = L.ze + L.f * em.ze - L.f * .05; ex = Math.min(0, L.x + hx - half - er + 14); zx = Math.min(0, ex + 8); F.hx = hx; F.hy = 0;
  }
  F.push = e > 0 && e < 1 ? clamp(L.tall ? F.hy / 60 : -hx / 60, 0, 1) : 0;
  set('ki', 0, kx, kx ? -2.5 : 0); set('ze', 1, ex, ex ? -2 : 0); set('ze', 0, zx, zx ? -3 : 0);

  /* the waiting projects */
  for (let i = 1; i <= LAST; i++) {
    const g = ease(clamp((c - start(i)) / GROW, 0, 1)), ap = ease(clamp((c - full(i - 1) + .22) / .34, 0, 1)), w = worlds[i].style;
    const s = Math.pow(M.s, 1 - g), k = (1 - s) / (1 - M.s), x = M.x * k, y = M.y * k + (1 - ap) * (M.h + M.pad + 20);
    F.e[i] = g; F.ap[i] = ap; F.rects[i] = ap > 0 ? [x, y, x + W * s, y + H * s] : null;
    w.transform = g < 1 ? `translate(${x}px,${y}px) scale(${s})` : ''; w.borderRadius = g < 1 ? mix(14, 0, g * g) / s + 'px' : '';
  }
  /* his tie becomes the next screen */
  const e5 = clamp((c - start(ABOUT)) / (full(ABOUT) - start(ABOUT)), 0, 1), e6 = clamp((c - start(TOUCH)) / (full(TOUCH) - start(TOUCH)), 0, 1), aw = worlds[ABOUT].style, up = ease(e6);
  F.e[ABOUT] = e5; F.e[TOUCH] = e6; F.rects[ABOUT] = e5 > 0 && e6 < 1 ? (e5 < .93 ? [0, 0, -1, -1] : [0, 0, W, H - up * H * 1.06]) : null; F.rects[TOUCH] = e6 > 0 ? [0, 0, W, H] : null;
  aw.opacity = e5 < 1 ? ease(clamp((e5 - .12) / .4, 0, 1)) : '';
  aw.transform = e6 > 0 ? `translateY(${-up * 106}%)` : ''; aw.borderRadius = e6 > 0 ? `0 0 50% 50%/0 0 ${14 * Math.min(1, up * 2.5)}vh ${14 * Math.min(1, up * 2.5)}vh` : '';
  document.querySelector('.top').classList.toggle('away', e5 > .28 && e5 < .95);
  const txt = ease(clamp((e5 - .84) / .16, 0, 1)); worlds[ABOUT].querySelector('h2').style.opacity = worlds[ABOUT].querySelector('.bio').style.opacity = txt;
  worlds[TOUCH].classList.toggle('in', e6 > .42);

  worlds.forEach((w, i) => {
    w.classList.toggle('on', !!F.rects[i] && i >= act); w.classList.toggle('live', i === act);
    w.style.zIndex = i === TOUCH && act < TOUCH ? 59 : (i + 1) * 10;
    if (i >= act - 1 && i <= act + 1) w.style.setProperty('--p', ease(clamp((c - full(i) + .1) / (HOLD + .45), 0, 1)).toFixed(4));
  });
  css.setProperty('--tx', S.hx.v.toFixed(3)); css.setProperty('--ty', S.hy.v.toFixed(3));

  /* a button over the small copy */
  const n = act + 1, idle = act >= 0 && n <= LAST && F.ap[n] > .98 && F.e[n] < .02;
  next.style.visibility = idle ? 'visible' : 'hidden';
  if (idle) next.style.cssText += `;width:${M.w}px;height:${M.h}px;transform:translate(${M.x}px,${M.y}px)`;
  S.peek.t = act >= LAST ? 1 : idle ? 1 : 0;
  if (act === ABOUT && e6 < .5) rain(dt); else if (rained) dry();

  /* the menu takes the colour that reads on whatever is under it */
  top100.forEach((el, i) => {
    const b = boxes[i]; if (!b) return; let ink = '#ffffff';
    F.rects.forEach((q, j) => { if (q && j >= act && !(j === TOUCH && F.rects[ABOUT] && b[1] < F.rects[ABOUT][3]) && b[0] > q[0] && b[0] < q[2] && b[1] > q[1] && b[1] < q[3]) ink = j === 0 && white > .4 ? '#0b1c5c' : worlds[j].dataset.ink; });
    if (inks[i] !== ink) { inks[i] = ink; el.style.color = ink; }
  });
}
let boxes = []; const findTop = () => { boxes = top100.map(el => { const q = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); return q.width ? [q.left + q.width / 2 - s.left, q.top + q.height / 2 - s.top] : null; }); };
let wiping = false;
function go(i) {
  if (calm) return (i < 0 ? hero : worlds[i]).scrollIntoView();
  const top = i < 0 ? 0 : (full(i) + .2) * U.h, far = Math.abs(top - scrollY) / U.h;
  if (far < 3.6) return scrollTo({ top, behavior: 'smooth' });
  if (wiping) return; wiping = true;                                             // far away: a curtain instead of racing past everything
  const w = $('wipe'), o = { duration: 420, easing: 'cubic-bezier(.76,0,.18,1)', fill: 'forwards' };
  w.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], o).finished.then(() => {
    scrollTo(0, top); F.cur = top / U.h; setTimeout(() => { wiping = false; w.animate([{ transform: 'none' }, { transform: 'translateY(-110%)' }], o); }, 160);
  });
}

/* ---------- the tools: they rain on his head and can be thrown ---------- */
const M2 = window.Matter, pills = $('pills'), lis = [...pills.children]; let rained = null, ouch = 0;
function rain(dt) {
  if (calm) return; if (!M2) { pills.classList.add('flat'); return; }
  if (!rained) {
    if (S.peek.v < .85) return;                                                  // wait until he is standing there
    const { Engine, Bodies, Composite, Events } = M2, en = Engine.create({ enableSleeping: false }), { k, x, y } = L.about, fix = { isStatic: true, friction: .25, restitution: .35 }, T = 400;
    en.gravity.y = 1.15;
    const p = (ix, iy) => [x + (ix - 763) * k, y + (iy - HAIR) * k];
    const him = [Bodies.circle(...p(763, 452), 322 * k, fix), Bodies.circle(...p(763, 600), 300 * k, fix), Bodies.circle(...p(448, 625), 52 * k, fix), Bodies.circle(...p(1078, 625), 52 * k, fix), Bodies.circle(...p(580, 1080), 120 * k, fix), Bodies.circle(...p(946, 1080), 120 * k, fix), Bodies.rectangle(...p(763, 1300), 600 * k, 560 * k, fix)];
    him.forEach(b => b.him = true);
    const box = [Bodies.rectangle(W / 2, H + T / 2 - 6, W * 3, T, fix), Bodies.rectangle(-T / 2, 0, T, H * 8, fix), Bodies.rectangle(W + T / 2, 0, T, H * 8, fix)];
    const all = lis.map((li, i) => {
      const w = li.offsetWidth, h = li.offsetHeight, near = i % 2 ? x + (Math.random() - .5) * 300 * k : W * (L.tall ? .12 + .76 * Math.random() : .52 + .44 * Math.random());
      const b = Bodies.rectangle(clamp(near, w / 2 + 4, W - w / 2 - 4), -h - i * h * 1.9, w, h, { chamfer: { radius: h / 2 - .5 }, restitution: .42, friction: .18, frictionAir: .012, density: .002, angle: (Math.random() - .5) * .7 });
      b.li = li; b.w = w; b.h = h; li.body = b; return b;
    });
    Composite.add(en.world, [...him, ...box, ...all]);
    Events.on(en, 'collisionStart', e => e.pairs.forEach(q => {                  // a hit on the head makes him blink
      const a = q.bodyA.him ? q.bodyB : q.bodyB.him ? q.bodyA : null, now = performance.now() / 1000;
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
function dry() { if (!rained) return; M2.Engine.clear(rained.en); rained = null; pills.classList.remove('in'); drop(); }
let grab = null;
const at = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
const drop = () => { if (grab && rained) M2.Composite.remove(rained.en.world, grab); grab = null; };
lis.forEach(li => li.addEventListener('pointerdown', e => {
  if (!rained) return; const b = li.body, q = at(e);
  if (e.pointerType === 'mouse') { e.preventDefault(); li.setPointerCapture(e.pointerId); }
  drop(); grab = M2.Constraint.create({ pointA: q, bodyB: b, pointB: { x: q.x - b.position.x, y: q.y - b.position.y }, length: 0, stiffness: .12, damping: .08 }); M2.Composite.add(rained.en.world, grab);      // on a phone: swipe sideways to throw, up and down still scrolls
}));
lis.forEach(li => li.addEventListener('click', e => {                            // a tap kicks it into the air
  if (!rained || Math.hypot(li.body.velocity.x, li.body.velocity.y) > 3) return;
  M2.Body.setVelocity(li.body, { x: (Math.random() - .5) * 14, y: -Math.min(17, 9 + H / 110) }); M2.Body.setAngularVelocity(li.body, (Math.random() - .5) * .3);
}));
addEventListener('pointermove', e => { if (grab) grab.pointA = at(e); }, { passive: true });
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

/* ---------- the moving character ---------- */
const VS = `#version 300 es
precision highp float;
in vec2 a; out vec2 p;
uniform vec2 view; uniform vec3 place; uniform vec3 rot; uniform vec4 mood; uniform float head;
float g(vec2 q, vec2 c, vec2 s){ q=(q-c)/s; return exp(-dot(q,q)); }
void main(){
  p = a; vec2 v = a;
  v.y -= mood.x*9.0*(g(a,vec2(643.,525.),vec2(95.,38.))+g(a,vec2(884.,525.),vec2(95.,38.)));       // brows
  float sm = mood.y;                                                                               // smile
  v += sm*vec2(-5.,-9.)*g(a,vec2(688.,757.),vec2(42.,34.)) + sm*vec2(5.,-9.)*g(a,vec2(846.,751.),vec2(42.,34.));
  v.y -= sm*5.0*(g(a,vec2(610.,715.),vec2(70.,45.))+g(a,vec2(915.,715.),vec2(70.,45.)));
  vec2 q = (a-vec2(763.,546.))/vec2(352.,432.);
  float z = 235.*max(0.,1.-dot(q,q));
  z += 42.*g(a,vec2(763.,672.),vec2(62.,56.)) + 26.*smoothstep(400.,250.,a.y)*max(0.,1.-dot(q,q));
  float w = 1.-smoothstep(893.,985.,a.y);
  vec3 c = vec3(v-vec2(763.,905.), z-40.);
  float sy=sin(rot.x), cy=cos(rot.x), sx=sin(rot.y), cx=cos(rot.y), sr=sin(rot.z), cr=cos(rot.z);
  c = vec3(c.x*cy+c.z*sy, c.y, c.z*cy-c.x*sy);
  c = vec3(c.x, c.y*cx+c.z*sx, c.z*cx-c.y*sx);
  c.xy = vec2(c.x*cr-c.y*sr, c.x*sr+c.y*cr);
  float k = 2600./(2600.-c.z);
  vec2 h = c.xy*k/ (2600./2640.) + vec2(763.,905.) + vec2(0.,-head);
  float low = smoothstep(900.,1250.,a.y);
  vec2 b = v + vec2(sy*-14.*low + sr*10.*(1.-low), -mood.z*5.*(1.-low*.7));
  h.y -= mood.z*6.;
  v = mix(b,h,w);
  v.y = 1240. + (v.y-1240.)*mood.w; v.x = 763. + (v.x-763.)/sqrt(mood.w);                          // squash and stretch
  vec2 s = place.xy + (v-vec2(763.,123.))*place.z;
  gl_Position = vec4(s/view*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`;
const FS = `#version 300 es
precision highp float;
in vec2 p; out vec4 o;
uniform sampler2D skin, eyes; uniform vec4 box; uniform vec3 iris[2]; uniform vec4 white[2];
uniform vec2 gaze; uniform vec2 lids; uniform float smile, cut, lod, fade;
vec3 strip(vec2 q, float n){ q=clamp((q-box.xy)/box.zw,vec2(.003),vec2(.997)); return textureLod(eyes,vec2(q.x,(q.y+n)*.25),lod).rgb; }
void main(){
  o = texture(skin,p/1536.);
  if(p.y>cut) discard;
  float gone = 1.-smoothstep(fade-130.,fade,p.y);
  if(all(greaterThan(p,box.xy+1.)) && all(lessThan(p,box.xy+box.zw-1.))){
    int i = p.x<763. ? 0 : 1; vec4 e=white[i]; vec3 I=iris[i]; float b = i==0?lids.x:lids.y;
    float m = strip(p,2.).r; vec2 off = gaze*vec2(17.,13.); vec2 q=p-off;
    off.x -= i==0 ? max(0.,off.x)*.35 : min(0.,off.x)*.35; q=p-off;                                  // never vanish into the nose side
    float d = length(q-I.xy), r = I.z-.8;
    float soft = 1.-smoothstep(r-1.2,r+1.2,d);
    vec3 c = o.rgb*(1.-.22*exp(-max(0.,d-r)/5.)*(1.-soft)*m);
    float lash = smoothstep(0.,16.,p.y-(e.y-e.w*sqrt(max(0.,1.-pow((p.x-e.x)/(e.z+3.),2.)))));
    c = mix(c, strip(q,0.)*mix(.62,1.,lash), soft*m);
    // eyelid
    float t=(p.x-e.x)/(e.z+1.), arc=sqrt(max(0.,1.-t*t));
    float line = e.y + mix(-1.02,.97,b)*e.w*arc, on = smoothstep(.015,.07,b);
    float L = smoothstep(.2,.8,strip(p,3.).r)*on;
    float thick = mix(9.5,7.5,b)*(1.-.45*t*t)*smoothstep(0.,.42,arc);
    vec3 s = strip(p,1.); s *= 1.-.16*exp(-max(0.,line-thick-p.y)/9.); s *= 1.+.06*smoothstep(.1,.9,b)*exp(-pow((p.y-e.y+6.)/16.,2.));
    float above = mix(1.-smoothstep(line-thick-.8,line-thick+.8,p.y), 1.-smoothstep(e.y-2.,e.y+14.,p.y), smoothstep(1.,1.1,abs(t)));
    c = mix(c,s,above*L);
    float bar = (1.-smoothstep(line-.8,line+.8,p.y))*(1.-above)*step(abs(t),1.07);
    c = mix(c,strip(p,1.),step(line,p.y)*smoothstep(.8,.96,b)*L);
    c = mix(c,vec3(.085,.07,.07),bar*L);
    // cheeks push the lower lid up when he smiles
    float lowl = e.y + e.w*arc - smile*13.*arc;
    float u = smoothstep(lowl-1.,lowl+1.,p.y)*smoothstep(.2,.8,strip(p,3.).r)*smoothstep(.02,.12,smile)*step(e.y,p.y)*(1.-smoothstep(.75,.95,b))*smoothstep(.1,.4,arc);
    c = mix(c,strip(p,1.)*(1.-.18*exp(-abs(p.y-lowl)/3.)),u);
    o.rgb = c;
  }
  o *= gone;
}`;
let draw = null;
async function setup() {
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) throw 0;
  const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P)); gl.useProgram(P);
  const N = 72, M = 72, v = [], ix = [];
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) v.push(i / N * 1536, j / M * 1440);
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const k = j * (N + 1) + i; ix.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  const A = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(A); gl.vertexAttribPointer(A, 2, gl.FLOAT, false, 0, 0);
  const pic = async (src, unit, pre) => {
    const im = new Image(); im.src = src; await im.decode();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  await pic(R.base, 0, true); await pic(R.eyes, 1, false);
  const U = n => gl.getUniformLocation(P, n), u = {}; for (const n of ['view', 'place', 'rot', 'mood', 'head', 'skin', 'eyes', 'box', 'iris', 'white', 'gaze', 'lids', 'smile', 'cut', 'lod', 'fade']) u[n] = U(n);
  gl.uniform1i(u.skin, 0); gl.uniform1i(u.eyes, 1); gl.uniform4fv(u.box, R.box); gl.uniform3fv(u.iris, R.iris.flat()); gl.uniform4fv(u.white, R.white.flat());
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  draw = s => {
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.view, W, H); gl.uniform3f(u.place, s.x, s.y, s.k); gl.uniform3f(u.rot, s.yaw, s.pitch, s.roll);
    gl.uniform4f(u.mood, s.brow, s.smile, s.breath, s.stretch); gl.uniform1f(u.head, s.lift);
    gl.uniform2f(u.gaze, s.gx, s.gy); gl.uniform2f(u.lids, s.l, s.r); gl.uniform1f(u.smile, s.smile);
    gl.uniform1f(u.cut, s.cut); gl.uniform1f(u.fade, s.fade); gl.uniform1f(u.lod, clamp(Math.log2(W / (s.k * cv.width)) - .3, 0, 4));
    gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
  };
}

/* ---------- springs: everything he does is a target he eases to ---------- */
const S = {}; const spring = (n, v, k, d) => S[n] = { v, t: v, s: 0, k, d };
spring('gx', 0, 260, 26); spring('gy', 0, 260, 26);          // eyes are quick
spring('hx', 0, 62, 11); spring('hy', 0, 62, 11.5);          // the head follows
spring('brow', 0, 170, 15); spring('smile', 0, 110, 15); spring('hop', 0, 300, 15); spring('stretch', 1, 330, 13); spring('tilt', 0, 70, 9); spring('peek', 0, 130, 12);
const step = dt => { for (const n in S) { const o = S[n]; o.s += ((o.t - o.v) * o.k - o.s * o.d) * dt; o.v += o.s * dt; } };

let mode = 'load', pct = 0, t0 = 0, openAt = 0, ready = false, lookAt = null, lastMove = -9, idle = [0, 0], idleT = 0, blinkAt = 1.4, blink = -9, winkAt = -9, seen = 0;
const centre = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const lid = (t, a) => { const x = (t - a) / .24; return x < 0 || x > 1 ? 0 : x < .34 ? ease(x / .34) : x < .46 ? 1 : 1 - ease((x - .46) / .54); };
const wink = (t, a) => { const x = t - a; return x < 0 || x > .62 ? 0 : x < .09 ? ease(x / .09) : x < .4 ? 1 : 1 - ease((x - .4) / .22); };

function pose(now) {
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
    worlds[ABOUT].style.clipPath = e > 0 && e < 1 ? `polygon(${TIE.map(p => `${(x + (p[0] - 763) * k).toFixed(1)}px ${(y + (p[1] - HAIR) * k).toFixed(1)}px`)})` : '';
  } else if (mode === 'open') {                                                  // about, then back to the middle for the goodbye
    const a = L.about, c = L.touch, g = ease(F.e[TOUCH]), rise = F.act > ABOUT ? 1 : mix(S.peek.v, 1, g);
    k = mix(a.k, c.k, g); x = mix(a.x, c.x, g); y = mix(H - rise * (H - a.y), c.y, g); fade = g > .5 ? c.fade : 9999;
  }
  if (F.act !== LAST && worlds[ABOUT].style.clipPath) worlds[ABOUT].style.clipPath = '';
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
const still = $('still');
function show(P) {
  if (draw) draw(P);
  else { still.style.transform = `translate(${P.x - 763 * P.k}px,${P.y - HAIR * P.k}px) scale(${P.k})`; still.style.opacity = P.cut < 9999 ? 0 : 1; }
}
let held = '';
function hold() {                                                                // the clickable face and its bubble go where he goes
  const [x, y, k] = F.at, small = F.act >= 0 && F.act < LAST, left = F.act >= 0 && F.act < TOUCH, yy = small ? L.mini.y - 590 * k : y, gone = x < -HEADW * k * .3 || y > H || mode === 'load' || k > L.s * 2, id = [F.act, gone, Math.round(x / 3), Math.round(yy / 3), Math.round(k * 200), H].join();
  if (id === held) return; held = id;
  $('face').style.visibility = gone ? 'hidden' : '';
  css.setProperty('--fx', x + 'px'); css.setProperty('--fy', yy + 'px'); css.setProperty('--fw', HEADW * k + 'px'); css.setProperty('--fh', (small ? 580 : CHIN - HAIR) * k + 'px');
  $('bubble').classList.toggle('flip', left);
  if (left) { css.setProperty('--bx', x - 290 * k + 'px'); css.setProperty('--by', Math.max(70, yy - (small ? 6 : -60 * k)) + 'px'); }
  else { css.setProperty('--bx', (L.tall ? Math.min(x + 120 * k, W - 190) : x + 250 * k) + 'px'); css.setProperty('--by', (L.tall ? Math.min(y + 800 * k, H - parseFloat(css.getPropertyValue('--fl')) - 34) : y + 30 * k) + 'px'); }
}
let last = 0, nameX = 0;
function frame(ms) {
  const now = ms / 1000, dt = Math.min(.05, now - last || .016); last = now;
  if (mode === 'load') {
    if (!t0) t0 = now;
    const t = clamp((now - t0 - .25) / 2.5, 0, 1);
    let v = 100 * (t < .5 ? .5 * Math.pow(2 * t, 1.5) : 1 - .5 * Math.pow(2 * (1 - t), 2.1));
    v = Math.min(v, 10 + 90 * got); if (!ready) v = Math.min(v, 97);
    pct = Math.max(pct, v); $('count').textContent = Math.round(pct);
    lookAt = centre($('count'));
    if (pct >= 99.9) { pct = 100; $('count').textContent = 100; if (!openAt) { openAt = now + .62; blink = now + .18; } lookAt = null; idle = [0, 0]; S.brow.t = .8; S.smile.t = .8; }
    if (openAt && now >= openAt) { mode = 'open'; openAt = now; body.classList.remove('loading'); setTimeout(findTop, 1800); S.stretch.s = 3.4; lastMove = now; }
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
  nameX = S.hx.v; const d = L.tall ? 5 : 16;
  const q = clamp(1 - F.cur / .08, 0, 1) * d;
  if (F.act < 0) $('ze').style.transform = $('ki').style.transform = `translate3d(${-nameX * q}px,${-S.hy.v * q * .7}px,0)`;
  seen = document.hidden ? 0 : requestAnimationFrame(frame);
}

/* ---------- things people do ---------- */
const pics = [...document.querySelectorAll('.world img')]; let got = 0;                 // the counter waits for the real pictures
const loaded = Promise.race([Promise.all(pics.map(i => i.decode().catch(() => 0).then(() => got += 1 / pics.length))), new Promise(r => setTimeout(r, 9000))]).then(() => got = 1);
let hush = 0;
function say(text, ms = 1900) { const b = $('bubble'); b.textContent = text; b.classList.add('on'); clearTimeout(hush); hush = setTimeout(() => { b.classList.remove('on'); }, ms); }
const look = (x, y) => { if (mode !== 'open') return; const r = stage.getBoundingClientRect(); lookAt = [x - r.left, y - r.top]; lastMove = performance.now() / 1000; };
function listen() {
  addEventListener('pointermove', e => look(e.clientX, e.clientY), { passive: true });
  addEventListener('pointerdown', e => look(e.clientX, e.clientY), { passive: true });
  document.addEventListener('focusin', e => { 
    const el = e.target; if (!el.matches(':focus-visible')) return;
    const i = worlds.findIndex(w => w.contains(el)); if (i >= 0 && i !== F.act) go(i); else if (el.closest('.act') && F.act >= 0) go(-1);
    if (el !== $('face')) look(...centre(el));
  });
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(+b.dataset.go)));
  next.addEventListener('click', () => go(F.act + 1));
  $('face').addEventListener('click', () => {
    const n = performance.now() / 1000; winkAt = n; blink = -9; S.hop.s = 620; S.stretch.s = 2.6; S.smile.t = 1; S.tilt.t = .07; lookAt = null; idle = [0, 0]; lastMove = n; idleT = n + 2.5;
    say('Selam, I’m Zeki'); setTimeout(() => { S.smile.t = .25; S.tilt.t = 0; }, 1300);
  });
  $('again').addEventListener('click', () => {
    if (scrollY > 4) return go(-1); if (calm) return; $('bubble').classList.remove('on'); mode = 'load'; pct = 0; t0 = 0; openAt = 0; body.classList.add('loading'); S.smile.t = S.brow.t = 0;
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !calm && !seen) { last = 0; seen = requestAnimationFrame(frame); } });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); draw = null; plain(); });
}
function plain() { still.src = R.still; still.hidden = false; cv.style.display = 'none'; held = ''; }
const rest = () => { mode = 'open'; pct = 100; openAt = -9; S.smile.v = S.smile.t = .25; show(pose(0)); hold(); };

/* ---------- contact details, from details.js ---------- */
(() => {
  const D = window.ZEKI_DETAILS || {}, rows = $('rows'); if (D.fullName) $('who').textContent = D.fullName;
  const add = (label, text, href, copy) => {
    const li = document.createElement('li');
    if (!text) return;
    {
      const a = document.createElement('a'); a.textContent = text; a.href = href; a.setAttribute('aria-label', label + ': ' + text); li.append(a);
      if (copy) { const c = document.createElement('button'); c.type = 'button'; c.textContent = 'Copy'; c.setAttribute('aria-label', 'Copy ' + label.toLowerCase());
        c.onclick = () => navigator.clipboard.writeText(text).then(() => { S.hop.s = 420; winkAt = performance.now() / 1000; say('Copied. Talk soon!'); }, () => say('Please copy it by hand')); li.append(c); }
    }
    rows.append(li);
  };
  add('Email', D.email, 'mailto:' + D.email, true); add('Phone', D.phone, 'tel:' + (D.phone || '').replace(/[^+\d]/g, ''), true);
  add('LinkedIn', D.linkedin && D.linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), D.linkedin); add('CV', D.cv && 'Open my CV', D.cv);
})();
css.setProperty('--rows', $('rows').children.length);
if (calm) $('me').src = R.still;

layout(); listen();
new ResizeObserver(() => { layout(); if (calm) rest(); }).observe(hero);
const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load('900 200px Unbounded', 'ZEKI'), document.fonts.load('300 200px Unbounded', '0123456789'), document.fonts.load('500 20px "Golos Text"')]).catch(() => 0), new Promise(r => setTimeout(r, 3500))]) : 0;
if (!calm) seen = requestAnimationFrame(frame);
setup().catch(e => { if (e) console.error(e); plain(); })
  .then(() => fonts).then(() => loaded).then(() => { em = null; layout(); ready = true; if (calm) { body.classList.remove('loading'); rest(); } });
if (document.fonts) document.fonts.addEventListener('loadingdone', () => { em = null; layout(); });
})();
