// One WebGL scene: shader background + 3D hand + glass skill icons + bloom.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Hand } from './hand.js';

const BG_FRAG = /* glsl */`
precision highp float;
uniform float uTime; uniform vec2 uRes; uniform vec2 uFocal;
uniform vec3 uRay; uniform vec3 uBase; uniform vec3 uMid;
uniform vec4 uW1; // rays, bokeh, horizon, spot
uniform vec4 uW2; // stars, aurora, glow, intro
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 h22(vec2 p){ float n=h21(p); return vec2(n,h21(p+n)); }
void main(){
  vec2 frag = gl_FragCoord.xy;
  vec2 f = vec2(uFocal.x, uRes.y - uFocal.y);
  vec2 d = (frag - f) / uRes.y;
  float r = length(d), a = atan(d.y, d.x);
  vec2 uv = frag / uRes.y;
  vec3 col = mix(uMid, uBase, smoothstep(0.0, 1.15, r));

  // light rays from the fingertip
  float ray = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float s = sin(a * (5.0 + fi * 4.0) + uTime * (0.04 + 0.025 * fi) + fi * 1.9);
    ray += pow(max(0.0, s), 22.0 + fi * 14.0) * (0.75 - 0.14 * fi);
  }
  ray *= smoothstep(1.9, 0.02, r) * (0.65 + 0.35 * sin(uTime * 0.6 + a * 3.0));
  col += uRay * ray * uW1.x * 0.36;

  // bokeh discs
  if (uW1.y > 0.001) {
    vec3 pal[5]; pal[0]=vec3(.95,.25,.4); pal[1]=vec3(.2,.85,.55); pal[2]=vec3(1.,.65,.25); pal[3]=vec3(.25,.45,1.); pal[4]=vec3(.75,.4,1.);
    for (int l = 0; l < 2; l++) {
      float sc = l == 0 ? 3.2 : 5.5;
      vec2 g = uv * sc + vec2(uTime * 0.012 * (1.0 + float(l)), uTime * 0.008);
      vec2 id = floor(g), lp = fract(g);
      vec2 c = h22(id) * 0.6 + 0.2;
      float rad = (0.18 + h21(id + 3.1) * 0.22) * (l == 0 ? 1.0 : 0.7);
      float dd = length(lp - c);
      float disc = smoothstep(rad, rad - 0.035, dd) * (0.55 + 0.45 * smoothstep(rad * 0.4, rad, dd));
      int pi = int(mod(h21(id + 7.7) * 5.0, 5.0));
      vec3 pc = pal[0]; if(pi==1)pc=pal[1]; if(pi==2)pc=pal[2]; if(pi==3)pc=pal[3]; if(pi==4)pc=pal[4];
      col += pc * disc * (h21(id + 1.3) > 0.45 ? 1.0 : 0.0) * uW1.y * (l == 0 ? 0.16 : 0.09);
    }
  }

  // blue horizon with a curved grid
  if (uW1.z > 0.001) {
    float y = frag.y / uRes.y;
    vec3 hz = mix(vec3(0.03,0.05,0.32), vec3(0.06,0.10,0.55), smoothstep(1.0, 0.0, y));
    hz += vec3(0.12,0.18,0.6) * exp(-pow((y - 0.12) * 7.0, 2.0)) * 0.6;
    vec2 q = vec2((frag.x - uRes.x * 0.5) / uRes.y, y);
    float arc = q.y - (0.2 - q.x * q.x * 0.18);
    float line = exp(-pow(arc * 260.0, 2.0)) + 0.5 * exp(-pow((arc + 0.035) * 260.0, 2.0));
    float grid = (1.0 - smoothstep(0.0, 0.004, abs(fract(q.x / max(0.05, 0.2 - q.y) * 0.5) - 0.5) - 0.497)) * step(q.y, 0.2 - q.x*q.x*0.18) * 0.15;
    hz += vec3(0.55,0.7,1.0) * (line * 0.7 + grid);
    col = mix(col, hz, uW1.z);
  }

  // spotlight cone from above
  if (uW1.w > 0.001) {
    float y = frag.y / uRes.y;
    float x = (frag.x - f.x) / uRes.y;
    float w = mix(0.05, 0.42, 1.0 - y);
    float cone = smoothstep(w, w * 0.25, abs(x)) * mix(0.2, 1.0, y);
    float floorG = exp(-pow(x * 2.2, 2.0) - pow((y - 0.05) * 9.0, 2.0));
    col = mix(col, col * 0.55, uW1.w * 0.5);
    col += vec3(0.62,0.58,1.0) * (cone * 0.22 + floorG * 0.35) * uW1.w;
  }

  // stars + constellation glints
  if (uW2.x > 0.001) {
    col = mix(col, col * 0.4, uW2.x * 0.6);
    for (int l = 0; l < 2; l++) {
      float sc = l == 0 ? 22.0 : 48.0;
      vec2 g = uv * sc; vec2 id = floor(g), lp = fract(g) - 0.5;
      vec2 o = (h22(id) - 0.5) * 0.7;
      float tw = 0.5 + 0.5 * sin(uTime * (1.0 + h21(id) * 2.0) + h21(id + 4.0) * 6.28);
      float st = smoothstep(0.06, 0.0, length(lp - o)) * step(0.72, h21(id + 9.0));
      col += vec3(0.9,0.9,1.0) * st * tw * uW2.x * (l == 0 ? 1.0 : 0.6);
    }
  }

  // aurora bands
  if (uW2.y > 0.001) {
    float y = frag.y / uRes.y, x = frag.x / uRes.x;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float c = 0.68 - fi * 0.06 + sin(x * 5.0 + uTime * 0.25 + fi * 1.7) * 0.05 + sin(x * 11.0 - uTime * 0.18) * 0.02;
      float band = exp(-pow((y - c) * (9.0 + fi * 3.0), 2.0));
      vec3 ac = mix(vec3(0.1,0.85,0.6), vec3(0.25,0.4,1.0), fi * 0.5);
      col += ac * band * 0.42 * uW2.y * (0.7 + 0.3 * sin(x * 40.0 + uTime + fi));
    }
  }

  // core glow at the fingertip
  vec3 warm = vec3(1.0, 0.92, 0.82);
  col += (uRay * 0.6 + warm * 0.2) * exp(-r * r * 34.0) * uW2.z * 0.2;
  col += warm * exp(-r * r * 2200.0) * uW2.z * 0.35;

  // intro zoom-blur flash
  col = mix(col, uMid * 1.4 + uRay * 0.3 * exp(-abs(sin(a * 9.0 + r * 4.0)) * 2.0), uW2.w);

  // vignette + film grain (also kills banding)
  col *= mix(1.0, smoothstep(1.35, 0.25, length((frag - uRes * 0.5) / uRes.y)), 0.55);
  col += (h21(frag + fract(uTime) * 100.0) - 0.5) * 0.018;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}`;

function logoTexture(path, size = 256) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  const s = size * 0.42 / 24;
  g.translate(size / 2 - 12 * s, size / 2 - 12 * s); g.scale(s, s);
  g.shadowColor = 'rgba(255,255,255,0.9)'; g.shadowBlur = 1.2;
  g.fillStyle = '#ffffff'; g.fill(new Path2D(path));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    this.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.88;
    const scene = this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(r);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.35;
    this.cam = new THREE.PerspectiveCamera(30, 1, 0.01, 100); this.cam.position.set(0, 0, 4);

    scene.add(new THREE.HemisphereLight(0xb9a8ff, 0x1a0b45, 0.75));
    const key = new THREE.DirectionalLight(0xffe2cc, 1.5); key.position.set(-2, 3, 3); scene.add(key);
    this.rimA = new THREE.DirectionalLight(0x7b5cff, 5); this.rimA.position.set(-3, 1, -3); scene.add(this.rimA);
    this.rimB = new THREE.DirectionalLight(0xff6fd8, 1.5); this.rimB.position.set(3, 0.5, -2); scene.add(this.rimB);

    // background quad (drawn first, behind everything)
    this.bgU = {
      uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uFocal: { value: new THREE.Vector2(0, 0) },
      uRay: { value: new THREE.Color('#7b5cff') }, uBase: { value: new THREE.Color('#0b0a1f') }, uMid: { value: new THREE.Color('#21165a') },
      uW1: { value: new THREE.Vector4(1, 0, 0, 0) }, uW2: { value: new THREE.Vector4(0, 0, 1, 1) },
    };
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: this.bgU, depthTest: false, depthWrite: false,
      vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: BG_FRAG,
    }));
    bg.frustumCulled = false; bg.renderOrder = -1; scene.add(bg);

    this.hand = new Hand(scene);
    this.icons = [];

    this.composer = new EffectComposer(r);
    this.composer.addPass(new RenderPass(scene, this.cam));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.3, 0.45, 0.94);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.view = { visW: 1, visH: 1, mobile: false };
    this.mouse = { x: 0, y: 0 };
    addEventListener('pointermove', e => { this.mouse.x = e.clientX / innerWidth - 0.5; this.mouse.y = e.clientY / innerHeight - 0.5; }, { passive: true });
    addEventListener('resize', () => this.resize());
    this.resize();
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, w < 800 ? 1.5 : 1.75);
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(dpr); this.composer.setSize(w, h);
    this.bloom.resolution.set(w / 2, h / 2);
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    this.bgU.uRes.value.set(w * dpr, h * dpr); this.dpr = dpr;
    this.view.visH = 2 * this.cam.position.z * Math.tan(THREE.MathUtils.degToRad(this.cam.fov / 2));
    this.view.visW = this.view.visH * this.cam.aspect;
    this.view.mobile = w < 800;
  }

  buildIcons(list) {
    const geo = new RoundedBoxGeometry(1, 1, 0.3, 6, 0.22);
    const rimGeo = new RoundedBoxGeometry(1.08, 1.08, 0.24, 6, 0.26);
    const faceGeo = new THREE.PlaneGeometry(0.78, 0.78);
    this.icons = list.map((d, i) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({
        color: 0x0a0a22, roughness: 0.32, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.2,
        sheen: 0.25, sheenColor: new THREE.Color(0x6f6cff), envMapIntensity: 0.45,
      }));
      const rimMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#6d6bff').multiplyScalar(1.6), transparent: true, opacity: 0.9, side: THREE.BackSide, toneMapped: false });
      const rim = new THREE.Mesh(rimGeo, rimMat); rim.position.z = -0.03;
      const face = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: logoTexture(d.icon.path), transparent: true, toneMapped: false, color: new THREE.Color(1.2, 1.2, 1.28) }));
      face.position.z = 0.152;
      g.add(rim, body, face);
      g.userData = { d, i, rimMat, face };
      this.scene.add(g);
      return { g, rimMat, face, d, i, pos: new THREE.Vector3(0, -3, 0), scale: 0.0001, glow: 0.6, seed: i * 1.37 };
    });
    this.ray = new THREE.Raycaster();
  }

  pick(clientX, clientY) {
    if (!this.icons.length) return null;
    const v = new THREE.Vector2(clientX / innerWidth * 2 - 1, -(clientY / innerHeight) * 2 + 1);
    this.ray.setFromCamera(v, this.cam);
    const hit = this.ray.intersectObjects(this.icons.map(o => o.g), true)[0];
    if (!hit) return null;
    let o = hit.object; while (o && !o.userData.d) o = o.parent;
    return o ? o.userData : null;
  }

  project(v, out) {
    const p = v.clone().project(this.cam);
    out.x = (p.x + 1) / 2 * innerWidth; out.y = (1 - p.y) / 2 * innerHeight; out.z = p.z;
    return out;
  }
  // pixel size of a world-space length at a world position (for DOM overlays)
  pxSize(pos, len) {
    const a = pos.clone().project(this.cam), b = pos.clone().add(new THREE.Vector3(len, 0, 0)).project(this.cam);
    return Math.abs(b.x - a.x) / 2 * innerWidth;
  }

  render(dt, t, bgState, focalPx) {
    const U = this.bgU;
    U.uTime.value = t;
    U.uFocal.value.set(focalPx.x * this.dpr, focalPx.y * this.dpr);
    U.uRay.value.copy(bgState.ray);
    U.uW1.value.set(bgState.rays, bgState.bokeh, bgState.horizon, bgState.spot);
    U.uW2.value.set(bgState.stars, bgState.aurora, bgState.glow, bgState.intro);
    this.rimA.color.copy(bgState.ray);
    this.composer.render(dt);
  }
}
