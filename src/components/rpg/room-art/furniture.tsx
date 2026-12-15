import type { ReactNode } from 'react';
import type { Fixture } from '@/lib/room-layouts';
import { P } from './palette';
import { Barrel, Block, BookRow, Bottle, Candle, Crate, Shadow } from './primitives';

type Size = { w: number; h: number };

/* ---------- Library ---------- */

/** Tall bookcase against the back wall; it rises above its tile footprint. */
function Bookcase({ w, h, seed }: Size & { seed: number }) {
  const top = -44;
  const base = h - 24;
  const rowH = (base - (top + 10)) / 3;
  return (
    <g>
      <Shadow cx={w / 2} cy={h + 2} rx={w * 0.5} ry={8} />
      <rect x="0" y={top} width={w} height={h - top} fill={P.woodDk} stroke={P.o} strokeWidth="3" />
      {[0, 1, 2].map((row) => {
        const ry = top + 10 + row * rowH;
        return (
          <g key={row}>
            <rect x="10" y={ry} width={w - 20} height={rowH - 8} fill="#22130d" />
            <rect x="10" y={ry} width={w - 20} height="6" fill="#000" opacity=".35" />
            <BookRow x={13} y={ry + 6} w={w - 26} h={rowH - 14} seed={seed * 3 + row} />
            <rect x="6" y={ry + rowH - 8} width={w - 12} height="8" fill={P.woodMd} stroke={P.o} strokeWidth="2" />
            <path d={`M8 ${ry + rowH - 6}h${w - 16}`} stroke={P.woodHi} strokeWidth="1.5" opacity=".7" />
          </g>
        );
      })}
      {/* side posts */}
      <rect x="0" y={top} width="10" height={h - top} fill={P.wood} stroke={P.o} strokeWidth="3" />
      <rect x={w - 10} y={top} width="10" height={h - top} fill={P.wood} stroke={P.o} strokeWidth="3" />
      <path d={`M3 ${top + 4}v${h - top - 8}`} stroke={P.woodLt} strokeWidth="2" />
      {/* cabinet base with doors */}
      <Block x={0} y={base} w={w} h={24} d={20} top={P.woodMd} front={P.wood} />
      <path d={`M${w / 2} ${base + 6}v16`} stroke={P.o} strokeWidth="2" />
      <rect x={w / 2 - 8} y={base + 12} width="4" height="4" fill={P.gold} />
      <rect x={w / 2 + 4} y={base + 12} width="4" height="4" fill={P.gold} />
      {/* crown moulding with a brass plaque */}
      <rect x="-5" y={top - 10} width={w + 10} height="14" fill={P.woodMd} stroke={P.o} strokeWidth="3" />
      <path d={`M-2 ${top - 7}h${w + 4}`} stroke={P.woodHi} strokeWidth="2" />
      <rect x={w / 2 - 24} y={top - 8} width="48" height="10" fill={P.gold} stroke={P.o} strokeWidth="2" />
      <path d={`M${w / 2 - 16} ${top - 3}h32`} stroke={P.goldDk} strokeWidth="2" />
    </g>
  );
}

/** Reading table with an open book, a candle, ink and a chair. */
function ReadingTable({ w, h }: Size) {
  const ty = h * 0.12;
  const th = h * 0.56;
  return (
    <g>
      <Shadow cx={w / 2} cy={h * 0.78} rx={w * 0.48} ry={10} />
      <rect x="14" y={ty + th - 4} width="9" height={h * 0.24} fill={P.woodDk} stroke={P.o} strokeWidth="2" />
      <rect x={w - 23} y={ty + th - 4} width="9" height={h * 0.24} fill={P.woodDk} stroke={P.o} strokeWidth="2" />
      <Block x={6} y={ty} w={w - 12} h={th} d={12} top={P.woodLt} front={P.wood} />
      <path d={`M14 ${ty + 14}h${w - 28}M14 ${ty + 26}h${w - 28}`} stroke={P.woodMd} strokeWidth="1.5" opacity=".7" />
      {/* open book */}
      <g transform={`translate(${w / 2 - 30} ${ty + 6})`}>
        <path d="M0 4h29v24H0zM31 4h29v24H31z" fill={P.paper} stroke={P.o} strokeWidth="2" />
        <path d="M30 2v28" stroke={P.redDk} strokeWidth="3" />
        <path d="M5 10h19M5 15h19M5 20h14M36 10h19M36 15h19M36 20h12" stroke={P.paperDk} strokeWidth="2" />
      </g>
      <Candle x={22} y={ty + 30} />
      {/* ink pot and quill */}
      <rect x={w - 34} y={ty + 20} width="10" height="10" fill={P.iron} stroke={P.o} strokeWidth="1.5" />
      <path d={`M${w - 29} ${ty + 20}l10 -18`} stroke={P.paper} strokeWidth="3" />
      <path d={`M${w - 27} ${ty + 14}l8 -12`} stroke="#fff" strokeWidth="1" opacity=".6" />
      {/* chair seen from behind */}
      <rect x={w / 2 - 22} y={h * 0.74} width="44" height="22" fill={P.woodMd} stroke={P.o} strokeWidth="2.5" />
      <path d={`M${w / 2 - 12} ${h * 0.74 + 3}v16M${w / 2} ${h * 0.74 + 3}v16M${w / 2 + 12} ${h * 0.74 + 3}v16`} stroke={P.wood} strokeWidth="3" />
      <path d={`M${w / 2 - 19} ${h * 0.74 + 3}h38`} stroke={P.woodHi} strokeWidth="2" />
    </g>
  );
}

/* ---------- Throne room ---------- */

function Throne({ w, h }: Size) {
  const cx = w / 2;
  return (
    <g>
      {/* two-step dais */}
      <Block x={0} y={h * 0.6} w={w} h={h * 0.4} d={16} top={P.stoneLt} front={P.stone} />
      <path d={`M2 ${h - 16}h${w - 4}`} stroke={P.gold} strokeWidth="3" />
      <Block x={w * 0.14} y={h * 0.4} w={w * 0.72} h={h * 0.3} d={13} top={P.stoneHi} front={P.stoneMd} />
      <path d={`M${w * 0.14 + 2} ${h * 0.7 - 13}h${w * 0.72 - 4}`} stroke={P.gold} strokeWidth="2.5" />
      {/* carpet climbing the steps */}
      <rect x={cx - 26} y={h * 0.46} width="52" height={h * 0.54} fill={P.red} />
      <path d={`M${cx - 24} ${h * 0.46}v${h * 0.54}M${cx + 24} ${h * 0.46}v${h * 0.54}`} stroke={P.gold} strokeWidth="3" />
      <path d={`M${cx - 26} ${h * 0.7 - 13}h52M${cx - 26} ${h - 16}h52`} stroke={P.redDk} strokeWidth="5" />
      {/* tall back */}
      <path
        d={`M${cx - 40} ${h * 0.5}V${-30}l12 -14l12 8l16 -22l16 22l12 -8l12 14V${h * 0.5}z`}
        fill={P.gold}
        stroke={P.o}
        strokeWidth="3"
      />
      <path d={`M${cx - 30} ${h * 0.46}V${-22}h60V${h * 0.46}z`} fill={P.red} stroke={P.goldDk} strokeWidth="2" />
      <path d={`M${cx - 24} ${-16}v${h * 0.4}`} stroke={P.redHi} strokeWidth="3" opacity=".7" />
      <path d={`M${cx - 6} 6h12v12h-12z`} fill={P.gold} transform={`rotate(45 ${cx} 12)`} stroke={P.o} strokeWidth="1.5" />
      {/* crown finial */}
      <path d={`M${cx - 12} ${-46}l4 -10l4 6l4 -10l4 10l4 -6l4 10z`} fill={P.goldHi} stroke={P.o} strokeWidth="2" />
      {/* seat and armrests */}
      <Block x={cx - 36} y={h * 0.32} w={72} h={30} d={12} top={P.redHi} front={P.redDk} />
      <Block x={cx - 50} y={h * 0.18} w={16} h={h * 0.34} d={10} top={P.goldHi} front={P.goldDk} />
      <Block x={cx + 34} y={h * 0.18} w={16} h={h * 0.34} d={10} top={P.goldHi} front={P.goldDk} />
      {/* candelabras on each side */}
      {[10, w - 10].map((x) => (
        <g key={x}>
          <rect x={x - 3} y={h * 0.08} width="6" height={h * 0.56} fill={P.goldDk} stroke={P.o} strokeWidth="2" />
          <path d={`M${x - 12} ${h * 0.08}h24`} stroke={P.gold} strokeWidth="4" />
          <Candle x={x - 9} y={h * 0.08} tall={10} />
          <Candle x={x + 9} y={h * 0.08} tall={10} />
        </g>
      ))}
    </g>
  );
}

function WritingDesk({ w, h }: Size) {
  const ty = h * 0.1;
  const th = h * 0.7;
  return (
    <g>
      <Shadow cx={w / 2} cy={h * 0.86} rx={w * 0.48} ry={10} />
      <Block x={4} y={ty} w={w - 8} h={th} d={26} top={P.woodLt} front={P.wood} />
      {/* drawers */}
      {[0.12, 0.56].map((px) => (
        <g key={px}>
          <rect x={w * px} y={ty + th - 21} width={w * 0.32} height="16" fill={P.woodMd} stroke={P.o} strokeWidth="2" />
          <rect x={w * px + w * 0.16 - 3} y={ty + th - 15} width="6" height="4" fill={P.gold} />
        </g>
      ))}
      {/* unrolled scroll */}
      <rect x={w * 0.22} y={ty + 8} width={w * 0.46} height="26" fill={P.paper} stroke={P.o} strokeWidth="2" />
      <rect x={w * 0.2} y={ty + 5} width="8" height="32" fill={P.paperDk} stroke={P.o} strokeWidth="2" />
      <rect x={w * 0.68 - 2} y={ty + 5} width="8" height="32" fill={P.paperDk} stroke={P.o} strokeWidth="2" />
      <path d={`M${w * 0.27} ${ty + 15}h${w * 0.36}M${w * 0.27} ${ty + 21}h${w * 0.3}M${w * 0.27} ${ty + 27}h${w * 0.34}`} stroke={P.woodLt} strokeWidth="2" />
      {/* stacked books */}
      <rect x={w * 0.76} y={ty + 22} width="26" height="8" fill={P.blue} stroke={P.o} strokeWidth="1.5" />
      <rect x={w * 0.77} y={ty + 14} width="24" height="8" fill={P.green} stroke={P.o} strokeWidth="1.5" />
      <rect x={w * 0.75} y={ty + 6} width="26" height="8" fill={P.red} stroke={P.o} strokeWidth="1.5" />
      <Candle x={18} y={ty + 30} />
      <path d={`M${w * 0.62} ${ty + 30}l14 -22`} stroke={P.paper} strokeWidth="3" />
    </g>
  );
}

function TrophyCase({ w, h }: Size) {
  return (
    <g>
      <Shadow cx={w / 2} cy={h - 2} rx={w * 0.5} ry={8} />
      <rect x="4" y="-6" width={w - 8} height={h - 4} fill={P.woodDk} stroke={P.o} strokeWidth="3" />
      <rect x="14" y="4" width={w - 28} height={h - 40} fill="#241612" />
      {/* shelf */}
      <rect x="14" y={h * 0.5} width={w - 28} height="6" fill={P.woodMd} />
      {/* big cup on the top shelf */}
      <g transform={`translate(${w / 2} ${h * 0.5})`}>
        <path d="M-10 0h20v-6h-6v-8h-8v8h-6z" fill={P.goldDk} stroke={P.o} strokeWidth="2" />
        <path d="M-20 -46h40v8q0 22 -20 24q-20 -2 -20 -24z" fill={P.gold} stroke={P.o} strokeWidth="2.5" />
        <path d="M-20 -40h-8v10q0 8 8 8M20 -40h8v10q0 8 -8 8" fill="none" stroke={P.gold} strokeWidth="4" />
        <path d="M-14 -42v14" stroke={P.goldHi} strokeWidth="3" />
        <path d="M-5 -34h10v6h-10z" fill={P.goldHi} />
      </g>
      {/* medals and a certificate on the bottom shelf */}
      {[0.28, 0.46].map((px, i) => (
        <g key={px}>
          <path d={`M${w * px - 5} ${h * 0.56}l5 12l5 -12`} fill={i ? P.blue : P.red} stroke={P.o} strokeWidth="1.5" />
          <circle cx={w * px} cy={h * 0.56 + 17} r="7" fill={i ? P.steelHi : P.gold} stroke={P.o} strokeWidth="1.5" />
        </g>
      ))}
      <rect x={w * 0.58} y={h * 0.58} width="34" height="24" fill={P.paper} stroke={P.goldDk} strokeWidth="3" />
      <path d={`M${w * 0.58 + 6} ${h * 0.58 + 8}h22M${w * 0.58 + 6} ${h * 0.58 + 14}h16`} stroke={P.paperDk} strokeWidth="2" />
      <circle cx={w * 0.58 + 26} cy={h * 0.58 + 19} r="3" fill={P.red} />
      {/* glass and reflections */}
      <rect x="14" y="4" width={w - 28} height={h - 40} fill={P.glass} opacity=".12" />
      <path d={`M22 ${h * 0.4}l30 -36M30 ${h * 0.46}l14 -18M${w - 50} ${h - 44}l28 -34`} stroke="#fff" strokeWidth="3" opacity=".25" />
      <path d={`M${w / 2} 4v${h - 40}`} stroke={P.woodDk} strokeWidth="3" />
      {/* base and crown */}
      <Block x={0} y={h - 36} w={w} h={30} d={22} top={P.woodMd} front={P.wood} />
      <rect x="-2" y="-12" width={w + 4} height="10" fill={P.woodMd} stroke={P.o} strokeWidth="3" />
      <path d={`M2 -9h${w - 4}`} stroke={P.woodHi} strokeWidth="2" />
    </g>
  );
}

function MailDesk({ w, h }: Size) {
  const ty = h * 0.22;
  return (
    <g>
      <Shadow cx={w / 2} cy={h * 0.88} rx={w * 0.48} ry={10} />
      <Block x={6} y={ty} w={w - 12} h={h * 0.6} d={22} top={P.woodLt} front={P.wood} />
      {/* pigeonhole cubby along the back edge */}
      <rect x={w * 0.5} y={ty - 34} width={w * 0.42} height="40" fill={P.woodMd} stroke={P.o} strokeWidth="2.5" />
      {[0, 1, 2].map((c) =>
        [0, 1].map((r) => (
          <g key={`${c}${r}`}>
            <rect x={w * 0.5 + 5 + c * ((w * 0.42 - 10) / 3)} y={ty - 30 + r * 17} width={(w * 0.42 - 16) / 3} height="13" fill="#24140e" />
            {(c + r) % 2 === 0 && (
              <rect x={w * 0.5 + 8 + c * ((w * 0.42 - 10) / 3)} y={ty - 26 + r * 17} width={(w * 0.42 - 28) / 3} height="8" fill={P.paper} />
            )}
          </g>
        )),
      )}
      {/* letters with a wax seal */}
      <g transform={`translate(${w * 0.12} ${ty + 6}) rotate(-8)`}>
        <rect width="40" height="26" fill={P.paperDk} stroke={P.o} strokeWidth="2" />
      </g>
      <g transform={`translate(${w * 0.18} ${ty + 10}) rotate(5)`}>
        <rect width="40" height="26" fill={P.paper} stroke={P.o} strokeWidth="2" />
        <path d="M0 0l20 14l20 -14" fill="none" stroke={P.paperDk} strokeWidth="2" />
        <circle cx="20" cy="15" r="5" fill={P.red} stroke={P.redDk} strokeWidth="1.5" />
      </g>
      {/* a small dove resting on the cubby */}
      <g transform={`translate(${w * 0.62} ${ty - 34})`}>
        <ellipse cx="0" cy="-6" rx="10" ry="7" fill={P.paper} stroke={P.o} strokeWidth="1.5" />
        <circle cx="8" cy="-12" r="5" fill={P.paper} stroke={P.o} strokeWidth="1.5" />
        <path d="M13 -12h4" stroke={P.gold} strokeWidth="2" />
        <rect x="8" y="-14" width="2" height="2" fill={P.o} />
        <path d="M-10 -6l-6 -3" stroke={P.paperDk} strokeWidth="3" />
      </g>
    </g>
  );
}

/* ---------- Chambers ---------- */

function Bed({ w, h }: Size) {
  return (
    <g>
      <Shadow cx={w / 2} cy={h - 6} rx={w * 0.5} ry={12} />
      {/* headboard with carved arch */}
      <path d={`M10 40V-6q${(w - 20) / 2} -40 ${w - 20} 0V40z`} fill={P.woodMd} stroke={P.o} strokeWidth="3" />
      <path d={`M24 34V2q${(w - 48) / 2} -28 ${w - 48} 0V34z`} fill={P.wood} stroke={P.woodDk} strokeWidth="2" />
      <circle cx="10" cy="-8" r="7" fill={P.gold} stroke={P.o} strokeWidth="2" />
      <circle cx={w - 10} cy="-8" r="7" fill={P.gold} stroke={P.o} strokeWidth="2" />
      {/* frame and mattress */}
      <Block x={12} y={26} w={w - 24} h={h - 46} d={26} top={P.paper} front={P.woodMd} />
      {/* pillows */}
      {[0, 1].map((i) => {
        const pw = (w - 64) / 2;
        const px = 24 + i * (pw + 16);
        return (
          <g key={i}>
            <rect x={px} y="38" width={pw} height="40" fill={P.paper} stroke={P.o} strokeWidth="2.5" />
            <rect x={px + 4} y="66" width={pw - 8} height="8" fill={P.paperDk} />
            <path d={`M${px + 6} 44h${pw - 12}`} stroke="#fff" strokeWidth="3" />
          </g>
        );
      })}
      {/* blanket with folded sheet and gold trim */}
      <rect x="15" y="96" width={w - 30} height={h - 142} fill={P.purple} />
      <rect x="15" y="96" width={w - 30} height="16" fill={P.paper} />
      <path d={`M15 112h${w - 30}`} stroke={P.gold} strokeWidth="4" />
      {Array.from({ length: Math.floor((w - 60) / 40) }, (_, i) => (
        <path
          key={i}
          d={`M${44 + i * 40} ${140}l10 10l-10 10l-10 -10z`}
          fill={P.purpleHi}
          opacity=".55"
        />
      ))}
      <path d={`M24 124v${h - 180}`} stroke={P.purpleHi} strokeWidth="3" opacity=".6" />
      <rect x="12" y={h - 46} width={w - 24} height="26" fill={P.purpleDk} stroke={P.o} strokeWidth="3" />
      <path d={`M14 ${h - 40}h${w - 28}`} stroke={P.gold} strokeWidth="3" />
      {/* footboard posts */}
      <rect x="6" y={h - 56} width="14" height="42" fill={P.woodMd} stroke={P.o} strokeWidth="3" />
      <rect x={w - 20} y={h - 56} width="14" height="42" fill={P.woodMd} stroke={P.o} strokeWidth="3" />
      <rect x="6" y={h - 62} width="14" height="8" fill={P.gold} stroke={P.o} strokeWidth="2" />
      <rect x={w - 20} y={h - 62} width="14" height="8" fill={P.gold} stroke={P.o} strokeWidth="2" />
    </g>
  );
}

function WorkDesk({ w, h }: Size) {
  const ty = h * 0.12;
  const th = h * 0.62;
  return (
    <g>
      <Shadow cx={w / 2} cy={h * 0.82} rx={w * 0.48} ry={10} />
      <rect x="12" y={ty + th - 4} width="10" height={h * 0.2} fill={P.woodDk} stroke={P.o} strokeWidth="2" />
      <rect x={w - 22} y={ty + th - 4} width="10" height={h * 0.2} fill={P.woodDk} stroke={P.o} strokeWidth="2" />
      <Block x={4} y={ty} w={w - 8} h={th} d={14} top={P.woodLt} front={P.wood} />
      {/* retro monitor showing code */}
      <g transform={`translate(${w * 0.36} ${ty - 34})`}>
        <rect x="-4" y="0" width="76" height="56" fill={P.paperDk} stroke={P.o} strokeWidth="3" />
        <rect x="4" y="6" width="60" height="40" fill={P.night} stroke={P.o} strokeWidth="2" />
        <rect x="4" y="6" width="60" height="40" fill={P.blueHi} opacity=".12" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={`M${10 + (i % 2) * 6} ${13 + i * 7}h${[30, 22, 36, 18, 26][i]}`}
            stroke={[P.greenHi, P.blueHi, P.gold, P.redHi, P.greenHi][i]}
            strokeWidth="3"
          />
        ))}
        <rect x="26" y="56" width="16" height="8" fill={P.paperDk} stroke={P.o} strokeWidth="2" />
        <circle cx="62" cy="50" r="2" fill={P.greenHi} />
      </g>
      <rect x={w * 0.34} y={ty + 34} width="74" height="12" fill={P.steelDk} stroke={P.o} strokeWidth="2" />
      <path d={`M${w * 0.34 + 5} ${ty + 40}h64`} stroke={P.steel} strokeWidth="3" strokeDasharray="4 2" />
      {/* mug with steam, notebook and a desk lamp */}
      <rect x={w * 0.74} y={ty + 20} width="14" height="16" fill={P.red} stroke={P.o} strokeWidth="2" />
      <path d={`M${w * 0.74 + 14} ${ty + 24}h5v8h-5`} fill="none" stroke={P.o} strokeWidth="2" />
      <path d={`M${w * 0.74 + 4} ${ty + 16}q-4 -6 0 -12M${w * 0.74 + 10} ${ty + 16}q4 -6 0 -12`} stroke="#fff" strokeWidth="2" fill="none" opacity=".45" className="alchemy-steam" />
      <rect x={w * 0.84} y={ty + 18} width="26" height="20" fill={P.green} stroke={P.o} strokeWidth="2" />
      <path d={`M${w * 0.84 + 4} ${ty + 18}v20`} stroke={P.greenDk} strokeWidth="2" />
      <g transform={`translate(${w * 0.12} ${ty + 34})`}>
        <rect x="-10" y="-4" width="20" height="6" fill={P.iron} />
        <path d="M0 -4l8 -26l14 6" fill="none" stroke={P.iron} strokeWidth="4" />
        <path d="M16 -28l14 6l-6 10z" fill={P.gold} stroke={P.o} strokeWidth="2" />
        <path d="M24 -14l16 30h-40z" fill={P.fireHi} opacity=".1" />
      </g>
      {/* chair */}
      <rect x={w / 2 - 24} y={h * 0.78} width="48" height="20" fill={P.blueDk} stroke={P.o} strokeWidth="2.5" />
      <path d={`M${w / 2 - 20} ${h * 0.78 + 4}h40`} stroke={P.blue} strokeWidth="3" />
    </g>
  );
}

function Poster({ w, h }: Size) {
  const fw = w - 16;
  const fh = h * 0.72;
  return (
    <g transform="translate(8 6)">
      <path d={`M${fw / 2} -2l-${fw / 2 - 8} 12M${fw / 2} -2l${fw / 2 - 8} 12`} stroke={P.woodDk} strokeWidth="2" />
      <circle cx={fw / 2} cy="-2" r="3" fill={P.steel} />
      <rect x="0" y="8" width={fw} height={fh} fill={P.gold} stroke={P.o} strokeWidth="3" />
      <rect x="6" y="14" width={fw - 12} height={fh - 12} fill={P.night} />
      <rect x="6" y={14 + (fh - 12) * 0.35} width={fw - 12} height={(fh - 12) * 0.3} fill={P.purple} />
      <circle cx={fw * 0.68} cy={14 + (fh - 12) * 0.3} r="7" fill={P.fireHi} />
      <path
        d={`M6 ${fh + 2}l${fw * 0.22} -${fh * 0.42}l${fw * 0.16} ${fh * 0.2}l${fw * 0.2} -${fh * 0.34}l${fw * 0.34} ${fh * 0.56}z`}
        fill={P.stoneMd}
      />
      <path d={`M${6 + fw * 0.22} ${fh + 2 - fh * 0.42}l-5 8h10z`} fill={P.paper} />
      <rect x="6" y={fh - 6} width={fw - 12} height="8" fill={P.leafDk} />
      <path d={`M3 11h${fw - 6}`} stroke={P.goldHi} strokeWidth="2" />
    </g>
  );
}

function Chest({ w, h }: Size) {
  const x = w * 0.16;
  const cw = w * 0.68;
  const y = h * 0.22;
  return (
    <g>
      <Shadow cx={w / 2} cy={h * 0.88} rx={w * 0.46} ry={10} />
      {/* spilled coins and a gem */}
      {[
        [0.1, 0.8],
        [0.16, 0.9],
        [0.86, 0.84],
        [0.92, 0.74],
        [0.78, 0.94],
      ].map(([px, py], i) => (
        <ellipse key={i} cx={w * px!} cy={h * py!} rx="6" ry="4" fill={P.gold} stroke={P.goldDk} strokeWidth="1.5" />
      ))}
      <path d={`M${w * 0.06} ${h * 0.64}l6 -6l6 6l-6 8z`} fill={P.blueHi} stroke={P.o} strokeWidth="1.5" />
      <Block x={x} y={y + 22} w={cw} h={h * 0.56} d={30} top={P.woodLt} front={P.woodMd} />
      {/* rounded lid */}
      <path d={`M${x} ${y + 30}v-14q${cw / 2} -26 ${cw} 0v14z`} fill={P.woodMd} stroke={P.o} strokeWidth="3" />
      <path d={`M${x + 6} ${y + 10}q${cw / 2 - 6} -18 ${cw - 12} 0`} fill="none" stroke={P.woodHi} strokeWidth="2" />
      {/* iron bands and gold lock */}
      {[0.18, 0.82].map((px) => (
        <path key={px} d={`M${x + cw * px} ${y + 2}v${h * 0.56 + 18}`} stroke={P.steelDk} strokeWidth="7" />
      ))}
      <rect x={w / 2 - 9} y={y + 24} width="18" height="20" fill={P.gold} stroke={P.o} strokeWidth="2" />
      <rect x={w / 2 - 2} y={y + 32} width="4" height="7" fill={P.o} />
      <path d={`M${x + 4} ${y + 2}q${cw / 2 - 4} -10 ${cw - 8} 0`} fill="none" stroke={P.goldHi} strokeWidth="3" opacity=".5" />
    </g>
  );
}

/* ---------- Arsenal ---------- */

function Rack({ w, h, children }: Size & { children: ReactNode }) {
  return (
    <g>
      <Shadow cx={w / 2} cy={h - 4} rx={w * 0.5} ry={9} />
      <rect x="6" y="-14" width="12" height={h - 10} fill={P.woodMd} stroke={P.o} strokeWidth="3" />
      <rect x={w - 18} y="-14" width="12" height={h - 10} fill={P.woodMd} stroke={P.o} strokeWidth="3" />
      <rect x="2" y="-4" width={w - 4} height="12" fill={P.wood} stroke={P.o} strokeWidth="3" />
      <path d={`M6 -1h${w - 12}`} stroke={P.woodHi} strokeWidth="2" />
      <rect x="2" y={h * 0.58} width={w - 4} height="10" fill={P.wood} stroke={P.o} strokeWidth="3" />
      {children}
      <Block x={0} y={h - 28} w={w} h={22} d={12} top={P.woodLt} front={P.wood} />
      {[0.25, 0.5, 0.75].map((px) => (
        <rect key={px} x={w * px - 3} y="0" width="6" height="6" fill={P.steel} stroke={P.o} strokeWidth="1" />
      ))}
    </g>
  );
}

function Sword({ x, y, len, guard = P.gold, grip = P.redDk }: { x: number; y: number; len: number; guard?: string; grip?: string }) {
  return (
    <g>
      <path d={`M${x - 4} ${y + 18}h8v${len}l-4 8l-4 -8z`} fill={P.steel} stroke={P.o} strokeWidth="2" />
      <path d={`M${x - 1} ${y + 20}v${len}`} stroke={P.steelHi} strokeWidth="2" />
      <rect x={x - 12} y={y + 12} width="24" height="6" fill={guard} stroke={P.o} strokeWidth="2" />
      <rect x={x - 3} y={y} width="6" height="12" fill={grip} stroke={P.o} strokeWidth="1.5" />
      <circle cx={x} cy={y - 2} r="4" fill={guard} stroke={P.o} strokeWidth="1.5" />
    </g>
  );
}

function WeaponRack(s: Size) {
  const { w, h } = s;
  return (
    <Rack {...s}>
      <Sword x={w * 0.28} y={6} len={h * 0.52} />
      <Sword x={w * 0.72} y={10} len={h * 0.46} guard={P.steelHi} grip={P.woodDk} />
      {/* axe in the middle */}
      <path d={`M${w / 2} 0v${h * 0.7}`} stroke={P.woodMd} strokeWidth="6" />
      <path d={`M${w / 2} 0v${h * 0.7}`} stroke={P.o} strokeWidth="1" opacity=".5" />
      <path d={`M${w / 2 + 2} 8q22 -4 24 20q-2 22 -24 18z`} fill={P.steel} stroke={P.o} strokeWidth="2" />
      <path d={`M${w / 2 + 20} 12q4 14 0 30`} fill="none" stroke={P.steelHi} strokeWidth="2" />
      <path d={`M${w / 2 - 2} 12q-12 4 -12 14q0 10 12 14z`} fill={P.steelDk} stroke={P.o} strokeWidth="2" />
    </Rack>
  );
}

function BowRack(s: Size) {
  const { w, h } = s;
  return (
    <Rack {...s}>
      {[0.26, 0.48].map((px, i) => (
        <g key={px}>
          <path d={`M${w * px} -2q${18 + i * 4} ${h * 0.36} 0 ${h * 0.72}`} fill="none" stroke={P.woodLt} strokeWidth="6" />
          <path d={`M${w * px} -2q${18 + i * 4} ${h * 0.36} 0 ${h * 0.72}`} fill="none" stroke={P.o} strokeWidth="1.5" opacity=".6" />
          <path d={`M${w * px} -2v${h * 0.72}`} stroke={P.paper} strokeWidth="1.5" />
          <rect x={w * px + 6 + i * 2} y={h * 0.32} width="6" height="10" fill={P.redDk} />
        </g>
      ))}
      {/* quiver */}
      <g transform={`translate(${w * 0.76} ${h * 0.12}) rotate(10)`}>
        {[-6, 0, 6].map((dx) => (
          <g key={dx}>
            <path d={`M${dx} 0v-14`} stroke={P.woodLt} strokeWidth="2" />
            <path d={`M${dx - 4} -14l4 -6l4 6z`} fill={P.red} stroke={P.o} strokeWidth="1" />
          </g>
        ))}
        <rect x="-11" y="-2" width="22" height={h * 0.5} fill={P.woodDk} stroke={P.o} strokeWidth="2.5" />
        <path d={`M-11 6h22M-11 ${h * 0.4}h22`} stroke={P.gold} strokeWidth="3" />
      </g>
    </Rack>
  );
}

function ShieldRack(s: Size) {
  const { w, h } = s;
  return (
    <Rack {...s}>
      {/* round wooden shield */}
      <circle cx={w * 0.3} cy={h * 0.3} r={h * 0.2} fill={P.woodMd} stroke={P.o} strokeWidth="3" />
      <circle cx={w * 0.3} cy={h * 0.3} r={h * 0.2 - 5} fill="none" stroke={P.steel} strokeWidth="4" />
      <path d={`M${w * 0.3} ${h * 0.12}v${h * 0.36}M${w * 0.12} ${h * 0.3}h${h * 0.36}`} stroke={P.wood} strokeWidth="2" />
      <circle cx={w * 0.3} cy={h * 0.3} r="7" fill={P.steelHi} stroke={P.o} strokeWidth="2" />
      {/* kite shield */}
      <path
        d={`M${w * 0.58} ${h * 0.04}h${w * 0.3}v${h * 0.26}q0 ${h * 0.2} -${w * 0.15} ${h * 0.3}q-${w * 0.15} -${h * 0.1} -${w * 0.15} -${h * 0.3}z`}
        fill={P.blue}
        stroke={P.o}
        strokeWidth="3"
      />
      <path d={`M${w * 0.73} ${h * 0.08}v${h * 0.46}M${w * 0.61} ${h * 0.22}h${w * 0.24}`} stroke={P.gold} strokeWidth="5" />
      <path d={`M${w * 0.61} ${h * 0.08}v${h * 0.2}`} stroke={P.blueHi} strokeWidth="2" />
    </Rack>
  );
}

function Forge({ w, h }: Size) {
  const bh = h * 0.6;
  return (
    <g>
      <Shadow cx={w / 2} cy={h - 4} rx={w * 0.5} ry={10} />
      <circle cx={w / 2} cy={bh * 0.7} r={w * 0.55} fill={P.fire} opacity=".1" />
      <Block x={6} y={0} w={w - 12} h={bh} d={bh * 0.55} top={P.stoneMd} front={P.stone} />
      {/* glowing coals on top */}
      <rect x="18" y="8" width={w - 36} height={bh * 0.3} fill={P.void} stroke={P.o} strokeWidth="2" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={22 + (i % 5) * ((w - 50) / 5)}
          y={12 + Math.floor(i / 5) * 9}
          width="10"
          height="7"
          fill={[P.fireDk, P.fire, P.fireHi][i % 3]}
        />
      ))}
      {/* stone joints */}
      <path d={`M8 ${bh * 0.62}h${w - 16}M8 ${bh * 0.82}h${w - 16}M${w * 0.3} ${bh * 0.45}v${bh * 0.17}M${w * 0.7} ${bh * 0.62}v${bh * 0.2}`} stroke={P.stoneDk} strokeWidth="2" />
      {/* arched mouth with fire */}
      <path d={`M${w * 0.3} ${bh - 4}v-${bh * 0.22}q${w * 0.2} -${bh * 0.2} ${w * 0.4} 0v${bh * 0.22}z`} fill={P.void} stroke={P.o} strokeWidth="2.5" />
      <path
        d={`M${w * 0.33} ${bh - 5}l8 -18l7 10l6 -20l8 16l6 -10l7 22z`}
        fill={P.fire}
        className="torch"
      />
      <path d={`M${w * 0.4} ${bh - 5}l6 -10l5 6l5 -9l6 13z`} fill={P.fireHi} className="torch" />
      {/* anvil on a stump, hammer, bucket */}
      <rect x={w * 0.36} y={h * 0.82} width={w * 0.24} height={h * 0.14} fill={P.woodMd} stroke={P.o} strokeWidth="2" />
      <path
        d={`M${w * 0.26} ${h * 0.7}h${w * 0.46}q-4 8 -14 9v6h${-w * 0.2}v-6q-${w * 0.1} -1 -${w * 0.12} -9z`}
        fill={P.steelDk}
        stroke={P.o}
        strokeWidth="2.5"
      />
      <path d={`M${w * 0.3} ${h * 0.72}h${w * 0.38}`} stroke={P.steelHi} strokeWidth="2" />
      <path d={`M${w * 0.78} ${h * 0.64}l14 26`} stroke={P.woodLt} strokeWidth="4" />
      <rect x={w * 0.74} y={h * 0.6} width="16" height="9" fill={P.steel} stroke={P.o} strokeWidth="1.5" transform={`rotate(-28 ${w * 0.78} ${h * 0.64})`} />
      <rect x="10" y={h * 0.74} width="22" height="22" fill={P.woodMd} stroke={P.o} strokeWidth="2" />
      <rect x="12" y={h * 0.74 + 2} width="18" height="5" fill={P.blue} />
      <path d={`M10 ${h * 0.74 + 12}h22`} stroke={P.steelDk} strokeWidth="2" />
    </g>
  );
}

function Pedestal({ w, h }: Size) {
  const cx = w / 2;
  return (
    <g>
      <ellipse cx={cx} cy={h * 0.8} rx={w * 0.4} ry={h * 0.1} fill={P.blueHi} opacity=".16" />
      <Shadow cx={cx} cy={h * 0.86} rx={w * 0.34} ry={10} />
      <Block x={w * 0.16} y={h * 0.62} w={w * 0.68} h={h * 0.24} d={16} top={P.stoneLt} front={P.stone} />
      <Block x={w * 0.32} y={h * 0.36} w={w * 0.36} h={h * 0.34} d={h * 0.22} top={P.stoneHi} front={P.stoneMd} />
      {/* glowing runes */}
      <path d={`M${cx - 18} ${h * 0.56}h8v8M${cx - 4} ${h * 0.54}l6 6l-6 6M${cx + 10} ${h * 0.56}h8v8h-8`} fill="none" stroke={P.blueHi} strokeWidth="2.5" />
      <path d={`M${w * 0.22} ${h * 0.82}h${w * 0.56}`} stroke={P.blueHi} strokeWidth="2" opacity=".7" />
      <path d={`M${w * 0.32} ${h * 0.36 + 2}h${w * 0.36}`} stroke={P.gold} strokeWidth="3" />
    </g>
  );
}

function CrateStack({ w, h }: Size) {
  const s = Math.min(54, h * 0.6);
  return (
    <g>
      <Shadow cx={w / 2} cy={h - 6} rx={w * 0.48} ry={9} />
      <Crate x={6} y={h - s - 8} s={s} />
      {w > 110 ? (
        <>
          <Crate x={12} y={h - s * 2 - 2} s={s * 0.8} />
          <Barrel cx={w - 30} y={h - 64} r={22} />
        </>
      ) : (
        <g>
          <path d={`M${s + 8} ${h - 8}q-6 -30 12 -34q18 4 12 34z`} fill={P.paperDk} stroke={P.o} strokeWidth="2.5" />
          <path d={`M${s + 14} ${h - 40}h12`} stroke={P.woodDk} strokeWidth="3" />
        </g>
      )}
    </g>
  );
}

/* ---------- Laboratory ---------- */

function Workbench({ w, h, tone }: Size & { tone: 'blue' | 'green' }) {
  const ty = h * 0.14;
  const th = h * 0.62;
  const liquid = tone === 'blue' ? P.blueHi : P.greenHi;
  return (
    <g>
      <Shadow cx={w / 2} cy={h * 0.84} rx={w * 0.48} ry={10} />
      <rect x="12" y={ty + th - 4} width="10" height={h * 0.22} fill={P.woodDk} stroke={P.o} strokeWidth="2" />
      <rect x={w - 22} y={ty + th - 4} width="10" height={h * 0.22} fill={P.woodDk} stroke={P.o} strokeWidth="2" />
      <Block x={4} y={ty} w={w - 8} h={th} d={14} top={P.woodLt} front={P.wood} />
      <path d={`M10 ${ty + th - 8}h${w - 20}`} stroke={P.woodDk} strokeWidth="2" />
      {tone === 'blue' ? (
        <>
          {/* retort stand distilling into a second flask */}
          <rect x={w * 0.12} y={ty - 40} width="4" height="70" fill={P.iron} />
          <rect x={w * 0.08} y={ty + 26} width="26" height="5" fill={P.iron} />
          <circle cx={w * 0.2} cy={ty + 2} r="15" fill={liquid} stroke={P.o} strokeWidth="2" />
          <path d={`M${w * 0.2} ${ty - 12}l${w * 0.18} -18l${w * 0.1} 34`} fill="none" stroke={P.glass} strokeWidth="4" />
          <path d={`M${w * 0.2} ${ty - 12}l${w * 0.18} -18l${w * 0.1} 34`} fill="none" stroke={P.o} strokeWidth="1" />
          <Bottle x={w * 0.48} y={ty + 30} kind={0} color={liquid} />
          <rect x={w * 0.2 - 8} y={ty + 18} width="16" height="8" fill={P.fire} opacity=".85" />
          <circle cx={w * 0.2} cy={ty} r="3" fill="#fff" opacity=".8" className="bubble" />
          {/* spell book and crystal */}
          <rect x={w * 0.6} y={ty + 10} width="44" height="26" fill={P.blueDk} stroke={P.o} strokeWidth="2" />
          <path d={`M${w * 0.6 + 22} ${ty + 10}v26`} stroke={P.gold} strokeWidth="2" />
          <path d={`M${w * 0.6 + 8} ${ty + 23}l6 -6l6 6l-6 6z`} fill={P.gold} />
          <path d={`M${w * 0.86} ${ty + 32}l8 -26l8 26z`} fill={P.blueHi} stroke={P.o} strokeWidth="2" />
          <path d={`M${w * 0.86 + 6} ${ty + 28}l3 -14`} stroke="#fff" strokeWidth="2" opacity=".7" />
        </>
      ) : (
        <>
          {/* herb pots, mortar and pestle, bubbling flasks */}
          {[0.1, 0.22].map((px, i) => (
            <g key={px}>
              <path d={`M${w * px} ${ty + 34}l-3 -18h24l-3 18z`} fill={P.pot} stroke={P.o} strokeWidth="2" />
              {[-6, 0, 6].map((dx) => (
                <path key={dx} d={`M${w * px + 9} ${ty + 16}q${dx} -10 ${dx * 2} ${-16 - i * 4}`} fill="none" stroke={dx ? P.leaf : P.leafHi} strokeWidth="4" />
              ))}
            </g>
          ))}
          <path d={`M${w * 0.4} ${ty + 20}h30q-2 14 -15 14q-13 0 -15 -14z`} fill={P.stoneLt} stroke={P.o} strokeWidth="2" />
          <path d={`M${w * 0.4 + 20} ${ty + 22}l12 -20`} stroke={P.stoneHi} strokeWidth="5" />
          <Bottle x={w * 0.66} y={ty + 32} kind={0} color={liquid} />
          <Bottle x={w * 0.76} y={ty + 32} kind={1} color={P.greenDk} />
          <Bottle x={w * 0.86} y={ty + 32} kind={2} color={P.greenHi} />
          <circle cx={w * 0.66} cy={ty + 20} r="2.5" fill="#fff" opacity=".8" className="bubble" />
        </>
      )}
      <circle cx={w * 0.5} cy={ty + 20} r={w * 0.4} fill={liquid} opacity=".07" />
    </g>
  );
}

function PotionShelf({ w, h }: Size) {
  const colors = [P.redHi, P.blueHi, P.greenHi, P.purpleHi, P.gold];
  return (
    <g>
      {[h * 0.38, h * 0.82].map((sy, row) => (
        <g key={row}>
          {Array.from({ length: 6 }, (_, i) => (
            <Bottle
              key={i}
              x={14 + i * ((w - 28) / 5)}
              y={sy}
              kind={((i + row) % 3) as 0 | 1 | 2}
              color={colors[(i * 2 + row) % colors.length]!}
            />
          ))}
          <rect x="0" y={sy} width={w} height="8" fill={P.woodMd} stroke={P.o} strokeWidth="2.5" />
          <path d={`M3 ${sy + 2}h${w - 6}`} stroke={P.woodHi} strokeWidth="1.5" />
          <path d={`M10 ${sy + 8}l8 10M${w - 10} ${sy + 8}l-8 10`} stroke={P.iron} strokeWidth="3" />
        </g>
      ))}
    </g>
  );
}

function Cauldron({ w, h }: Size) {
  const cx = w / 2;
  const cy = h * 0.5;
  const r = w * 0.3;
  return (
    <g>
      <circle cx={cx} cy={cy} r={w * 0.5} fill={P.greenHi} opacity=".1" />
      <Shadow cx={cx} cy={h * 0.88} rx={w * 0.42} ry={12} />
      {/* logs and fire */}
      <path d={`M${cx - 44} ${h * 0.86}l88 -14M${cx - 44} ${h * 0.72}l88 14`} stroke={P.woodDk} strokeWidth="10" />
      <path d={`M${cx - 44} ${h * 0.86}l88 -14M${cx - 44} ${h * 0.72}l88 14`} stroke={P.wood} strokeWidth="5" />
      <path d={`M${cx - 30} ${h * 0.84}l8 -22l8 12l7 -24l8 22l7 -14l8 26z`} fill={P.fire} className="torch" />
      <path d={`M${cx - 18} ${h * 0.84}l6 -12l6 8l6 -14l6 18z`} fill={P.fireHi} className="torch" />
      {/* iron pot */}
      <path d={`M${cx - r} ${cy - 10}q0 ${r * 1.3} ${r} ${r * 1.3}q${r} 0 ${r} -${r * 1.3}z`} fill={P.iron} stroke={P.o} strokeWidth="3" />
      <path d={`M${cx - r + 10} ${cy + 4}q4 ${r * 0.7} ${r * 0.5} ${r * 0.9}`} fill="none" stroke={P.stoneMd} strokeWidth="3" />
      <ellipse cx={cx} cy={cy - 10} rx={r + 4} ry={r * 0.32} fill={P.stoneDk} stroke={P.o} strokeWidth="3" />
      <ellipse cx={cx} cy={cy - 9} rx={r - 6} ry={r * 0.22} fill={P.green} />
      <ellipse cx={cx - 6} cy={cy - 11} rx={r * 0.5} ry={r * 0.1} fill={P.greenHi} />
      {[-14, 4, 16].map((dx, i) => (
        <circle key={dx} cx={cx + dx} cy={cy - 12} r={3 + (i % 2)} fill={P.greenHi} stroke={P.greenDk} strokeWidth="1" className="bubble" style={{ animationDelay: `${i * 0.5}s` }} />
      ))}
      {/* ladle */}
      <path d={`M${cx + r * 0.4} ${cy - 10}l${r * 0.5} -${r * 0.9}`} stroke={P.woodLt} strokeWidth="5" />
      {/* steam */}
      <g className="alchemy-steam">
        <path d={`M${cx - 16} ${cy - 24}q-12 -14 0 -28m26 24q12 -14 0 -30`} stroke={P.greenHi} fill="none" strokeWidth="4" opacity=".45" />
      </g>
    </g>
  );
}

/* ---------- Shared ---------- */

function Plant({ w, h }: Size) {
  const cx = w / 2;
  const potTop = h * 0.58;
  const leaves = [-70, -45, -20, 0, 20, 45, 70];
  return (
    <g>
      <Shadow cx={cx} cy={h * 0.95} rx={w * 0.34} ry={8} />
      {leaves.map((deg, i) => (
        <g key={deg} transform={`rotate(${deg} ${cx} ${potTop})`}>
          <path
            d={`M${cx} ${potTop}q-12 -${h * 0.26} 0 -${h * (0.42 + (i % 2) * 0.08)}q12 ${h * 0.2} 0 ${h * (0.42 + (i % 2) * 0.08)}z`}
            fill={i % 2 ? P.leaf : P.leafDk}
            stroke={P.o}
            strokeWidth="1.5"
          />
          <path d={`M${cx} ${potTop - 4}v-${h * 0.3}`} stroke={P.leafHi} strokeWidth="1.5" opacity=".8" />
        </g>
      ))}
      <path d={`M${cx - w * 0.3} ${potTop}h${w * 0.6}l-${w * 0.06} ${h * 0.36}h-${w * 0.48}z`} fill={P.pot} stroke={P.o} strokeWidth="2.5" />
      <rect x={cx - w * 0.34} y={potTop - 4} width={w * 0.68} height="12" fill={P.potHi} stroke={P.o} strokeWidth="2.5" />
      <path d={`M${cx - w * 0.2} ${potTop + 12}v${h * 0.26}`} stroke={P.potHi} strokeWidth="3" opacity=".7" />
      <path d={`M${cx + w * 0.16} ${potTop + 12}v${h * 0.26}`} stroke={P.potDk} strokeWidth="3" />
    </g>
  );
}

/** Draws one fixture of a room layout at its tile position. */
export function Furniture({ fixture: f, highlight = false }: { fixture: Fixture; highlight?: boolean }) {
  const w = f.w * 48;
  const h = f.h * 48;
  const size = { w, h };
  let body: ReactNode;
  switch (f.kind) {
    case 'shelf':
      body = <Bookcase {...size} seed={f.x * 7 + f.y} />;
      break;
    case 'reading':
      body = <ReadingTable {...size} />;
      break;
    case 'royal-throne':
      body = <Throne {...size} />;
      break;
    case 'writing':
      body = <WritingDesk {...size} />;
      break;
    case 'trophy-case':
      body = <TrophyCase {...size} />;
      break;
    case 'mail':
      body = <MailDesk {...size} />;
      break;
    case 'large-bed':
      body = <Bed {...size} />;
      break;
    case 'work-desk':
      body = <WorkDesk {...size} />;
      break;
    case 'wall-poster':
      body = <Poster {...size} />;
      break;
    case 'treasure':
      body = <Chest {...size} />;
      break;
    case 'weapon-rack':
      body = <WeaponRack {...size} />;
      break;
    case 'bow-rack':
      body = <BowRack {...size} />;
      break;
    case 'shield-rack':
      body = <ShieldRack {...size} />;
      break;
    case 'forge':
      body = <Forge {...size} />;
      break;
    case 'tech-pedestal':
      body = <Pedestal {...size} />;
      break;
    case 'blue-workbench':
      body = <Workbench {...size} tone="blue" />;
      break;
    case 'green-workbench':
      body = <Workbench {...size} tone="green" />;
      break;
    case 'cabinet':
      body = <PotionShelf {...size} />;
      break;
    case 'alchemy':
      body = <Cauldron {...size} />;
      break;
    case 'plant':
      body = <Plant {...size} />;
      break;
    default:
      body = <CrateStack {...size} />;
  }
  return (
    <g
      transform={`translate(${f.x * 48} ${f.y * 48})`}
      filter={highlight ? 'url(#fixture-outline)' : undefined}
      className={highlight ? 'fixture-lit' : undefined}
    >
      {body}
    </g>
  );
}
