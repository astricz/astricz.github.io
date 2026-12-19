export default function ThumbPlaceholder({ className = "", label = "" }) {
  return (
    <div
      className={`flex aspect-video w-full items-center justify-center bg-secondary ${className}`}
    >
      {label ? <span className="px-2 text-center text-sm text-muted-foreground">{label}</span> : null}
    </div>
  );
}