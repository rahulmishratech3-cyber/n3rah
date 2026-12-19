import * as THREE from 'three';

export interface CardProfileSpec {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  serial: string;
  slug: string;
}

export const CARD_PROFILES: CardProfileSpec[] = [
  {
    id: 'rahul',
    name: 'RAHUL MISHRA',
    role: 'CO-FOUNDER & SYSTEMS ARCHITECT',
    email: 'n3rah.tech3@gmail.com',
    phone: '+91 98110 00000',
    serial: 'N3R-EXEC-001',
    slug: 'rahul-mishra',
  },
  {
    id: 'vaibhaw',
    name: 'VAIBHAW MISHRA',
    role: 'CO-FOUNDER & PRODUCT ENGINEERING',
    email: 'n3rah.tech3@gmail.com',
    phone: '+91 98110 00000',
    serial: 'N3R-EXEC-002',
    slug: 'vaibhaw-mishra',
  },
  {
    id: 'ananya',
    name: 'ANANYA VERMA',
    role: 'LEAD PRODUCT DESIGNER',
    email: 'n3rah.tech3@gmail.com',
    phone: '+91 98110 00000',
    serial: 'N3R-TEAM-003',
    slug: 'ananya-verma',
  },
];

export type CardFinishId = 'midnight' | 'slate' | 'gold' | 'silver';

export interface CardFinishSpec {
  id: CardFinishId;
  label: string;
  swatch: string;
  shellColor: number;
  shellRoughness: number;
  shellMetalness: number;
  trimColor: number;
  accentCss: string;
  textCss: string;
  subTextCss: string;
  bgDarkCss: string;
  bgMidCss: string;
}

export const CARD_FINISHES: CardFinishSpec[] = [
  {
    id: 'midnight',
    label: 'Midnight Titanium',
    swatch: '#0F1A2E',
    shellColor: 0x0f1a2e,
    shellRoughness: 0.24,
    shellMetalness: 0.88,
    trimColor: 0x56b9f5,
    accentCss: '#56B9F5',
    textCss: '#F8FAFC',
    subTextCss: '#94A3B8',
    bgDarkCss: '#0B1424',
    bgMidCss: '#152542',
  },
  {
    id: 'slate',
    label: 'Brushed Graphite',
    swatch: '#2D3440',
    shellColor: 0x2d3440,
    shellRoughness: 0.32,
    shellMetalness: 0.86,
    trimColor: 0xd4d9e2,
    accentCss: '#E2E8F0',
    textCss: '#F8FAFC',
    subTextCss: '#CBD5E1',
    bgDarkCss: '#232933',
    bgMidCss: '#384152',
  },
  {
    id: 'gold',
    label: 'Champagne Gold',
    swatch: '#C5A059',
    shellColor: 0xc29e5b,
    shellRoughness: 0.22,
    shellMetalness: 0.94,
    trimColor: 0xfff0c8,
    accentCss: '#2B2112',
    textCss: '#1F180D',
    subTextCss: '#4F3E22',
    bgDarkCss: '#A88443',
    bgMidCss: '#D8BA7C',
  },
  {
    id: 'silver',
    label: 'Arctic Silver',
    swatch: '#CFD8E3',
    shellColor: 0xcbd4df,
    shellRoughness: 0.2,
    shellMetalness: 0.92,
    trimColor: 0x0b2a52,
    accentCss: '#0B2A52',
    textCss: '#0F172A',
    subTextCss: '#334155',
    bgDarkCss: '#B4C0CE',
    bgMidCss: '#E3EAF2',
  },
];

function deterministicHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function createBrushedMetalMaps(maxAnisotropy: number): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#555555';
  rCtx.fillRect(0, 0, size, size);

  let s = 1337;
  const nextRand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    const shade = 110 + Math.floor(nextRand() * 36);
    bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    bCtx.fillRect(0, y, size, 1);

    const rVal = 52 + Math.floor(nextRand() * 44);
    rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
    rCtx.fillRect(0, y, size, 1);
  }

  for (let i = 0; i < 420; i++) {
    const y = Math.floor(nextRand() * size);
    const x = Math.floor(nextRand() * size);
    const len = 30 + Math.floor(nextRand() * 200);
    const v = nextRand() > 0.5 ? 168 : 88;
    bCtx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    bCtx.fillRect(x, y, len, 1);
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = maxAnisotropy;

  return { bumpMap, roughnessMap };
}

export function createCardFrontTexture(
  profile: CardProfileSpec,
  finish: CardFinishSpec,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 1024;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, finish.bgMidCss);
  grad.addColorStop(1, finish.bgDarkCss);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal brushed sheen streaks
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let y = 0; y < h; y += 3) {
    if (y % 9 === 0) ctx.fillRect(0, y, w, 1);
  }

  // Thin engraved perimeter frame
  ctx.strokeStyle = finish.accentCss;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, w - 72, h - 72);
  ctx.globalAlpha = 1;

  // Brand emblem (clean hexagonal studio mark)
  ctx.save();
  ctx.translate(108, 128);
  ctx.strokeStyle = finish.accentCss;
  ctx.lineWidth = 6;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    const px = Math.cos(angle) * 34;
    const py = Math.sin(angle) * 34;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = finish.textCss;
  ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N3', 0, 2);
  ctx.restore();

  // Brand Wordmark
  ctx.fillStyle = finish.textCss;
  ctx.font = '700 44px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('N3RAH TECH', 166, 132);
  ctx.fillStyle = finish.subTextCss;
  ctx.font = '500 18px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText('SOFTWARE ENGINEERING STUDIO · DELHI NCR', 168, 166);

  // Subtle NFC wave icon on top right
  ctx.save();
  ctx.translate(w - 110, 128);
  ctx.strokeStyle = finish.accentCss;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const r of [16, 30, 44]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, -0.55, 0.55);
    ctx.stroke();
  }
  ctx.fillStyle = finish.accentCss;
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Horizontal rule
  ctx.fillStyle = finish.accentCss;
  ctx.globalAlpha = 0.35;
  ctx.fillRect(72, 390, w - 144, 2);
  ctx.globalAlpha = 1;

  // Profile Name & Role
  ctx.fillStyle = finish.textCss;
  ctx.font = '700 50px system-ui, -apple-system, sans-serif';
  ctx.fillText(profile.name, 72, 464);

  ctx.fillStyle = finish.accentCss;
  ctx.font = '600 22px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText(profile.role, 72, 508);

  // Serial ID bottom-right
  ctx.textAlign = 'right';
  ctx.fillStyle = finish.subTextCss;
  ctx.font = '500 20px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText(profile.serial, w - 72, 558);

  ctx.textAlign = 'left';
  ctx.fillText('TAP OR SCAN TO CONNECT', 72, 558);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createCardBackTexture(
  profile: CardProfileSpec,
  finish: CardFinishSpec,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 1024;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, finish.bgDarkCss);
  grad.addColorStop(1, finish.bgMidCss);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = finish.accentCss;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, w - 72, h - 72);
  ctx.globalAlpha = 1;

  // Crisp procedural QR plate on left side
  const qrSize = 260;
  const qrX = 88;
  const qrY = 190;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(qrX - 18, qrY - 18, qrSize + 36, qrSize + 36);

  const cells = 21;
  const cellPx = qrSize / cells;
  let seed = deterministicHash(profile.slug + profile.serial);
  const drawFinder = (cx: number, cy: number) => {
    ctx.fillStyle = '#0B1424';
    ctx.fillRect(qrX + cx * cellPx, qrY + cy * cellPx, 7 * cellPx, 7 * cellPx);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(qrX + (cx + 1) * cellPx, qrY + (cy + 1) * cellPx, 5 * cellPx, 5 * cellPx);
    ctx.fillStyle = '#0B1424';
    ctx.fillRect(qrX + (cx + 2) * cellPx, qrY + (cy + 2) * cellPx, 3 * cellPx, 3 * cellPx);
  };
  drawFinder(0, 0);
  drawFinder(cells - 7, 0);
  drawFinder(0, cells - 7);

  ctx.fillStyle = '#0B1424';
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const inTL = r < 8 && c < 8;
      const inTR = r < 8 && c >= cells - 8;
      const inBL = r >= cells - 8 && c < 8;
      if (inTL || inTR || inBL) continue;
      seed = (seed * 1664525 + 1013904223) >>> 0;
      if ((seed & 1) === 1) {
        ctx.fillRect(qrX + c * cellPx, qrY + r * cellPx, cellPx + 0.5, cellPx + 0.5);
      }
    }
  }

  // Contact details right side
  ctx.fillStyle = finish.accentCss;
  ctx.font = '600 22px ui-monospace, SFMono-Regular, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('OFFICIAL STUDIO PASS', 420, 214);

  ctx.fillStyle = finish.textCss;
  ctx.font = '700 40px system-ui, -apple-system, sans-serif';
  ctx.fillText(profile.name, 420, 270);

  ctx.fillStyle = finish.subTextCss;
  ctx.font = '500 24px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText(profile.email, 420, 336);
  ctx.fillText(profile.phone, 420, 382);
  ctx.fillText(`n3rah.vercel.app/nfc-card/${profile.slug}`, 420, 428);

  ctx.fillStyle = finish.textCss;
  ctx.font = '600 20px system-ui, -apple-system, sans-serif';
  ctx.fillText('Delhi NCR, India · 100% Client IP Ownership', 420, 520);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.52)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.22)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFloorGridTexture(dark: boolean, maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = dark ? 'rgba(86, 185, 245, 0.14)' : 'rgba(11, 42, 82, 0.12)';
  ctx.lineWidth = 2;

  const step = 64;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.anisotropy = maxAnisotropy;
  return tex;
}
