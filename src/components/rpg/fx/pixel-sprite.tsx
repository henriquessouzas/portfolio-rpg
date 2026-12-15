import { useEffect, useRef, type CSSProperties } from 'react';
import torchUrl from '@/assets/fx/torch.png';
import arcaneOrbUrl from '@/assets/fx/arcane-orb.png';
import collectBurstUrl from '@/assets/fx/collect-burst.png';

/** Sprite sheets rendered with pixelfx (see CREDITS.md): a grid of frames, row by row. */
export type SheetSpec = {
  url: string;
  frame: readonly [number, number];
  frames: number;
  columns: number;
  fps: number;
  loop: boolean;
};

export const SHEETS = {
  torch: { url: torchUrl, frame: [72, 120], frames: 24, columns: 7, fps: 12, loop: true },
  arcaneOrb: { url: arcaneOrbUrl, frame: [136, 112], frames: 29, columns: 5, fps: 12, loop: true },
  collectBurst: { url: collectBurstUrl, frame: [112, 108], frames: 21, columns: 5, fps: 15, loop: false },
} as const satisfies Record<string, SheetSpec>;

export type SheetName = keyof typeof SHEETS;

/**
 * Plays a pixelfx sheet by stepping background-position (no canvas, no per-frame
 * React renders). `scale` sets the default width (sheet px × scale); CSS may
 * override the width and the height follows the frame's aspect ratio. With reduced
 * motion a loop shows a single still frame and a one-shot shows nothing.
 */
export function PixelSprite({
  sheet,
  scale = 1,
  reducedMotion = false,
  startFrame = 0,
  className,
  style,
  onDone,
}: {
  sheet: SheetName;
  scale?: number;
  reducedMotion?: boolean;
  /** Offset so several copies of the same loop don't flicker in unison. */
  startFrame?: number;
  className?: string;
  style?: CSSProperties;
  onDone?: () => void;
}) {
  const spec: SheetSpec = SHEETS[sheet];
  const ref = useRef<HTMLSpanElement>(null);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  const [fw, fh] = spec.frame;
  const rows = Math.ceil(spec.frames / spec.columns);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Percent positions keep the sprite crisp at any size set by CSS.
    const place = (frame: number) => {
      const col = frame % spec.columns;
      const row = Math.floor(frame / spec.columns);
      const x = spec.columns > 1 ? (col / (spec.columns - 1)) * 100 : 0;
      const y = rows > 1 ? (row / (rows - 1)) * 100 : 0;
      el.style.backgroundPosition = `${x}% ${y}%`;
    };
    if (reducedMotion) {
      if (spec.loop) place(startFrame % spec.frames);
      else onDoneRef.current?.();
      return;
    }
    let frame = startFrame % spec.frames;
    place(frame);
    const id = window.setInterval(() => {
      frame += 1;
      if (frame >= spec.frames) {
        if (!spec.loop) {
          window.clearInterval(id);
          el.style.visibility = 'hidden';
          onDoneRef.current?.();
          return;
        }
        frame = 0;
      }
      place(frame);
    }, 1000 / spec.fps);
    return () => window.clearInterval(id);
  }, [spec, rows, reducedMotion, startFrame]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`pixel-sprite${className ? ` ${className}` : ''}`}
      style={{
        width: fw * scale,
        aspectRatio: `${fw} / ${fh}`,
        backgroundImage: `url(${spec.url})`,
        backgroundSize: `${spec.columns * 100}% ${rows * 100}%`,
        visibility: reducedMotion && !spec.loop ? 'hidden' : undefined,
        ...style,
      }}
    />
  );
}
