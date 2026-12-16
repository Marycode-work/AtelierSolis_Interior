import * as THREE from 'three';

/**
 * Generates procedural PBR textures (Travertine, Limewash Plaster, Boucle,
 * Limestone Floor Tiles, Woven Rug, Minimalist Relief Art, Sunlit Garden Sky)
 * via offscreen Canvas for the 3D House Interior Salon.
 */

function createCanvas(size = 512, height = size) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createTravertineTextures(repeatX = 2, repeatY = 2) {
  const size = 512;
  const { canvas, ctx } = createCanvas(size);
  const { canvas: bumpCanvas, ctx: bumpCtx } = createCanvas(size);

  ctx.fillStyle = '#DFD5C5';
  ctx.fillRect(0, 0, size, size);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const wave = Math.sin(y * 0.045) * 14 + Math.cos(y * 0.12) * 5;
    const tone = Math.sin(y * 0.07 + 1.2) * 11;
    const r = Math.min(255, Math.max(0, 222 + tone));
    const g = Math.min(255, Math.max(0, 212 + tone * 0.92));
    const b = Math.min(255, Math.max(0, 195 + tone * 0.85));

    ctx.fillStyle = `rgba(${r | 0}, ${g | 0}, ${b | 0}, 0.55)`;
    ctx.fillRect(0, y, size, 2);

    const bumpVal = Math.min(255, Math.max(0, 128 + wave * 1.3));
    bumpCtx.fillStyle = `rgb(${bumpVal | 0}, ${bumpVal | 0}, ${bumpVal | 0})`;
    bumpCtx.fillRect(0, y, size, 2);
  }

  for (let i = 0; i < 600; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 4 + Math.random() * 24;
    const h = 1 + Math.random() * 2.5;
    const dark = Math.random() > 0.35;

    ctx.fillStyle = dark ? 'rgba(138, 124, 106, 0.2)' : 'rgba(248, 244, 236, 0.26)';
    ctx.fillRect(x, y, w, h);

    bumpCtx.fillStyle = dark ? 'rgba(70, 70, 70, 0.4)' : 'rgba(165, 165, 165, 0.32)';
    bumpCtx.fillRect(x, y, w, h);
  }

  return {
    map: finalizeTexture(canvas, repeatX, repeatY, true),
    bumpMap: finalizeTexture(bumpCanvas, repeatX, repeatY, false),
  };
}

export function createPlasterTexture(repeatX = 3, repeatY = 3, baseColor = '#DDD4C5') {
  const size = 512;
  const { canvas, ctx } = createCanvas(size);

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1100; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const rad = 10 + Math.random() * 38;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, rad);
    const bright = Math.random() > 0.48;
    grad.addColorStop(0, bright ? 'rgba(248,244,236,0.12)' : 'rgba(154,142,126,0.12)');
    grad.addColorStop(1, 'rgba(221,212,197,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(canvas, repeatX, repeatY, true);
}

export function createFloorTileTextures(repeatX = 5, repeatY = 5) {
  const size = 512;
  const { canvas, ctx } = createCanvas(size);
  const { canvas: roughCanvas, ctx: roughCtx } = createCanvas(size);

  ctx.fillStyle = '#CFC4B2';
  ctx.fillRect(0, 0, size, size);
  roughCtx.fillStyle = '#686868';
  roughCtx.fillRect(0, 0, size, size);

  const tiles = 2;
  const tileSize = size / tiles;
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const shade = (Math.random() - 0.5) * 14;
      ctx.fillStyle = `rgb(${(206 + shade) | 0}, ${(196 + shade) | 0}, ${(179 + shade) | 0})`;
      ctx.fillRect(tx * tileSize + 2, ty * tileSize + 2, tileSize - 4, tileSize - 4);

      // Soft mineral mottling inside each slab
      for (let m = 0; m < 75; m++) {
        const mx = tx * tileSize + Math.random() * tileSize;
        const my = ty * tileSize + Math.random() * tileSize;
        const r = 8 + Math.random() * 26;
        const g = ctx.createRadialGradient(mx, my, 0, mx, my, r);
        g.addColorStop(0, Math.random() > 0.5 ? 'rgba(245,239,228,0.14)' : 'rgba(148,136,120,0.12)');
        g.addColorStop(1, 'rgba(205,195,178,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(mx, my, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Subtle architectural grout seams
  ctx.strokeStyle = 'rgba(116, 106, 92, 0.42)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= tiles; i++) {
    const pos = i * tileSize;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.stroke();
  }

  return {
    map: finalizeTexture(canvas, repeatX, repeatY, true),
    roughnessMap: finalizeTexture(roughCanvas, repeatX, repeatY, false),
  };
}

export function createBoucleTextures(repeatX = 5, repeatY = 5) {
  const size = 256;
  const { canvas, ctx } = createCanvas(size);
  const { canvas: bumpCanvas, ctx: bumpCtx } = createCanvas(size);

  ctx.fillStyle = '#EAE4D9';
  ctx.fillRect(0, 0, size, size);
  bumpCtx.fillStyle = '#7c7c7c';
  bumpCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 3) {
    for (let x = 0; x < size; x += 3) {
      const n = (Math.random() - 0.5) * 28;
      const c = Math.min(255, Math.max(0, 232 + n));
      ctx.fillStyle = `rgb(${c | 0}, ${(c - 6) | 0}, ${(c - 14) | 0})`;
      ctx.fillRect(x, y, 2.5, 2.5);

      const b = Math.min(255, Math.max(0, 128 + n * 2.3));
      bumpCtx.fillStyle = `rgb(${b | 0}, ${b | 0}, ${b | 0})`;
      bumpCtx.fillRect(x, y, 2.5, 2.5);
    }
  }

  return {
    map: finalizeTexture(canvas, repeatX, repeatY, true),
    bumpMap: finalizeTexture(bumpCanvas, repeatX, repeatY, false),
  };
}

export function createRugTexture() {
  const size = 512;
  const { canvas, ctx } = createCanvas(size);

  ctx.fillStyle = '#B7AA96';
  ctx.fillRect(0, 0, size, size);

  // Subtle woven concentric & linen fibers
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 3 + Math.random() * 8;
    const bright = Math.random() > 0.45;
    ctx.fillStyle = bright ? 'rgba(225, 214, 196, 0.24)' : 'rgba(128, 114, 96, 0.22)';
    ctx.fillRect(x, y, len, 1.5);
  }

  return finalizeTexture(canvas, 3, 3, true);
}

export function createArtworkTexture() {
  const w = 512;
  const h = 340;
  const { canvas, ctx } = createCanvas(w, h);

  // Warm sand canvas
  ctx.fillStyle = '#D7CCBA';
  ctx.fillRect(0, 0, w, h);

  // Diptych panels
  ctx.fillStyle = '#C9BCA7';
  ctx.fillRect(14, 14, w / 2 - 22, h - 28);
  ctx.fillStyle = '#CFC3AE';
  ctx.fillRect(w / 2 + 8, 14, w / 2 - 22, h - 28);

  // Sculptural abstract forms (warm taupe & deep umber)
  ctx.fillStyle = '#B8A890';
  ctx.beginPath();
  ctx.arc(150, 175, 86, Math.PI * 0.6, Math.PI * 1.9);
  ctx.lineTo(150, 260);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#6C5947';
  ctx.beginPath();
  ctx.moveTo(310, 80);
  ctx.quadraticCurveTo(375, 165, 345, 285);
  ctx.lineTo(295, 285);
  ctx.closePath();
  ctx.fill();

  // Tactile plaster brushstrokes
  for (let i = 0; i < 400; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,250,240,0.08)' : 'rgba(90,78,64,0.06)';
    ctx.fillRect(Math.random() * w, Math.random() * h, 18, 2);
  }

  return finalizeTexture(canvas, 1, 1, true);
}

export function createLandscapeBackdropTexture() {
  const w = 1024;
  const h = 512;
  const { canvas, ctx } = createCanvas(w, h);

  // Warm golden-ivory late afternoon sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#F5EFE4');
  sky.addColorStop(0.55, '#EFE5D4');
  sky.addColorStop(1, '#D3C9B6');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft golden sun glow
  const sun = ctx.createRadialGradient(w * 0.35, h * 0.34, 15, w * 0.35, h * 0.34, 240);
  sun.addColorStop(0, 'rgba(255, 249, 235, 0.95)');
  sun.addColorStop(1, 'rgba(255, 244, 220, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Misty distant olive/cypress foliage silhouettes
  for (let i = 0; i < 28; i++) {
    const tx = (i / 28) * w + (Math.random() - 0.5) * 35;
    const baseY = h * 0.92;
    const treeH = 140 + Math.random() * 190;
    const shade = 110 + Math.random() * 45;
    ctx.fillStyle = `rgba(${(shade - 6) | 0}, ${shade | 0}, ${(shade - 22) | 0}, 0.55)`;

    for (let c = 0; c < 7; c++) {
      const cx = tx + (Math.random() - 0.5) * 54;
      const cy = baseY - treeH * (0.35 + c * 0.1);
      const rad = 28 + Math.random() * 38;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Soft misty ground horizon
  const mist = ctx.createLinearGradient(0, h * 0.65, 0, h);
  mist.addColorStop(0, 'rgba(242, 234, 220, 0)');
  mist.addColorStop(1, 'rgba(222, 212, 194, 0.72)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, h * 0.65, w, h * 0.35);

  const tex = finalizeTexture(canvas, 1, 1, true);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}
