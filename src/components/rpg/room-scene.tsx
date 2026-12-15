import { useState } from 'react';
import { Button } from '@/components/rpg/ui/button';
import { roomLayouts } from '@/lib/room-layouts';
import type { Artifact, Point, Room } from '@/lib/portfolio-data';
import { Hero } from './art';
import { Furniture } from './room-art/furniture';
import { RoomShell } from './room-art/shell';
import { useLang } from '@/hooks/use-lang';
import { PixelSprite } from './fx/pixel-sprite';

// Wall torch x positions (in the 960-wide room art), chosen to flank each
// room's centrepiece without overlapping wall furniture. The Arsenal keeps
// its walls clear for the weapon racks.
const TORCHES: Partial<Record<Room['id'], number[]>> = {
  B: [336, 624],
  T: [336, 624],
  A: [384, 576],
  L: [336, 576],
};
const ROOM_W = 960;
const ROOM_H = 672;

export function RoomScene({
  room,
  position,
  selected,
  walking,
  reducedMotion = false,
  nearObject = null,
  facingLeft = false,
  onPick,
}: {
  room: Room;
  position: Point;
  selected: Artifact | null;
  walking: boolean;
  reducedMotion?: boolean;
  /** Object index the hero can use with Enter from where he stands. */
  nearObject?: number | null;
  /** Mirror the hero when he walks left. */
  facingLeft?: boolean;
  onPick: (a: Artifact, i: number) => void;
}) {
  const { t } = useLang();
  const [hovered, setHovered] = useState<number | null>(null);
  const selectedIndex = selected ? room.objects.indexOf(selected) : -1;
  const lit = (object?: number) =>
    object !== undefined && (object === hovered || object === selectedIndex || object === nearObject);
  return (
    <div className={`room-world furnished-room room-${room.id}`}>
      <svg className="furnished-art" viewBox="0 0 960 672" aria-hidden="true" shapeRendering="crispEdges">
        <defs>
          <radialGradient id="room-vignette" cx="50%" cy="55%" r="72%">
            <stop offset="55%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity=".42" />
          </radialGradient>
          {/* Gold outline that follows the object's own shape, so it never cuts through the art. */}
          <filter id="fixture-outline" x="-15%" y="-15%" width="130%" height="130%">
            <feMorphology in="SourceAlpha" operator="dilate" radius="3" result="grown" />
            <feFlood floodColor="#f2c14e" />
            <feComposite in2="grown" operator="in" result="ring" />
            <feGaussianBlur in="ring" stdDeviation="4" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="ring" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="torch-pool">
            <stop offset="0%" className="glow-stop" stopOpacity=".32" />
            <stop offset="100%" className="glow-stop" stopOpacity="0" />
          </radialGradient>
        </defs>
        <RoomShell id={room.id} />
        {roomLayouts[room.id].map((f, i) => (
          <Furniture key={i} fixture={f} highlight={lit(f.object)} />
        ))}
        {/* Lighting: warm pools under the torches, darker corners. */}
        <g pointerEvents="none" className="room-lighting">
          {(TORCHES[room.id] ?? []).map((x) => (
            <ellipse key={x} cx={x} cy="150" rx="150" ry="120" fill="url(#torch-pool)" />
          ))}
          <rect width="960" height="672" fill="url(#room-vignette)" />
        </g>
      </svg>
      {(TORCHES[room.id] ?? []).map((x, i) => (
        <PixelSprite
          key={x}
          sheet="torch"
          reducedMotion={reducedMotion}
          startFrame={i * 11}
          className="room-torch"
          style={{ left: `${(x / ROOM_W) * 100}%`, top: `${(112 / ROOM_H) * 100}%` }}
        />
      ))}
      {roomLayouts[room.id]
        .filter((f) => f.kind === 'tech-pedestal')
        .map((f) => (
          <PixelSprite
            key="orb"
            sheet="arcaneOrb"
            reducedMotion={reducedMotion}
            className="room-orb"
            style={{
              left: `${(((f.x + f.w / 2) * 48) / ROOM_W) * 100}%`,
              top: `${(((f.y + f.h * 0.38) * 48) / ROOM_H) * 100}%`,
            }}
          />
        ))}
      {roomLayouts[room.id].map((f, i) => {
        const obj = f.object === undefined ? undefined : room.objects[f.object];
        if (!obj || f.object === undefined) return null;
        const index = f.object;
        return (
          <Button
            variant="artifact"
            key={i}
            className={`fixture-hit ${selected === obj ? 'fixture-selected' : ''} ${nearObject === index && !selected ? 'fixture-near' : ''}`}
            style={{
              left: `${(f.x / 20) * 100}%`,
              top: `${(f.y / 14) * 100}%`,
              width: `${(f.w / 20) * 100}%`,
              height: `${(f.h / 14) * 100}%`,
            }}
            onClick={() => onPick(obj, index)}
            onPointerEnter={() => setHovered(index)}
            onPointerLeave={() => setHovered((h) => (h === index ? null : h))}
            onFocus={() => setHovered(index)}
            onBlur={() => setHovered((h) => (h === index ? null : h))}
            aria-label={t.exploreObject(obj.name)}
          >
            <span className={`fixture-label ${f.kind === 'shelf' ? 'fixture-label-pinned' : ''}`}>{obj.name}</span>
            <span className="interaction-diamond" />
            {nearObject === index && !selected && (
              <kbd className="fixture-enter" aria-hidden="true">
                Enter ↵
              </kbd>
            )}
          </Button>
        );
      })}
      <div
        className={`room-hero spatial-hero${facingLeft ? ' faces-left' : ''}`}
        style={{
          left: `${((position.x + 0.5) / 20) * 100}%`,
          top: `${((position.y + 0.5) / 14) * 100}%`,
        }}
      >
        <Hero walking={walking} />
      </div>
    </div>
  );
}
