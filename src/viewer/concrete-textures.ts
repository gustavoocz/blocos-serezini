import type { ConcreteTextureKit, ThreeModule } from "../types";

let cachedTextureKit: ConcreteTextureKit | null = null;

function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createPeriodicNoiseGrid(gridSize: number, rand: () => number): Float32Array {
  const grid = new Float32Array(gridSize * gridSize);
  for (let i = 0; i < grid.length; i += 1) {
    grid[i] = rand();
  }
  return grid;
}

function samplePeriodicNoise(grid: Float32Array, gridSize: number, u: number, v: number): number {
  const fx = u * gridSize;
  const fy = v * gridSize;
  const x0 = Math.floor(fx) % gridSize;
  const y0 = Math.floor(fy) % gridSize;
  const x1 = (x0 + 1) % gridSize;
  const y1 = (y0 + 1) % gridSize;

  const tx = fx - Math.floor(fx);
  const ty = fy - Math.floor(fy);
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);

  const n00 = grid[y0 * gridSize + x0];
  const n10 = grid[y0 * gridSize + x1];
  const n01 = grid[y1 * gridSize + x0];
  const n11 = grid[y1 * gridSize + x1];

  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

function wrapIndex(value: number, size: number): number {
  return ((value % size) + size) % size;
}

/**
 * Generates a tileable 512x512 PBR texture set simulating dry-cast vibro-compacted concrete
 * (fine sand aggregate, crushed stone specks, micro-pores, subtle demolding striations)
 * with proper SRGB albedo, Sobel normal map, and calibrated matte roughness map.
 */
export function getConcreteTextureKit(THREE: ThreeModule, maxAnisotropy = 4): ConcreteTextureKit {
  if (cachedTextureKit) {
    return cachedTextureKit;
  }

  const size = 512;
  const rand = createPrng(19950314);
  const heightField = new Float32Array(size * size);
  const shadeField = new Float32Array(size * size);

  const coarseGrid = createPeriodicNoiseGrid(12, rand);
  const mediumGrid = createPeriodicNoiseGrid(32, rand);
  const fineGrid = createPeriodicNoiseGrid(96, rand);
  const microGrid = createPeriodicNoiseGrid(192, rand);

  // Base multi-octave mineral concrete field
  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const coarse = samplePeriodicNoise(coarseGrid, 12, u, v);
      const medium = samplePeriodicNoise(mediumGrid, 32, u, v);
      const fine = samplePeriodicNoise(fineGrid, 96, u, v);
      const micro = samplePeriodicNoise(microGrid, 192, u, v);
      const grain = rand();

      // Subtle vertical mold-release striation typical of pressed concrete blocks
      const striation = (samplePeriodicNoise(mediumGrid, 32, u * 2.5, v * 0.25) - 0.5) * 0.045;

      const h =
        coarse * 0.22 +
        medium * 0.22 +
        fine * 0.24 +
        micro * 0.18 +
        grain * 0.14 +
        striation;

      const idx = y * size + x;
      heightField[idx] = h;
      shadeField[idx] = coarse * 0.52 + medium * 0.3 + fine * 0.18;
    }
  }

  // Stamp tactile sand/pedrisco aggregate granules (wrapped seamlessly across edges)
  const granuleCount = 5200;
  for (let i = 0; i < granuleCount; i += 1) {
    const cx = Math.floor(rand() * size);
    const cy = Math.floor(rand() * size);
    const radius = rand() < 0.72 ? 1 : rand() < 0.92 ? 2 : 3;
    const isPore = rand() < 0.34;
    const deltaH = isPore ? -(0.18 + rand() * 0.24) : 0.08 + rand() * 0.18;
    const deltaS = isPore ? -(0.16 + rand() * 0.18) : (rand() - 0.38) * 0.22;

    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        const dist = Math.hypot(dx, dy);
        if (dist > radius + 0.2) {
          continue;
        }
        const falloff = 1 - dist / (radius + 0.5);
        const px = wrapIndex(cx + dx, size);
        const py = wrapIndex(cy + dy, size);
        const idx = py * size + px;
        heightField[idx] = Math.max(0, Math.min(1, heightField[idx] + deltaH * falloff));
        shadeField[idx] = Math.max(0, Math.min(1, shadeField[idx] + deltaS * falloff));
      }
    }
  }

  // Paint Albedo (sRGB) and Roughness (linear) canvases
  const baseCanvas = document.createElement("canvas");
  baseCanvas.width = size;
  baseCanvas.height = size;
  const baseCtx = baseCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext("2d");

  if (!baseCtx || !roughCtx) {
    throw new Error("Não foi possível gerar as texturas PBR de concreto.");
  }

  const baseImg = baseCtx.createImageData(size, size);
  const roughImg = roughCtx.createImageData(size, size);
  const normalBytes = new Uint8Array(size * size * 4);

  const normalStrength = 3.2;

  for (let y = 0; y < size; y += 1) {
    const ym1 = wrapIndex(y - 1, size);
    const yp1 = wrapIndex(y + 1, size);

    for (let x = 0; x < size; x += 1) {
      const xm1 = wrapIndex(x - 1, size);
      const xp1 = wrapIndex(x + 1, size);
      const idx = y * size + x;
      const pxOffset = idx * 4;

      const h = heightField[idx];
      const s = shadeField[idx];

      // Authentic cured dry-cast concrete palette (cool-neutral stone gray, matches factory photos)
      const lum = 132 + s * 46 + (h - 0.5) * 34;
      const warmTint = (s - 0.5) * 4;
      baseImg.data[pxOffset] = Math.max(82, Math.min(212, Math.round(lum + warmTint)));
      baseImg.data[pxOffset + 1] = Math.max(83, Math.min(213, Math.round(lum + warmTint * 0.6)));
      baseImg.data[pxOffset + 2] = Math.max(80, Math.min(210, Math.round(lum - 2)));
      baseImg.data[pxOffset + 3] = 255;

      // Roughness: pores are ultra-matte (~0.98), quartz sand specks slightly less matte (~0.84)
      const roughVal = Math.max(210, Math.min(252, Math.round(244 - (h - 0.45) * 38)));
      roughImg.data[pxOffset] = roughVal;
      roughImg.data[pxOffset + 1] = roughVal;
      roughImg.data[pxOffset + 2] = roughVal;
      roughImg.data[pxOffset + 3] = 255;

      // 3x3 Sobel filter for crisp micro-relief normal map
      const tl = heightField[ym1 * size + xm1];
      const t = heightField[ym1 * size + x];
      const tr = heightField[ym1 * size + xp1];
      const l = heightField[y * size + xm1];
      const r = heightField[y * size + xp1];
      const bl = heightField[yp1 * size + xm1];
      const b = heightField[yp1 * size + x];
      const br = heightField[yp1 * size + xp1];

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * normalStrength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * normalStrength;
      const invLen = 1 / Math.hypot(dX, dY, 1);

      normalBytes[pxOffset] = Math.round((-dX * invLen * 0.5 + 0.5) * 255);
      normalBytes[pxOffset + 1] = Math.round((-dY * invLen * 0.5 + 0.5) * 255);
      normalBytes[pxOffset + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      normalBytes[pxOffset + 3] = 255;
    }
  }

  baseCtx.putImageData(baseImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  const map = new THREE.CanvasTexture(baseCanvas);
  map.colorSpace = THREE.SRGBColorSpace;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);

  const normalMap = new THREE.DataTexture(normalBytes, size, size, THREE.RGBAFormat);
  normalMap.generateMipmaps = true;
  normalMap.minFilter = THREE.LinearMipmapLinearFilter;
  normalMap.magFilter = THREE.LinearFilter;
  normalMap.needsUpdate = true;

  const aniso = Math.min(Math.max(maxAnisotropy, 1), 8);

  [map, roughnessMap, normalMap].forEach((texture) => {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = aniso;
  });

  cachedTextureKit = { map, normalMap, roughnessMap };
  return cachedTextureKit;
}
