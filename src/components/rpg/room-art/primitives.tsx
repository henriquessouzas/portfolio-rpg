import { P, hash } from './palette';

/**
 * A box seen from the 3/4 top-down camera: a lit top face and a darker front
 * face `d` pixels tall, outlined, with a highlight along the top edge.
 */
export function Block({
  x,
  y,
  w,
  h,
  d,
  top,
  front,
  sw = 3,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  d: number;
  top: string;
  front: string;
  sw?: number;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={front} stroke={P.o} strokeWidth={sw} />
      <rect x={x + sw / 2} y={y + sw / 2} width={w - sw} height={h - d - sw / 2} fill={top} />
      <path d={`M${x} ${y + h - d}h${w}`} stroke={P.o} strokeWidth="2" />
      <path d={`M${x + 4} ${y + 4}h${w - 8}`} stroke="#fff" strokeOpacity=".22" strokeWidth="2" />
    </g>
  );
}

export function Shadow({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#000" opacity=".3" />;
}

/** Candle standing on (x, y). The halo is drawn under the flame. */
export function Candle({ x, y, tall = 14 }: { x: number; y: number; tall?: number }) {
  return (
    <g>
      <circle cx={x} cy={y - tall - 4} r="16" fill={P.fireHi} opacity=".12" />
      <rect x={x - 3} y={y - tall} width="6" height={tall} fill={P.paper} stroke={P.o} strokeWidth="1.5" />
      <path d={`M${x} ${y - tall}v-3`} stroke={P.o} strokeWidth="1.5" />
      <ellipse cx={x} cy={y - tall - 6} rx="3" ry="5" fill={P.fireHi} className="candle-flame" />
      <ellipse cx={x} cy={y - tall - 5} rx="1.5" ry="2.5" fill="#fff" className="candle-flame" />
    </g>
  );
}

const BOOK_COLORS: [string, string][] = [
  [P.red, P.redDk],
  [P.blue, P.blueDk],
  [P.green, P.greenDk],
  [P.purple, P.purpleDk],
  [P.gold, P.goldDk],
  [P.teal, P.tealDk],
  [P.paperDk, P.woodLt],
];

/** A row of book spines of varied width, height and colour standing on y + h. */
export function BookRow({ x, y, w, h, seed }: { x: number; y: number; w: number; h: number; seed: number }) {
  const books = [];
  let cx = x;
  for (let i = 0; i < 40; i++) {
    const r = hash(seed * 97 + i);
    if (r % 17 === 0) {
      cx += 7;
      continue;
    }
    const bw = 8 + (r % 6);
    if (cx + bw > x + w) break;
    const bh = Math.round(h * (0.68 + ((r >>> 4) % 32) / 100));
    const [c, cd] = BOOK_COLORS[(r >>> 9) % BOOK_COLORS.length]!;
    const by = y + h - bh;
    books.push(
      <g key={i}>
        <rect x={cx} y={by} width={bw} height={bh} fill={c} stroke={P.o} strokeWidth="1.5" />
        <rect x={cx + bw - 3} y={by + 1} width="2" height={bh - 2} fill={cd} />
        <path d={`M${cx + 2} ${by + 2}v${bh - 4}`} stroke="#fff" strokeOpacity=".28" strokeWidth="1.5" />
        {r % 3 === 0 && (
          <path d={`M${cx + 1} ${by + 6}h${bw - 2}M${cx + 1} ${by + bh - 7}h${bw - 2}`} stroke={P.gold} strokeWidth="2" />
        )}
      </g>,
    );
    cx += bw + 1;
  }
  return <g>{books}</g>;
}

/** Glass bottle standing on (x, y): 0 round flask, 1 tall bottle, 2 vial. */
export function Bottle({ x, y, kind, color }: { x: number; y: number; kind: 0 | 1 | 2; color: string }) {
  if (kind === 0)
    return (
      <g>
        <rect x={x - 3} y={y - 26} width="6" height="9" fill={P.glass} stroke={P.o} strokeWidth="1.5" />
        <rect x={x - 3} y={y - 29} width="6" height="3" fill={P.woodLt} />
        <circle cx={x} cy={y - 9} r="9" fill={color} stroke={P.o} strokeWidth="1.5" />
        <path d={`M${x - 8} ${y - 11}h16`} stroke={P.glass} strokeOpacity=".6" strokeWidth="2" />
        <rect x={x - 5} y={y - 14} width="3" height="3" fill="#fff" opacity=".7" />
      </g>
    );
  if (kind === 1)
    return (
      <g>
        <rect x={x - 3} y={y - 30} width="6" height="8" fill={P.glass} stroke={P.o} strokeWidth="1.5" />
        <rect x={x - 3} y={y - 33} width="6" height="3" fill={P.woodLt} />
        <rect x={x - 6} y={y - 22} width="12" height="22" fill={color} stroke={P.o} strokeWidth="1.5" />
        <rect x={x - 5} y={y - 15} width="10" height="7" fill={P.paper} />
        <rect x={x - 4} y={y - 20} width="2" height="4" fill="#fff" opacity=".6" />
      </g>
    );
  return (
    <g>
      <rect x={x - 3} y={y - 19} width="6" height="3" fill={P.woodLt} />
      <rect x={x - 3} y={y - 16} width="6" height="16" fill={color} stroke={P.o} strokeWidth="1.5" />
      <rect x={x - 2} y={y - 14} width="1.5" height="5" fill="#fff" opacity=".6" />
    </g>
  );
}

/** Wooden crate with planks and a diagonal brace. */
export function Crate({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g>
      <Block x={x} y={y} w={s} h={s} d={Math.round(s * 0.32)} top={P.woodLt} front={P.woodMd} />
      <path
        d={`M${x + 4} ${y + s * 0.34}h${s - 8}M${x + 4} ${y + s * 0.84}h${s - 8}`}
        stroke={P.wood}
        strokeWidth="2"
      />
      <path d={`M${x + 6} ${y + s * 0.72}L${x + s - 6} ${y + s - 4}`} stroke={P.wood} strokeWidth="4" />
      <rect x={x + 3} y={y + s * 0.68} width="4" height="4" fill={P.steel} />
      <rect x={x + s - 7} y={y + s * 0.68} width="4" height="4" fill={P.steel} />
    </g>
  );
}

/** Barrel seen from above-front: lid ellipse, staves and two iron hoops. */
export function Barrel({ cx, y, r }: { cx: number; y: number; r: number }) {
  const h = r * 2.1;
  return (
    <g>
      <rect x={cx - r} y={y + r * 0.45} width={r * 2} height={h - r * 0.45} fill={P.woodMd} stroke={P.o} strokeWidth="3" />
      <path d={`M${cx - r * 0.4} ${y + r}v${h - r}M${cx + r * 0.4} ${y + r}v${h - r}`} stroke={P.wood} strokeWidth="2" />
      <path d={`M${cx - r} ${y + r * 1.1}h${r * 2}M${cx - r} ${y + h - 8}h${r * 2}`} stroke={P.steelDk} strokeWidth="5" />
      <ellipse cx={cx} cy={y + r * 0.45} rx={r} ry={r * 0.45} fill={P.woodLt} stroke={P.o} strokeWidth="3" />
      <ellipse cx={cx} cy={y + r * 0.45} rx={r * 0.7} ry={r * 0.28} fill="none" stroke={P.wood} strokeWidth="2" />
    </g>
  );
}
