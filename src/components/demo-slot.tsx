import { Eyebrow } from "./eyebrow";

// Shows the demo video when a YouTube id is set; otherwise an honest
// "pending" panel so the page never claims a demo that does not exist.
export function DemoSlot({
  youtubeId,
  note,
}: {
  youtubeId?: string;
  note: string;
}) {
  if (youtubeId) {
    return (
      <div className="relative w-full overflow-hidden rounded-[6px] border border-border-0 bg-bg-code aspect-video">
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
          title="Demo video"
          loading="lazy"
          allow="accelerometer; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <div className="rounded-[6px] border border-dashed border-border-2 bg-bg-1 p-5">
      <Eyebrow>DEMO · PENDING</Eyebrow>
      <p className="mt-2 font-mono text-[13px] leading-[1.65] text-fg-2">
        {note}
      </p>
    </div>
  );
}
