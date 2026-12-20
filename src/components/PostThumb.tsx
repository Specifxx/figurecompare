import { postPhotos } from "@/lib/blog-photos";

/** A post's thumbnail: real figure photos from today's stores on a plate (lib/blog-photos.ts), never a drawn cover. */
export function PostThumb({ slug, title, className = "", lazy = true }: { slug: string; title: string; className?: string; lazy?: boolean }) {
  const photos = postPhotos(slug);
  return (
    <div className={`flex aspect-[1200/630] w-full items-center justify-center gap-2 overflow-hidden bg-white p-3 ${className}`}>
      {photos.map((ph, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={ph.src} src={ph.src} alt={i === 0 ? `${title}: ${ph.alt}` : ph.alt} loading={lazy ? "lazy" : undefined} decoding="async" className="h-full min-w-0 flex-1 object-contain" />
      ))}
    </div>
  );
}
