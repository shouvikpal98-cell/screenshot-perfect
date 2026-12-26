import { useEffect, useRef, useState, type CSSProperties } from "react";

import { cn } from "@/lib/utils";

type SmartImageProps = {
  src: string;
  alt: string;
  /** Classes for the frame: set the aspect ratio and shape here. */
  className?: string;
  imgClassName?: string;
  imgStyle?: CSSProperties;
  /** True only for the picture a visitor sees first. */
  priority?: boolean;
  sizes?: string;
};

/**
 * One image frame for the whole site: a soft loading skeleton, a calm placeholder when a
 * picture is missing or fails, and object-cover so any uploaded photograph fits the layout.
 */
export function SmartImage({ src, alt, className, imgClassName, imgStyle, priority = false, sizes }: SmartImageProps) {
  const ref = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    const img = ref.current;
    setLoaded(Boolean(img?.complete && img.naturalWidth > 0));
  }, [src]);

  const missing = !src || failed;

  return (
    <div className={cn("relative overflow-hidden bg-sand", className)}>
      {missing ? (
        <div role="img" aria-label={alt} className="grain absolute inset-0 flex flex-col items-center justify-center gap-3 text-brown/60">
          <svg viewBox="0 0 48 48" className="size-10" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden>
            <path d="M24 42V14M24 14c-2-3-2-6 0-9 2 3 2 6 0 9ZM24 22c-4 0-7-2-8-6 4 0 7 2 8 6ZM24 22c4 0 7-2 8-6-4 0-7 2-8 6ZM24 31c-4 0-7-2-8-6 4 0 7 2 8 6ZM24 31c4 0 7-2 8-6-4 0-7 2-8 6Z" />
          </svg>
          <span className="eyebrow text-[0.6rem]">Photo coming soon</span>
        </div>
      ) : (
        <>
          {!loaded && <div className="shimmer absolute inset-0" aria-hidden />}
          <img
            ref={ref}
            src={src}
            alt={alt}
            sizes={sizes}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding={priority ? "sync" : "async"}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            style={imgStyle}
            className={cn(
              "absolute inset-0 size-full object-cover transition-[opacity,transform] duration-700",
              loaded ? "opacity-100" : "opacity-0",
              imgClassName,
            )}
          />
        </>
      )}
    </div>
  );
}
