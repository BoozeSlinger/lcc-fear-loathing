import * as THREE from "three";

/**
 * ACT 1 (DRIVE): five depth-sorted PNG layers rendered as orthographic planes.
 * No component-owned render loop — `update(progress)` is called from the
 * master timeline's onUpdate (lib/world-timeline.ts), same one-timeline rule
 * as every other scene. Render is on-demand (inside update/resize), not a
 * continuous rAF loop: nothing in this scene moves except in response to
 * scroll, so redrawing on every scrub tick is strictly more work than the
 * on-demand equivalent for the same visual result.
 */

/* ------------------------------------------------------------- TUNING ---
   Edit these to change the feel — reload with ?pose=0.5 to see mid-drive,
   or scrub the actual page, no rebuild needed beyond a fast refresh.

   panMultiplier: vertical drift relative to raw scroll speed. 1.0 = moves
   exactly as fast as the user scrolls; 0 = pinned in place.
   scaleTo: plane scale at progress 1 (drive fully played out). 1.0 = no zoom. */

/** px a layer at panMultiplier 1.0 drifts upward over the full drive act */
const BASE_PAN_PX = 420;

/** extra plane oversize beyond cover-fit + pan/zoom, guards against any
    transparent edge peeking in at extreme aspect ratios */
const OVERSCAN_BUFFER = 0.06;

type LayerDef = {
  file: string;
  panMultiplier: number;
  scaleTo: number;
};

// nearest (layer1) first — order also fixes z-depth and paint order
const LAYERS: LayerDef[] = [
  { file: "layer1.webp", panMultiplier: 1.1, scaleTo: 1.15 }, // car + people — fastest, most dramatic (range 1.0-1.2 / 1.15)
  { file: "layer2.webp", panMultiplier: 0.75, scaleTo: 1.08 }, // cacti + road sign (range 0.7-0.8)
  { file: "layer3.webp", panMultiplier: 0.55, scaleTo: 1.03 }, // highway surface (range 0.5-0.6)
  { file: "layer4.webp", panMultiplier: 0.3, scaleTo: 1.02 }, // skyline + desert scrub (range 0.25-0.35)
  { file: "layer5.webp", panMultiplier: 0.12, scaleTo: 1.0 }, // sky + mountains — static (range 0.1-0.15)
];

type Layer = {
  mesh: THREE.Mesh;
  material: THREE.MeshBasicMaterial;
  panMultiplier: number;
  zoom: number;
  aspect: number;
  baseW: number;
  baseH: number;
};

export type HeroParallax = {
  /** resolves once every layer texture has decoded */
  ready: Promise<void>;
  update(progress: number): void;
  resize(): void;
  dispose(): void;
};

export function createHeroParallax(
  canvas: HTMLCanvasElement,
  basePath = "/scenes/hero/layers"
): HeroParallax {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 1000);
  camera.position.z = 100;

  const loader = new THREE.TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  let width = 0;
  let height = 0;
  let lastProgress = 0;

  const layers: Layer[] = LAYERS.map((def, i) => {
    const geometry = new THREE.PlaneGeometry(1, 1);
    const material = new THREE.MeshBasicMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    // z purely orders the transparency compositing (orthographic = no
    // perspective falloff); renderOrder is the real guarantee, back to front
    mesh.position.z = -(i * 10);
    mesh.renderOrder = LAYERS.length - 1 - i;
    mesh.visible = false; // shown once its own texture decodes — no white flash
    scene.add(mesh);
    return {
      mesh,
      material,
      panMultiplier: def.panMultiplier,
      zoom: def.scaleTo - 1,
      aspect: 1,
      baseW: 0,
      baseH: 0,
    };
  });

  const layoutLayer = (layer: Layer) => {
    if (!width || !height || !layer.aspect) return;
    const canvasAspect = width / height;
    // cover-fit (like CSS background-size: cover), then overscan by exactly
    // enough to absorb this layer's own pan + zoom range so scrolling never
    // exposes a transparent edge
    let coverW: number;
    let coverH: number;
    if (layer.aspect > canvasAspect) {
      coverH = height;
      coverW = height * layer.aspect;
    } else {
      coverW = width;
      coverH = width / layer.aspect;
    }
    const maxPanPx = layer.panMultiplier * BASE_PAN_PX;
    const overscan = 1 + maxPanPx / coverH + layer.zoom + OVERSCAN_BUFFER;
    layer.baseW = coverW * overscan;
    layer.baseH = coverH * overscan;
  };

  const render = () => {
    if (!width || !height) return;
    renderer.render(scene, camera);
  };

  const applyProgress = (progress: number) => {
    lastProgress = progress;
    for (const layer of layers) {
      if (!layer.baseW) continue;
      const scaleMul = 1 + layer.zoom * progress;
      layer.mesh.scale.set(layer.baseW * scaleMul, layer.baseH * scaleMul, 1);
      layer.mesh.position.y = layer.panMultiplier * BASE_PAN_PX * progress;
    }
    render();
  };

  const ready = Promise.all(
    layers.map(
      (layer, i) =>
        new Promise<void>((resolve) => {
          loader.load(`${basePath}/${LAYERS[i].file}`, (texture) => {
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.anisotropy = maxAniso;
            texture.minFilter = THREE.LinearMipmapLinearFilter;
            texture.magFilter = THREE.LinearFilter;
            texture.generateMipmaps = true;
            const img = texture.image as HTMLImageElement;
            layer.aspect = img.width / img.height;
            layer.material.map = texture;
            layer.material.needsUpdate = true;
            layer.mesh.visible = true;
            layoutLayer(layer);
            applyProgress(lastProgress);
            resolve();
          });
        })
    )
  ).then(() => undefined);

  return {
    ready,
    update: applyProgress,
    resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.updateProjectionMatrix();
      for (const layer of layers) layoutLayer(layer);
      applyProgress(lastProgress);
    },
    dispose() {
      for (const layer of layers) {
        layer.mesh.geometry.dispose();
        layer.material.map?.dispose();
        layer.material.dispose();
      }
      renderer.dispose();
    },
  };
}
