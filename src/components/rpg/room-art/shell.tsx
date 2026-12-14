import type { ReactNode } from 'react';
import type { RoomId } from '@/lib/portfolio-data';
import { P, hash } from './palette';

const W = 960;
const H = 672;
const WALL_TOP = 40;
const WALL_BOTTOM = 128;
const DOOR_X = 432;
const DOOR_W = 96;

/* ---------- Floors ---------- */

function Planks({ id, base, seam, hi }: { id: string; base: string; seam: string; hi: string }) {
  return (
    <pattern id={id} width="192" height="48" patternUnits="userSpaceOnUse">
      <rect width="192" height="48" fill={base} />
      {[0, 1, 2].map((row) => {
        const y = row * 16;
        const off = [0, 72, 136][row]!;
        return (
          <g key={row}>
            <path d={`M0 ${y + 15.5}h192`} stroke={seam} strokeWidth="1.5" opacity=".8" />
            <path d={`M0 ${y + 1}h192`} stroke={hi} strokeWidth="1.5" opacity=".5" />
            <path d={`M${off + 0.5} ${y}v16`} stroke={seam} strokeWidth="2" />
            <path d={`M${(off + 40) % 192} ${y + 8}h10`} stroke={seam} strokeWidth="1.5" opacity=".6" />
          </g>
        );
      })}
      <circle cx="120" cy="24" r="2" fill={seam} />
    </pattern>
  );
}

function Marble({ id }: { id: string }) {
  const light = '#9c9080';
  const dark = '#655c50';
  return (
    <pattern id={id} width="96" height="96" patternUnits="userSpaceOnUse">
      {[0, 1].map((r) =>
        [0, 1].map((c) => {
          const fill = (r + c) % 2 ? dark : light;
          return (
            <g key={`${r}${c}`}>
              <rect x={c * 48} y={r * 48} width="48" height="48" fill={fill} />
              <path d={`M${c * 48 + 2} ${r * 48 + 2}h44M${c * 48 + 2} ${r * 48 + 2}v44`} stroke="#fff" strokeOpacity=".16" strokeWidth="2" />
              <path d={`M${c * 48 + 46} ${r * 48 + 4}v42h-42`} stroke="#000" strokeOpacity=".18" strokeWidth="2" fill="none" />
            </g>
          );
        }),
      )}
      <path d="M8 20l10 6l6 10M58 66l8 4l10 -2" stroke="#fff" strokeOpacity=".14" strokeWidth="1.5" fill="none" />
    </pattern>
  );
}

function Flagstones({ id }: { id: string }) {
  const stones = [
    [0, 0, 40, 30],
    [40, 0, 56, 22],
    [0, 30, 28, 34],
    [28, 22, 42, 28],
    [70, 22, 26, 36],
    [28, 50, 30, 46],
    [0, 64, 28, 32],
    [58, 58, 38, 38],
  ];
  return (
    <pattern id={id} width="96" height="96" patternUnits="userSpaceOnUse">
      <rect width="96" height="96" fill="#2f2d37" />
      {stones.map(([x, y, w, h], i) => {
        const tone = ['#56535f', '#4d4a57', '#5d5a68'][hash(i + 3) % 3];
        return (
          <g key={i}>
            <rect x={x! + 1.5} y={y! + 1.5} width={w! - 3} height={h! - 3} fill={tone} />
            <path d={`M${x! + 3} ${y! + 3}h${w! - 8}`} stroke="#fff" strokeOpacity=".12" strokeWidth="2" />
          </g>
        );
      })}
    </pattern>
  );
}

function LabTiles({ id }: { id: string }) {
  return (
    <pattern id={id} width="96" height="96" patternUnits="userSpaceOnUse">
      <rect width="96" height="96" fill="#26302f" />
      {[0, 1].map((r) =>
        [0, 1].map((c) => (
          <g key={`${r}${c}`}>
            <rect x={c * 48 + 1.5} y={r * 48 + 1.5} width="45" height="45" fill={(r + c) % 2 ? '#3a4644' : '#34403e'} />
            <path d={`M${c * 48 + 3} ${r * 48 + 3}h41`} stroke="#fff" strokeOpacity=".1" strokeWidth="2" />
          </g>
        )),
      )}
      
    </pattern>
  );
}

const FLOORS: Record<RoomId, { pattern: string; node: ReactNode }> = {
  B: { pattern: 'floor-B', node: <Planks id="floor-B" base="#6a4630" seam="#43281b" hi="#8a5e3e" /> },
  T: { pattern: 'floor-T', node: <Marble id="floor-T" /> },
  A: { pattern: 'floor-A', node: <Planks id="floor-A" base="#7a4634" seam="#4c2a1e" hi="#9a6048" /> },
  R: { pattern: 'floor-R', node: <Flagstones id="floor-R" /> },
  L: { pattern: 'floor-L', node: <LabTiles id="floor-L" /> },
};

/* ---------- Walls ---------- */

function WallFace({ id }: { id: RoomId }) {
  const h = WALL_BOTTOM - WALL_TOP;
  const bricks = (fill: string, line: string, bw = 48, bh = 22) => (
    <g>
      <rect x="48" y={WALL_TOP} width={W - 96} height={h} fill={fill} />
      {Array.from({ length: Math.ceil(h / bh) }, (_, r) => (
        <g key={r}>
          <path d={`M48 ${WALL_TOP + r * bh + 0.5}h${W - 96}`} stroke={line} strokeWidth="2" />
          {Array.from({ length: Math.ceil((W - 96) / bw) + 1 }, (_, c) => (
            <path key={c} d={`M${48 + c * bw + (r % 2) * (bw / 2) + 0.5} ${WALL_TOP + r * bh}v${bh}`} stroke={line} strokeWidth="2" />
          ))}
          <path d={`M48 ${WALL_TOP + r * bh + 3}h${W - 96}`} stroke="#fff" strokeOpacity=".06" strokeWidth="2" />
        </g>
      ))}
    </g>
  );
  switch (id) {
    case 'B':
      return (
        <g>
          {bricks('#5a4a42', '#3e322c')}
          <rect x="48" y="84" width={W - 96} height="44" fill={P.wood} />
          {Array.from({ length: 18 }, (_, i) => (
            <rect key={i} x={54 + i * 48} y="90" width="36" height="30" fill={P.woodMd} stroke={P.woodDk} strokeWidth="2" />
          ))}
          <path d={`M48 84h${W - 96}`} stroke={P.woodLt} strokeWidth="4" />
        </g>
      );
    case 'T':
      return (
        <g>
          {bricks('#6a6274', '#4a4454')}
          <path d={`M48 ${WALL_TOP + 8}h${W - 96}`} stroke={P.gold} strokeWidth="3" opacity=".7" />
        </g>
      );
    case 'A':
      return (
        <g>
          <rect x="48" y={WALL_TOP} width={W - 96} height={h} fill="#4c2e50" />
          {Array.from({ length: 36 }, (_, i) => (
            <path key={i} d={`M${60 + i * 24} ${WALL_TOP}v${h - 30}`} stroke="#5c3a60" strokeWidth="8" />
          ))}
          {Array.from({ length: 36 }, (_, i) => (
            <rect key={i} x={58 + i * 24} y={WALL_TOP + 16 + (i % 2) * 18} width="4" height="4" fill={P.gold} opacity=".45" />
          ))}
          <rect x="48" y="98" width={W - 96} height="30" fill={P.wood} />
          <path d={`M48 98h${W - 96}`} stroke={P.woodLt} strokeWidth="4" />
        </g>
      );
    case 'R':
      return bricks('#4f4c58', '#34323c', 64, 29);
    case 'L':
      return (
        <g>
          {bricks('#3e4a48', '#2a3432')}
          {[[140, 70], [420, 104], [760, 60], [880, 110]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx={26 + i * 4} ry="10" fill={P.greenDk} opacity=".45" />
          ))}
          {/* copper pipe with valves */}
          <path d={`M48 62h${W - 96}`} stroke="#8a4a28" strokeWidth="8" />
          <path d={`M48 60h${W - 96}`} stroke="#c87a48" strokeWidth="2" />
          {[220, 560, 860].map((x) => (
            <g key={x}>
              <rect x={x - 6} y="54" width="12" height="16" fill="#8a4a28" stroke={P.o} strokeWidth="2" />
              <circle cx={x} cy="50" r="6" fill={P.red} stroke={P.o} strokeWidth="2" />
            </g>
          ))}
        </g>
      );
  }
}

function ArchedWindow({ x, moon = false }: { x: number; moon?: boolean }) {
  const y = 50;
  const w = 44;
  const h = 64;
  return (
    <g>
      <path d={`M${x - 4} ${y + h + 4}V${y + 18}q${w / 2 + 4} -30 ${w + 8} 0V${y + h + 4}z`} fill={P.stoneLt} stroke={P.o} strokeWidth="3" />
      <path d={`M${x} ${y + h}V${y + 20}q${w / 2} -24 ${w} 0V${y + h}z`} fill={P.night} />
      <path d={`M${x} ${y + h}V${y + 40}h${w}V${y + h}z`} fill={P.nightHi} opacity=".5" />
      {moon && <circle cx={x + w * 0.66} cy={y + 18} r="7" fill={P.moon} />}
      <rect x={x + 8} y={y + 30} width="2" height="2" fill="#fff" />
      <rect x={x + 30} y={y + 44} width="2" height="2" fill="#fff" />
      <path d={`M${x + w / 2} ${y + 2}v${h}M${x} ${y + 38}h${w}`} stroke={P.iron} strokeWidth="3" />
      <rect x={x - 8} y={y + h + 2} width={w + 16} height="7" fill={P.stoneHi} stroke={P.o} strokeWidth="2" />
    </g>
  );
}

function MoonBeam({ x }: { x: number }) {
  return (
    <path
      d={`M${x} ${WALL_BOTTOM}h44l70 220h-150z`}
      fill="#c8d8ff"
      opacity=".07"
    />
  );
}

function Banner({ x, color, dark, emblem }: { x: number; color: string; dark: string; emblem: 'crown' | 'swords' }) {
  const y = WALL_TOP + 2;
  return (
    <g>
      <rect x={x - 4} y={y} width="56" height="7" fill={P.woodMd} stroke={P.o} strokeWidth="2" />
      <path d={`M${x} ${y + 6}h48v84l-24 -14l-24 14z`} fill={color} stroke={P.o} strokeWidth="2.5" />
      <path d={`M${x + 40} ${y + 8}v74`} stroke={dark} strokeWidth="6" />
      <path d={`M${x + 4} ${y + 10}h40`} stroke={P.gold} strokeWidth="3" />
      {emblem === 'crown' ? (
        <path d={`M${x + 12} ${y + 50}v-16l6 8l6 -12l6 12l6 -8v16z`} fill={P.gold} stroke={P.o} strokeWidth="1.5" />
      ) : (
        <path d={`M${x + 12} ${y + 24}l24 28M${x + 36} ${y + 24}l-24 28`} stroke={P.steelHi} strokeWidth="4" />
      )}
    </g>
  );
}

function WallDecor({ id }: { id: RoomId }) {
  switch (id) {
    case 'B':
      return null;
    case 'T':
      return (
        <g>
          <Banner x={96} color={P.red} dark={P.redDk} emblem="crown" />
          <Banner x={816} color={P.red} dark={P.redDk} emblem="crown" />
          <ArchedWindow x={208} moon />
          <ArchedWindow x={706} />
        </g>
      );
    case 'A':
      return (
        <g>
          <ArchedWindow x={752} moon />
          {/* curtains */}
          <path d="M736 46h18v80q-10 -6 -18 0z" fill={P.red} stroke={P.o} strokeWidth="2" />
          <path d="M800 46h18v80q-8 -6 -18 0z" fill={P.red} stroke={P.o} strokeWidth="2" />
          <path d="M730 44h94" stroke={P.gold} strokeWidth="4" />
          {/* small wall clock */}
          <circle cx="656" cy="72" r="14" fill={P.paper} stroke={P.woodDk} strokeWidth="4" />
          <path d="M656 72v-8M656 72h6" stroke={P.o} strokeWidth="2" />
        </g>
      );
    case 'R':
      return (
        <g>
          <Banner x={528} color={P.red} dark={P.redDk} emblem="swords" />
          {/* crossed spears and a round shield */}
          <path d="M262 46l52 70M314 46l-52 70" stroke={P.woodLt} strokeWidth="4" />
          <path d="M258 42l6 10l-8 -2zM318 42l-6 10l8 -2z" fill={P.steelHi} stroke={P.o} strokeWidth="1" />
          <circle cx="288" cy="80" r="17" fill={P.redDk} stroke={P.o} strokeWidth="2.5" />
          <circle cx="288" cy="80" r="6" fill={P.gold} stroke={P.o} strokeWidth="1.5" />
          {/* arrow slit */}
          <rect x="840" y="52" width="10" height="56" fill={P.night} stroke={P.o} strokeWidth="3" />
          <rect x="834" y="76" width="22" height="8" fill={P.night} stroke={P.o} strokeWidth="2" />
          {/* hanging chains */}
          <path d="M60 40q10 12 0 24q10 12 0 24" fill="none" stroke={P.steelDk} strokeWidth="3" />
          <path d="M900 40q-10 12 0 24q-10 12 0 24" fill="none" stroke={P.steelDk} strokeWidth="3" />
        </g>
      );
    case 'L':
      return (
        <g>
          {/* chalk diagrams above the blue bench */}
          <g stroke="#e8f0ec" strokeOpacity=".45" strokeWidth="2" fill="none">
            <circle cx="160" cy="92" r="22" />
            <path d="M138 92h44M160 70v44M146 78l28 28" />
            <path d="M220 104h60M230 104v-20h12v20M262 84l10 20" />
          </g>
          {/* round window */}
          <circle cx="672" cy="88" r="26" fill={P.stoneLt} stroke={P.o} strokeWidth="3" />
          <circle cx="672" cy="88" r="20" fill={P.night} />
          <path d="M672 68v40M652 88h40" stroke={P.iron} strokeWidth="3" />
          <circle cx="680" cy="80" r="5" fill={P.moon} />
          {/* hanging herb bundles */}
          {[740, 790, 840].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 66v14`} stroke={P.paperDk} strokeWidth="2" />
              <path d={`M${x - 8} 80l8 30l8 -30z`} fill={[P.leaf, P.leafDk, P.purpleHi][i]} stroke={P.o} strokeWidth="1.5" />
              <rect x={x - 6} y="78" width="12" height="4" fill={P.red} />
            </g>
          ))}
        </g>
      );
  }
}

/* ---------- Floor decor ---------- */

function FloorDecor({ id }: { id: RoomId }) {
  switch (id) {
    case 'B':
      return (
        <g>
          <rect x="300" y="300" width="360" height="252" fill={P.greenDk} stroke={P.o} strokeWidth="3" />
          <rect x="314" y="314" width="332" height="224" fill="none" stroke={P.gold} strokeWidth="3" />
          <rect x="330" y="330" width="300" height="192" fill={P.green} opacity=".35" />
          <path d="M480 352l40 74l-40 74l-40 -74z" fill="none" stroke={P.gold} strokeWidth="2" opacity=".6" />
          {Array.from({ length: 22 }, (_, i) => (
            <path key={i} d={`M${306 + i * 16} 552v8M${306 + i * 16} 292v8`} stroke={P.paperDk} strokeWidth="3" />
          ))}
          {/* loose pages */}
          <rect x="250" y="260" width="18" height="14" fill={P.paper} transform="rotate(14 259 267)" />
          <rect x="700" y="470" width="18" height="14" fill={P.paper} transform="rotate(-10 709 477)" />
        </g>
      );
    case 'T':
      return (
        <g>
          <rect x="438" y="236" width="84" height="388" fill={P.red} stroke={P.o} strokeWidth="2" />
          <path d="M444 236v388M516 236v388" stroke={P.gold} strokeWidth="4" />
          <path d="M452 236v388M508 236v388" stroke={P.redDk} strokeWidth="3" />
          {[300, 380, 460, 540].map((y) => (
            <path key={y} d={`M480 ${y - 14}l14 14l-14 14l-14 -14z`} fill={P.gold} opacity=".7" />
          ))}
        </g>
      );
    case 'A':
      return (
        <g>
          <ellipse cx="500" cy="430" rx="150" ry="96" fill={P.purpleDk} stroke={P.o} strokeWidth="3" />
          <ellipse cx="500" cy="430" rx="128" ry="78" fill="none" stroke={P.gold} strokeWidth="3" />
          <ellipse cx="500" cy="430" rx="92" ry="54" fill={P.purple} opacity=".6" />
          <ellipse cx="500" cy="430" rx="50" ry="28" fill="none" stroke={P.purpleHi} strokeWidth="3" />
        </g>
      );
    case 'R':
      return (
        <g>
          <ellipse cx="480" cy="408" rx="160" ry="100" fill={P.blueDk} opacity=".35" />
          <ellipse cx="480" cy="408" rx="140" ry="86" fill="none" stroke={P.blueHi} strokeWidth="3" opacity=".55" />
          <ellipse cx="480" cy="408" rx="104" ry="62" fill="none" stroke={P.gold} strokeWidth="2" opacity=".55" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            const x = 480 + Math.cos(a) * 122;
            const y = 408 + Math.sin(a) * 74;
            return <path key={i} d={`M${x - 5} ${y}l5 -6l5 6l-5 6z`} fill={P.blueHi} opacity=".7" />;
          })}
          {/* straw and a dropped arrow */}
          <path d="M120 560l26 -4M128 568l22 2M700 300l18 6" stroke={P.gold} strokeWidth="2" opacity=".55" />
          <path d="M600 560l60 -14" stroke={P.woodLt} strokeWidth="3" />
          <path d="M660 546l-8 -4l2 8z" fill={P.steelHi} />
        </g>
      );
    case 'L':
      return (
        <g>
          {[[260, 330, 40], [700, 360, 30], [520, 560, 36], [180, 420, 22]].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx={r} ry={r! * 0.45} fill={i % 2 ? P.purple : P.green} opacity=".22" />
          ))}
          <circle cx="480" cy="460" r="150" fill="none" stroke="#e8f0ec" strokeOpacity=".16" strokeWidth="3" />
          <g fill="none" stroke="#e8f0ec" strokeOpacity=".12" strokeWidth="3">
            <path d="M480 318l124 214h-248z" />
            <rect x="406" y="388" width="148" height="148" />
            <circle cx="480" cy="462" r="62" />
          </g>
          {/* a few cracks, placed by hand so they don't repeat */}
          <path d="M180 520l10 12l-4 10l12 14M760 260l-8 12l6 10M640 600l14 -8l6 6" stroke="#1c2422" strokeWidth="2" fill="none" />
        </g>
      );
  }
}

/* ---------- Shell ---------- */

/** Floor, walls, windows and doorway of a room, drawn behind the furniture. */
export function RoomShell({ id }: { id: RoomId }) {
  const floor = FLOORS[id];
  return (
    <g>
      <defs>
        {floor.node}
        <linearGradient id="wall-cast" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".45" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="side-cast-l" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".35" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="side-cast-r" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".35" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="door-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={P.void} stopOpacity=".2" />
          <stop offset="1" stopColor={P.void} stopOpacity="1" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={P.void} />
      <rect x="48" y={WALL_BOTTOM} width={W - 96} height={H - 48 - WALL_BOTTOM} fill={`url(#${floor.pattern})`} />
      {/* doorway floor and its darkness */}
      <rect x={DOOR_X} y={H - 48} width={DOOR_W} height="48" fill={`url(#${floor.pattern})`} />
      <rect x={DOOR_X} y={H - 48} width={DOOR_W} height="48" fill="url(#door-dark)" />
      <FloorDecor id={id} />
      {id === 'T' && <MoonBeam x={208} />}
      {id === 'T' && <MoonBeam x={706} />}
      {id === 'A' && <MoonBeam x={752} />}
      {/* shadows cast by the walls */}
      <rect x="48" y={WALL_BOTTOM} width={W - 96} height="34" fill="url(#wall-cast)" />
      <rect x="48" y={WALL_BOTTOM} width="26" height={H - 48 - WALL_BOTTOM} fill="url(#side-cast-l)" />
      <rect x={W - 74} y={WALL_BOTTOM} width="26" height={H - 48 - WALL_BOTTOM} fill="url(#side-cast-r)" />
      {/* back wall */}
      <WallFace id={id} />
      <WallDecor id={id} />
      <rect x="48" y={WALL_BOTTOM - 8} width={W - 96} height="8" fill="#000" opacity=".35" />
      <path d={`M48 ${WALL_BOTTOM}h${W - 96}`} stroke={P.o} strokeWidth="3" />
      {/* wall tops (the thickness of the walls seen from above) */}
      <g fill={P.stoneDk} stroke={P.o} strokeWidth="3">
        <rect x="0" y="0" width={W} height={WALL_TOP} />
        <rect x="0" y={WALL_TOP} width="48" height={H - WALL_TOP} />
        <rect x={W - 48} y={WALL_TOP} width="48" height={H - WALL_TOP} />
        <rect x="48" y={H - 48} width={DOOR_X - 48} height="48" />
        <rect x={DOOR_X + DOOR_W} y={H - 48} width={W - 48 - DOOR_X - DOOR_W} height="48" />
      </g>
      <path
        d={`M48 ${WALL_TOP - 2}h${W - 96}M46 ${WALL_TOP}V${H - 50}M${W - 46} ${WALL_TOP}V${H - 50}M48 ${H - 50}H${DOOR_X - 2}M${DOOR_X + DOOR_W + 2} ${H - 50}H${W - 48}`}
        stroke={P.stoneMd}
        strokeWidth="4"
      />
      {Array.from({ length: 20 }, (_, i) => (
        <path key={i} d={`M${i * 48 + 24} 8v${WALL_TOP - 16}`} stroke={P.stone} strokeWidth="2" opacity=".5" />
      ))}
      {/* door frame and mat */}
      <rect x={DOOR_X - 10} y={H - 56} width="12" height="56" fill={P.woodMd} stroke={P.o} strokeWidth="3" />
      <rect x={DOOR_X + DOOR_W - 2} y={H - 56} width="12" height="56" fill={P.woodMd} stroke={P.o} strokeWidth="3" />
      <rect x={DOOR_X + 10} y={H - 84} width={DOOR_W - 20} height="30" fill={P.redDk} stroke={P.o} strokeWidth="2" />
      <path d={`M${DOOR_X + 16} ${H - 78}h${DOOR_W - 32}M${DOOR_X + 16} ${H - 60}h${DOOR_W - 32}`} stroke={P.gold} strokeWidth="2" opacity=".7" />
    </g>
  );
}
