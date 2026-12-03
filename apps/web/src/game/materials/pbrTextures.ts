import * as THREE from 'three';

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
}

const textureCache = new Map<string, PbrTextureSet>();

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Deterministic fast PRNG so procedural textures look consistent every load. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Polished porcelain/marble supermarket floor tiles with delicate stone veining,
 * recessed matte grout lines, and gloss/matte roughness map.
 */
export function getMarbleTileTextures(repeatX = 20, repeatY = 22): PbrTextureSet | null {
  const key = `marble-${repeatX}-${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const size = 512;
  const albedoPair = createCanvas(size);
  const bumpPair = createCanvas(size);
  const roughPair = createCanvas(size);
  if (!albedoPair || !bumpPair || !roughPair) return null;

  const [aCanvas, aCtx] = albedoPair;
  const [bCanvas, bCtx] = bumpPair;
  const [rCanvas, rCtx] = roughPair;
  const rand = mulberry32(101);

  const tiles = 2;
  const tileSize = size / tiles;

  // Base glossy tile fill
  aCtx.fillStyle = '#eceff3';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#d8d8d8';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#2d2d2d'; // low roughness (~0.18) on polished tiles
  rCtx.fillRect(0, 0, size, size);

  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const x0 = tx * tileSize;
      const y0 = ty * tileSize;
      const tone = (tx + ty) % 2 === 0 ? 241 : 234;
      aCtx.fillStyle = `rgb(${tone}, ${tone + 1}, ${tone + 3})`;
      aCtx.fillRect(x0, y0, tileSize, tileSize);

      // Subtle stone veining per tile
      for (let v = 0; v < 5; v++) {
        aCtx.strokeStyle = `rgba(148, 163, 184, ${0.06 + rand() * 0.08})`;
        aCtx.lineWidth = 1 + rand() * 2.5;
        aCtx.beginPath();
        let vx = x0 + rand() * tileSize;
        let vy = y0 + rand() * tileSize;
        aCtx.moveTo(vx, vy);
        for (let s = 0; s < 5; s++) {
          vx += (rand() - 0.5) * 90;
          vy += (rand() - 0.5) * 90;
          aCtx.lineTo(vx, vy);
        }
        aCtx.stroke();
      }
    }
  }

  // Fine stone speckles
  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const alpha = rand() * 0.06;
    aCtx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(71,85,105,${alpha})`;
    aCtx.fillRect(x, y, 2, 2);
  }

  // Recessed matte grout seams
  aCtx.strokeStyle = '#b8c2cf';
  aCtx.lineWidth = 5;
  bCtx.strokeStyle = '#303030';
  bCtx.lineWidth = 6;
  rCtx.strokeStyle = '#dedede'; // high roughness (~0.87) in grout lines
  rCtx.lineWidth = 7;

  for (let i = 0; i <= tiles; i++) {
    const p = i * tileSize;
    for (const ctx of [aCtx, bCtx, rCtx]) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }
  }

  const set: PbrTextureSet = {
    map: finalizeTexture(aCanvas, repeatX, repeatY, true),
    bumpMap: finalizeTexture(bCanvas, repeatX, repeatY, false),
    roughnessMap: finalizeTexture(rCanvas, repeatX, repeatY, false),
  };
  textureCache.set(key, set);
  return set;
}

/**
 * Coarse textured asphalt road with mineral aggregate speckles and subtle wear.
 */
export function getAsphaltTextures(repeatX = 18, repeatY = 2.2): PbrTextureSet | null {
  const key = `asphalt-${repeatX}-${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const size = 512;
  const albedoPair = createCanvas(size);
  const bumpPair = createCanvas(size);
  if (!albedoPair || !bumpPair) return null;

  const [aCanvas, aCtx] = albedoPair;
  const [bCanvas, bCtx] = bumpPair;
  const rand = mulberry32(202);

  aCtx.fillStyle = '#252b36';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#7c7c7c';
  bCtx.fillRect(0, 0, size, size);

  // Subtle tire wear bands
  aCtx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  aCtx.fillRect(0, size * 0.18, size, size * 0.14);
  aCtx.fillRect(0, size * 0.68, size, size * 0.14);

  // Mineral aggregate gravel speckles
  for (let i = 0; i < 16000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = Math.floor(24 + rand() * 58);
    const s = rand() > 0.85 ? 3 : 2;
    aCtx.fillStyle = `rgb(${v}, ${v + 3}, ${v + 8})`;
    aCtx.fillRect(x, y, s, s);

    const bv = Math.floor(60 + rand() * 165);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, s, s);
  }

  const set: PbrTextureSet = {
    map: finalizeTexture(aCanvas, repeatX, repeatY, true),
    bumpMap: finalizeTexture(bCanvas, repeatX, repeatY, false),
  };
  textureCache.set(key, set);
  return set;
}

/**
 * Architectural brushed concrete sidewalk paver slabs.
 */
export function getSidewalkTextures(repeatX = 22, repeatY = 2): PbrTextureSet | null {
  const key = `sidewalk-${repeatX}-${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const size = 512;
  const albedoPair = createCanvas(size);
  const bumpPair = createCanvas(size);
  if (!albedoPair || !bumpPair) return null;

  const [aCanvas, aCtx] = albedoPair;
  const [bCanvas, bCtx] = bumpPair;
  const rand = mulberry32(303);

  aCtx.fillStyle = '#cfd6df';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#b4b4b4';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 9000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = Math.floor(182 + rand() * 48);
    aCtx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 4})`;
    aCtx.fillRect(x, y, 2, 2);

    const bv = Math.floor(110 + rand() * 90);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  // Expansion joint grid
  aCtx.strokeStyle = '#8b95a5';
  aCtx.lineWidth = 4;
  bCtx.strokeStyle = '#383838';
  bCtx.lineWidth = 5;
  for (const p of [0, 256, 512]) {
    for (const ctx of [aCtx, bCtx]) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }
  }

  const set: PbrTextureSet = {
    map: finalizeTexture(aCanvas, repeatX, repeatY, true),
    bumpMap: finalizeTexture(bCanvas, repeatX, repeatY, false),
  };
  textureCache.set(key, set);
  return set;
}

/**
 * Warm architectural oak/walnut wood grain with slat seams.
 */
export function getWoodTextures(repeatX = 2, repeatY = 2): PbrTextureSet | null {
  const key = `wood-${repeatX}-${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const size = 512;
  const albedoPair = createCanvas(size);
  const bumpPair = createCanvas(size);
  if (!albedoPair || !bumpPair) return null;

  const [aCanvas, aCtx] = albedoPair;
  const [bCanvas, bCtx] = bumpPair;
  const rand = mulberry32(404);

  aCtx.fillStyle = '#8b5228';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);

  // Horizontal wood grain fibers
  for (let y = 0; y < size; y += 2) {
    const wave = Math.sin(y * 0.08) * 14 + (rand() - 0.5) * 18;
    const r = Math.min(255, Math.max(0, Math.floor(142 + wave)));
    const g = Math.min(255, Math.max(0, Math.floor(84 + wave * 0.65)));
    const b = Math.min(255, Math.max(0, Math.floor(42 + wave * 0.4)));
    aCtx.fillStyle = `rgb(${r},${g},${b})`;
    aCtx.fillRect(0, y, size, 2);

    const bv = Math.floor(110 + wave * 1.4);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(0, y, size, 2);
  }

  // Plank grooves
  aCtx.strokeStyle = 'rgba(42, 20, 8, 0.55)';
  aCtx.lineWidth = 3;
  bCtx.strokeStyle = '#252525';
  bCtx.lineWidth = 4;
  for (let y = 0; y <= size; y += 128) {
    for (const ctx of [aCtx, bCtx]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
  }

  const set: PbrTextureSet = {
    map: finalizeTexture(aCanvas, repeatX, repeatY, true),
    bumpMap: finalizeTexture(bCanvas, repeatX, repeatY, false),
  };
  textureCache.set(key, set);
  return set;
}

/**
 * Subtle matte architectural plaster wall texture.
 */
export function getWallPlasterTextures(repeatX = 8, repeatY = 2): PbrTextureSet | null {
  const key = `plaster-${repeatX}-${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const size = 256;
  const albedoPair = createCanvas(size);
  const bumpPair = createCanvas(size);
  if (!albedoPair || !bumpPair) return null;

  const [aCanvas, aCtx] = albedoPair;
  const [bCanvas, bCtx] = bumpPair;
  const rand = mulberry32(505);

  aCtx.fillStyle = '#f2f4f8';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = Math.floor(232 + rand() * 20);
    aCtx.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
    aCtx.fillRect(x, y, 2, 2);

    const bv = Math.floor(110 + rand() * 35);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  const set: PbrTextureSet = {
    map: finalizeTexture(aCanvas, repeatX, repeatY, true),
    bumpMap: finalizeTexture(bCanvas, repeatX, repeatY, false),
  };
  textureCache.set(key, set);
  return set;
}

/**
 * Organic exterior turf grass texture.
 */
export function getGrassTextures(repeatX = 10, repeatY = 10): PbrTextureSet | null {
  const key = `grass-${repeatX}-${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const size = 256;
  const albedoPair = createCanvas(size);
  const bumpPair = createCanvas(size);
  if (!albedoPair || !bumpPair) return null;

  const [aCanvas, aCtx] = albedoPair;
  const [bCanvas, bCtx] = bumpPair;
  const rand = mulberry32(606);

  aCtx.fillStyle = '#3f8f46';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 7000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = Math.floor(42 + rand() * 44);
    const g = Math.floor(115 + rand() * 68);
    const b = Math.floor(45 + rand() * 32);
    aCtx.fillStyle = `rgb(${r},${g},${b})`;
    aCtx.fillRect(x, y, 2, 4);

    const bv = Math.floor(70 + rand() * 140);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 2, 3);
  }

  const set: PbrTextureSet = {
    map: finalizeTexture(aCanvas, repeatX, repeatY, true),
    bumpMap: finalizeTexture(bCanvas, repeatX, repeatY, false),
  };
  textureCache.set(key, set);
  return set;
}
