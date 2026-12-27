import { useEffect, useRef, useState } from 'react';
import { Lock, ShieldCheck, Sparkles, Swords } from 'lucide-react';
import type { PlayerProgress, StageConfig } from '../types/game';
import { sound } from '../utils/sound';
import {
  HERO_SPRITE_PATH,
  getGuardianSpritePath,
  getLoadedSprite,
  preloadAllSprites,
} from '../utils/sprites';
import { getLoadedZoneBg, preloadZoneBackgrounds } from '../utils/backgrounds';

preloadAllSprites();
preloadZoneBackgrounds();

const WORLD_W = 960;
const WORLD_H = 540;
const PLAYER_RADIUS = 13;
const PLAYER_SPEED = 175; // px/sec
const INTERACT_DIST = 68;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ZoneDef {
  stageId: number;
  label: string;
  rect: Rect;
  floorBase: string;
  floorAlt: string;
  border: string;
  accent: string;
  glow: string;
  guardianX: number;
  guardianY: number;
  spawnX: number;
  spawnY: number;
}

interface GateDef {
  /** Player must have unlockedStage >= requiredUnlockedStage to cross */
  requiredUnlockedStage: number;
  rect: Rect;
  orientation: 'horizontal' | 'vertical';
  label: string;
}

// 5 distinct islands connected by stone bridges in a winding S-curve:
// Z1 (bottom-left) -> up -> Z2 (top-left) -> right -> Z3 (center) -> down/right -> Z4 (bottom-right) -> up -> Z5 (top-right Boss)
const ZONES: ZoneDef[] = [
  {
    stageId: 1,
    label: '1. ARCH. CITADEL',
    rect: { x: 40, y: 292, w: 230, h: 204 },
    floorBase: '#132436',
    floorAlt: '#172d44',
    border: '#38bdf8',
    accent: '#2ee6d6',
    glow: 'rgba(56, 189, 248, 0.22)',
    guardianX: 155,
    guardianY: 368,
    spawnX: 112,
    spawnY: 432,
  },
  {
    stageId: 2,
    label: '2. VPC FORTRESS',
    rect: { x: 40, y: 44, w: 230, h: 194 },
    floorBase: '#102923',
    floorAlt: '#14342c',
    border: '#00e5a0',
    accent: '#34d399',
    glow: 'rgba(0, 229, 160, 0.22)',
    guardianX: 155,
    guardianY: 122,
    spawnX: 155,
    spawnY: 195,
  },
  {
    stageId: 3,
    label: '3. DATA SANCTUM',
    rect: { x: 350, y: 152, w: 256, h: 236 },
    floorBase: '#271f10',
    floorAlt: '#312714',
    border: '#ffd166',
    accent: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.22)',
    guardianX: 478,
    guardianY: 252,
    spawnX: 402,
    spawnY: 272,
  },
  {
    stageId: 4,
    label: '4. SRE OUTPOST',
    rect: { x: 686, y: 292, w: 234, h: 204 },
    floorBase: '#2b1810',
    floorAlt: '#361f14',
    border: '#fb923c',
    accent: '#fdba74',
    glow: 'rgba(251, 146, 60, 0.24)',
    guardianX: 802,
    guardianY: 378,
    spawnX: 738,
    spawnY: 392,
  },
  {
    stageId: 5,
    label: '5. PCA BOSS SPIRE',
    rect: { x: 686, y: 44, w: 234, h: 194 },
    floorBase: '#2b101a',
    floorAlt: '#361421',
    border: '#ff4d6d',
    accent: '#fb7185',
    glow: 'rgba(255, 77, 109, 0.28)',
    guardianX: 802,
    guardianY: 134,
    spawnX: 802,
    spawnY: 192,
  },
];

// Walkable stone bridges connecting zones
const BRIDGES: Rect[] = [
  // Z1 -> Z2 (vertical bridge)
  { x: 125, y: 232, w: 60, h: 66 },
  // Z2 -> Z3 (stepped horizontal bridge from Z2 right to Z3 left)
  { x: 264, y: 170, w: 92, h: 52 },
  // Z3 -> Z4 (stepped horizontal bridge from Z3 right to Z4 left)
  { x: 600, y: 318, w: 92, h: 52 },
  // Z4 -> Z5 (vertical bridge up to Boss Spire)
  { x: 772, y: 232, w: 60, h: 66 },
];

// Physical gates guarding each next stage bridge
const GATES: GateDef[] = [
  {
    requiredUnlockedStage: 2,
    rect: { x: 125, y: 255, w: 60, h: 20 },
    orientation: 'horizontal',
    label: 'Stage 2',
  },
  {
    requiredUnlockedStage: 3,
    rect: { x: 300, y: 170, w: 20, h: 52 },
    orientation: 'vertical',
    label: 'Stage 3',
  },
  {
    requiredUnlockedStage: 4,
    rect: { x: 636, y: 318, w: 20, h: 52 },
    orientation: 'vertical',
    label: 'Stage 4',
  },
  {
    requiredUnlockedStage: 5,
    rect: { x: 772, y: 255, w: 60, h: 20 },
    orientation: 'horizontal',
    label: 'Stage 5',
  },
];

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

interface ZoneMote {
  stageId: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  emberTint: boolean;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

interface UnlockRing {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

function pointInRect(px: number, py: number, r: Rect): boolean {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function circleIntersectsRect(cx: number, cy: number, radius: number, r: Rect): boolean {
  const nearestX = Math.max(r.x, Math.min(cx, r.x + r.w));
  const nearestY = Math.max(r.y, Math.min(cy, r.y + r.h));
  const dx = cx - nearestX;
  const dy = cy - nearestY;
  return dx * dx + dy * dy < radius * radius;
}

function isWalkable(x: number, y: number): boolean {
  const margin = 10;
  for (const z of ZONES) {
    if (
      x >= z.rect.x + margin &&
      x <= z.rect.x + z.rect.w - margin &&
      y >= z.rect.y + margin &&
      y <= z.rect.y + z.rect.h - margin
    ) {
      return true;
    }
  }
  for (const b of BRIDGES) {
    if (
      x >= b.x + 6 &&
      x <= b.x + b.w - 6 &&
      y >= b.y - 4 &&
      y <= b.y + b.h + 4
    ) {
      return true;
    }
  }
  return false;
}

function createAmbientParticles(): SparkParticle[] {
  const palette = ['#2ee6d6', '#34d399', '#fbbf24', '#fb923c', '#ff4d6d', '#94a3b8'];
  const list: SparkParticle[] = [];
  for (let i = 0; i < 42; i++) {
    list.push({
      x: Math.random() * WORLD_W,
      y: Math.random() * WORLD_H,
      vx: (Math.random() - 0.5) * 10,
      vy: -6 - Math.random() * 14,
      size: Math.random() > 0.65 ? 3 : 2,
      alpha: 0.2 + Math.random() * 0.45,
      color: palette[i % palette.length],
    });
  }
  return list;
}

function createZoneMotes(): ZoneMote[] {
  const motes: ZoneMote[] = [];
  for (const z of ZONES) {
    const isVolcanic = z.stageId === 5;
    const count = isVolcanic ? 8 : 7;
    for (let i = 0; i < count; i++) {
      motes.push({
        stageId: z.stageId,
        x: 14 + Math.random() * (z.rect.w - 28),
        y: 14 + Math.random() * (z.rect.h - 28),
        vx: (Math.random() - 0.5) * (isVolcanic ? 12 : 8),
        vy: isVolcanic ? -(16 + Math.random() * 14) : -(4 + Math.random() * 7),
        size: Math.random() > 0.45 ? 3 : 2,
        alpha: isVolcanic ? 0.55 + Math.random() * 0.35 : 0.38 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
        emberTint: isVolcanic && i % 3 === 0,
      });
    }
  }
  return motes;
}

function spawnGateUnlockBurst(cx: number, cy: number): BurstParticle[] {
  const palette = ['#f5c542', '#fef08a', '#34d399', '#a7f3d0', '#fbbf24'];
  const sparks: BurstParticle[] = [];
  for (let i = 0; i < 20; i++) {
    const angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.25;
    const speed = 46 + Math.random() * 88;
    const maxLife = 0.75 + Math.random() * 0.5;
    sparks.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 18,
      size: i % 3 === 0 ? 4 : 3,
      life: maxLife,
      maxLife,
      color: palette[i % palette.length],
    });
  }
  return sparks;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const imgRatio = iw / ih;
  const destRatio = dw / dh;

  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;

  if (imgRatio > destRatio) {
    sw = ih * destRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / destRatio;
    sy = (ih - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

// ---- Pixel-art drawing helpers ----

function pxRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawPlayerSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: 'down' | 'up' | 'left' | 'right',
  isMoving: boolean,
  time: number
) {
  const bob = isMoving ? Math.sin(time * 16) * 2 : Math.sin(time * 3.5) * 0.8;
  const legSwing = isMoving ? Math.sin(time * 16) * 3 : 0;
  const capeSway = isMoving ? Math.sin(time * 14) * 3 : Math.sin(time * 2.5) * 1.2;

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(x, y + 14, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const heroImg = getLoadedSprite(HERO_SPRITE_PATH);
  if (heroImg) {
    const size = 56;
    const tilt = isMoving ? Math.sin(time * 16) * 0.08 : 0;
    const scaleY = isMoving ? 1 + Math.abs(Math.sin(time * 16)) * 0.04 : 1;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y + 12 + bob));
    if (dir === 'left') ctx.scale(-1, 1);
    ctx.rotate(tilt);
    ctx.scale(1, scaleY);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(heroImg, -size / 2, -size + 2, size, size);
    ctx.restore();
    return;
  }

  const bx = Math.round(x);
  const by = Math.round(y + bob);

  // Flowing Architect Cape
  pxRect(ctx, bx - 9 + (dir === 'left' ? 3 : dir === 'right' ? -3 : 0), by - 6, 18, 14, '#0284c7');
  pxRect(ctx, bx - 10 + capeSway * 0.4, by + 2, 20, 7, '#0369a1');
  pxRect(ctx, bx - 8 + capeSway * 0.4, by + 7, 16, 2, '#f5c542');

  // Boots / animated legs
  pxRect(ctx, bx - 6, by + 7 + legSwing * 0.4, 5, 6, '#1e293b');
  pxRect(ctx, bx + 1, by + 7 - legSwing * 0.4, 5, 6, '#1e293b');
  pxRect(ctx, bx - 6, by + 11 + legSwing * 0.4, 5, 2, '#f5c542');
  pxRect(ctx, bx + 1, by + 11 - legSwing * 0.4, 5, 2, '#f5c542');

  // Tunic / torso
  pxRect(ctx, bx - 8, by - 5, 16, 13, '#e2e8f0');
  pxRect(ctx, bx - 8, by - 5, 16, 4, '#38bdf8');
  // Gold belt
  pxRect(ctx, bx - 8, by + 4, 16, 3, '#b45309');
  pxRect(ctx, bx - 2, by + 4, 4, 3, '#f5c542');

  // Arms
  pxRect(ctx, bx - 11, by - 3 - legSwing * 0.25, 3, 8, '#cbd5e1');
  pxRect(ctx, bx + 8, by - 3 + legSwing * 0.25, 3, 8, '#cbd5e1');

  // Head
  pxRect(ctx, bx - 8, by - 18, 16, 14, '#fde68a');
  // Architect Hood / Helmet
  pxRect(ctx, bx - 9, by - 22, 18, 8, '#0f172a');
  pxRect(ctx, bx - 8, by - 20, 16, 4, '#38bdf8');
  // Gold crest dot
  pxRect(ctx, bx - 2, by - 24, 4, 3, '#f5c542');

  // Face / visor depending on facing direction
  if (dir === 'up') {
    pxRect(ctx, bx - 8, by - 15, 16, 11, '#0f172a');
    pxRect(ctx, bx - 6, by - 13, 12, 3, '#0284c7');
  } else {
    const eyeShift = dir === 'left' ? -2 : dir === 'right' ? 2 : 0;
    // Cyber-architect visor
    pxRect(ctx, bx - 7 + eyeShift * 0.5, by - 13, 14, 5, '#0b0f1a');
    pxRect(ctx, bx - 5 + eyeShift * 0.5, by - 12, 4, 3, '#2ee6d6');
    pxRect(ctx, bx + 1 + eyeShift * 0.5, by - 12, 4, 3, '#2ee6d6');
  }
}

function drawGuardianSprite(
  ctx: CanvasRenderingContext2D,
  stage: StageConfig,
  x: number,
  y: number,
  unlocked: boolean,
  cleared: boolean,
  isCurrent: boolean,
  hovered: boolean,
  time: number
) {
  const bounce = Math.sin(time * 2.8 + stage.id * 1.4) * 2.2;
  const bx = Math.round(x);
  const by = Math.round(y + bounce);

  // Aura ring on floor
  ctx.save();
  ctx.strokeStyle = cleared
    ? '#34d399'
    : unlocked
      ? stage.themeColor
      : 'rgba(244, 63, 94, 0.55)';
  ctx.lineWidth = hovered || isCurrent ? 3 : 2;
  ctx.beginPath();
  ctx.ellipse(x, y + 12, hovered ? 26 : 22, hovered ? 11 : 9, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = unlocked ? `${stage.themeColor}22` : 'rgba(244,63,94,0.12)';
  ctx.fill();
  ctx.restore();

  // Dim slightly when locked
  ctx.save();
  if (!unlocked) ctx.globalAlpha = 0.62;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.beginPath();
  ctx.ellipse(x, y + 14, stage.id === 5 ? 24 : 17, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const guardianImg = getLoadedSprite(getGuardianSpritePath(stage.id));
  if (guardianImg) {
    const size = stage.id === 5 ? 82 : 62;
    ctx.save();
    if (hovered) {
      ctx.shadowColor = stage.themeColor;
      ctx.shadowBlur = 14;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      guardianImg,
      Math.round(x - size / 2),
      Math.round(y + 14 - size + bounce),
      size,
      size
    );
    ctx.restore();
  } else {
    switch (stage.id) {
    case 1: {
      // Arq. Aria — Cyan architect robe + blueprint scroll
      pxRect(ctx, bx - 10, by - 8, 20, 20, '#0c4a6e');
      pxRect(ctx, bx - 8, by - 6, 16, 18, '#38bdf8');
      pxRect(ctx, bx - 3, by - 6, 6, 18, '#e0f2fe');
      pxRect(ctx, bx - 7, by - 19, 14, 12, '#fde68a');
      pxRect(ctx, bx - 9, by - 23, 18, 6, '#0284c7');
      pxRect(ctx, bx - 5, by - 14, 3, 3, '#0b0f1a');
      pxRect(ctx, bx + 2, by - 14, 3, 3, '#0b0f1a');
      // Blueprint scroll staff
      pxRect(ctx, bx + 11, by - 16, 4, 24, '#cbd5e1');
      pxRect(ctx, bx + 9, by - 18, 8, 6, '#2ee6d6');
      break;
    }
    case 2: {
      // Centinela Kael — Emerald armor + tower shield
      pxRect(ctx, bx - 10, by - 8, 20, 20, '#064e3b');
      pxRect(ctx, bx - 8, by - 6, 16, 16, '#00e5a0');
      pxRect(ctx, bx - 8, by - 19, 16, 12, '#065f46');
      pxRect(ctx, bx - 6, by - 14, 12, 4, '#a7f3d0');
      pxRect(ctx, bx - 2, by - 24, 4, 5, '#00e5a0');
      // Zero-Trust Shield
      pxRect(ctx, bx - 16, by - 8, 9, 16, '#0f172a');
      pxRect(ctx, bx - 15, by - 7, 7, 14, '#34d399');
      pxRect(ctx, bx - 13, by - 3, 3, 6, '#064e3b');
      break;
    }
    case 3: {
      // Oráculo Vega — Amber cloak + floating data crystal
      pxRect(ctx, bx - 10, by - 7, 20, 19, '#78350f');
      pxRect(ctx, bx - 8, by - 5, 16, 17, '#f59e0b');
      pxRect(ctx, bx - 7, by - 18, 14, 12, '#fde68a');
      pxRect(ctx, bx - 9, by - 22, 18, 7, '#451a03');
      pxRect(ctx, bx - 5, by - 13, 3, 3, '#fffbeb');
      pxRect(ctx, bx + 2, by - 13, 3, 3, '#fffbeb');
      // Floating Spanner Crystal
      const cryY = Math.sin(time * 5) * 3;
      pxRect(ctx, bx + 11, by - 18 + cryY, 8, 10, '#ffd166');
      pxRect(ctx, bx + 13, by - 16 + cryY, 4, 6, '#fffbeb');
      break;
    }
    case 4: {
      // Capitán Sol — Orange SRE jacket + telemetry beacon
      pxRect(ctx, bx - 10, by - 7, 20, 19, '#9a3412');
      pxRect(ctx, bx - 8, by - 5, 16, 15, '#fb923c');
      pxRect(ctx, bx - 4, by - 4, 8, 10, '#fff7ed');
      pxRect(ctx, bx - 7, by - 18, 14, 12, '#fde68a');
      pxRect(ctx, bx - 9, by - 21, 18, 5, '#ea580c');
      pxRect(ctx, bx - 6, by - 14, 12, 4, '#0f172a');
      pxRect(ctx, bx - 4, by - 13, 3, 2, '#fb923c');
      pxRect(ctx, bx + 1, by - 13, 3, 2, '#fb923c');
      // Beacon antenna
      pxRect(ctx, bx + 11, by - 20, 3, 22, '#64748b');
      const blink = Math.sin(time * 7) > 0;
      pxRect(ctx, bx + 9, by - 23, 7, 5, blink ? '#fef08a' : '#f97316');
      break;
    }
    default: {
      // Drakon Cloud (Boss) — Winged crimson guardian + golden crown
      // Wings
      const wingFlap = Math.sin(time * 4) * 3;
      pxRect(ctx, bx - 22, by - 18 + wingFlap, 12, 16, '#881337');
      pxRect(ctx, bx + 10, by - 18 + wingFlap, 12, 16, '#881337');
      pxRect(ctx, bx - 20, by - 15 + wingFlap, 8, 10, '#ff4d6d');
      pxRect(ctx, bx + 12, by - 15 + wingFlap, 8, 10, '#ff4d6d');
      // Body
      pxRect(ctx, bx - 12, by - 10, 24, 24, '#4c0519');
      pxRect(ctx, bx - 9, by - 7, 18, 20, '#e11d48');
      pxRect(ctx, bx - 5, by - 4, 10, 12, '#fda4af');
      // Head
      pxRect(ctx, bx - 10, by - 22, 20, 14, '#881337');
      // Glowing eyes
      pxRect(ctx, bx - 6, by - 16, 4, 3, '#fef08a');
      pxRect(ctx, bx + 2, by - 16, 4, 3, '#fef08a');
      // Golden PCA Crown
      pxRect(ctx, bx - 9, by - 28, 18, 6, '#f5c542');
      pxRect(ctx, bx - 9, by - 32, 4, 4, '#f5c542');
      pxRect(ctx, bx - 2, by - 33, 4, 5, '#fef08a');
      pxRect(ctx, bx + 5, by - 32, 4, 4, '#f5c542');
      break;
    }
  }
  }
  ctx.restore();

  // Floating Nameplate under Guardian
  ctx.font = 'bold 9px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  const nameText = stage.guardianName;
  const tw = ctx.measureText(nameText).width + 10;
  pxRect(ctx, x - tw / 2, y + 18, tw, 15, 'rgba(7, 10, 18, 0.88)');
  ctx.strokeStyle = unlocked ? stage.themeColor : '#475569';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(Math.round(x - tw / 2), Math.round(y + 18), Math.round(tw), 15);
  ctx.fillStyle = unlocked ? '#f8fafc' : '#94a3b8';
  ctx.fillText(nameText, x, y + 29);

  // Floating Marker above Guardian (! active, ★ cleared, lock locked)
  const markerY = y - (stage.id === 5 ? 64 : 50) + Math.sin(time * 5 + stage.id) * 4;
  ctx.save();
  if (cleared) {
    pxRect(ctx, x - 11, markerY - 12, 22, 18, '#064e3b');
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(x - 11), Math.round(markerY - 12), 22, 18);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 12px "Press Start 2P", monospace';
    ctx.fillText('★', x, markerY + 2);
  } else if (isCurrent || unlocked) {
    pxRect(ctx, x - 11, markerY - 12, 22, 18, '#3b2c04');
    ctx.strokeStyle = '#f5c542';
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(x - 11), Math.round(markerY - 12), 22, 18);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 12px "Press Start 2P", monospace';
    ctx.fillText('!', x, markerY + 2);
  } else {
    pxRect(ctx, x - 11, markerY - 12, 22, 18, '#2b101b');
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(x - 11), Math.round(markerY - 12), 22, 18);
    // Tiny pixel padlock icon
    pxRect(ctx, x - 4, markerY - 3, 8, 6, '#fda4af');
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, markerY - 4, 3, Math.PI, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function drawZoneDecor(ctx: CanvasRenderingContext2D, zone: ZoneDef, time: number) {
  const { x, y, w, h } = zone.rect;

  if (zone.stageId === 1) {
    // Blueprint pillars & glowing cloud fountain
    pxRect(ctx, x + 22, y + 26, 20, 28, '#1e3a5f');
    pxRect(ctx, x + 25, y + 22, 14, 6, '#38bdf8');
    pxRect(ctx, x + w - 42, y + 26, 20, 28, '#1e3a5f');
    pxRect(ctx, x + w - 39, y + 22, 14, 6, '#38bdf8');
    // Subtle blueprint grid floor motif
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 48, y + 48, w - 96, h - 92);
    // Fountain corner
    const pulse = 0.5 + 0.5 * Math.sin(time * 3);
    pxRect(ctx, x + w - 58, y + h - 54, 36, 32, '#0c4a6e');
    pxRect(ctx, x + w - 52, y + h - 48, 24, 20, `rgba(46, 230, 214, ${0.45 + pulse * 0.35})`);
  } else if (zone.stageId === 2) {
    // VPC circuit traces + turret walls
    ctx.strokeStyle = 'rgba(0, 229, 160, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 46);
    ctx.lineTo(x + 68, y + 46);
    ctx.lineTo(x + 68, y + 84);
    ctx.moveTo(x + w - 20, y + 46);
    ctx.lineTo(x + w - 68, y + 46);
    ctx.lineTo(x + w - 68, y + 84);
    ctx.stroke();
    pxRect(ctx, x + 18, y + 24, 20, 20, '#065f46');
    pxRect(ctx, x + w - 38, y + 24, 20, 20, '#065f46');
    pxRect(ctx, x + 23, y + 29, 10, 10, '#00e5a0');
    pxRect(ctx, x + w - 33, y + 29, 10, 10, '#00e5a0');
  } else if (zone.stageId === 3) {
    // Server racks & golden crystal data pool
    const blink = Math.sin(time * 4.5) > 0;
    for (const rx of [x + 24, x + w - 44]) {
      pxRect(ctx, rx, y + 36, 20, 48, '#1e293b');
      pxRect(ctx, rx + 3, y + 42, 14, 4, blink ? '#ffd166' : '#0284c7');
      pxRect(ctx, rx + 3, y + 52, 14, 4, blink ? '#34d399' : '#ffd166');
      pxRect(ctx, rx + 3, y + 62, 14, 4, '#f59e0b');
    }
    // Central data dais
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(zone.guardianX, zone.guardianY, 44, 0, Math.PI * 2);
    ctx.stroke();
  } else if (zone.stageId === 4) {
    // SRE telemetry towers + radar ring
    const sweep = (time * 1.8) % (Math.PI * 2);
    const rx = x + w - 48;
    const ry = y + h - 48;
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(rx, ry, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + Math.cos(sweep) * 24, ry + Math.sin(sweep) * 24);
    ctx.stroke();
    pxRect(ctx, x + 22, y + h - 44, 18, 22, '#7c2d12');
    pxRect(ctx, x + 25, y + h - 40, 12, 8, Math.sin(time * 6) > 0 ? '#fdba74' : '#ea580c');
  } else {
    // Boss Spire obsidian braziers + crimson crest
    const flame = 0.65 + 0.35 * Math.sin(time * 9);
    for (const [fx, fy] of [
      [x + 26, y + 28],
      [x + w - 44, y + 28],
      [x + 26, y + h - 44],
      [x + w - 44, y + h - 44],
    ]) {
      pxRect(ctx, fx, fy + 6, 18, 12, '#3f3f46');
      pxRect(ctx, fx + 3, fy, 12, 10, `rgba(255, 77, 109, ${flame})`);
      pxRect(ctx, fx + 5, fy + 2, 8, 6, `rgba(254, 240, 138, ${flame})`);
    }
    ctx.strokeStyle = 'rgba(255, 77, 109, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(zone.guardianX, zone.guardianY - 46);
    ctx.lineTo(zone.guardianX + 54, zone.guardianY);
    ctx.lineTo(zone.guardianX, zone.guardianY + 46);
    ctx.lineTo(zone.guardianX - 54, zone.guardianY);
    ctx.closePath();
    ctx.stroke();
  }
}

export interface RpgWorldCanvasProps {
  stages: StageConfig[];
  progress: PlayerProgress;
  paused: boolean;
  onOpenStage: (stage: StageConfig) => void;
}

export function RpgWorldCanvas({ stages, progress, paused, onOpenStage }: RpgWorldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const playerRef = useRef({
    x: ZONES[0].spawnX,
    y: ZONES[0].spawnY,
    dir: 'right' as 'down' | 'up' | 'left' | 'right',
    isMoving: false,
    target: null as { x: number; y: number; stageOnArrival?: StageConfig } | null,
    stepTimer: 0,
    gateToastCooldown: 0,
  });

  const keysRef = useRef<Set<string>>(new Set());
  const hoveredStageIdRef = useRef<number | null>(null);
  const particlesRef = useRef<SparkParticle[]>(createAmbientParticles());
  const zoneMotesRef = useRef<ZoneMote[]>(createZoneMotes());
  const burstParticlesRef = useRef<BurstParticle[]>([]);
  const unlockRingsRef = useRef<UnlockRing[]>([]);
  const prevUnlockedStageRef = useRef<number>(progress.unlockedStage);
  const teleportRingRef = useRef<{ x: number; y: number; life: number } | null>(null);

  // Refs synced with latest props to avoid restarting animation loop
  const progressRef = useRef(progress);
  const pausedRef = useRef(paused);
  const stagesRef = useRef(stages);
  const onOpenStageRef = useRef(onOpenStage);

  progressRef.current = progress;
  pausedRef.current = paused;
  stagesRef.current = stages;
  onOpenStageRef.current = onOpenStage;

  const [nearbyStage, setNearbyStage] = useState<StageConfig | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Keyboard movement & interaction
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (pausedRef.current) return;
      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }
      keysRef.current.add(key);

      if (key === 'e' || key === ' ') {
        const p = playerRef.current;
        for (const z of ZONES) {
          const dist = Math.hypot(p.x - z.guardianX, p.y - z.guardianY);
          if (dist <= INTERACT_DIST) {
            const st = stagesRef.current.find((s) => s.id === z.stageId);
            if (!st) return;
            if (st.id > progressRef.current.unlockedStage) {
              sound.playLockedGate();
              showToast(`Gate sealed: clear Stage ${st.id - 1} (min. 3/4) to enter.`);
            } else {
              sound.playDialogOpen();
              onOpenStageRef.current(st);
            }
            return;
          }
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    const onBlur = () => {
      keysRef.current.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Clear held keys when modal opens
  useEffect(() => {
    if (paused) {
      keysRef.current.clear();
      playerRef.current.target = null;
    }
  }, [paused]);

  // Spawn a celebratory burst of 20 golden/emerald sparks whenever a gate unlocks
  useEffect(() => {
    const prev = prevUnlockedStageRef.current;
    const next = progress.unlockedStage;
    if (next > prev) {
      for (const g of GATES) {
        if (g.requiredUnlockedStage > prev && g.requiredUnlockedStage <= next) {
          const cx = g.rect.x + g.rect.w / 2;
          const cy = g.rect.y + g.rect.h / 2;
          burstParticlesRef.current.push(...spawnGateUnlockBurst(cx, cy));
          unlockRingsRef.current.push({ x: cx, y: cy, life: 0.75, maxLife: 0.75 });
        }
      }
    }
    prevUnlockedStageRef.current = next;
  }, [progress.unlockedStage]);

  // Main 60fps canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastNearbyId: number | null = null;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const p = playerRef.current;
      const prog = progressRef.current;
      const stageList = stagesRef.current;

      if (p.gateToastCooldown > 0) p.gateToastCooldown -= dt;
      if (teleportRingRef.current) {
        teleportRingRef.current.life -= dt;
        if (teleportRingRef.current.life <= 0) teleportRingRef.current = null;
      }

      // ---- 1. Update player movement ----
      if (!pausedRef.current) {
        let vx = 0;
        let vy = 0;
        const keys = keysRef.current;
        if (keys.has('arrowup') || keys.has('w')) vy -= 1;
        if (keys.has('arrowdown') || keys.has('s')) vy += 1;
        if (keys.has('arrowleft') || keys.has('a')) vx -= 1;
        if (keys.has('arrowright') || keys.has('d')) vx += 1;

        if (vx !== 0 || vy !== 0) {
          p.target = null;
          const len = Math.hypot(vx, vy);
          vx /= len;
          vy /= len;
        } else if (p.target) {
          const dx = p.target.x - p.x;
          const dy = p.target.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 6) {
            const pendingStage = p.target.stageOnArrival;
            p.target = null;
            if (pendingStage && pendingStage.id <= prog.unlockedStage) {
              sound.playDialogOpen();
              onOpenStageRef.current(pendingStage);
            }
          } else {
            vx = dx / dist;
            vy = dy / dist;
          }
        }

        const moving = vx !== 0 || vy !== 0;
        p.isMoving = moving;

        if (moving) {
          if (Math.abs(vx) > Math.abs(vy)) {
            p.dir = vx < 0 ? 'left' : 'right';
          } else {
            p.dir = vy < 0 ? 'up' : 'down';
          }

          const tryMove = (nx: number, ny: number): boolean => {
            if (!isWalkable(nx, ny)) return false;
            for (const g of GATES) {
              if (prog.unlockedStage < g.requiredUnlockedStage) {
                if (circleIntersectsRect(nx, ny, PLAYER_RADIUS, g.rect)) {
                  if (p.gateToastCooldown <= 0) {
                    sound.playLockedGate();
                    showToast(
                      `Gate to ${g.label} is sealed. Clear Stage ${g.requiredUnlockedStage - 1} (3/4+) to unlock it.`
                    );
                    p.gateToastCooldown = 1.6;
                  }
                  p.target = null;
                  return false;
                }
              }
            }
            return true;
          };

          const nx = p.x + vx * PLAYER_SPEED * dt;
          const ny = p.y + vy * PLAYER_SPEED * dt;
          if (tryMove(nx, p.y)) p.x = nx;
          if (tryMove(p.x, ny)) p.y = ny;

          p.stepTimer -= dt;
          if (p.stepTimer <= 0) {
            sound.playFootstep();
            p.stepTimer = 0.24;
          }
        }
      } else {
        p.isMoving = false;
      }

      // Check nearby guardian
      let closestStage: StageConfig | null = null;
      let closestDist = INTERACT_DIST;
      for (const z of ZONES) {
        const d = Math.hypot(p.x - z.guardianX, p.y - z.guardianY);
        if (d <= closestDist) {
          const st = stageList.find((s) => s.id === z.stageId) ?? null;
          if (st) {
            closestStage = st;
            closestDist = d;
          }
        }
      }
      const nextNearbyId = closestStage?.id ?? null;
      if (nextNearbyId !== lastNearbyId) {
        lastNearbyId = nextNearbyId;
        setNearbyStage(closestStage);
      }

      // ---- 2. Render background starfield / obsidian cloud void ----
      ctx.fillStyle = '#120816';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);

      // Subtle warm bronze architectural grid in the void
      ctx.strokeStyle = 'rgba(200, 138, 59, 0.1)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < WORLD_W; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, WORLD_H);
        ctx.stroke();
      }
      for (let gy = 0; gy < WORLD_H; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(WORLD_W, gy);
        ctx.stroke();
      }

      // Floating ambient motes
      for (const pt of particlesRef.current) {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.y < -6) {
          pt.y = WORLD_H + 6;
          pt.x = Math.random() * WORLD_W;
        }
        if (pt.x < -6) pt.x = WORLD_W + 6;
        if (pt.x > WORLD_W + 6) pt.x = -6;
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = pt.alpha;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }
      ctx.globalAlpha = 1;

      // ---- 3. Render Stone Bridges ----
      for (let i = 0; i < BRIDGES.length; i++) {
        const b = BRIDGES[i];
        const gateUnlocked = prog.unlockedStage >= GATES[i].requiredUnlockedStage;
        // Shadow under bridge
        pxRect(ctx, b.x, b.y + 6, b.w, b.h, 'rgba(10,4,13,0.55)');
        // Warm sandstone-plum deck
        pxRect(ctx, b.x, b.y, b.w, b.h, gateUnlocked ? '#472c3f' : '#261529');
        // Brick seams
        ctx.fillStyle = gateUnlocked ? '#5e3c52' : '#331d36';
        for (let ty = b.y + 4; ty < b.y + b.h - 4; ty += 12) {
          for (let tx = b.x + 4; tx < b.x + b.w - 6; tx += 16) {
            ctx.fillRect(tx, ty, 12, 8);
          }
        }
        // Golden border rails when unlocked
        ctx.strokeStyle = gateUnlocked ? '#ffcc33' : '#7a4e38';
        ctx.lineWidth = 2;
        ctx.strokeRect(b.x, b.y, b.w, b.h);

        // Animated golden guide dots on unlocked path
        if (gateUnlocked) {
          const pulse = 0.55 + 0.45 * Math.sin(elapsed * 4.5 + i);
          ctx.fillStyle = `rgba(245, 197, 66, ${pulse})`;
          const cx = b.x + b.w / 2;
          const cy = b.y + b.h / 2;
          ctx.fillRect(Math.round(cx - 3), Math.round(cy - 3), 6, 6);
        }
      }

      // ---- 4. Render 5 Themed Zones (Nano Banana Art or Procedural Fallback) ----
      for (const z of ZONES) {
        const unlocked = z.stageId <= prog.unlockedStage;
        const cleared = prog.completedStages.includes(z.stageId);
        const stageCfg = stageList.find((s) => s.id === z.stageId);
        const moteBaseColor = stageCfg?.themeColor ?? z.accent;
        const { x, y, w, h } = z.rect;

        // Floating island underside cliff
        pxRect(ctx, x, y + h - 4, w, 14, '#05080f');
        pxRect(ctx, x + 4, y + h, w - 8, 8, '#101827');

        // Soft outer glow
        ctx.fillStyle = unlocked ? z.glow : 'rgba(15, 23, 42, 0.2)';
        ctx.fillRect(x - 6, y - 6, w + 12, h + 12);

        const bgImg = getLoadedZoneBg(z.stageId);
        if (bgImg) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, w, h);
          ctx.clip();

          ctx.imageSmoothingEnabled = true;
          drawCoverImage(ctx, bgImg, x, y, w, h);

          // Uniform readability scrim so Hero, Guardians, and UI pop sharply
          ctx.fillStyle = unlocked ? 'rgba(7, 10, 18, 0.34)' : 'rgba(5, 8, 16, 0.56)';
          ctx.fillRect(x, y, w, h);

          // Subtle radial edge vignette to anchor the zone borders
          const cx = x + w / 2;
          const cy = y + h / 2;
          const grad = ctx.createRadialGradient(
            cx,
            cy,
            Math.min(w, h) * 0.25,
            cx,
            cy,
            Math.max(w, h) * 0.72
          );
          grad.addColorStop(0, 'rgba(7, 10, 18, 0)');
          grad.addColorStop(1, unlocked ? 'rgba(7, 10, 18, 0.32)' : 'rgba(5, 8, 16, 0.42)');
          ctx.fillStyle = grad;
          ctx.fillRect(x, y, w, h);

          ctx.restore();
        } else {
          // Instant procedural checkerboard fallback before image finishes loading
          const tileSize = 24;
          for (let ty = y; ty < y + h; ty += tileSize) {
            for (let tx = x; tx < x + w; tx += tileSize) {
              const odd = (((tx - x) / tileSize) + ((ty - y) / tileSize)) % 2 === 0;
              const tw = Math.min(tileSize, x + w - tx);
              const th = Math.min(tileSize, y + h - ty);
              ctx.fillStyle = odd ? z.floorBase : z.floorAlt;
              ctx.fillRect(tx, ty, tw, th);
            }
          }

          // Zone decorations (fallback mode)
          drawZoneDecor(ctx, z, elapsed);

          // Dim locked islands slightly
          if (!unlocked) {
            ctx.fillStyle = 'rgba(5, 8, 16, 0.36)';
            ctx.fillRect(x, y, w, h);
          }
        }

        // Subtle ambient floating pixel motes per zone (embers rise faster in Zone 5)
        ctx.save();
        ctx.beginPath();
        ctx.rect(x + 2, y + 2, w - 4, h - 4);
        ctx.clip();
        for (const m of zoneMotesRef.current) {
          if (m.stageId !== z.stageId) continue;
          const sway = Math.sin(elapsed * (z.stageId === 5 ? 2.6 : 1.3) + m.phase) * (z.stageId === 5 ? 10 : 6);
          m.x += (m.vx + sway) * dt;
          m.y += m.vy * dt;

          if (m.y < 10) {
            m.y = h - 10;
            m.x = 14 + Math.random() * (w - 28);
          }
          if (m.x < 10) m.x = w - 12;
          if (m.x > w - 10) m.x = 12;

          const twinkle =
            z.stageId === 5
              ? 0.6 + 0.4 * Math.sin(elapsed * 7.5 + m.phase)
              : 0.62 + 0.38 * Math.sin(elapsed * 2.8 + m.phase);
          ctx.globalAlpha = m.alpha * twinkle * (unlocked ? 1 : 0.45);
          ctx.fillStyle = m.emberTint ? '#fef08a' : moteBaseColor;
          ctx.fillRect(Math.round(x + m.x), Math.round(y + m.y), m.size, m.size);
        }
        ctx.restore();

        // Pixel border wall
        ctx.strokeStyle = cleared ? '#34d399' : unlocked ? z.border : '#334155';
        ctx.lineWidth = 4;
        ctx.strokeRect(x, y, w, h);

        // Inner bevel
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);

        // Zone title banner plate
        ctx.font = 'bold 9px "Press Start 2P", monospace';
        ctx.textAlign = 'left';
        const SHORT_ZONE_LABELS: Record<number, string> = {
          1: '1. ARCH. CITADEL',
          2: '2. VPC FORTRESS',
          3: '3. DATA SANCTUM',
          4: '4. SRE OUTPOST',
          5: '5. PCA BOSS SPIRE',
        };
        const labelText = SHORT_ZONE_LABELS[z.stageId] ?? z.label;
        const lw = Math.min(w - 16, ctx.measureText(labelText).width + 14);
        pxRect(ctx, x + 8, y - 11, lw, 20, '#070a12');
        ctx.strokeStyle = cleared ? '#34d399' : unlocked ? z.border : '#475569';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 8, y - 11, lw, 20);
        ctx.fillStyle = cleared ? '#a7f3d0' : unlocked ? z.accent : '#94a3b8';
        ctx.fillText(labelText, x + 15, y + 3, w - 28);
      }

      // ---- 5. Render Physical Energy Gates ----
      for (const g of GATES) {
        const unlocked = prog.unlockedStage >= g.requiredUnlockedStage;
        const { x, y, w, h } = g.rect;
        if (!unlocked) {
          const pulse = 0.65 + 0.35 * Math.sin(elapsed * 8);
          // Red barrier glow
          ctx.fillStyle = `rgba(244, 63, 94, ${0.28 * pulse})`;
          ctx.fillRect(x - 5, y - 5, w + 10, h + 10);
          // Solid gate core
          pxRect(ctx, x, y, w, h, `rgba(225, 29, 72, ${0.82 + 0.14 * pulse})`);
          // Hazard stripes
          ctx.strokeStyle = '#fecdd3';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, w, h);
          // Lock square in middle
          const cx = x + w / 2;
          const cy = y + h / 2;
          pxRect(ctx, cx - 8, cy - 8, 16, 16, '#1f0810');
          ctx.strokeStyle = '#fda4af';
          ctx.strokeRect(cx - 8, cy - 8, 16, 16);
          pxRect(ctx, cx - 4, cy - 1, 8, 5, '#fecdd3');
          ctx.beginPath();
          ctx.arc(cx, cy - 2, 2.5, Math.PI, 0);
          ctx.stroke();
        } else {
          // Open golden archway pillars
          if (g.orientation === 'horizontal') {
            pxRect(ctx, x - 3, y + 4, 8, 12, '#f5c542');
            pxRect(ctx, x + w - 5, y + 4, 8, 12, '#f5c542');
          } else {
            pxRect(ctx, x + 4, y - 3, 12, 8, '#f5c542');
            pxRect(ctx, x + 4, y + h - 5, 12, 8, '#f5c542');
          }
        }
      }

      // Click-to-walk reticle
      if (p.target) {
        const r = 8 + Math.sin(elapsed * 10) * 3;
        ctx.strokeStyle = '#2ee6d6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.target.x, p.target.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Teleport ring effect
      if (teleportRingRef.current) {
        const tr = teleportRingRef.current;
        const t = 1 - tr.life / 0.6;
        ctx.strokeStyle = `rgba(245, 197, 66, ${1 - t})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, 12 + t * 34, 0, Math.PI * 2);
        ctx.stroke();
      }

      // ---- 6. Depth-sorted entities (Player + 5 Guardians) ----
      type Drawable = { sortY: number; draw: () => void };
      const drawables: Drawable[] = [];

      drawables.push({
        sortY: p.y,
        draw: () => drawPlayerSprite(ctx, p.x, p.y, p.dir, p.isMoving, elapsed),
      });

      for (const z of ZONES) {
        const st = stageList.find((s) => s.id === z.stageId);
        if (!st) continue;
        const unlocked = st.id <= prog.unlockedStage;
        const cleared = prog.completedStages.includes(st.id);
        const isCurrent = st.id === Math.min(prog.unlockedStage, stageList.length) && !cleared;
        const hovered = hoveredStageIdRef.current === st.id;
        drawables.push({
          sortY: z.guardianY,
          draw: () =>
            drawGuardianSprite(
              ctx,
              st,
              z.guardianX,
              z.guardianY,
              unlocked,
              cleared,
              isCurrent,
              hovered,
              elapsed
            ),
        });
      }

      drawables.sort((a, b) => a.sortY - b.sortY);
      for (const d of drawables) d.draw();

      // ---- 7. Gate-unlock celebration burst (20 golden/emerald pixel sparks) ----
      if (unlockRingsRef.current.length > 0) {
        const nextRings: UnlockRing[] = [];
        for (const ring of unlockRingsRef.current) {
          ring.life -= dt;
          if (ring.life <= 0) continue;
          const progressT = 1 - ring.life / ring.maxLife;
          ctx.save();
          ctx.strokeStyle = `rgba(245, 197, 66, ${(1 - progressT) * 0.9})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, 10 + progressT * 52, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          nextRings.push(ring);
        }
        unlockRingsRef.current = nextRings;
      }

      if (burstParticlesRef.current.length > 0) {
        const nextBursts: BurstParticle[] = [];
        ctx.save();
        for (const sp of burstParticlesRef.current) {
          sp.life -= dt;
          if (sp.life <= 0) continue;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vx *= 0.96;
          sp.vy += 90 * dt;
          const alpha = Math.max(0, sp.life / sp.maxLife);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = sp.color;
          ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size);
          nextBursts.push(sp);
        }
        ctx.restore();
        burstParticlesRef.current = nextBursts;
      }

      // Subtle compass banner top-center
      ctx.font = 'bold 9px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(241, 245, 249, 0.55)';
      ctx.fillText('CLOUD ARCHITECT REALM', WORLD_W / 2, 24);

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const toWorldCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * WORLD_W,
      y: ((e.clientY - rect.top) / rect.height) * WORLD_H,
    };
  };

  const handleCanvasMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = toWorldCoords(e);
    if (!pt) return;
    let found: number | null = null;
    for (const z of ZONES) {
      if (Math.hypot(pt.x - z.guardianX, pt.y - z.guardianY) <= 34) {
        found = z.stageId;
        break;
      }
    }
    hoveredStageIdRef.current = found;
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (paused) return;
    const pt = toWorldCoords(e);
    if (!pt) return;

    // Direct click on a Guardian?
    for (const z of ZONES) {
      if (Math.hypot(pt.x - z.guardianX, pt.y - z.guardianY) <= 36) {
        const st = stages.find((s) => s.id === z.stageId);
        if (!st) return;
        if (st.id > progress.unlockedStage) {
          sound.playLockedGate();
          showToast(`Gate sealed: clear Stage ${st.id - 1} (min. 3/4) to challenge ${st.guardianName}.`);
          return;
        }
        // Teleport close smoothly or open directly
        playerRef.current.x = z.spawnX;
        playerRef.current.y = z.spawnY;
        playerRef.current.target = null;
        teleportRingRef.current = { x: z.spawnX, y: z.spawnY, life: 0.6 };
        sound.playDialogOpen();
        onOpenStage(st);
        return;
      }
    }

    // Check if clicking directly on a locked gate
    for (const g of GATES) {
      if (progress.unlockedStage < g.requiredUnlockedStage && pointInRect(pt.x, pt.y, g.rect)) {
        sound.playLockedGate();
        showToast(`Gate to ${g.label} is sealed. Clear Stage ${g.requiredUnlockedStage - 1} (3/4+) to unlock it.`);
        return;
      }
    }

    // Click to walk anywhere on canvas
    const clampedX = Math.max(40, Math.min(WORLD_W - 40, pt.x));
    const clampedY = Math.max(44, Math.min(WORLD_H - 44, pt.y));
    playerRef.current.target = { x: clampedX, y: clampedY };
  };

  const handleQuickTravel = (stage: StageConfig) => {
    if (stage.id > progress.unlockedStage) {
      sound.playLockedGate();
      return;
    }
    const zone = ZONES.find((z) => z.stageId === stage.id);
    if (!zone) return;
    playerRef.current.x = zone.spawnX;
    playerRef.current.y = zone.spawnY;
    playerRef.current.target = null;
    teleportRingRef.current = { x: zone.spawnX, y: zone.spawnY, life: 0.6 };
    sound.playTick();
    onOpenStage(stage);
  };

  const handleStepKey = (dir: 'up' | 'down' | 'left' | 'right', active: boolean) => {
    const map = { up: 'arrowup', down: 'arrowdown', left: 'arrowleft', right: 'arrowright' };
    if (active) keysRef.current.add(map[dir]);
    else keysRef.current.delete(map[dir]);
  };

  return (
    <div className="world-column">
      <div className="pixel-panel canvas-frame">
        <div className="canvas-wrapper">
          <canvas
            ref={canvasRef}
            width={WORLD_W}
            height={WORLD_H}
            className="rpg-canvas"
            onClick={handleCanvasClick}
            onMouseMove={handleCanvasMove}
            onMouseLeave={() => {
              hoveredStageIdRef.current = null;
            }}
            aria-label="2D map of the Cloud Architect Realm"
          />

          {nearbyStage && !paused && (
            <button
              type="button"
              onClick={() => {
                if (nearbyStage.id > progress.unlockedStage) {
                  sound.playLockedGate();
                  showToast(
                    `Gate sealed: clear Stage ${nearbyStage.id - 1} (min. 3/4) to enter.`
                  );
                } else {
                  sound.playDialogOpen();
                  onOpenStage(nearbyStage);
                }
              }}
              className={`canvas-prompt ${
                nearbyStage.id > progress.unlockedStage ? 'canvas-prompt-locked' : ''
              }`}
            >
              {nearbyStage.id > progress.unlockedStage ? (
                <>
                  <Lock size={14} />
                  <span>Locked · Clear Stage {nearbyStage.id - 1}</span>
                </>
              ) : (
                <>
                  <Swords size={14} />
                  <span>[E / SPACE / CLICK] Challenge {nearbyStage.guardianName}</span>
                </>
              )}
            </button>
          )}
        </div>

        <div className="world-legend">
          <span>
            Move: <span className="keycap">WASD</span> / <span className="keycap">Arrows</span> or click map
          </span>
          <span>
            Interact: <span className="keycap">E</span> / <span className="keycap">Space</span> or click Guardian
          </span>
        </div>

        {/* Touch controls for mobile */}
        <div className="touch-dpad" aria-label="Touch controls">
          <button
            type="button"
            className="pixel-btn pixel-btn-sm"
            onPointerDown={() => handleStepKey('left', true)}
            onPointerUp={() => handleStepKey('left', false)}
            onPointerLeave={() => handleStepKey('left', false)}
          >
            ◀
          </button>
          <button
            type="button"
            className="pixel-btn pixel-btn-sm"
            onPointerDown={() => handleStepKey('up', true)}
            onPointerUp={() => handleStepKey('up', false)}
            onPointerLeave={() => handleStepKey('up', false)}
          >
            ▲
          </button>
          <button
            type="button"
            className="pixel-btn pixel-btn-sm"
            onPointerDown={() => handleStepKey('down', true)}
            onPointerUp={() => handleStepKey('down', false)}
            onPointerLeave={() => handleStepKey('down', false)}
          >
            ▼
          </button>
          <button
            type="button"
            className="pixel-btn pixel-btn-sm"
            onPointerDown={() => handleStepKey('right', true)}
            onPointerUp={() => handleStepKey('right', false)}
            onPointerLeave={() => handleStepKey('right', false)}
          >
            ▶
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className="world-toast" role="status">
          <Lock size={15} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Quick-travel Stage Pills */}
      <div className="stage-pills" aria-label="Stage quick travel">
        {stages.map((stage) => {
          const unlocked = stage.id <= progress.unlockedStage;
          const cleared = progress.completedStages.includes(stage.id);
          const best = progress.stageBestScores[stage.id];
          const isCurrent = stage.id === progress.unlockedStage && !cleared;

          return (
            <button
              key={stage.id}
              type="button"
              disabled={!unlocked}
              onClick={() => handleQuickTravel(stage)}
              style={{ ['--pill-color' as string]: stage.themeColor }}
              className={[
                'stage-pill',
                cleared ? 'stage-pill-cleared' : '',
                isCurrent ? 'stage-pill-active' : '',
                !unlocked ? 'stage-pill-locked' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <div className="stage-pill-top">
                <span>STAGE {stage.id}</span>
                {cleared ? (
                  <ShieldCheck size={13} color="#34d399" />
                ) : unlocked ? (
                  <Sparkles size={13} />
                ) : (
                  <Lock size={13} />
                )}
              </div>
              <div className="stage-pill-name">{stage.name}</div>
              <div className="stage-pill-meta">
                {best ? `Best: ${best.correct}/${best.total}` : unlocked ? 'Ready!' : 'Locked'}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
