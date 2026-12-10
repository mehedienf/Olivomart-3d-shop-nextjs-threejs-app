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

// ---------------------------------------------------------------------------
// Richer store floor & wall textures (procedural, no network assets)
// ---------------------------------------------------------------------------

function createSizedCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  return ctx ? [canvas, ctx] : null;
}

type FloorMode = 'albedo' | 'bump' | 'rough';

/**
 * Large-format polished porcelain floor: 4x4 tiles (0.9 m each over a 3.6 m repeat) with
 * per-tile tone, long marble veins, speckle, grout, and scuffed roughness so the sheen varies.
 */
function paintFloor(ctx: CanvasRenderingContext2D, px: number, mode: FloorMode) {
  const S = 1024;
  const N = 4;
  const T = S / N;
  const rand = mulberry32(2024); // same seed per pass => albedo/bump/roughness stay aligned
  ctx.save();
  ctx.scale(px / S, px / S);

  ctx.fillStyle = mode === 'albedo' ? '#e9edf2' : mode === 'bump' ? '#a0a0a0' : '#404040';
  ctx.fillRect(0, 0, S, S);

  for (let ty = 0; ty < N; ty++) {
    for (let tx = 0; tx < N; tx++) {
      const x0 = tx * T;
      const y0 = ty * T;
      const tone = 232 + Math.floor(rand() * 15);
      const warm = Math.floor(rand() * 5) - 2;
      const gloss = 62 + Math.floor(rand() * 40);

      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y0, T, T);
      ctx.clip();

      if (mode === 'albedo') {
        ctx.fillStyle = `rgb(${tone + warm},${tone},${tone - warm + 2})`;
        ctx.fillRect(x0, y0, T, T);
        const g = ctx.createLinearGradient(x0, y0, x0 + T, y0 + T);
        g.addColorStop(0, 'rgba(255,255,255,0.10)');
        g.addColorStop(1, 'rgba(100,116,139,0.07)');
        ctx.fillStyle = g;
        ctx.fillRect(x0, y0, T, T);
      } else if (mode === 'rough') {
        ctx.fillStyle = `rgb(${gloss},${gloss},${gloss})`;
        ctx.fillRect(x0, y0, T, T);
      }

      // Long marble veins (2 major + 4 minor)
      for (let v = 0; v < 6; v++) {
        const major = v < 2;
        const sx = x0 + rand() * T;
        const sy = y0 + rand() * T;
        const ex = sx + (rand() - 0.5) * T * 1.6;
        const ey = sy + (rand() - 0.5) * T * 1.6;
        const alpha = major ? 0.12 + rand() * 0.12 : 0.05 + rand() * 0.06;
        const width = major ? 1.6 + rand() * 2.4 : 0.7 + rand() * 0.9;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.bezierCurveTo(
          sx + (rand() - 0.5) * T,
          sy + (rand() - 0.5) * T,
          ex + (rand() - 0.5) * T,
          ey + (rand() - 0.5) * T,
          ex,
          ey,
        );
        ctx.lineWidth = width;
        if (mode === 'albedo') ctx.strokeStyle = `rgba(112,126,146,${alpha})`;
        else if (mode === 'bump') ctx.strokeStyle = `rgba(120,120,120,${alpha * 1.4})`;
        else ctx.strokeStyle = `rgba(120,120,120,${alpha})`;
        ctx.stroke();
      }

      // Fine speckles
      for (let i = 0; i < 260; i++) {
        const x = x0 + rand() * T;
        const y = y0 + rand() * T;
        const a = rand() * 0.08;
        if (mode === 'albedo') {
          ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(71,85,105,${a})`;
          ctx.fillRect(x, y, 1.6, 1.6);
        } else if (mode === 'bump') {
          ctx.fillStyle = `rgba(${rand() > 0.5 ? 200 : 90},${rand() > 0.5 ? 200 : 90},120,${a * 2})`;
          ctx.fillRect(x, y, 1.6, 1.6);
        }
      }
      ctx.restore();
    }
  }

  // Scuff marks lighten roughness so reflections break up like a lived-in floor
  if (mode === 'rough') {
    for (let i = 0; i < 160; i++) {
      const x = rand() * S;
      const y = rand() * S;
      const len = 25 + rand() * 90;
      const a = rand() * Math.PI;
      ctx.strokeStyle = `rgba(190,190,190,${0.12 + rand() * 0.2})`;
      ctx.lineWidth = 1 + rand() * 2.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
    }
  }

  // Grout seams
  const grout = mode === 'albedo' ? '#a7b0bc' : mode === 'bump' ? '#202020' : '#e0e0e0';
  ctx.strokeStyle = grout;
  ctx.lineWidth = mode === 'albedo' ? 4 : 6;
  for (let i = 0; i <= N; i++) {
    const p = i * T;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, S);
    ctx.moveTo(0, p);
    ctx.lineTo(S, p);
    ctx.stroke();
  }
  ctx.restore();
}

export function getStoreFloorTextures(repeatX = 12.2, repeatY = 13.3): PbrTextureSet | null {
  const key = `store-floor-${repeatX}-${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const a = createSizedCanvas(1024, 1024);
  const b = createSizedCanvas(512, 512);
  const r = createSizedCanvas(512, 512);
  if (!a || !b || !r) return null;
  paintFloor(a[1], 1024, 'albedo');
  paintFloor(b[1], 512, 'bump');
  paintFloor(r[1], 512, 'rough');
  const set: PbrTextureSet = {
    map: finalizeTexture(a[0], repeatX, repeatY, true),
    bumpMap: finalizeTexture(b[0], repeatX, repeatY, false),
    roughnessMap: finalizeTexture(r[0], repeatX, repeatY, false),
  };
  textureCache.set(key, set);
  return set;
}

/**
 * One 3.5 m x 7 m wall panel painted full-height: subway-tile wainscot, chair rail, painted
 * plaster with panel seams, emerald brand band and an oak slat feature band near the ceiling.
 */
function paintWall(ctx: CanvasRenderingContext2D, W: number, H: number, mode: 'albedo' | 'bump') {
  const rand = mulberry32(909);
  const mX = W / 3.5; // px per metre across
  const mY = H / 7; // px per metre up
  const yAt = (m: number) => H - m * mY;
  const albedo = mode === 'albedo';
  const col = (a: string, b: string) => (albedo ? a : b);

  // Plaster field
  ctx.fillStyle = col('#f1ede6', '#808080');
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) {
    const x = rand() * W;
    const y = rand() * H;
    if (albedo) {
      const v = 226 + Math.floor(rand() * 22);
      ctx.fillStyle = `rgba(${v},${v - 4},${v - 10},0.5)`;
    } else {
      const v = 105 + Math.floor(rand() * 45);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
    }
    ctx.fillRect(x, y, 2, 2);
  }
  // Panel seams every 1.75 m
  for (const sx of [0, W / 2]) {
    ctx.fillStyle = col('rgba(120,110,95,0.35)', '#303030');
    ctx.fillRect(sx - 1, yAt(4.9), 2.5, yAt(1.46) - yAt(4.9));
    ctx.fillStyle = col('rgba(255,255,255,0.5)', '#b0b0b0');
    ctx.fillRect(sx + 1.5, yAt(4.9), 1.5, yAt(1.46) - yAt(4.9));
  }
  // Soft scuffing / dirt near the bottom of the plaster
  const dirt = ctx.createLinearGradient(0, yAt(2.4), 0, yAt(1.46));
  dirt.addColorStop(0, 'rgba(120,105,85,0)');
  dirt.addColorStop(1, albedo ? 'rgba(120,105,85,0.16)' : 'rgba(0,0,0,0)');
  ctx.fillStyle = dirt;
  ctx.fillRect(0, yAt(2.4), W, yAt(1.46) - yAt(2.4));

  // Subway tile wainscot 0 - 1.4 m (0.30 x 0.15 m tiles, running bond)
  const tw = 0.3 * mX;
  const th = 0.15 * mY;
  const top = yAt(1.4);
  for (let row = 0, y = H; y > top; row++, y -= th) {
    const off = row % 2 ? tw / 2 : 0;
    for (let x = -off; x < W; x += tw) {
      const tone = 240 + Math.floor(rand() * 10);
      ctx.fillStyle = col(`rgb(${tone},${tone + 1},${tone + 3})`, '#9a9a9a');
      ctx.fillRect(x, y - th, tw, th);
      if (albedo) {
        const g = ctx.createLinearGradient(x, y - th, x, y);
        g.addColorStop(0, 'rgba(255,255,255,0.35)');
        g.addColorStop(1, 'rgba(0,0,0,0.05)');
        ctx.fillStyle = g;
        ctx.fillRect(x, y - th, tw, th);
      }
    }
  }
  ctx.strokeStyle = col('#c9d1da', '#202020');
  ctx.lineWidth = albedo ? 1.6 : 2.5;
  for (let row = 0, y = H; y >= top - 1; row++, y -= th) {
    const off = row % 2 ? tw / 2 : 0;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    for (let x = -off; x < W; x += tw) {
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - th);
    }
    ctx.stroke();
  }
  // Slate skirting
  ctx.fillStyle = col('#334155', '#a0a0a0');
  ctx.fillRect(0, yAt(0.15), W, 0.15 * mY);

  // Chair rail
  ctx.fillStyle = col('#475569', '#b8b8b8');
  ctx.fillRect(0, yAt(1.46), W, 0.06 * mY);
  ctx.fillStyle = col('rgba(255,255,255,0.35)', '#d0d0d0');
  ctx.fillRect(0, yAt(1.46), W, 1.5);

  // Emerald brand band 5.0 - 5.5 m with pinstripes
  ctx.fillStyle = col('#047857', '#a8a8a8');
  ctx.fillRect(0, yAt(5.5), W, 0.5 * mY);
  if (albedo) {
    ctx.fillStyle = '#34d399';
    for (const m of [5.12, 5.38]) ctx.fillRect(0, yAt(m), W, 2);
  }
  ctx.fillStyle = col('#ffffff', '#c8c8c8');
  ctx.fillRect(0, yAt(5.0), W, 0.04 * mY);
  ctx.fillRect(0, yAt(5.54), W, 0.04 * mY);

  // Oak slat feature band 5.58 - 6.8 m
  const slat = 0.07 * mX;
  const gap = 0.025 * mX;
  const yTop = yAt(6.8);
  const yBot = yAt(5.58);
  ctx.fillStyle = col('#2b1d12', '#202020');
  ctx.fillRect(0, yTop, W, yBot - yTop);
  for (let x = 0; x < W; x += slat + gap) {
    const t = 150 + Math.floor(rand() * 40);
    ctx.fillStyle = col(`rgb(${t + 25},${t - 5},${t - 55})`, '#a0a0a0');
    ctx.fillRect(x, yTop, slat, yBot - yTop);
    if (albedo) {
      ctx.strokeStyle = 'rgba(80,50,25,0.35)';
      ctx.lineWidth = 1;
      for (let k = 0; k < 4; k++) {
        const gx = x + rand() * slat;
        ctx.beginPath();
        ctx.moveTo(gx, yTop);
        ctx.lineTo(gx + (rand() - 0.5) * 3, yBot);
        ctx.stroke();
      }
    }
  }

  // Cove shadow under the ceiling
  const cove = ctx.createLinearGradient(0, 0, 0, yAt(6.8));
  cove.addColorStop(0, albedo ? 'rgba(15,23,42,0.45)' : 'rgba(0,0,0,0)');
  cove.addColorStop(1, 'rgba(15,23,42,0)');
  ctx.fillStyle = cove;
  ctx.fillRect(0, 0, W, yAt(6.8));
}

let wallBase: { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } | null = null;

/** Full-height wall texture. Each width gets its own repeat but shares one GPU image. */
export function getStoreWallTextures(repeatX: number, repeatY = 1): PbrTextureSet | null {
  const key = `store-wall-${repeatX.toFixed(2)}-${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  if (!wallBase) {
    const a = createSizedCanvas(1024, 1024);
    const b = createSizedCanvas(512, 512);
    if (!a || !b) return null;
    paintWall(a[1], 1024, 1024, 'albedo');
    paintWall(b[1], 512, 512, 'bump');
    wallBase = {
      map: finalizeTexture(a[0], 1, 1, true),
      bump: finalizeTexture(b[0], 1, 1, false),
    };
  }
  const map = wallBase.map.clone();
  const bumpMap = wallBase.bump.clone();
  for (const t of [map, bumpMap]) t.repeat.set(repeatX, repeatY);
  const set: PbrTextureSet = { map, bumpMap };
  textureCache.set(key, set);
  return set;
}

/** Transparent entrance medallion for the floor (rings + brand mark). */
export function getFloorMedallionTexture(): THREE.CanvasTexture | null {
  const c = createSizedCanvas(512, 512);
  if (!c) return null;
  const [canvas, ctx] = c;
  const cx = 256;
  const ring = (r: number, w: number, color: string) => {
    ctx.beginPath();
    ctx.arc(cx, cx, r, 0, Math.PI * 2);
    ctx.lineWidth = w;
    ctx.strokeStyle = color;
    ctx.stroke();
  };
  ctx.fillStyle = 'rgba(15,23,42,0.92)';
  ctx.beginPath();
  ctx.arc(cx, cx, 236, 0, Math.PI * 2);
  ctx.fill();
  ring(226, 6, '#d4af37');
  ring(205, 14, '#10b981');
  ring(180, 3, '#f8fafc');
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(cx, cx, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#047857';
  ctx.font = '800 118px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('OM', cx, cx - 14);
  ctx.font = '700 30px system-ui, sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.fillText('OLIVOMART', cx, cx + 62);
  // leaf motif tick marks around outer ring
  ctx.fillStyle = '#10b981';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 192, cx + Math.sin(a) * 192, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
