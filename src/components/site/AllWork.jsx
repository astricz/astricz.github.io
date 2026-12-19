import { useRef, useState } from "react";
import { Image } from "@/components/ui/image";
import AmbientLight from "@/components/site/AmbientLight";
import ThumbnailLightbox from "@/components/site/ThumbnailLightbox";

function WorkItem({ thumb, wide, onOpen }) {
  // The light loads on first hover or focus, so a long page doesn't blur every image up front.
  const [lit, setLit] = useState(false);

  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={() => setLit(true)}
      onFocus={() => setLit(true)}
      className={`work-item group block w-full text-left ${wide ? "sm:col-span-2" : ""}`}
    >
      <span className="relative isolate block">
        {lit && (
          <span className="work-light">
            <AmbientLight url={thumb.image_url} className="is-small -inset-5" />
          </span>
        )}
        <Image
          sizes={`(min-width: 640px) ${wide ? "92vw" : "46vw"}, calc(100vw - 40px)`}
          srcSet={thumb.image_srcset}
          src={thumb.image_url}
          alt={thumb.title || "Minecraft thumbnail"}
          loading="lazy"
          fittingType="fit"
          className="relative z-10 aspect-video w-full rounded-xl object-contain"
        />
      </span>
      <span className="relative z-10 mt-4 flex items-baseline justify-between gap-4">
        <span className="text-lg font-semibold">{thumb.title}</span>
        {thumb.creator_name && (
          <span className="shrink-0 text-base text-muted-foreground">{thumb.creator_name}</span>
        )}
      </span>
      {thumb.before_image_url && (
        <span className="relative z-10 mt-1 block text-base text-muted-foreground">
          See the before and after
        </span>
      )}
    </button>
  );
}

export default function AllWork({ items = [] }) {
  const [openIndex, setOpenIndex] = useState(-1);
  const opener = useRef(null);
  const count = items.length;

  return (
    <section id="work" className="scroll-mt-8 pt-28 lg:pt-36">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">All work</h2>

      <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2">
        {items.map((thumb, i) => (
          <WorkItem
            key={thumb.id}
            thumb={thumb}
            // With an odd number the first one goes full width, so the grid never ends on a gap.
            wide={i === 0 && count % 2 === 1}
            onOpen={(event) => {
              opener.current = event.currentTarget;
              setOpenIndex(i);
            }}
          />
        ))}
      </div>

      <ThumbnailLightbox
        items={items}
        index={openIndex}
        onClose={() => setOpenIndex(-1)}
        returnFocusTo={opener}
        onStep={(delta) => setOpenIndex((i) => (i + delta + count) % count)}
      />
    </section>
  );
}
