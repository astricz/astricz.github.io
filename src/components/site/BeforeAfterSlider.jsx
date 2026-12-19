import { useState } from "react";
import { Image } from "@/components/ui/image";

export default function BeforeAfterSlider({ beforeSrc, afterSrc, alt }) {
  const [pos, setPos] = useState(50);
  const tag = "pointer-events-none absolute top-3 rounded-md bg-background/80 px-3 py-1 text-base font-medium";

  return (
    <div className="compare relative aspect-video w-full select-none overflow-hidden rounded-xl">
      <Image
        src={afterSrc}
        alt={alt}
        fittingType="fit"
        className="absolute inset-0 h-full w-full object-contain"
      />
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        aria-hidden="true"
      >
        <Image src={beforeSrc} alt="" fittingType="fit" className="h-full w-full object-contain" />
      </div>

      <span className={`${tag} left-3 transition-opacity ${pos < 15 ? "opacity-0" : ""}`}>Before</span>
      <span className={`${tag} right-3 transition-opacity ${pos > 85 ? "opacity-0" : ""}`}>After</span>

      <input
        type="range"
        min="0"
        max="100"
        step="1"
        value={pos}
        onChange={(event) => setPos(Number(event.target.value))}
        aria-label="Compare the raw screenshot with the finished thumbnail"
        className="absolute inset-0 h-full w-full cursor-ew-resize appearance-none bg-transparent opacity-0"
      />

      <div
        className="compare-line pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-foreground"
        style={{ left: `${pos}%` }}
        aria-hidden="true"
      >
        <span className="absolute left-1/2 top-1/2 h-12 w-5 -translate-x-1/2 -translate-y-1/2 rounded-md bg-foreground" />
      </div>
    </div>
  );
}
