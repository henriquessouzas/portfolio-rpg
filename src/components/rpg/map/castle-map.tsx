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
  WALL,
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
type FloorTileId = 'floor-tile' | 'floor-hover' | 'floor-active';
const TILE = (id: FloorTileId, fill: string, line: string, edge: string) => (
  <pattern id={id} x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
    <rect width="20" height="20" fill={fill} />
    <rect x=".5" y=".5" width="9" height="9" fill={fill} stroke={line} strokeWidth=".6" />
    <rect x="10.5" y="10.5" width="9" height="9" fill={fill} stroke={line} strokeWidth=".6" />
    <rect
      x="10.5"
      y=".5"
      width="9"
      height="9"
      fill={fill}
      stroke={edge}
      strokeWidth=".5"
      opacity=".7"
    />
    <rect
      x=".5"
      y="10.5"
      width="9"
      height="9"
      fill={fill}
      stroke={edge}
      strokeWidth=".5"
      opacity=".7"
    />
  </pattern>
);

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
  return (
    <g transform={`translate(${cx}, ${cy})`} pointerEvents="none">
      {/* ribbon with notched ends */}
      <path
        d="M-52 -10h104l-6 10l6 10h-104l6 -10z"
        fill={active ? '#2a200e' : '#16120a'}
        stroke={active ? CLR.gold : hovered ? CLR.goldDim : '#3a2c16'}
        strokeWidth={active ? 1.2 : 0.8}
        opacity=".95"
      />
      <path d="M-44 -7.5h88" stroke={active ? CLR.gold : '#4a3a1c'} strokeWidth=".6" opacity=".7" />
      {visited && <path d="M-38 0l3 3 6-7" fill="none" stroke={CLR.gold} strokeWidth="1.6" />}
      <text
        textAnchor="middle"
        x={visited ? 4 : 0}
        y={3}
        fontSize="6.5"
        style={{ fontFamily: 'var(--font-pixel), serif' }}
        fill={active ? CLR.gold : hovered ? CLR.goldDim : '#9a8a6a'}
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
  const floorFor = (id: PlanRoomId) =>
    activeRoom === id
      ? 'url(#floor-active)'
      : highlight === id
        ? 'url(#floor-hover)'
        : 'url(#floor-tile)';
  const [gx, gy, gw] = DOORS['GATE'] ?? [0, 0, 0];
  const towers = [
    [CX0 - 6, CY0 - 6],
    [CX0 + CASTLE_W - 20, CY0 - 6],
    [CX0 - 6, CY0 + CASTLE_H - 20],
    [CX0 + CASTLE_W - 20, CY0 + CASTLE_H - 20],
  ] as const;
  return (
    <svg
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      className="map-art"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <pattern id="wall-stone" x="0" y="0" width="24" height="14" patternUnits="userSpaceOnUse">
          <rect width="24" height="14" fill={CLR.wall} />
          <path
            d="M1 1h10v5H1zM13 1h10v5H13zM1 8h5v5H1zM8 8h8v5H8zM18 8h5v5h-5z"
            fill={CLR.wallLine}
            opacity=".6"
          />
        </pattern>
        {TILE('floor-tile', CLR.floor, CLR.floorLine, CLR.floorLine)}
        {TILE('floor-hover', CLR.floorHover, '#312818', '#2d2514')}
        {TILE('floor-active', CLR.floorActive, '#3a2e18', '#342a16')}
        <radialGradient id="void-fade" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0d0a08" stopOpacity="0" />
          <stop offset="100%" stopColor="#060402" stopOpacity=".38" />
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
        <pattern id="wall-face" x="0" y="0" width="16" height="9" patternUnits="userSpaceOnUse">
          <rect width="16" height="9" fill="#4a3c2c" />
          <path d="M0 4.5h16M8 0v4.5M0 4.5v4.5M12 4.5v4.5" stroke="#2c2218" strokeWidth=".8" />
          <rect width="16" height="1" fill="#5e4c38" />
        </pattern>
        {/* each room darkens toward its walls, like the room interiors */}
        <radialGradient id="room-shade" cx="50%" cy="45%" r="70%">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity=".3" />
        </radialGradient>
        <radialGradient id="room-light" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor={CLR.torch} stopOpacity=".1" />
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

      <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill={CLR.void} />
      <rect x={CX0} y={CY0} width={CASTLE_W} height={CASTLE_H} fill="url(#wall-stone)" rx="4" />
      <rect
        x={CX0 - 6}
        y={CY0 - 6}
        width={CASTLE_W + 12}
        height={CASTLE_H + 12}
        fill="none"
        stroke="#2a2018"
        strokeWidth="6"
        rx="8"
      />
      {towers.map(([tx, ty]) => (
        <g key={`${tx}-${ty}`}>
          <rect x={tx} y={ty} width={26} height={26} fill="url(#wall-stone)" stroke="#2a2018" strokeWidth="1" rx="3" />
          {/* merlons around the tower top */}
          {[2, 10, 18].map((o) => (
            <g key={o} fill="#2e251a">
              <rect x={tx + o} y={ty + 1} width="6" height="3" />
              <rect x={tx + o} y={ty + 22} width="6" height="3" />
              <rect x={tx + 1} y={ty + o} width="3" height="6" />
              <rect x={tx + 22} y={ty + o} width="3" height="6" />
            </g>
          ))}
          <circle cx={tx + 13} cy={ty + 13} r="4" fill="#120e09" stroke={CLR.goldDim} strokeWidth=".6" />
        </g>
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
            fill={floorFor(id)}
            style={{ cursor: id === 'H' ? 'default' : 'pointer', transition: 'fill .25s ease' }}
            onMouseEnter={() => id !== 'H' && setHovered(id)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => id !== 'H' && onSelectRoom?.(id)}
          />
        );
      })}
      {/* Decoration must not swallow clicks meant for the room floor below. */}
      <g pointerEvents="none">
        {Object.entries(DOORS).map(([id, [x, y, w, h]]) => (
          <rect key={id} x={x} y={y} width={w} height={h} fill={CLR.floor} opacity=".9" />
        ))}

        <LibraryFurnishings />
        <ThroneFurnishings />
        <LabFurnishings />
        <ArsenalFurnishings />
        <HallFurnishings />
        <QuartersFurnishings />
        {ROOM_IDS.map((id) => {
          const [x, y, w, h] = ROOM_BOUNDS[id];
          return (
            <g key={`shade-${id}`}>
              <rect x={x} y={y} width={w} height={h} fill="url(#room-light)" />
              <rect x={x} y={y} width={w} height={h} fill="url(#room-shade)" />
              {/* 3/4 view: the north wall shows its face, lit from above, with a shadow at its foot */}
              <rect x={x} y={y} width={w} height={9} fill="url(#wall-face)" />
              <rect x={x} y={y} width={w} height={1.5} fill="#8a7458" opacity=".55" />
              <rect x={x} y={y + 9} width={w} height={5} fill="#000" opacity=".28" />
            </g>
          );
        })}
      </g>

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
            stroke={activeRoom === id ? CLR.gold : '#5a4a28'}
            strokeWidth={activeRoom === id ? 1.8 : 0.8}
            opacity={activeRoom === id ? 0.7 : 0.5}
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

      <path
        d={`M ${gx} ${gy + WALL + 8} V ${gy} Q ${gx + gw / 2} ${gy - 14} ${gx + gw} ${gy} V ${gy + WALL + 8}`}
        fill={CLR.void}
        stroke="#2a2018"
        strokeWidth="1"
      />
      <text
        x={CX0 + 8}
        y={MAP_HEIGHT - 6}
        pointerEvents="none"
        fontSize="6"
        style={{ fontFamily: 'var(--font-pixel), serif' }}
        fill="#6a5a3a"
        opacity=".6"
      >
        {mapCaption}
      </text>
      <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#void-fade)" pointerEvents="none" />
    </svg>
  );
}
