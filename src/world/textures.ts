import * as THREE from 'three';

export interface WorldTextures {
  grassMap: THREE.CanvasTexture;
  grassBump: THREE.CanvasTexture;
  soilMap: THREE.CanvasTexture;
  soilBump: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  plasterMap: THREE.CanvasTexture;
  roofMap: THREE.CanvasTexture;
  stoneMap: THREE.CanvasTexture;
  showcaseBoardMap: THREE.CanvasTexture;
  scarecrowPlaidMap: THREE.CanvasTexture;
  shadowDisc: THREE.CanvasTexture;
  dispose: () => void;
}

function configureTexture(
  tex: THREE.CanvasTexture,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
  maxAnisotropy: number
): THREE.CanvasTexture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.needsUpdate = true;
  return tex;
}

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

// Deterministic pseudo-random for reproducible procedural textures
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorldTextures(maxAnisotropy: number): WorldTextures {
  const rand = mulberry32(202607);

  // 1. Highland meadow grass albedo + bump
  const [grassCanvas, gCtx] = makeCanvas(256);
  gCtx.fillStyle = '#4e7d45';
  gCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const v = rand();
    gCtx.fillStyle = v > 0.66 ? '#5c8d4f' : v > 0.33 ? '#436e3b' : '#669657';
    gCtx.fillRect(x, y, 2 + rand() * 3, 2 + rand() * 5);
  }
  // Tiny sunlit clover dots
  for (let i = 0; i < 55; i++) {
    gCtx.fillStyle = rand() > 0.45 ? '#d4e2a8' : '#eccd7e';
    gCtx.beginPath();
    gCtx.arc(rand() * 256, rand() * 256, 1.2, 0, Math.PI * 2);
    gCtx.fill();
  }
  const grassMap = configureTexture(new THREE.CanvasTexture(grassCanvas), 18, 18, true, maxAnisotropy);

  const [grassBumpCanvas, gbCtx] = makeCanvas(128);
  gbCtx.fillStyle = '#808080';
  gbCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 900; i++) {
    const shade = Math.floor(100 + rand() * 80);
    gbCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    gbCtx.fillRect(rand() * 128, rand() * 128, 2, 4);
  }
  const grassBump = configureTexture(new THREE.CanvasTexture(grassBumpCanvas), 18, 18, false, maxAnisotropy);

  // 2. Rich garden soil albedo + bump
  const [soilCanvas, sCtx] = makeCanvas(256);
  sCtx.fillStyle = '#6e4e37';
  sCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    sCtx.fillStyle = row % 2 === 0 ? 'rgba(42,26,16,0.18)' : 'rgba(130,96,68,0.12)';
    sCtx.fillRect(0, row * 32, 256, 16);
  }
  for (let i = 0; i < 1600; i++) {
    const c = rand();
    sCtx.fillStyle = c > 0.6 ? '#5a3d29' : c > 0.25 ? '#7c593f' : '#8d6c52';
    sCtx.fillRect(rand() * 256, rand() * 256, 3, 3);
  }
  const soilMap = configureTexture(new THREE.CanvasTexture(soilCanvas), 2, 2, true, maxAnisotropy);

  const [soilBumpCanvas, sbCtx] = makeCanvas(128);
  sbCtx.fillStyle = '#777777';
  sbCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 900; i++) {
    const v = Math.floor(70 + rand() * 115);
    sbCtx.fillStyle = `rgb(${v},${v},${v})`;
    sbCtx.fillRect(rand() * 128, rand() * 128, 3, 3);
  }
  const soilBump = configureTexture(new THREE.CanvasTexture(soilBumpCanvas), 2, 2, false, maxAnisotropy);

  // 3. Natural teak wood planks + bump
  const [woodCanvas, wCtx] = makeCanvas(256);
  wCtx.fillStyle = '#a87c52';
  wCtx.fillRect(0, 0, 256, 256);
  const plankH = 32;
  for (let p = 0; p < 8; p++) {
    const tone = p % 2 === 0 ? '#a4774d' : '#b2865c';
    wCtx.fillStyle = tone;
    wCtx.fillRect(0, p * plankH, 256, plankH - 1);
    wCtx.fillStyle = 'rgba(58,38,22,0.45)';
    wCtx.fillRect(0, (p + 1) * plankH - 2, 256, 2);
    // Grain streaks
    for (let g = 0; g < 18; g++) {
      wCtx.fillStyle = rand() > 0.5 ? 'rgba(72,46,24,0.14)' : 'rgba(218,180,136,0.14)';
      wCtx.fillRect(0, p * plankH + rand() * (plankH - 3), 256, 1.5);
    }
  }
  const woodMap = configureTexture(new THREE.CanvasTexture(woodCanvas), 3, 3, true, maxAnisotropy);

  const [woodBumpCanvas, wbCtx] = makeCanvas(128);
  wbCtx.fillStyle = '#888888';
  wbCtx.fillRect(0, 0, 128, 128);
  for (let p = 0; p < 8; p++) {
    wbCtx.fillStyle = '#383838';
    wbCtx.fillRect(0, (p + 1) * 16 - 1, 128, 1);
  }
  const woodBump = configureTexture(new THREE.CanvasTexture(woodBumpCanvas), 3, 3, false, maxAnisotropy);

  // 4. Warm architectural plaster
  const [plasterCanvas, pCtx] = makeCanvas(256);
  pCtx.fillStyle = '#f2ece1';
  pCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const shade = Math.floor(228 + rand() * 20);
    pCtx.fillStyle = `rgb(${shade},${shade - 5},${shade - 14})`;
    pCtx.fillRect(rand() * 256, rand() * 256, 4, 4);
  }
  const plasterMap = configureTexture(new THREE.CanvasTexture(plasterCanvas), 2, 2, true, maxAnisotropy);

  // 5. Terracotta roof shingles
  const [roofCanvas, rCtx] = makeCanvas(256);
  rCtx.fillStyle = '#b95c3c';
  rCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    const y = row * 32;
    const offset = (row % 2) * 16;
    for (let col = -1; col < 9; col++) {
      const x = col * 32 + offset;
      const tone = rand() > 0.5 ? '#c46442' : '#ad5233';
      rCtx.fillStyle = tone;
      rCtx.fillRect(x + 1, y + 1, 30, 29);
      rCtx.fillStyle = 'rgba(72,26,14,0.35)';
      rCtx.fillRect(x, y + 30, 32, 2);
    }
  }
  const roofMap = configureTexture(new THREE.CanvasTexture(roofCanvas), 3, 2, true, maxAnisotropy);

  // 6. Stone pavers & well masonry
  const [stoneCanvas, stCtx] = makeCanvas(256);
  stCtx.fillStyle = '#a89f90';
  stCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 4; row++) {
    stCtx.fillStyle = 'rgba(65, 58, 48, 0.24)';
    stCtx.fillRect(0, row * 64, 256, 3);
    const offset = (row % 2) * 32;
    for (let col = 0; col < 4; col++) {
      stCtx.fillRect((col * 64 + offset) % 256, row * 64, 3, 64);
    }
  }
  for (let i = 0; i < 1400; i++) {
    const v = Math.floor(142 + rand() * 44);
    stCtx.fillStyle = `rgb(${v},${v - 5},${v - 13})`;
    stCtx.fillRect(rand() * 256, rand() * 256, 4, 4);
  }
  const stoneMap = configureTexture(new THREE.CanvasTexture(stoneCanvas), 2, 2, true, maxAnisotropy);

  // 7. Showcase Karya Mini Portfolio Gallery Board Texture
  const [boardCanvas, bCtx] = makeCanvas(256);
  bCtx.fillStyle = '#f6f3ec';
  bCtx.fillRect(0, 0, 256, 256);
  // Header accent strip
  bCtx.fillStyle = '#c86d3b';
  bCtx.fillRect(14, 14, 228, 36);
  bCtx.fillStyle = '#f7f5ef';
  bCtx.font = 'bold 20px sans-serif';
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';
  bCtx.fillText('SHOWCASE KARYA', 128, 33);
  // 4 mini portfolio cards grid
  const cards: Array<[number, number, string, string]> = [
    [16, 62, '#2d6a4f', '#95d5b2'],
    [134, 62, '#3a6ea5', '#a9d6e5'],
    [16, 152, '#c86d3b', '#f4d5b2'],
    [134, 152, '#4b5d52', '#d8e2dc'],
  ];
  for (const [cx, cy, topHex, barHex] of cards) {
    bCtx.fillStyle = '#e8e3d8';
    bCtx.fillRect(cx, cy, 106, 78);
    bCtx.fillStyle = topHex;
    bCtx.fillRect(cx + 6, cy + 6, 94, 34);
    bCtx.fillStyle = barHex;
    bCtx.fillRect(cx + 12, cy + 16, 46, 12);
    bCtx.fillStyle = '#1b261e';
    bCtx.fillRect(cx + 6, cy + 48, 72, 7);
    bCtx.fillStyle = '#738277';
    bCtx.fillRect(cx + 6, cy + 61, 56, 5);
  }
  const showcaseBoardMap = configureTexture(new THREE.CanvasTexture(boardCanvas), 1, 1, true, maxAnisotropy);
  showcaseBoardMap.wrapS = THREE.ClampToEdgeWrapping;
  showcaseBoardMap.wrapT = THREE.ClampToEdgeWrapping;

  // 8. Cozy Forest-Green Plaid Flannel Texture for Profile Scarecrow
  const [plaidCanvas, plCtx] = makeCanvas(128);
  plCtx.fillStyle = '#2d6a4f';
  plCtx.fillRect(0, 0, 128, 128);
  plCtx.fillStyle = 'rgba(246, 243, 236, 0.25)';
  for (let i = 0; i < 128; i += 32) {
    plCtx.fillRect(i, 0, 6, 128);
    plCtx.fillRect(0, i, 128, 6);
  }
  plCtx.fillStyle = 'rgba(200, 109, 59, 0.42)';
  for (let i = 14; i < 128; i += 32) {
    plCtx.fillRect(i, 0, 4, 128);
    plCtx.fillRect(0, i, 128, 4);
  }
  const scarecrowPlaidMap = configureTexture(new THREE.CanvasTexture(plaidCanvas), 2, 2, true, maxAnisotropy);

  // 9. Radial soft contact shadow disc
  const [shadowCanvas, shCtx] = makeCanvas(128);
  const grad = shCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(18, 28, 20, 0.52)');
  grad.addColorStop(0.55, 'rgba(18, 28, 20, 0.22)');
  grad.addColorStop(1, 'rgba(18, 28, 20, 0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 128, 128);
  const shadowDisc = new THREE.CanvasTexture(shadowCanvas);
  shadowDisc.needsUpdate = true;

  const all = [
    grassMap,
    grassBump,
    soilMap,
    soilBump,
    woodMap,
    woodBump,
    plasterMap,
    roofMap,
    stoneMap,
    showcaseBoardMap,
    scarecrowPlaidMap,
    shadowDisc,
  ];

  return {
    grassMap,
    grassBump,
    soilMap,
    soilBump,
    woodMap,
    woodBump,
    plasterMap,
    roofMap,
    stoneMap,
    showcaseBoardMap,
    scarecrowPlaidMap,
    shadowDisc,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
