import { useState } from 'react';
import {
  CASTLE_H,
  CASTLE_W,
  CX0,
  CY0,
  DOORS,
  MAP_HEIGHT,
  MAP_WIDTH,
  ROOM_BOUNDS,
  type PlanRoomId,
} from '@/lib/castle-plan';
import {
  ArsenalFurnishings,
  HallFurnishings,
  LabFurnishings,
  LibraryFurnishings,
  QuartersFurnishings,
  ThroneFurnishings,
} from './room-furnishings';
import { CLR } from './palette';

const ROOM_IDS = Object.keys(ROOM_BOUNDS) as PlanRoomId[];

/* Light comes from the top-left, like the 3D castle: lit tops, darker faces, shadows to the bottom-right. */
const STONE = {
  top: '#cdab80',
  topHi: '#e2c497',
  topLine: '#a6835c',
  face: '#8c6a49',
  faceLine: '#674a32',
  faceHi: '#a9875f',
  gap: '#22170f',
} as const;

/** Each room has its own floor, so the plan reads at a glance. */
function FloorPatterns() {
  return (
    <>
      {/* library: oak parquet */}
      <pattern id="floor-B" width="24" height="12" patternUnits="userSpaceOnUse">
        <rect width="24" height="12" fill="#7b5534" />
        <path d="M0 0h24M0 6h24M12 0v6M6 6v6M18 6v6" stroke="#58391f" strokeWidth=".9" />
        <path d="M0 1h24M0 7h24" stroke="#94693f" strokeWidth=".6" opacity=".7" />
      </pattern>
      {/* throne room: polished marble checker */}
      <pattern id="floor-T" width="18" height="18" patternUnits="userSpaceOnUse">
        <rect width="18" height="18" fill="#b9aa8c" />
        <rect width="9" height="9" fill="#a39477" />
        <rect x="9" y="9" width="9" height="9" fill="#a39477" />
        <path d="M0 .5h18M.5 0v18" stroke="#efe2c4" strokeWidth=".6" opacity=".5" />
      </pattern>
      {/* laboratory: blue slate */}
      <pattern id="floor-L" width="18" height="18" patternUnits="userSpaceOnUse">
        <rect width="18" height="18" fill="#4d5869" />
        <path d="M0 0h18M0 9h18M0 0v9M9 9v9" stroke="#353e4b" strokeWidth="1" />
        <path d="M1 1.2h7M10 10.2h7" stroke="#6b7a8e" strokeWidth=".7" />
      </pattern>
      {/* arsenal: rough flagstones */}
      <pattern id="floor-R" width="28" height="20" patternUnits="userSpaceOnUse">
        <rect width="28" height="20" fill="#6b665e" />
        <path
          d="M0 0h28M0 10h28M0 20h28M10 0v10M24 0v10M5 10v10M18 10v10"
          stroke="#47433d"
          strokeWidth="1.1"
        />
        <path d="M1 1.3h8M11 1.3h12M6 11.3h11M19 11.3h8" stroke="#878177" strokeWidth=".7" />
      </pattern>
      {/* entrance hall: large sandstone slabs */}
      <pattern id="floor-H" width="32" height="24" patternUnits="userSpaceOnUse">
        <rect width="32" height="24" fill="#a68e68" />
        <path d="M0 0h32M0 12h32M16 0v12M0 12v12" stroke="#83704f" strokeWidth="1" />
        <path d="M1 1.3h14M17 1.3h14M1 13.3h30" stroke="#c0a87e" strokeWidth=".7" />
      </pattern>
      {/* chambers: warm floorboards */}
      <pattern id="floor-A" width="40" height="8" patternUnits="userSpaceOnUse">
        <rect width="40" height="8" fill="#875b3a" />
        <path d="M0 0h40M28 0v4M8 4v4" stroke="#62402a" strokeWidth=".9" />
        <path d="M0 4h40" stroke="#6f4a30" strokeWidth=".6" />
        <path d="M0 1h40" stroke="#a0714a" strokeWidth=".5" opacity=".7" />
      </pattern>
    </>
  );
}

/** A round corner tower seen from above and in front: drum, rim and a blue cone. */
function Tower({ cx, cy }: { cx: number; cy: number }) {
  const r = 15;
  return (
    <g>
      <ellipse cx={cx + 4} cy={cy + 12} rx={r + 2} ry={7} fill="#000" opacity=".28" />
      <rect x={cx - r} y={cy - 4} width={r * 2} height={12} fill="url(#tower-drum)" />
      <ellipse cx={cx} cy={cy + 8} rx={r} ry={6} fill="url(#tower-drum)" />
      {[-9, -3, 3, 9].map((o) => (
        <rect key={o} x={cx + o - 1} y={cy + 2} width="2" height="5" fill={STONE.gap} opacity=".7" />
      ))}
      <path
        d={`M${cx - r - 2} ${cy - 4} Q${cx} ${cy + 4} ${cx + r + 2} ${cy - 4} L${cx} ${cy - 24} Z`}
        fill="url(#tower-roof)"
        stroke="#1d2a6e"
        strokeWidth=".8"
      />
      <path d={`M${cx} ${cy - 24} L${cx - 6} ${cy - 2}`} stroke="#8ea2f2" strokeWidth="1" opacity=".55" />
      <circle cx={cx} cy={cy - 24} r="1.8" fill={CLR.gold} />
    </g>
  );
}

function RoomLabel({
  id,
  name,
  active,
  hovered,
  visited,
}: {
  id: PlanRoomId;
  name: string;
  active: boolean;
  hovered: boolean;
  visited: boolean;
}) {
  const [x, y, w, h] = ROOM_BOUNDS[id];
  const cx = x + w / 2;
  const cy = y + h * 0.88 - 2;
  const lit = active || hovered;
  return (
    <g transform={`translate(${cx}, ${cy})`} pointerEvents="none">
      {/* a small raised plaque: shadow, front edge, then the plate */}
      <rect x="-53" y="-7" width="106" height="17" rx="2" fill="#000" opacity=".3" transform="translate(2 2)" />
      <rect x="-54" y="-7" width="108" height="17" rx="2" fill="#0b0a12" />
      <rect
        x="-54"
        y="-9"
        width="108"
        height="16"
        rx="2"
        fill={active ? '#2b2312' : '#1a1724'}
        stroke={active ? CLR.gold : hovered ? CLR.goldDim : '#3c3650'}
        strokeWidth={active ? 1.2 : 0.8}
      />
      <path d="M-50 -7h100" stroke={lit ? CLR.gold : '#4a4460'} strokeWidth=".5" opacity=".6" />
      {visited && <path d="M-44 -1l3 3 6-7" fill="none" stroke={CLR.gold} strokeWidth="1.6" />}
      <text
        textAnchor="middle"
        x={visited ? 5 : 0}
        y={2.5}
        fontSize="6.5"
        style={{ fontFamily: 'var(--font-pixel), serif' }}
        fill={active ? CLR.gold : hovered ? '#f0d9a6' : '#c9bfa6'}
      >
        {name.toUpperCase()}
      </text>
    </g>
  );
}

export type CastleMapProps = {
  names: Record<PlanRoomId, string>;
  activeRoom: PlanRoomId | null;
  focusRoom?: PlanRoomId | null;
  visited?: readonly string[];
  onSelectRoom?: (id: PlanRoomId) => void;
  mapCaption?: string;
};

/** Planta do castelo em SVG. Cada sala é um componente em ./room-furnishings. */
export function CastleMap({
  names,
  activeRoom,
  focusRoom = null,
  visited = [],
  onSelectRoom,
  mapCaption = 'MAPA DA FORTALEZA',
}: CastleMapProps) {
  const [hovered, setHovered] = useState<PlanRoomId | null>(null);
  const highlight = hovered ?? focusRoom;
  const [gx, gy, gw] = DOORS['GATE'] ?? [0, 0, 0];
  const left = CX0;
  const top = CY0;
  const right = CX0 + CASTLE_W;
  const bottom = CY0 + CASTLE_H;
  const FACE = 9;
  const towers = [
    [left + 8, top + 8],
    [right - 8, top + 8],
    [left + 8, bottom - 4],
    [right - 8, bottom - 4],
  ] as const;
  const along = (from: number, to: number, step: number) =>
    Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
  const doorsAcross = Object.entries(DOORS).filter(([id, [, , w, h]]) => id !== 'GATE' && w > h);
  const doorsAlong = Object.entries(DOORS).filter(([, [, , w, h]]) => h > w);
  return (
    <svg
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      className="map-art"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <FloorPatterns />
        <pattern id="grass" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#4b6a33" />
          <path d="M2 4l1-2 1 2M8 10l1-2 1 2" stroke="#6a8c46" strokeWidth=".8" fill="none" />
          <path d="M6 6h1M1 10h1" stroke="#3a5527" strokeWidth="1" />
        </pattern>
        <pattern id="wall-top" width="14" height="8" patternUnits="userSpaceOnUse">
          <rect width="14" height="8" fill={STONE.top} />
          <path d="M0 0h14M0 4h14M7 0v4M0 4v4" stroke={STONE.topLine} strokeWidth=".7" />
          <path d="M0 .7h14" stroke={STONE.topHi} strokeWidth=".5" opacity=".7" />
        </pattern>
        <pattern id="wall-face" x="0" y="0" width="16" height="9" patternUnits="userSpaceOnUse">
          <rect width="16" height="9" fill={STONE.face} />
          <path d="M0 4.5h16M8 0v4.5M0 4.5v4.5M12 4.5v4.5" stroke={STONE.faceLine} strokeWidth=".8" />
          <rect width="16" height="1" fill={STONE.faceHi} />
        </pattern>
        <pattern id="bridge" width="5" height="8" patternUnits="userSpaceOnUse">
          <rect width="5" height="8" fill="#7a5232" />
          <path d="M0 0v8" stroke="#4e321c" strokeWidth="1" />
        </pattern>
        <linearGradient id="tower-drum" x1="0" x2="1">
          <stop offset="0" stopColor="#b4916a" />
          <stop offset=".35" stopColor="#d6b588" />
          <stop offset="1" stopColor="#7d5e40" />
        </linearGradient>
        <linearGradient id="tower-roof" x1="0" x2="1">
          <stop offset="0" stopColor="#6079e6" />
          <stop offset=".45" stopColor="#3d55c7" />
          <stop offset="1" stopColor="#263889" />
        </linearGradient>
        <linearGradient id="west-shadow" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".32" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="north-shadow" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".38" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="void-fade" cx="50%" cy="50%" r="60%">
          <stop offset="70%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity=".25" />
        </radialGradient>
        <filter id="glow-gold" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feFlood floodColor={CLR.gold} floodOpacity=".45" result="color" />
          <feComposite in="color" in2="blur" operator="in" result="shadow" />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {/* furniture gets a solid front edge and a soft cast shadow, so it stands off the floor */}
        <filter id="lift" x="-10%" y="-10%" width="130%" height="135%">
          <feOffset in="SourceAlpha" dy="1" result="e1" />
          <feOffset in="SourceAlpha" dy="2" result="e2" />
          <feMerge result="edge">
            <feMergeNode in="e1" />
            <feMergeNode in="e2" />
          </feMerge>
          <feFlood floodColor="#1c120a" floodOpacity=".8" />
          <feComposite in2="edge" operator="in" result="side" />
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="blur" />
          <feOffset in="blur" dx="2.5" dy="3.5" result="drop" />
          <feFlood floodColor="#000" floodOpacity=".38" />
          <feComposite in2="drop" operator="in" result="shadow" />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="side" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {/* each room darkens toward its walls, like the room interiors */}
        <radialGradient id="room-shade" cx="50%" cy="45%" r="70%">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity=".26" />
        </radialGradient>
        <radialGradient id="room-light" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor={CLR.torch} stopOpacity=".12" />
          <stop offset="100%" stopColor={CLR.torch} stopOpacity="0" />
        </radialGradient>
        <filter id="torch-glow">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* grounds: grass, then a moat hugging the curtain wall */}
      <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#grass)" />
      <rect
        x="5"
        y="5"
        width={MAP_WIDTH - 10}
        height={MAP_HEIGHT - 6}
        rx="10"
        fill="none"
        stroke="#2f5f96"
        strokeWidth="7"
      />
      <rect
        x="5"
        y="5"
        width={MAP_WIDTH - 10}
        height={MAP_HEIGHT - 6}
        rx="10"
        fill="none"
        stroke="#8cc0ee"
        strokeWidth="1"
        strokeDasharray="10 26"
        opacity=".7"
        className="map-moat-shine"
      />

      {/* curtain wall: its shadow, the lit top, then rooms are cut into it */}
      <rect x={left + 4} y={top + 6} width={CASTLE_W} height={CASTLE_H + FACE} rx="3" fill="#000" opacity=".3" />
      <rect x={left} y={top} width={CASTLE_W} height={CASTLE_H} fill="url(#wall-top)" />
      <rect x={left} y={bottom} width={CASTLE_W} height={FACE} fill="url(#wall-face)" />
      <rect x={left} y={bottom + FACE - 1.5} width={CASTLE_W} height="1.5" fill="#4e3825" />
      {along(left + 40, right - 46, 44)
        .filter((sx) => sx < gx - 14 || sx > gx + gw + 8)
        .map((sx) => (
          <rect key={sx} x={sx} y={bottom + 2.5} width="2.5" height="5" rx="1" fill={STONE.gap} />
        ))}

      {ROOM_IDS.map((id) => {
        const [x, y, w, h] = ROOM_BOUNDS[id];
        return (
          <rect
            key={id}
            x={x}
            y={y}
            width={w}
            height={h}
            fill={`url(#floor-${id})`}
            style={{ cursor: id === 'H' ? 'default' : 'pointer' }}
            onMouseEnter={() => id !== 'H' && setHovered(id)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => id !== 'H' && onSelectRoom?.(id)}
          />
        );
      })}
      {/* Decoration must not swallow clicks meant for the room floor below. */}
      <g pointerEvents="none">
        {ROOM_IDS.map((id) => {
          const [x, y, w, h] = ROOM_BOUNDS[id];
          return (
            <rect
              key={`tint-${id}`}
              x={x}
              y={y}
              width={w}
              height={h}
              fill={CLR.gold}
              opacity={activeRoom === id ? 0.2 : highlight === id ? 0.12 : 0}
              style={{ transition: 'opacity .25s ease' }}
            />
          );
        })}
        {doorsAlong.map(([id, [x, y, w, h]]) => (
          <g key={id}>
            <rect x={x} y={y} width={w} height={h} fill="#8a7458" />
            <rect x={x} y={y} width={w} height="3" fill="#000" opacity=".35" />
          </g>
        ))}

        <g filter="url(#lift)">
          <LibraryFurnishings />
        </g>
        <g filter="url(#lift)">
          <ThroneFurnishings />
        </g>
        <g filter="url(#lift)">
          <LabFurnishings />
        </g>
        <g filter="url(#lift)">
          <ArsenalFurnishings />
        </g>
        <g filter="url(#lift)">
          <HallFurnishings />
        </g>
        <g filter="url(#lift)">
          <QuartersFurnishings />
        </g>

        {ROOM_IDS.map((id) => {
          const [x, y, w, h] = ROOM_BOUNDS[id];
          return (
            <g key={`shade-${id}`}>
              <rect x={x} y={y} width={w} height={h} fill="url(#room-light)" />
              <rect x={x} y={y} width={w} height={h} fill="url(#room-shade)" />
              {/* the west wall throws a shadow across the floor */}
              <rect x={x} y={y} width="10" height={h} fill="url(#west-shadow)" />
              {/* 3/4 view: the north wall shows its face, lit from above, with a shadow at its foot */}
              <rect x={x} y={y + FACE} width={w} height="8" fill="url(#north-shadow)" />
              <rect x={x} y={y} width={w} height={FACE} fill="url(#wall-face)" />
              <rect x={x} y={y + FACE - 1} width={w} height="1" fill="#3e2b1c" opacity=".8" />
            </g>
          );
        })}

        {/* doorways in a north wall open as dark arches in its face */}
        {doorsAcross.map(([id, [x, y, w, h]]) => {
          const faceTop = y + h;
          return (
            <g key={id}>
              <rect x={x} y={y} width={w} height={h} fill="#8a7458" />
              <path
                d={`M${x + 3} ${faceTop + FACE} V${faceTop + 3} Q${x + w / 2} ${faceTop - 4} ${x + w - 3} ${faceTop + 3} V${faceTop + FACE} Z`}
                fill="#1f150d"
                stroke={STONE.topHi}
                strokeWidth=".8"
              />
            </g>
          );
        })}

        {/* crenellations on the curtain wall, each merlon with its own little face */}
        {along(left + 30, right - 36, 12).map((mx) => (
          <g key={`mn${mx}`}>
            <rect x={mx} y={top} width="7" height="4" fill={STONE.topHi} />
            <rect x={mx} y={top + 4} width="7" height="1.6" fill={STONE.face} />
            {(mx < gx - 10 || mx > gx + gw + 4) && (
              <>
                <rect x={mx} y={bottom - 5} width="7" height="4" fill={STONE.topHi} />
                <rect x={mx} y={bottom - 1} width="7" height="1.6" fill={STONE.face} />
              </>
            )}
          </g>
        ))}
        {along(top + 30, bottom - 30, 12).map((my) => (
          <g key={`ms${my}`}>
            <rect x={left} y={my} width="4" height="7" fill={STONE.topHi} />
            <rect x={left} y={my + 7} width="4" height="1.6" fill={STONE.face} />
            <rect x={right - 4} y={my} width="4" height="7" fill={STONE.topHi} />
            <rect x={right - 4} y={my + 7} width="4" height="1.6" fill={STONE.face} />
          </g>
        ))}

        {/* gatehouse: an arch in the front face, the portcullis raised, a bridge over the moat */}
        <rect x={gx + 6} y={bottom + FACE - 1} width={gw - 12} height={MAP_HEIGHT - bottom - FACE + 1} fill="url(#bridge)" />
        <path
          d={`M${gx + 3} ${bottom + FACE} V${gy + 6} Q${gx + gw / 2} ${gy - 6} ${gx + gw - 3} ${gy + 6} V${bottom + FACE}`}
          fill="none"
          stroke={STONE.topHi}
          strokeWidth="2"
        />
        {[8, 14, 20, 26, 32].map((o) => (
          <path key={o} d={`M${gx + o} ${gy + 1} v6`} stroke="#5d5040" strokeWidth="1.2" />
        ))}
        <path d={`M${gx + 6} ${gy + 4}h${gw - 12}`} stroke="#5d5040" strokeWidth="1" />
      </g>

      {towers.map(([tx, ty]) => (
        <g key={`${tx}-${ty}`} pointerEvents="none">
          <Tower cx={tx} cy={ty} />
        </g>
      ))}

      {ROOM_IDS.filter((id) => id !== 'H' && (activeRoom === id || highlight === id)).map((id) => {
        const [x, y, w, h] = ROOM_BOUNDS[id];
        return (
          <rect
            key={`b${id}`}
            x={x - 1}
            y={y - 1}
            width={w + 2}
            height={h + 2}
            fill="none"
            stroke={activeRoom === id ? CLR.gold : '#e8cf96'}
            strokeWidth={activeRoom === id ? 1.8 : 1}
            opacity={activeRoom === id ? 0.8 : 0.55}
            filter={activeRoom === id ? 'url(#glow-gold)' : undefined}
            pointerEvents="none"
          />
        );
      })}
      {ROOM_IDS.map((id) => (
        <RoomLabel
          key={id}
          id={id}
          name={names[id]}
          active={activeRoom === id}
          hovered={highlight === id}
          visited={visited.includes(id)}
        />
      ))}

      {/* the caption is carved into the front face of the wall */}
      <text
        x={left + 34}
        y={bottom + 6.6}
        pointerEvents="none"
        fontSize="4.5"
        style={{ fontFamily: 'var(--font-pixel), serif' }}
        fill="#3a281a"
        opacity=".85"
      >
        {mapCaption}
      </text>
      <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#void-fade)" pointerEvents="none" />
    </svg>
  );
}
