export const HERO_SPRITE_PATH = '/sprites/hero.png';

export const GUARDIAN_SPRITE_PATHS: Record<number, string> = {
  1: '/sprites/aria.png',
  2: '/sprites/kael.png',
  3: '/sprites/vega.png',
  4: '/sprites/sol.png',
  5: '/sprites/drakon.png',
};

export function getGuardianSpritePath(stageId: number): string {
  return GUARDIAN_SPRITE_PATHS[stageId] ?? GUARDIAN_SPRITE_PATHS[1];
}

const imageCache = new Map<string, HTMLImageElement>();

export function getLoadedSprite(path: string): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;

  let img = imageCache.get(path);
  if (!img) {
    img = new Image();
    img.src = path;
    imageCache.set(path, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

export function preloadAllSprites(): void {
  if (typeof window === 'undefined') return;
  getLoadedSprite(HERO_SPRITE_PATH);
  Object.values(GUARDIAN_SPRITE_PATHS).forEach((p) => getLoadedSprite(p));
}
