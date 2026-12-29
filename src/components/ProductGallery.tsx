"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ProductImage } from "@/lib/types";
import { ChevronIcon, CloseIcon } from "./Icons";

/**
 * 2D-Produktgalerie: Wisch-Karussell (Scroll-Snap) auf allen Geräten,
 * Thumbnails + Pfeile ab Tablet, Vollbild-Zoom per Klick/Tippen.
 */
export function ProductGallery({ images, label }: { images: ProductImage[]; label: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);

  // Bei Colorway-Wechsel zurück auf das erste Bild
  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0 });
    setActive(0);
  }, [images]);

  const go = useCallback(
    (i: number) => {
      const t = trackRef.current;
      if (!t) return;
      const n = Math.max(0, Math.min(images.length - 1, i));
      t.scrollTo({ left: n * t.clientWidth, behavior: "smooth" });
      setActive(n);
    },
    [images.length],
  );

  const onScroll = () => {
    const t = trackRef.current;
    if (!t) return;
    setActive(Math.round(t.scrollLeft / t.clientWidth));
  };

  const isStudio = (src: string) => src.startsWith("/images/product-");

  return (
    <div>
      <div className="group relative -mx-5 md:mx-0">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="region"
          aria-roledescription="Karussell"
          aria-label={`Bilder: ${label}`}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(active + 1);
            if (e.key === "ArrowLeft") go(active - 1);
          }}
        >
          {images.map((img, i) => (
            <button
              key={img.src + i}
              type="button"
              onClick={() => setZoom(i)}
              aria-label={`Bild ${i + 1} von ${images.length} vergrößern: ${img.alt}`}
              className="relative aspect-[4/5] w-full shrink-0 snap-center cursor-zoom-in bg-white lg:aspect-auto lg:h-[min(calc(100svh-12rem),62vw)] lg:min-h-[520px]"
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                priority={i === 0}
                sizes="(min-width: 1024px) 55vw, 100vw"
                className={isStudio(img.src) ? "object-contain" : "object-cover"}
              />
            </button>
          ))}
        </div>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(active - 1)}
              disabled={active === 0}
              aria-label="Vorheriges Bild"
              className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-[0_1px_6px_rgba(0,0,0,.12)] transition-opacity disabled:opacity-0 md:grid"
            >
              <ChevronIcon className="rotate-180" size={20} />
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              disabled={active === images.length - 1}
              aria-label="Nächstes Bild"
              className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-[0_1px_6px_rgba(0,0,0,.12)] transition-opacity disabled:opacity-0 md:grid"
            >
              <ChevronIcon size={20} />
            </button>
            {/* Punkte auf Mobile */}
            <div className="mt-3 flex justify-center gap-1.5 md:hidden" aria-hidden>
              {images.map((_, i) => (
                <span key={i} className={`h-1.5 rounded-full transition-all ${i === active ? "w-5 bg-ink" : "w-1.5 bg-line"}`} />
              ))}
            </div>
          </>
        )}
      </div>

      {images.length > 1 && <div className="mt-3 hidden gap-2 md:flex" role="tablist" aria-label="Bild wählen">
        {images.map((img, i) => (
          <button
            key={img.src + i}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-label={`Bild ${i + 1}: ${img.alt}`}
            onClick={() => go(i)}
            className="relative aspect-[4/5] w-[76px] overflow-hidden rounded-[3px] bg-white ring-1 ring-line aria-selected:ring-2 aria-selected:ring-ink"
          >
            <Image src={img.src} alt="" fill sizes="76px" className={isStudio(img.src) ? "object-contain" : "object-cover"} />
          </button>
        ))}
      </div>}
      {isStudio(images[active]?.src ?? "") && (
        <p className="hint mt-3">Digitale Produktabbildung. Druckgröße und Farbton können leicht abweichen.</p>
      )}

      {zoom !== null && <Lightbox images={images} start={zoom} onClose={() => setZoom(null)} />}
    </div>
  );
}

function Lightbox({ images, start, onClose }: { images: ProductImage[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setI((x) => Math.min(images.length - 1, x + 1));
      if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus?.();
    };
  }, [images.length, onClose]);

  const img = images[i];
  const touch = useRef<number | null>(null);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bildansicht"
      className="fixed inset-0 z-[80] flex flex-col bg-white [animation:page-in_220ms_var(--ease-out-soft)]"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (dx < -50) setI((x) => Math.min(images.length - 1, x + 1));
        if (dx > 50) setI((x) => Math.max(0, x - 1));
        touch.current = null;
      }}
    >
      <div className="flex h-16 items-center justify-between px-4">
        <span className="text-sm font-semibold text-slate">
          {i + 1} / {images.length}
        </span>
        <button ref={closeRef} type="button" onClick={onClose} className="grid h-11 w-11 place-items-center" aria-label="Bildansicht schließen">
          <CloseIcon />
        </button>
      </div>
      <div className="relative flex-1">
        <Image src={img.src} alt={img.alt} fill sizes="100vw" quality={90} className="object-contain" />
        <button type="button" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} aria-label="Vorheriges Bild" className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white shadow disabled:opacity-0">
          <ChevronIcon className="rotate-180" />
        </button>
        <button type="button" onClick={() => setI(Math.min(images.length - 1, i + 1))} disabled={i === images.length - 1} aria-label="Nächstes Bild" className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white shadow disabled:opacity-0">
          <ChevronIcon />
        </button>
      </div>
    </div>
  );
}
