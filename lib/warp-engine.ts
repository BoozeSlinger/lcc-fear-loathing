import * as THREE from "three";
import { gsap } from "gsap";
import { warpState } from "@/lib/warp-state";

/**
 * The "bat country" melt: a fullscreen quad that displaces and dissolves the
 * suitcase interior into the Lizard Lounge with domain-warped noise, a woozy
 * zoom, chromatic aberration, and a green fever tint at peak.
 *
 * Driven entirely by warpState (tweened on the master timeline). Renders only
 * while the melt is actually in range.
 */

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uA;
  uniform sampler2D uB;
  uniform float uProg;
  uniform float uBoost;
  uniform float uTime;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.1 + vec2(11.3, 7.7);
      a *= 0.5;
    }
    return v;
  }

  vec3 tex(sampler2D t, vec2 uv, float ca) {
    vec3 c;
    c.r = texture2D(t, uv + vec2(ca, 0.0)).r;
    c.g = texture2D(t, uv).g;
    c.b = texture2D(t, uv - vec2(ca, 0.0)).b;
    return c;
  }

  void main() {
    float p = clamp(uProg, 0.0, 1.0);
    float bell = sin(p * 3.14159);
    vec2 c = vUv - 0.5;

    // woozy zoom: push into A, arrive out of B
    float zoomA = 1.0 + 0.55 * smoothstep(0.0, 0.8, p);
    float zoomB = 1.25 - 0.25 * smoothstep(0.2, 1.0, p);
    vec2 uvA = c / zoomA + 0.5;
    vec2 uvB = c / zoomB + 0.5;

    // domain-warped melt field
    vec2 q = vUv * 3.0 + vec2(uTime * 0.12, -uTime * 0.07);
    float n = fbm(q + fbm(q + p * 2.0));
    vec2 swirl = vec2(
      fbm(q + vec2(1.7, 9.2)) - 0.5,
      fbm(q + vec2(8.3, 2.8)) - 0.5
    );
    uvA += swirl * 0.30 * bell;
    uvB += swirl * 0.16 * bell;

    float ca = (0.006 + 0.022 * uBoost) * bell;
    vec3 colA = tex(uA, uvA, ca);
    vec3 colB = tex(uB, uvB, ca);

    // noisy dissolve front
    float front = smoothstep(0.18, 0.82, p + (n - 0.5) * 0.5);
    vec3 col = mix(colA, colB, front);

    // fever tint + darkening pulse at peak
    col = mix(col, col * vec3(0.72, 1.18, 0.85), bell * 0.45);
    float vig = 1.0 - dot(c, c) * (1.35 - 0.55 * bell);
    col *= vig;

    gl_FragColor = vec4(col, 1.0);
  }
`;

async function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

/** object-fit: cover onto a canvas, anchored to the bottom like the DOM planes */
function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  W: number,
  H: number,
  scale = 1,
  focusX = 0.5,
  focusY = 1
) {
  const s = Math.max(W / img.naturalWidth, H / img.naturalHeight) * scale;
  const dw = img.naturalWidth * s;
  const dh = img.naturalHeight * s;
  ctx.drawImage(img, (W - dw) * focusX, (H - dh) * focusY, dw, dh);
}

export async function initWarp(container: HTMLElement): Promise<() => void> {
  let renderer: THREE.WebGLRenderer | null = null;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });
  } catch {
    return () => {};
  }
  if (!renderer) return () => {};

  const W = 1536;
  const H = 768;

  // texture A: pushed into the open case (red felt filling the frame)
  const [caseImg, backImg, boothsImg, fgImg] = await Promise.all([
    loadImage("/scenes/suitcase/case_full.webp"),
    loadImage("/scenes/lounge/backwall.webp"),
    loadImage("/scenes/lounge/booths.webp"),
    loadImage("/scenes/lounge/foreground.webp"),
  ]).catch(() => [null, null, null, null] as const);

  if (!caseImg || !backImg || !boothsImg || !fgImg) {
    renderer.dispose();
    return () => {};
  }

  const canA = document.createElement("canvas");
  canA.width = W;
  canA.height = H;
  const ctxA = canA.getContext("2d")!;
  ctxA.fillStyle = "#0c0910";
  ctxA.fillRect(0, 0, W, H);
  // deep red interior glow
  const glow = ctxA.createRadialGradient(W / 2, H * 0.52, 60, W / 2, H * 0.52, W * 0.55);
  glow.addColorStop(0, "#4a1420");
  glow.addColorStop(1, "#0c0910");
  ctxA.fillStyle = glow;
  ctxA.fillRect(0, 0, W, H);
  drawCover(ctxA, caseImg, W, H, 2.4, 0.5, 0.32);

  const canB = document.createElement("canvas");
  canB.width = W;
  canB.height = H;
  const ctxB = canB.getContext("2d")!;
  ctxB.fillStyle = "#0b0d12";
  ctxB.fillRect(0, 0, W, H);
  drawCover(ctxB, backImg, W, H, 1.06);
  drawCover(ctxB, boothsImg, W, H, 1.1);
  drawCover(ctxB, fgImg, W, H, 1.16);

  const texA = new THREE.CanvasTexture(canA);
  const texB = new THREE.CanvasTexture(canB);
  texA.colorSpace = THREE.SRGBColorSpace;
  texB.colorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      uA: { value: texA },
      uB: { value: texB },
      uProg: { value: 0 },
      uBoost: { value: 0 },
      uTime: { value: 0 },
    },
    depthTest: false,
    depthWrite: false,
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

  const size = () => {
    const r = container.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(container);

  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  container.appendChild(renderer.domElement);

  let lastRendered = -1;
  const tick = () => {
    const p = warpState.p;
    const active = p > 0.0001 && p < 0.9999;
    // render once on either edge so the held frame is correct, then sleep
    if (!active && lastRendered === (p <= 0.0001 ? 0 : 1)) return;
    material.uniforms.uProg.value = p;
    material.uniforms.uBoost.value = warpState.boost;
    material.uniforms.uTime.value = performance.now() / 1000;
    renderer.render(scene, camera);
    lastRendered = active ? -1 : p <= 0.0001 ? 0 : 1;
  };
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    ro.disconnect();
    material.dispose();
    texA.dispose();
    texB.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
