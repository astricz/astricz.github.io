import { useRef } from "react";
import { Image } from "@/components/ui/image";
import ThumbPlaceholder from "@/components/site/ThumbPlaceholder";
import AmbientLight from "@/components/site/AmbientLight";

export default function Hero({ items, index, onSelect, onStep, showPlaceholders = false }) {
  const touch = useRef(null);
  const current = items[index] || null;
  const emptySlots = showPlaceholders ? Math.max(0, 5 - items.length) : 0;

  return (
    <section id="top" aria-label="Featured thumbnails">
      <div
        className="relative isolate"
        onTouchStart={(event) => {
          touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
        }}
        onTouchEnd={(event) => {
          if (!touch.current) return;
          const dx = event.changedTouches[0].clientX - touch.current.x;
          const dy = event.changedTouches[0].clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
          onStep(dx < 0 ? 1 : -1);
        }}
      >
        <AmbientLight url={current?.image_url} />

        {items.length > 0 ? (
          // Every featured image stays stacked here, so changing one is an instant crossfade.
          <div className="relative z-10 aspect-video w-full overflow-hidden rounded-xl">
            {items.map((thumb, i) => (
              <div
                key={thumb.id}
                aria-hidden={i !== index}
                className={`hero-image absolute inset-0 ${i === index ? "opacity-100" : "opacity-0"}`}
              >
                <Image
                  src={thumb.image_url}
                  alt={thumb.title || "Minecraft thumbnail"}
                  fittingType="fit"
                  loading={i === 0 ? "eager" : "lazy"}
                  className="h-full w-full object-contain"
                />
              </div>
            ))}
          </div>
        ) : showPlaceholders ? (
          <ThumbPlaceholder className="relative z-10 rounded-xl" label="Add thumbnail" />
        ) : null}
      </div>

      <div className="relative z-10 mt-3 flex flex-col justify-center gap-x-6 sm:flex-row sm:items-center sm:justify-between lg:h-14">
        <h1 className="text-lg font-semibold leading-snug sm:truncate sm:text-xl">
          {current?.title || "Astricz"}
        </h1>
        <p className="shrink-0 text-base text-foreground/80">Minecraft thumbnail artist</p>
      </div>

      {(items.length > 1 || emptySlots > 0) && (
        <div className="thumb-strip relative z-10 -mx-5 flex gap-3 overflow-x-auto px-5 py-2 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0">
          {items.map((thumb, i) => (
            <button
              key={thumb.id}
              type="button"
              onClick={() => onSelect(i)}
              aria-pressed={i === index}
              aria-label={`Show ${thumb.title || "thumbnail"}`}
              className={`thumb-button w-[36%] shrink-0 overflow-hidden rounded-lg sm:w-auto ${
                i === index ? "is-selected" : ""
              }`}
            >
              <Image
                src={thumb.image_url}
                alt=""
                loading="lazy"
                fittingType="fit"
                className="aspect-video w-full object-contain"
              />
            </button>
          ))}
          {Array.from({ length: emptySlots }, (_, i) => (
            <div key={`empty-${i}`} className="w-[36%] shrink-0 sm:w-auto">
              <ThumbPlaceholder className="rounded-lg" />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
