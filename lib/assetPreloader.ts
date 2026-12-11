import { getImageProps } from "next/image";

/**
 * Single source of truth for every above and below the fold image, shared by the
 * components that render them and the intro preloader that warms them. next/image
 * builds its URL from src + sizes + quality, so both sides must agree exactly.
 */
export const IMAGE_QUALITY = 92;

export const IMAGE_SIZES = {
  portrait: "(max-width: 640px) 100vw, (max-width: 1280px) 760px, 880px",
  candid: "(max-width: 768px) 92vw, (max-width: 1280px) 38vw, 460px",
  poster: "(max-width: 768px) 260px, 300px",
  slide: "(max-width: 768px) 340px, 700px",
  videoPoster: "(max-width: 640px) 90vw, (max-width: 1024px) 60vw, 800px",
  dome: "(max-width: 768px) 220px, 330px",
} as const;

export const PORTRAIT_IMAGES = [
  "/assets/hero/kaiki-portrait-young.webp",
  "/assets/hero/kaiki-portrait-reach.webp",
  "/assets/hero/kaiki-portrait-watch.webp",
] as const;

export const CANDID_IMAGE = "/assets/about/kaiki-candid.webp";
export const VIDEO_POSTER_IMAGE = "/assets/projects/featured-video-poster.webp";

export const WEB_PREVIEW_IMAGES = {
  agra: "/assets/projects/web-agra.webp",
  utbex: "/assets/projects/web-utbex.webp",
  ukaisya: "/assets/projects/web-ukaisya.webp",
  asc: "/assets/projects/web-asc.webp",
  synqra: "/assets/projects/web-synqra.webp",
} as const;

const numbered = (count: number, path: (n: number) => string) =>
  Array.from({ length: count }, (_, i) => path(i + 1));

export const POSTER_IMAGES = numbered(10, (n) => `/assets/designs/design-${n}.webp`);
export const SLIDE_IMAGES = numbered(10, (n) => `/assets/ppt/ppt-${n}.webp`);
export const DOME_IMAGES = numbered(16, (n) => `/assets/visuals/visual-${n}.webp`);

const BACKDROP_SVG = "/assets/shared/67dbeba158707fa1cd5e5e45_blobs_footer_1.svg";

interface Asset {
  src: string;
  /** Present when the page renders it through next/image. */
  sizes?: string;
}

const optimized = (list: readonly string[], sizes: string): Asset[] =>
  list.map((src) => ({ src, sizes }));

const raw = (list: readonly string[]): Asset[] => list.map((src) => ({ src }));

/* Page order, so a slow connection gets the first screens first. */
const SITE_ASSETS: Asset[] = [
  ...optimized(PORTRAIT_IMAGES, IMAGE_SIZES.portrait),
  { src: BACKDROP_SVG },
  { src: CANDID_IMAGE, sizes: IMAGE_SIZES.candid },
  ...raw(Object.values(WEB_PREVIEW_IMAGES)),
  ...optimized(POSTER_IMAGES, IMAGE_SIZES.poster),
  ...optimized(SLIDE_IMAGES, IMAGE_SIZES.slide),
  { src: VIDEO_POSTER_IMAGE, sizes: IMAGE_SIZES.videoPoster },
  ...optimized(DOME_IMAGES, IMAGE_SIZES.dome),
];

const CONCURRENCY = 6;
const SAFETY_TIMEOUT_MS = 5500;

const decoded = new Map<string, HTMLImageElement>();
const listeners = new Set<(ratio: number) => void>();
let ratio = 0;
let run: Promise<void> | null = null;

/** A ready-to-draw image for `src`, if the preloader has already decoded it. */
export function getDecodedImage(src: string): HTMLImageElement | undefined {
  return decoded.get(src);
}

function loadAsset({ src, sizes }: Asset): Promise<void> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => {
      // decode() runs off the main thread, so the intro keeps animating.
      img
        .decode()
        .catch(() => undefined)
        .then(() => {
          decoded.set(src, img);
          resolve();
        });
    };
    img.onerror = () => resolve();

    if (sizes) {
      const { props } = getImageProps({
        src,
        alt: "",
        fill: true,
        sizes,
        quality: IMAGE_QUALITY,
      });
      // sizes and srcset go first so the browser picks the same candidate as the page.
      img.sizes = sizes;
      if (props.srcSet) img.srcset = props.srcSet;
      img.src = props.src;
    } else {
      img.src = src;
    }
  });
}

/**
 * The page's own <img> tags are lazy. Once their files are cached, promote and
 * decode them so nothing pops in during the first fast scroll.
 */
function primePageImages(): Promise<unknown> {
  const images = document.querySelectorAll<HTMLImageElement>("#main-content img");
  return Promise.all(
    Array.from(images, (img) => {
      img.loading = "eager";
      return img.decode().catch(() => undefined);
    })
  );
}

function report(next: number) {
  ratio = next;
  listeners.forEach((fn) => fn(ratio));
}

async function loadEverything() {
  // Fonts count as one step alongside the images.
  const total = SITE_ASSETS.length + 1;
  let loaded = 0;
  const tick = () => report(++loaded / total);

  const fonts = (document.fonts ? document.fonts.ready : Promise.resolve()).then(tick);

  let cursor = 0;
  const worker = async () => {
    while (cursor < SITE_ASSETS.length) {
      await loadAsset(SITE_ASSETS[cursor++]);
      tick();
    }
  };

  await Promise.all([fonts, ...Array.from({ length: CONCURRENCY }, worker)]);
  await primePageImages();
}

/**
 * Downloads and decodes every visual on the page. Resolves when everything is
 * ready, or after the safety timeout so a slow connection is never trapped
 * (downloads keep going in the background in that case).
 */
export function preloadSiteAssets(onProgress?: (ratio: number) => void): Promise<void> {
  if (onProgress) {
    listeners.add(onProgress);
    onProgress(ratio);
  }
  run ??= Promise.race([
    loadEverything(),
    new Promise<void>((resolve) => window.setTimeout(resolve, SAFETY_TIMEOUT_MS)),
  ]);
  return run.then(() => {
    if (onProgress) {
      onProgress(1);
      listeners.delete(onProgress);
    }
  });
}
