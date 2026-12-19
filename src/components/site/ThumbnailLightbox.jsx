import * as Dialog from "@radix-ui/react-dialog";
import { Image } from "@/components/ui/image";
import AmbientLight from "@/components/site/AmbientLight";
import BeforeAfterSlider from "@/components/site/BeforeAfterSlider";

// Radix keeps focus inside, locks the page scroll and closes on Escape.
export default function ThumbnailLightbox({ items, index, onClose, onStep, returnFocusTo }) {
  const thumb = items[index] || null;
  const many = items.length > 1;
  const buttonClass =
    "rounded-lg px-3 py-2 text-base font-medium underline-offset-8 hover:underline sm:px-4";

  return (
    <Dialog.Root open={Boolean(thumb)} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background" />
        <Dialog.Content
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            returnFocusTo?.current?.focus();
          }}
          className="viewer fixed inset-0 z-50 overflow-y-auto overflow-x-hidden bg-background text-foreground focus:outline-none"
          onKeyDown={(event) => {
            if (!many || event.target.closest("input")) return;
            if (event.key === "ArrowLeft") onStep(-1);
            else if (event.key === "ArrowRight") onStep(1);
          }}
        >
          {thumb && (
            <div className="viewer-frame flex min-h-full flex-col justify-center gap-4 py-5">
              <div className="relative z-20 flex items-center justify-between gap-3">
                <p className="text-base text-foreground/80">
                  {index + 1} of {items.length}
                </p>
                <div className="-mr-3 flex items-center sm:-mr-4">
                  {many && (
                    <>
                      <button type="button" onClick={() => onStep(-1)} className={buttonClass}>
                        Previous
                      </button>
                      <button type="button" onClick={() => onStep(1)} className={buttonClass}>
                        Next
                      </button>
                    </>
                  )}
                  <Dialog.Close className={buttonClass}>Close</Dialog.Close>
                </div>
              </div>

              <div className="relative isolate">
                <AmbientLight url={thumb.image_url} />
                <div className="relative z-10">
                  {thumb.before_image_url ? (
                    <BeforeAfterSlider
                      key={thumb.id}
                      beforeSrc={thumb.before_image_url}
                      afterSrc={thumb.image_url}
                      alt={thumb.title || "Minecraft thumbnail"}
                    />
                  ) : (
                    <Image
                      sizes="calc(100vw - 40px)"
                      srcSet={thumb.image_srcset}
                      src={thumb.image_url}
                      alt={thumb.title || "Minecraft thumbnail"}
                      fittingType="fit"
                      className="aspect-video w-full rounded-xl object-contain"
                    />
                  )}
                </div>
              </div>

              <div className="relative z-10 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <Dialog.Title className="text-xl font-semibold">
                  {thumb.title || "Thumbnail"}
                </Dialog.Title>
                <div className="flex flex-wrap items-baseline gap-x-6 text-base">
                  {thumb.creator_name && (
                    <span className="text-foreground/80">{thumb.creator_name}</span>
                  )}
                  {thumb.video_url && (
                    <a
                      href={thumb.video_url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium underline underline-offset-8"
                    >
                      Watch the video
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
