// 3D hand rig. Model: WebXR Input Profiles "generic-hand" (MIT, © Amazon).
// The model's joints are flat, so we re-link them into finger chains,
// derive anatomical curl axes, and pose the fingers procedurally.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// i/m/r/p: curl of index, middle, ring, pinky (0 straight, 1 curled)
// t: [thumb curl, thumb opposition]; root: euler xyz; x/y: offset in view units; s: scale
export const POSES = {
  point: { i: 0, m: 1, r: 1, p: 1, t: [0.75, -0.75], root: [0.10, 4.45, 3.14] },
  pinch: { i: 0.5, m: 0.6, r: 0.7, p: 0.8, t: [0.3, -1.25], root: [0.10, 5.40, 3.14] },
  one:   { i: 0, m: 1, r: 1, p: 1, t: [0.85, -0.5], root: [0.05, 4.60, 3.14] },
  two:   { i: 0, m: 0, r: 1, p: 1, t: [0.85, -0.5], root: [0.05, 4.62, 3.14] },
  three: { i: 0, m: 0, r: 0, p: 1, t: [0.85, -0.5], root: [0.05, 4.64, 3.14] },
  four:  { i: 0, m: 0, r: 0, p: 0, t: [0.85, -0.5], root: [0.05, 4.66, 3.14] },
  palm:  { i: 0.1, m: 0.1, r: 0.12, p: 0.15, t: [0.1, 0.2], root: [1.20, 1.57, 3.14] },
  relax: { i: 0.2, m: 0.35, r: 0.45, p: 0.55, t: [0.35, -0.6], root: [0.15, 4.3, 3.05] },
  reach: { i: 0.05, m: 0.15, r: 0.25, p: 0.35, t: [0.2, -0.3], root: [0.35, 4.25, 2.95] },
};
export const blendPose = (a, b, t, out = {}) => {
  for (const k of ['i', 'm', 'r', 'p']) out[k] = a[k] + (b[k] - a[k]) * t;
  out.t = [a.t[0] + (b.t[0] - a.t[0]) * t, a.t[1] + (b.t[1] - a.t[1]) * t];
  out.root = a.root.map((v, j) => v + (b.root[j] - v) * t);
  return out;
};
export const clonePose = p => ({ ...p, t: [...p.t], root: [...p.root] });

const F = ['index', 'middle', 'ring', 'pinky'];
const chain = f => f === 'thumb'
  ? ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip']
  : [f + '-finger-phalanx-proximal', f + '-finger-phalanx-intermediate', f + '-finger-phalanx-distal', f + '-finger-tip'];

export class Hand {
  constructor(scene) {
    this.scene = scene;
    this.pivot = new THREE.Group(); scene.add(this.pivot);
    this.B = {}; this.rest = {}; this.AX = {};
    this.ready = false;
    this.cur = clonePose(POSES.point); this.place = { x: 0.14, y: 0, s: 1 };
    this.world = { tip: new THREE.Vector3(), thumb: new THREE.Vector3(), pinch: new THREE.Vector3(), wrist: new THREE.Vector3(), palm: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0) };
    this.tipLight = new THREE.PointLight(0xfff0d8, 0.45, 1.0, 2); scene.add(this.tipLight);
  }

  load(url) {
    const loader = new GLTFLoader();
    if (window.__HAND_B64) {   // inlined copy (used by hosted previews that can't serve .glb)
      const buf = Uint8Array.from(atob(window.__HAND_B64), c => c.charCodeAt(0)).buffer;
      return new Promise((res, rej) => loader.parse(buf, '', g => { this._setup(g.scene); res(); }, rej));
    }
    return new Promise((res, rej) => loader.load(url, g => { this._setup(g.scene); res(); }, undefined, rej));
  }

  _setup(m) {
    const B = this.B;
    m.traverse(o => {
      if (o.name) B[o.name] = o;
      if (o.isMesh) {
        o.frustumCulled = false;
        o.material = new THREE.MeshPhysicalMaterial({
          color: 0xf2a88a, roughness: 0.48, metalness: 0, sheen: 1, sheenColor: new THREE.Color(0xff9a80),
          sheenRoughness: 0.4, clearcoat: 0.2, clearcoatRoughness: 0.55, emissive: 0x120404, emissiveIntensity: 0.3,
        });
      }
    });
    m.updateMatrixWorld(true);
    for (const f of ['thumb', ...F]) {
      const c = ['wrist', ...(f === 'thumb' ? [] : [f + '-finger-metacarpal']), ...chain(f)];
      for (let i = 1; i < c.length; i++) B[c[i - 1]].attach(B[c[i]]);
    }
    m.updateMatrixWorld(true);
    const wp = n => B[n].getWorldPosition(new THREE.Vector3());
    this.handLen = wp('middle-finger-tip').distanceTo(wp('wrist'));
    m.position.copy(wp('wrist')).negate();
    this.pivot.add(m); m.updateMatrixWorld(true);
    const nW = new THREE.Vector3().crossVectors(
      wp('index-finger-phalanx-proximal').sub(wp('wrist')),
      wp('pinky-finger-phalanx-proximal').sub(wp('wrist'))).normalize();
    for (const f of [...F, 'thumb']) {
      const c = chain(f);
      for (let i = 0; i < 3; i++) {
        const d = wp(c[i + 1]).sub(wp(c[i])).normalize();
        this.AX[c[i]] = new THREE.Vector3().crossVectors(d, nW).normalize()
          .applyQuaternion(B[c[i]].getWorldQuaternion(new THREE.Quaternion()).invert());
      }
    }
    this.AX.opp = wp('index-finger-phalanx-proximal').sub(wp('wrist')).normalize()
      .applyQuaternion(B['thumb-metacarpal'].getWorldQuaternion(new THREE.Quaternion()).invert());
    for (const k in B) this.rest[k] = B[k].quaternion.clone();
    this.ready = true;
  }

  _apply(p) {
    const { B, AX, rest } = this;
    for (const k in rest) B[k].quaternion.copy(rest[k]);
    const c = { index: p.i, middle: p.m, ring: p.r, pinky: p.p };
    for (const f of F) chain(f).slice(0, 3).forEach((n, k) => B[n].rotateOnAxis(AX[n], c[f] * [1.45, 1.7, 1.1][k]));
    B['thumb-metacarpal'].rotateOnAxis(AX.opp, p.t[1]);
    chain('thumb').slice(0, 3).forEach((n, k) => B[n].rotateOnAxis(AX[n], p.t[0] * [0.5, 0.9, 1.0][k]));
  }

  // target: blended pose; place: {x,y,s}; view: {visW, visH, mobile}; mouse: {x,y}
  update(dt, t, target, place, view, mouse, still) {
    if (!this.ready) return;
    const k = still ? 1 : 1 - Math.exp(-dt * 7);
    const c = this.cur;
    for (const key of ['i', 'm', 'r', 'p']) c[key] += (target[key] - c[key]) * k;
    for (let j = 0; j < 2; j++) c.t[j] += (target.t[j] - c.t[j]) * k;
    for (let j = 0; j < 3; j++) c.root[j] += (target.root[j] - c.root[j]) * k;
    for (const key of ['x', 'y', 's']) this.place[key] += (place[key] - this.place[key]) * k;
    this._apply(c);

    const idle = still ? 0 : 1, P = this.place;
    this.pivot.rotation.set(
      c.root[0] + mouse.y * 0.1 + Math.sin(t * 0.8) * 0.02 * idle,
      c.root[1] + mouse.x * 0.22,
      c.root[2] + Math.sin(t * 0.6) * 0.015 * idle);
    const size = (view.mobile ? 0.5 : 0.64) * P.s;
    this.pivot.scale.setScalar(size * view.visH / this.handLen);
    const xOff = view.mobile ? P.x * 0.25 : P.x;
    this.pivot.position.set(xOff * view.visW, (-0.6 + P.y + (view.mobile ? 0.12 : 0)) * view.visH + Math.sin(t * 0.9) * 0.015 * idle, 0);
    this.pivot.updateMatrixWorld(true);

    const B = this.B, W = this.world;
    B['index-finger-tip'].getWorldPosition(W.tip);
    B['thumb-tip'].getWorldPosition(W.thumb);
    W.pinch.copy(W.tip).lerp(W.thumb, 0.5);
    B['wrist'].getWorldPosition(W.wrist);
    B['middle-finger-metacarpal'].getWorldPosition(W.palm);
    // hand width across the knuckles (used to size the icon bracelet)
    W.width = B['index-finger-phalanx-proximal'].getWorldPosition(new THREE.Vector3())
      .distanceTo(B['pinky-finger-phalanx-proximal'].getWorldPosition(new THREE.Vector3()));
    this.tipLight.position.copy(W.tip).add(new THREE.Vector3(0, 0.05, 0.15));
  }
}
