export const ZONE_BG_PATHS: Record<number, string> = {
  1: '/backgrounds/zone-1.jpg',
  2: '/backgrounds/zone-2.jpg',
  3: '/backgrounds/zone-3.jpg',
  4: '/backgrounds/zone-4.jpg',
  5: '/backgrounds/zone-5.jpg',
};

const bgCache = new Map<string, HTMLImageElement>();

export function getLoadedZoneBg(stageId: number): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;

  const path = ZONE_BG_PATHS[stageId];
  if (!path) return null;

  let img = bgCache.get(path);
  if (!img) {
    img = new Image();
    img.src = path;
    bgCache.set(path, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

export function preloadZoneBackgrounds(): void {
  if (typeof window === 'undefined') return;
  Object.keys(ZONE_BG_PATHS).forEach((key) => {
    getLoadedZoneBg(Number(key));
  });
}
