import type { Shot } from '@/content/projects';

/* The browser picks the smallest file that is still sharp on its screen. */
export function Picture({ shot, alt, sizes, first }: { shot: Shot; alt: string; sizes: string; first: boolean }) {
  return (
    <picture>
      <source type="image/avif" srcSet={shot.avif.map(([file, width]) => `${file.src} ${width}w`).join(', ')} sizes={sizes} />
      <img src={shot.webp.src} width={shot.webp.width} height={shot.webp.height} alt={alt} decoding="async" loading={first ? 'eager' : 'lazy'} />
    </picture>
  );
}
