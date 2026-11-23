import './style.css';
import * as THREE from 'three';
import Lenis from 'lenis';
import { Stage } from './scene.js';
import { POSES, blendPose, clonePose } from './hand.js';
import { site, hero, about, icons, skills, work, experience, campus, process, ways, contact } from './content.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const svg = (ic, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ic.path}"/></svg>`;
const pad = n => String(n).padStart(2, '0');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const ease = t => 1 - Math.pow(1 - clamp(t), 4);           // expo-ish out
const easeIO = t => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const words = s => s.split(/(\s+)/).map(w => /^\s+$/.test(w) ? w : `<span class="w"><span>${w}</span></span>`).join('');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)').matches;
const C = h => new THREE.Color(h);

/* ═════════════════════════ DOM ═════════════════════════ */
const ghIcon = icons.find(i => i.id === 'github').icon;
const slot = text => `<span class="slot" data-slot="${esc(text)}" aria-label="${esc(text)}">${[...String(text)].map(ch => /\d/.test(ch)
  ? `<span class="dg" aria-hidden="true"><span class="strip">${'0123456789'.split('').map(n => `<i>${n}</i>`).join('')}</span></span>`
  : `<span class="ch" aria-hidden="true">${esc(ch)}</span>`).join('')}</span>`;

$('#main').innerHTML = `
<section class="sec pin" id="hero" data-vh="135"><div class="stick">
  <div class="hero">
    <p class="mono kicker intro-in" style="--d:.15s">${esc(hero.kicker)}</p>
    <h1 class="display">${hero.title.map((l, i) => `<span class="line"><span class="intro-line" style="--d:${0.35 + i * 0.12}s">${l}</span></span>`).join('')}</h1>
    <p class="lead intro-in" style="--d:.8s">${esc(hero.sub)}</p>
    <div class="row intro-in" style="--d:.95s">
      <a class="btn mag" href="#work"><span>See my work</span></a>
      <a class="ghost mag" href="${site.resume}" target="_blank" rel="noopener">Résumé</a>
    </div>
  </div>
  <div class="hero-meta intro-in" style="--d:1.1s"><span class="mono">${esc(site.location)}</span><span class="mono">Available · Summer 2027</span></div>
  <div class="scroll-cue intro-in" style="--d:1.3s" aria-hidden="true"><i></i><span class="mono">Scroll</span></div>
</div></section>

<section class="sec" id="story">
  <div class="story">
    <div class="portrait" data-r><img src="media/portrait.jpg" alt="Khokon Barua" loading="lazy" width="960" height="1280"><span class="mono tag">Delaware, OH</span></div>
    <div class="story-copy">
      <p class="mono kicker" data-r>${esc(about.kicker)}</p>
      <h2 class="h2" data-r>${esc(about.title)}</h2>
      <p class="lead" data-r>${esc(about.body)}</p>
      <div class="stats" data-r>${about.stats.map(s => `<div class="stat-card"><b>${slot(s.n)}</b><span>${esc(s.l)}</span></div>`).join('')}</div>
    </div>
  </div>
</section>

<section class="sec pin" id="skills" data-steps="${skills.length}"><div class="stick">
  <div class="stack left-col">
    ${skills.map((s, i) => `<div class="step" data-step="${i}" style="--c:${s.accent}">
      <p class="mono kicker">Toolkit · <b>${pad(i + 1)}</b> / ${pad(skills.length)}</p>
      <h2 class="h2">${words(esc(s.title))}</h2>
      <p class="lead">${esc(s.tag)}</p>
      <div class="chips">${s.tools.map(([ic, n]) => `<span class="chip">${svg(ic)}${esc(n)}</span>`).join('')}</div>
      <ul class="proof">${s.proof.map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ul>
    </div>`).join('')}
  </div>
  <nav class="rail" aria-label="Skill categories">${skills.map((s, i) => `<button type="button" data-go="skills:${i}"><span class="mono">${pad(i + 1)}</span>${esc(s.title)}</button>`).join('')}</nav>
</div></section>

<section class="sec pin" id="work" data-steps="${work.length}"><div class="stick">
  <div class="work-head"><p class="mono kicker">Selected work</p><h2 class="h3">Work that moved<br>a <em>number.</em></h2>
    <div class="tabs">${work.map((w, i) => `<button type="button" data-go="work:${i}">${esc(w.name)}</button>`).join('')}</div></div>
  <div class="stack panel-col">
    ${work.map((w, i) => `<div class="step panel" data-step="${i}" style="--c:${w.accent}">
      <p class="mono kicker">${pad(i + 1)} · ${esc(w.kind)}</p>
      <h3 class="h3">${words(esc(w.name))}</h3>
      <div class="bigstat"><span class="big">${slot(w.stat)}</span><span class="statlabel">${esc(w.statLabel)}</span></div>
      <p class="body">${esc(w.body)}</p>
      <div class="foot"><span class="mono">${esc(w.role)}</span><span class="tags">${w.tags.map(t => `<i>${esc(t)}</i>`).join('')}</span></div>
      ${w.link ? `<a class="link" href="${w.link}" target="_blank" rel="noopener">View project</a>` : ''}
    </div>`).join('')}
  </div>
</div></section>

<section class="sec" id="experience">
  <div class="exp">
    <p class="mono kicker" data-r>Flight log</p>
    <h2 class="h2" data-r>Where I've been building.</h2>
    <ol class="timeline">${experience.map(e => `<li data-r><span class="mono when">${esc(e.when)}</span><div><b>${esc(e.role)}</b><span class="org">${esc(e.org)}</span><p>${esc(e.note)}</p></div></li>`).join('')}</ol>
    <p class="mono kicker sub" data-r>On campus</p>
    <div class="campus">${campus.map(c => `<article class="camp" data-r>${c.img ? `<img src="${c.img}" alt="" loading="lazy">` : '<div class="camp-glow"></div>'}<div><span class="mono">${esc(c.role)}</span><b>${esc(c.org)}</b><p>${esc(c.note)}</p></div></article>`).join('')}</div>
  </div>
</section>

<section class="sec pin" id="process" data-steps="${process.length}"><div class="stick">
  <h2 class="h3 proc-title">Four steps.<br>Count them.</h2>
  <div class="stack proc-col">
    ${process.map((p, i) => `<div class="step" data-step="${i}"><p class="mono kicker gold">${esc(p.kicker)}</p><h3 class="h2">${words(esc(p.title))}</h3><p class="lead">${esc(p.body)}</p></div>`).join('')}
  </div>
  <div class="digits">${process.map((p, i) => `<button type="button" class="digit" data-go="process:${i}" aria-label="Step ${i + 1}: ${esc(p.title)}"><span class="num">${i + 1}</span><span class="refl" aria-hidden="true">${i + 1}</span><span class="mono cap">${esc(p.title)}</span></button>`).join('')}</div>
</div></section>

<section class="sec pin" id="ways" data-steps="${ways.options.length}"><div class="stick">
  <h2 class="h3 ways-title">${esc(ways.title)}</h2>
  <div class="plans">${ways.options.map((o, i) => `<button type="button" class="plan" data-go="ways:${i}"><span><b>${esc(o.name)}</b><small>${esc(o.note)}</small></span><em>${esc(o.when)}</em></button>`).join('')}</div>
  <div class="stack plan-col">${ways.options.map((o, i) => `<div class="step" data-step="${i}"><p class="lead">${esc(o.blurb)}</p><ul class="ticks">${o.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul><a class="btn mag" href="#contact"><span>Start a conversation</span></a></div>`).join('')}</div>
</div></section>

<section class="sec pin" id="contact" data-vh="130"><div class="stick">
  <form class="contact" id="form" novalidate>
    <p class="mono kicker">Contact</p>
    <h2 class="h2">${words(esc(contact.title))}</h2>
    <fieldset><legend class="mono">What's this about?</legend>
      <div class="pick">${contact.topics.map(t => `<label><input type="checkbox" name="topic" value="${esc(t)}"><span>${esc(t)}</span></label>`).join('')}</div></fieldset>
    <div class="fields">
      <label><span class="mono">Name</span><input name="name" autocomplete="name" required></label>
      <label><span class="mono">Email</span><input name="email" type="email" autocomplete="email" required></label>
      <label class="full"><span class="mono">Message</span><textarea name="message" rows="3"></textarea></label>
    </div>
    <div class="row"><button class="btn mag" type="submit"><span>Send message</span></button><span class="note" id="note" role="status">Opens your email app · or write to ${esc(site.email)}</span></div>
  </form>
</div></section>

<section class="sec pin footer-sec" id="footer" data-vh="100"><div class="stick">
  <div class="foot-top">
    <div><h2 class="h3">Have something<br>in <em>mind?</em></h2><button type="button" class="mail mag" id="copy">${esc(site.email)} <span class="mono">Copy</span></button></div>
    <nav class="foot-links"><a href="${site.github}" target="_blank" rel="noopener">GitHub</a><a href="${site.linkedin}" target="_blank" rel="noopener">LinkedIn</a><a href="${site.resume}" target="_blank" rel="noopener">Résumé</a></nav>
  </div>
  <div class="giant" id="giant" aria-hidden="true">${esc(site.word)}</div>
  <p class="fine mono">© ${new Date().getFullYear()} ${esc(site.name)} · Built with Three.js · Hand model: WebXR Input Profiles (MIT)</p>
</div></section>`;

$('#links').innerHTML = [['story', 'Story'], ['skills', 'Skills'], ['work', 'Work'], ['experience', 'Experience'], ['contact', 'Contact']]
  .map(([id, n]) => `<a href="#${id}" data-nav="${id}">${n}</a>`).join('');

// overlays that sit on top of 3D objects
$('#overlay').innerHTML = `
  <div class="screen skill-screen" id="skillScreen"><div class="in"><div class="ss-head"><span class="ss-ico"></span><div><b></b><small class="mono"></small></div></div><div class="ss-bars">${'<i></i>'.repeat(8)}</div><div class="ss-foot mono"></div></div></div>
  <div class="held" id="held">${work.map((w, i) => `<div class="held-item" data-i="${i}" style="--c:${w.accent}">${w.video
    ? `<video muted playsinline loop preload="none" poster="media/${w.video}-poster.jpg" data-src="media/${w.video}.mp4"></video>`
    : `<div class="held-art"><span class="mono">${esc(w.kind)}</span><b>${esc(w.name)}</b><em>${esc(w.stat)}</em></div>`}<span class="held-label mono">${esc(w.name)}</span></div>`).join('')}</div>
  ${ways.options.map((o, i) => `<div class="screen palm-screen" id="palm${i}"><div class="in"><span class="mono">${pad(i + 1)}</span><b>${esc(o.name)}</b><small>${esc(o.when)}</small></div></div>`).join('')}
  <div class="tip" id="tip" role="tooltip"></div>`;

/* ═════════════════════════ SECTIONS / TIMELINE ═════════════════════════ */
const secs = $$('.sec').map(el => ({ id: el.id, el, pin: el.classList.contains('pin'), steps: +(el.dataset.steps || 1), vh: +(el.dataset.vh || 0) }));
secs.forEach(s => { if (s.pin) s.el.style.height = (s.vh || (s.steps * 95 + 60)) + 'vh'; });
const S = Object.fromEntries(secs.map(s => [s.id, s]));
let VH = innerHeight;
function measure() { VH = innerHeight; secs.forEach(s => { s.top = s.el.offsetTop; s.h = s.el.offsetHeight; }); }

// colours
const RAY = { violet: '#7b5cff', cyan: '#38d9ff', gold: '#ffc861', lav: '#b9a2ff', teal: '#3ddbb0' };
const ICON_INDEX = Object.fromEntries(icons.map((d, i) => [d.id, i]));
const PALM_ICONS = ['python', 'react', 'github'].map(id => ICON_INDEX[id]);
const BG0 = { rays: 0, bokeh: 0, horizon: 0, spot: 0, stars: 0, aurora: 0, glow: 0, intro: 0 };

// per-section state as a function of local progress p (0..1)
const stepQ = (p, n) => clamp(p * n - 0.5, 0, n - 1);          // continuous step position
const stepBlend = q => { const a = Math.floor(q), f = q - a; return [a, Math.min(a + 1, Math.ceil(q)), smooth(clamp((f - 0.3) / 0.4))]; };
const mixHex = (h1, h2, t) => C(h1).lerp(C(h2), t);

function stateOf(id, p) {
  const st = { pose: POSES.point, place: { x: 0.15, y: 0, s: 1 }, bg: { ...BG0, rays: 1, glow: 1 }, ray: C(RAY.violet), layout: 'orbit', group: null, lead: -1, accent: '#7b5cff', active: 0 };
  switch (id) {
    case 'hero': break;
    case 'story': Object.assign(st, { pose: POSES.relax, place: { x: 0.3, y: -0.02, s: 0.82 }, bg: { ...BG0, rays: 0.45, stars: 0.35, glow: 0.6 }, layout: 'drift' }); break;
    case 'skills': {
      const q = stepQ(p, skills.length), [a, b, f] = stepBlend(q), i = Math.round(q);
      Object.assign(st, { place: { x: 0.17, y: 0, s: 1 }, ray: mixHex(skills[a].accent, skills[b].accent, f), group: skills[i].group, active: i, accent: skills[i].accent });
      st.lead = icons.findIndex(d => d.group === skills[i].group); break;
    }
    case 'work': {
      const q = stepQ(p, work.length), [a, b, f] = stepBlend(q), i = Math.round(q);
      Object.assign(st, { pose: POSES.pinch, place: { x: -0.24, y: 0.1, s: 1 }, bg: { ...BG0, bokeh: 1, rays: 0.3, glow: 0.55 }, ray: mixHex(work[a].accent, work[b].accent, f), layout: 'side', active: i, accent: work[i].accent }); break;
    }
    case 'experience': Object.assign(st, { pose: POSES.relax, place: { x: 0.34, y: -0.05, s: 0.78 }, bg: { ...BG0, stars: 0.55, bokeh: 0.25, glow: 0.35 }, ray: C(RAY.lav), layout: 'drift' }); break;
    case 'process': {
      const q = stepQ(p, 4), [a, b, f] = stepBlend(q), names = ['one', 'two', 'three', 'four'];
      Object.assign(st, { pose: blendPose(POSES[names[a]], POSES[names[b]], f), place: { x: 0.22, y: 0.12, s: 0.8 }, bg: { ...BG0, horizon: 1, glow: 0.7 }, ray: C(RAY.gold), layout: 'bracelet', active: Math.round(q) }); break;
    }
    case 'ways': {
      const q = stepQ(p, 3);
      Object.assign(st, { pose: POSES.palm, place: { x: 0, y: 0.1, s: 0.9 }, bg: { ...BG0, spot: 1, glow: 0.3 }, ray: C(RAY.lav), layout: 'palm', active: Math.round(q) }); break;
    }
    case 'contact': Object.assign(st, { pose: POSES.point, place: { x: 0.22, y: 0, s: 0.95 }, bg: { ...BG0, stars: 1, rays: 0.35, glow: 0.8 }, ray: C(RAY.violet), layout: 'scatter' }); break;
    case 'footer': Object.assign(st, { pose: POSES.reach, place: { x: 0.16, y: -0.04, s: 1.05 }, bg: { ...BG0, aurora: 1, rays: 0.2, glow: 0.6 }, ray: C(RAY.teal), layout: 'drift' }); break;
  }
  if (innerWidth < 800) {   // phones: keep the hand clear of the text
    const M = { hero: [0.5, 0.36, 0.72], skills: [-0.2, 0.26], work: [0, 0.27], process: [0.6, 0.1], contact: [2.3, 0.32], story: [1.7, -0.32], experience: [1.7, -0.32] }[id];
    if (M) st.place = { ...st.place, x: M[0], y: st.place.y + M[1], s: M[2] || st.place.s };
    if (id === 'contact') st.layout = 'drift';
  }
  return st;
}
function localP(s, y) { return s.pin ? clamp((y - s.top) / Math.max(1, s.h - VH)) : clamp((y - s.top + VH * 0.3) / Math.max(1, s.h)); }

// current blended scene state for scroll position y
function sceneState(y) {
  let i = 0;
  for (let k = 0; k < secs.length; k++) if (y >= secs[k].top - VH * 0.3) i = k;
  const A = secs[i], B = secs[i + 1];
  const sa = stateOf(A.id, localP(A, y));
  if (!B) return { ...sa, from: A.id, to: A.id, t: 0 };
  const t0 = B.top - VH, t = easeIO((y - t0) / (VH * 0.7));
  if (t <= 0) return { ...sa, from: A.id, to: A.id, t: 0 };
  const sb = stateOf(B.id, localP(B, y));
  const bg = {}; for (const k in BG0) bg[k] = lerp(sa.bg[k], sb.bg[k], t);
  return {
    pose: blendPose(sa.pose, sb.pose, t), place: { x: lerp(sa.place.x, sb.place.x, t), y: lerp(sa.place.y, sb.place.y, t), s: lerp(sa.place.s, sb.place.s, t) },
    bg, ray: sa.ray.clone().lerp(sb.ray, t), layoutA: sa.layout, layoutB: sb.layout, t,
    group: t < 0.5 ? sa.group : sb.group, lead: t < 0.5 ? sa.lead : sb.lead, accent: t < 0.5 ? sa.accent : sb.accent,
    active: t < 0.5 ? sa.active : sb.active, from: A.id, to: B.id, sa, sb,
  };
}

/* ═════════════════════════ ICON LAYOUTS (world space) ═════════════════════════ */
const ORBIT = [[-0.46, 0.02, 0.15], [-0.4, -0.26, 0.05], [-0.26, 0.18, -0.25], [-0.3, -0.42, 0.28], [0.14, 0.3, -0.2], [0.32, 0.12, 0.12],
  [0.4, -0.14, -0.15], [0.3, -0.38, 0.22], [-0.14, -0.55, 0.32], [-0.52, 0.2, -0.3], [0.5, 0.32, -0.25], [0.18, -0.58, 0.05], [-0.38, -0.66, 0.12]];
const tmp = new THREE.Vector3();
function layout(name, it, n, W, H, VW, t, st, mobile) {
  const i = it.i, out = { p: new THREE.Vector3(), s: 1, glow: 0.6, accent: null };
  const mo = mobile ? 0.62 : 1;
  switch (name) {
    case 'orbit': {
      const o = ORBIT[i % ORBIT.length];
      out.p.set(W.tip.x + o[0] * H * mo, W.tip.y + o[1] * H * mo + Math.sin(t * 0.9 + it.seed) * 0.012 * H, o[2]);
      if (st.group) {
        const inG = it.d.group === st.group || it.d.group === 'all';
        if (i === st.lead) { out.p.set(W.tip.x - (mobile ? 0.14 : 0.27) * H, W.tip.y + 0.04 * H, 0.4); out.s = mobile ? 1.7 : 2.25; out.glow = 1.6; out.accent = st.accent; }
        else if (inG) { out.s = 1.12; out.glow = 1.35; out.accent = st.accent; }
        else { out.s = 0.8; out.glow = 0.3; }
      }
      break;
    }
    case 'side': {
      const a = i / n * Math.PI * 2 + t * 0.18;
      out.p.set(-VW * (mobile ? 0.36 : 0.43), 0.06 * H + Math.sin(a) * 0.16 * H, -0.3 + Math.cos(a) * 0.2);
      out.p.x += Math.cos(a) * 0.06 * H; out.s = 0.42; out.glow = 0.5; break;
    }
    case 'bracelet': {
      // a tilted ring that orbits the hand: front icons pass in front of it, back icons behind
      const a = i / n * Math.PI * 2 + t * 0.5;
      const R = Math.max((W.width || 0.1) * 1.25, 0.16 * H);
      tmp.copy(W.wrist).lerp(W.palm, 0.55);
      tmp.y = Math.max(tmp.y, -0.5 * H + R * 0.45 + 0.08 * H);      // keep the ring on screen
      out.p.set(tmp.x + Math.cos(a) * R, tmp.y + Math.sin(a) * R * 0.34, tmp.z + Math.sin(a) * R);
      const front = (Math.sin(a) + 1) / 2;                            // 0 = behind, 1 = in front
      out.s = 0.34 + 0.16 * front; out.glow = 0.5 + 0.7 * front; break;
    }
    case 'palm': {
      const j = PALM_ICONS.indexOf(i);
      if (j >= 0) {
        const act = j === st.active;
        out.p.set(W.palm.x + (j - 1) * (mobile ? 0.19 : 0.21) * H, W.palm.y + (0.46 + (act ? 0.05 : 0)) * H, 0.2 + (act ? 0.1 : 0));
        out.s = (act ? 1.75 : 1.35) * (mobile ? 0.75 : 1); out.glow = act ? 1.5 : 0.7; out.accent = act ? '#b9a2ff' : null;
      } else {
        const a = i / n * Math.PI * 2 + t * 0.3;
        out.p.set(W.palm.x + Math.cos(a) * 0.24 * H, W.palm.y + 0.12 * H, Math.sin(a) * 0.24 * H); out.s = 0.22; out.glow = 0.5;
      }
      break;
    }
    case 'scatter': {
      const o = ORBIT[(i + 3) % ORBIT.length];
      out.p.set(W.tip.x + o[0] * H * 1.05 * mo, W.tip.y + o[1] * H * 0.9 * mo + Math.sin(t + it.seed) * 0.015 * H, o[2]); out.s = 0.8; out.glow = 0.7; break;
    }
    case 'drift': default: {
      const o = ORBIT[i % ORBIT.length];
      out.p.set(VW * (mobile ? 0.1 : 0.3) + o[0] * H * 0.9 * mo, 0.05 * H + o[1] * H * 1.1 * mo + Math.sin(t * 0.7 + it.seed) * 0.02 * H, o[2] - 0.9); out.s = 0.55; out.glow = 0.3;
    }
  }
  return out;
}

/* ═════════════════════════ ENGINE ═════════════════════════ */
const stage = new Stage($('#gl'));
stage.buildIcons(icons);
const handReady = stage.hand.load(import.meta.env.BASE_URL + 'models/hand.glb').catch(e => console.error('hand failed to load', e));

const lenis = reduce ? null : new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
const goTo = y => lenis ? lenis.scrollTo(y, { duration: 1.6 }) : window.scrollTo(0, y);

measure();
addEventListener('resize', () => { measure(); });
addEventListener('load', measure);
new ResizeObserver(measure).observe($('#main'));

document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]');
  if (b) { const [id, i] = b.dataset.go.split(':'); const s = S[id]; goTo(s.top + (s.h - VH) * ((+i + 0.5) / s.steps)); return; }
  const a = e.target.closest('a[href^="#"]');
  if (a) { const t = document.querySelector(a.getAttribute('href')); if (t) { e.preventDefault(); goTo(t.offsetTop + (t.id === 'hero' ? 0 : 1)); } }
});

$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target), topics = f.getAll('topic').join(', ') || 'Hello';
  const body = `${f.get('message') || ''}\n\nFrom ${f.get('name') || ''} (${f.get('email') || ''})`;
  location.href = `mailto:${site.email}?subject=${encodeURIComponent('Portfolio: ' + topics)}&body=${encodeURIComponent(body)}`;
  $('#note').textContent = `If nothing opened, email ${site.email}`;
});
$('#copy').addEventListener('click', async () => {
  const m = $('#copy .mono');
  try { await navigator.clipboard.writeText(site.email); m.textContent = 'Copied'; } catch { m.textContent = 'Select & copy'; }
  setTimeout(() => (m.textContent = 'Copy'), 1800);
});

/* slot-machine numbers */
function rollSlot(el, on) {
  const dgs = $$('.dg', el), txt = el.dataset.slot.replace(/\D/g, '');
  dgs.forEach((d, k) => {
    const n = on ? +txt[k] : 0;
    d.firstChild.style.transition = reduce ? 'none' : `transform ${0.9 + k * 0.12}s cubic-bezier(.16,1,.3,1) ${k * 0.05}s`;
    d.firstChild.style.transform = `translateY(${-n * 10}%)`;
  });
}

/* step text scrubbing */
const stacks = ['skills', 'work', 'process', 'ways'].map(id => ({ id, steps: $$(`#${id} .step`), btns: $$(`#${id} [data-go]`), last: -1 }));
function scrubStack(stack, q) {
  stack.steps.forEach((el, j) => {
    const d = q - j, ad = Math.abs(d), v = 1 - smooth(clamp((ad - 0.22) / 0.28));
    el.style.opacity = v.toFixed(3);
    el.style.transform = `translate3d(0,${(-d * 70).toFixed(1)}px,0)`;
    el.style.filter = v > 0.99 ? 'none' : `blur(${((1 - v) * 12).toFixed(1)}px)`;
    el.style.visibility = v < 0.01 ? 'hidden' : 'visible';
    el.style.pointerEvents = v > 0.6 ? 'auto' : 'none';
    $$('.w > span', el).forEach((w, k, all) => {
      const dw = d < 0 ? d - k * 0.035 : d + (all.length - k) * 0.025;
      const vw = 1 - smooth(clamp((Math.abs(dw) - 0.18) / 0.3));
      w.style.transform = `translate3d(0,${((1 - vw) * (dw < 0 ? 105 : -105)).toFixed(1)}%,0)`;
    });
  });
  const i = Math.round(q);
  if (i !== stack.last) {
    stack.last = i;
    stack.btns.forEach((b, j) => b.classList.toggle('on', j === i));
    $$('.slot', stack.steps[i]).forEach(s => rollSlot(s, true));
    stack.steps.forEach((el, j) => j !== i && $$('.slot', el).forEach(s => rollSlot(s, false)));
  }
}

/* scroll reveals for normal sections */
const reveals = $$('[data-r]');
let statsRolled = false;
function revealAll() {
  for (const el of reveals) {
    const r = el.getBoundingClientRect();
    if (r.top > VH * 1.1 || r.bottom < -VH * 0.2) continue;
    const p = ease((VH * 0.94 - r.top) / (VH * 0.32));
    el.style.opacity = p.toFixed(3);
    el.style.transform = `translate3d(0,${((1 - p) * 48).toFixed(1)}px,0)`;
    el.style.filter = p > 0.99 ? 'none' : `blur(${((1 - p) * 8).toFixed(1)}px)`;
  }
  if (!statsRolled && $('.stats').getBoundingClientRect().top < VH * 0.8) { statsRolled = true; $$('.stats .slot').forEach(s => rollSlot(s, true)); }
}

/* cursor + magnetic */
const cur = $('#cursor'), tip = $('#tip');
const ptr = { x: innerWidth / 2, y: innerHeight / 2, cx: innerWidth / 2, cy: innerHeight / 2, hot: false };
addEventListener('pointermove', e => {
  ptr.x = e.clientX; ptr.y = e.clientY;
  ptr.hot = !!e.target.closest('a,button,input,textarea,label');
}, { passive: true });
if (touch) cur.style.display = 'none';
$$('.mag').forEach(el => {
  el.addEventListener('pointermove', e => { if (reduce || touch) return; const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`; });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
});

/* overlays */
const skillScreen = $('#skillScreen'), held = $('#held'), heldItems = $$('.held-item'), palmScreens = ways.options.map((_, i) => $('#palm' + i)), giant = $('#giant');
let lastSkill = -1;
function fillSkill(i) {
  const s = skills[i];
  skillScreen.style.setProperty('--c', s.accent);
  $('.ss-ico', skillScreen).innerHTML = svg(s.tools[0][0]);
  $('b', skillScreen).textContent = s.title;
  $('small', skillScreen).textContent = `${pad(i + 1)} · ${s.tools.length} tools`;
  $('.ss-foot', skillScreen).textContent = s.proof[0][1];
  $$('.ss-bars i', skillScreen).forEach((b, j) => (b.style.height = (28 + ((j * 41 + i * 29) % 66)) + '%'));
}
function placeOn(el, it, op, sizeMul = 1) {
  const p = stage.project(it.pos, {}), size = stage.pxSize(it.pos, it.scale * stage.iconSize) * sizeMul;
  el.style.width = el.style.height = size + 'px';
  el.style.transform = `translate3d(${p.x - size / 2}px,${p.y - size / 2}px,0)`;
  el.style.opacity = op.toFixed(3);
  el.style.visibility = op < 0.02 ? 'hidden' : 'visible';
}
let curVideo = -1;
function setVideo(i) {
  if (i === curVideo) return; curVideo = i;
  heldItems.forEach((h, j) => {
    const v = $('video', h); if (!v) return;
    if (j === i) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
  });
}

/* ═════════════════════════ FRAME LOOP ═════════════════════════ */
const startT = performance.now();
let last = startT, activeNav = '', lastBody = '';
const sm = { ray: C(RAY.violet), bg: { ...BG0, rays: 1, glow: 1, intro: 1 }, focal: { x: innerWidth * 0.62, y: innerHeight * 0.38 } };
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000, it0 = (now - startT) / 1000;
  lenis && lenis.raf(now);
  const y = window.scrollY, st = sceneState(y), view = stage.view, H = view.visH;
  const intro = reduce ? 1 : clamp((it0 - 0.1) / 1.4);

  // background (smoothed)
  const kb = 1 - Math.exp(-dt * 3);
  for (const k in BG0) sm.bg[k] = lerp(sm.bg[k], k === 'intro' ? 1 - ease(intro) : st.bg[k], k === 'intro' ? 1 : kb);
  sm.ray.lerp(st.ray, kb);

  // hand
  stage.hand.update(dt, t, st.pose, st.place, view, stage.mouse, reduce);
  const W = stage.hand.world;
  const tipPx = stage.project(W.tip, {});
  if (stage.hand.ready) { sm.focal.x = lerp(sm.focal.x, tipPx.x, 0.3); sm.focal.y = lerp(sm.focal.y, tipPx.y, 0.3); }

  // icons
  stage.iconSize = (view.mobile ? 0.085 : 0.12) * H;
  const n = stage.icons.length, ki = reduce ? 1 : 1 - Math.exp(-dt * 6);
  for (const icn of stage.icons) {
    const a = layout(st.layoutA || st.layout || 'orbit', icn, n, W, H, view.visW, t, st.sa || st, view.mobile);
    let target = a;
    if (st.layoutB && st.t > 0) {
      const b = layout(st.layoutB, icn, n, W, H, view.visW, t, st.sb, view.mobile);
      const tt = clamp(st.t * 1.25 - icn.i * 0.02);   // staggered hand-off
      target = { p: a.p.clone().lerp(b.p, tt), s: lerp(a.s, b.s, tt), glow: lerp(a.glow, b.glow, tt), accent: tt < 0.5 ? a.accent : b.accent };
    }
    const pop = reduce ? 1 : clamp((it0 - 0.9 - icn.i * 0.06) / 0.7), popE = pop < 1 ? 1 + 2.2 * Math.pow(pop - 1, 3) + 1.2 * Math.pow(pop - 1, 2) : 1;
    icn.pos.lerp(target.p, ki); icn.scale = lerp(icn.scale, target.s * stage.iconSize * popE, ki); icn.glow = lerp(icn.glow, target.glow, ki);
    icn.g.position.copy(icn.pos); icn.g.scale.setScalar(Math.max(0.0001, icn.scale));
    icn.g.rotation.set(-icn.pos.y * 0.35 + Math.sin(t * 0.7 + icn.seed) * 0.08 + stage.mouse.y * 0.2, -icn.pos.x * 0.32 + Math.cos(t * 0.6 + icn.seed) * 0.1 + stage.mouse.x * 0.3, Math.sin(t * 0.5 + icn.seed) * 0.05);
    const ac = C(target.accent || '#6d6bff');
    icn.rimMat.color.lerp(ac.multiplyScalar(0.6 + icn.glow), ki);
    icn.rimMat.opacity = clamp(0.35 + icn.glow * 0.45);
  }
  stage.render(dt, t, { ...sm.bg, ray: sm.ray }, sm.focal);

  // which section is "current" for UI purposes
  const curId = st.t > 0.5 ? st.to : st.from;
  if (curId !== lastBody) { lastBody = curId; document.body.dataset.sec = curId; }
  const navId = curId === 'hero' ? '' : curId;
  if (navId !== activeNav) { activeNav = navId; $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === navId || (navId === 'footer' && a.dataset.nav === 'contact'))); }
  $('#progress').style.transform = `scaleX(${(y / Math.max(1, document.documentElement.scrollHeight - VH)).toFixed(4)})`;

  // stacks
  for (const sk of stacks) { const s = S[sk.id]; scrubStack(sk, stepQ(localP(s, y), sk.steps.length)); }
  revealAll();

  // overlays (sizes in icon units to px)
  for (const icn of stage.icons) icn.scale /= stage.iconSize;
  const wSkills = st.from === 'skills' ? 1 - st.t : st.to === 'skills' ? st.t : 0;
  const lead = st.lead >= 0 ? stage.icons[st.lead] : null;
  if (st.lead >= 0 && st.active !== lastSkill && (st.from === 'skills' || st.to === 'skills')) { lastSkill = st.active; fillSkill(skills.findIndex(s => s.group === st.group)); }
  const ssOp = lead ? clamp((lead.scale - 1.7) / 0.4) * wSkills : 0;
  placeOn(skillScreen, lead || stage.icons[0], ssOp, 0.86);
  stage.icons.forEach(ic => { ic.face.material.opacity = 1; });
  if (lead) lead.face.material.opacity = 1 - ssOp * 0.9;
  const wWays = st.from === 'ways' ? 1 - st.t : st.to === 'ways' ? st.t : 0;
  palmScreens.forEach((el, j) => { const ic = stage.icons[PALM_ICONS[j]], op = clamp((ic.scale - 1.1) / 0.25) * wWays; placeOn(el, ic, op, 0.86); ic.face.material.opacity = Math.min(ic.face.material.opacity, 1 - op * 0.85); el.classList.toggle('on', j === st.active); });
  for (const icn of stage.icons) icn.scale *= stage.iconSize;

  // held work card
  const wWork = st.from === 'work' ? 1 - st.t : st.to === 'work' ? st.t : 0;
  const pin = stage.project(W.pinch, {});
  const hw = Math.min(innerWidth * (view.mobile ? 0.62 : 0.3), 500);
  held.style.width = hw + 'px';
  held.style.transform = `translate3d(${view.mobile ? (innerWidth - hw) / 2 : pin.x - hw * 0.1}px,${pin.y - hw * 0.625 * (view.mobile ? 0.7 : 0.42)}px,0) perspective(900px) rotateY(${12 + stage.mouse.x * 8}deg) rotateX(${4 - stage.mouse.y * 6}deg) rotateZ(-7deg) scale(${(0.6 + 0.4 * ease(wWork)).toFixed(3)})`;
  held.style.opacity = ease(wWork).toFixed(3);
  held.style.visibility = wWork < 0.02 ? 'hidden' : 'visible';
  const wq = stepQ(localP(S.work, y), work.length);
  heldItems.forEach((h, j) => { const v = 1 - smooth(clamp((Math.abs(wq - j) - 0.2) / 0.3)); h.style.opacity = v.toFixed(3); h.style.transform = `scale(${(0.92 + 0.08 * v).toFixed(3)})`; });
  setVideo(wWork > 0.5 ? Math.round(wq) : -1);
  document.documentElement.style.setProperty('--accent', st.accent);

  // footer word: let the hand pass in front of the letters
  const palmPx = stage.project(W.palm, {});
  if (st.from === 'footer' || st.to === 'footer') { const gr = giant.getBoundingClientRect(); giant.style.setProperty('--hx', (palmPx.x - gr.left) + 'px'); giant.style.setProperty('--hy', ((tipPx.y + palmPx.y) / 2 - gr.top) + 'px'); }

  // spark at fingertip
  $('#spark').style.transform = `translate3d(${tipPx.x}px,${tipPx.y}px,0)`;

  // cursor
  ptr.cx = lerp(ptr.cx, ptr.x, 0.22); ptr.cy = lerp(ptr.cy, ptr.y, 0.22);
  const hov = stage.pick(ptr.x, ptr.y);
  cur.style.transform = `translate3d(${ptr.cx}px,${ptr.cy}px,0)`;
  cur.classList.toggle('hot', ptr.hot || !!hov);
  if (hov && !touch) { tip.innerHTML = `<b>${esc(hov.d.label)}</b>`; tip.style.transform = `translate3d(${ptr.x + 18}px,${ptr.y - 10}px,0)`; tip.classList.add('on'); }
  else tip.classList.remove('on');
}
document.body.classList.add('booted');
handReady.then(() => document.body.classList.add('hand-ready'));
requestAnimationFrame(frame);
