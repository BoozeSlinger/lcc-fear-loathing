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

type LayerDef = {
  file: string;
  /** upward pan at full progress, as a fraction of viewport height */
  panYFrac: number;
  /** extra scale at full progress, e.g. 0.4 = grows to 140% */
  zoom: number;
};

// nearest (layer1) first — order also fixes z-depth and paint order
const LAYERS: LayerDef[] = [
  { file: "layer1.webp", panYFrac: 0.16, zoom: 0.4 }, // car + people
  { file: "layer2.webp", panYFrac: 0.1, zoom: 0.22 }, // cacti + road sign
  { file: "layer3.webp", panYFrac: 0.055, zoom: 0.1 }, // road surface
  { file: "layer4.webp", panYFrac: 0.02, zoom: 0.02 }, // scrub + skyline
  { file: "layer5.webp", panYFrac: 0.006, zoom: 0 }, // sky + mountains
];

type Layer = {
  mesh: THREE.Mesh;
  material: THREE.MeshBasicMaterial;
  panYFrac: number;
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
      panYFrac: def.panYFrac,
      zoom: def.zoom,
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
    const overscan = 1 + layer.panYFrac + layer.zoom + 0.06;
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
      layer.mesh.position.y = layer.panYFrac * height * progress;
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
