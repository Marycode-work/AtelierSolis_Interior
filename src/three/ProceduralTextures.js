import * as THREE from 'three';

/**
 * Generates high-resolution procedural PBR textures (Travertine, Limewash Plaster,
 * Boucle Textile, Brushed Bronze) via offscreen Canvas so the 3D scene has rich,
 * tactile mineral surfaces with zero external asset dependency or loading failures.
 */

function createCanvas(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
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

  // Warm ivory-sand travertine base
  ctx.fillStyle = '#DFD5C5';
  ctx.fillRect(0, 0, size, size);

  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);

  // Sedimentary horizontal mineral strata & veining
  for (let y = 0; y < size; y += 2) {
    const wave = Math.sin(y * 0.045) * 14 + Math.cos(y * 0.12) * 5;
    const tone = Math.sin(y * 0.07 + 1.2) * 12;
    const r = Math.min(255, Math.max(0, 220 + tone));
    const g = Math.min(255, Math.max(0, 210 + tone * 0.92));
    const b = Math.min(255, Math.max(0, 193 + tone * 0.85));

    ctx.fillStyle = `rgba(${r | 0}, ${g | 0}, ${b | 0}, 0.55)`;
    ctx.fillRect(0, y, size, 2);

    const bumpVal = Math.min(255, Math.max(0, 128 + wave * 1.4));
    bumpCtx.fillStyle = `rgb(${bumpVal | 0}, ${bumpVal | 0}, ${bumpVal | 0})`;
    bumpCtx.fillRect(0, y, size, 2);
  }

  // Subtle mineral pores & travertine pits
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 4 + Math.random() * 26;
    const h = 1 + Math.random() * 2.5;
    const dark = Math.random() > 0.35;

    ctx.fillStyle = dark ? 'rgba(138, 124, 106, 0.22)' : 'rgba(248, 244, 236, 0.28)';
    ctx.fillRect(x, y, w, h);

    bumpCtx.fillStyle = dark ? 'rgba(70, 70, 70, 0.45)' : 'rgba(165, 165, 165, 0.35)';
    bumpCtx.fillRect(x, y, w, h);
  }

  // Fine radial/diagonal crystalline veins
  ctx.strokeStyle = 'rgba(155, 139, 118, 0.24)';
  ctx.lineWidth = 1.2;
  for (let v = 0; v < 18; v++) {
    ctx.beginPath();
    let y = Math.random() * size;
    ctx.moveTo(0, y);
    for (let x = 0; x <= size; x += 32) {
      y += (Math.random() - 0.5) * 10;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  return {
    map: finalizeTexture(canvas, repeatX, repeatY, true),
    bumpMap: finalizeTexture(bumpCanvas, repeatX, repeatY, false),
  };
}

export function createPlasterTexture(repeatX = 3, repeatY = 3) {
  const size = 512;
  const { canvas, ctx } = createCanvas(size);

  ctx.fillStyle = '#E8E1D4';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const rad = 8 + Math.random() * 34;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, rad);
    const bright = Math.random() > 0.5;
    grad.addColorStop(0, bright ? 'rgba(246,242,235,0.14)' : 'rgba(176,164,146,0.12)');
    grad.addColorStop(1, 'rgba(232,225,212,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(canvas, repeatX, repeatY, true);
}

export function createBoucleTextures(repeatX = 4, repeatY = 4) {
  const size = 256;
  const { canvas, ctx } = createCanvas(size);
  const { canvas: bumpCanvas, ctx: bumpCtx } = createCanvas(size);

  ctx.fillStyle = '#EFECE4';
  ctx.fillRect(0, 0, size, size);
  bumpCtx.fillStyle = '#7c7c7c';
  bumpCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const n = (Math.random() - 0.5) * 26;
      const c = Math.min(255, Math.max(0, 236 + n));
      ctx.fillStyle = `rgb(${c | 0}, ${(c - 4) | 0}, ${(c - 10) | 0})`;
      ctx.fillRect(x, y, 3, 3);

      const b = Math.min(255, Math.max(0, 128 + n * 2.2));
      bumpCtx.fillStyle = `rgb(${b | 0}, ${b | 0}, ${b | 0})`;
      bumpCtx.fillRect(x, y, 3, 3);
    }
  }

  return {
    map: finalizeTexture(canvas, repeatX, repeatY, true),
    bumpMap: finalizeTexture(bumpCanvas, repeatX, repeatY, false),
  };
}
