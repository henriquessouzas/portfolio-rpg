import type { CSSProperties, ReactNode } from 'react';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { Button } from '@/components/rpg/ui/button';
import { ObjectArt } from '@/components/rpg/art';
import { RoomShell } from '@/components/rpg/room-art/shell';
import { Furniture } from '@/components/rpg/room-art/furniture';
import { RoomsMenu } from '@/components/rpg/motion/rooms-menu';
import { useMagnetic, useTiltCards } from '@/components/rpg/motion/pointer';
import { roomLayouts } from '@/lib/room-layouts';
import type { RoomId } from '@/lib/portfolio-data';

const caption: CSSProperties = {
  fontSize: 12,
  fontFamily: 'var(--font-sans)',
  color: 'var(--muted-foreground)',
  lineHeight: 1.5,
};
const code: CSSProperties = { fontFamily: 'monospace', fontSize: 12 };

function Demo({ title, note, children }: { title: string; note: ReactNode; children: ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        padding: 20,
        background: 'var(--surface)',
        border: '2px solid var(--outline)',
        boxShadow: 'var(--shadow-pixel)',
        minWidth: 0,
      }}
    >
      <h3 style={{ font: '9px/2 var(--font-pixel)' }}>{title}</h3>
      <div style={{ minHeight: 96, display: 'grid', placeItems: 'center' }}>{children}</div>
      <p style={caption}>{note}</p>
    </div>
  );
}

const DEMO_ROOMS = [
  { id: 'B', name: 'Biblioteca', category: 'Conhecimento', art: 'books' },
  { id: 'T', name: 'Sala do Trono', category: 'Minha história', art: 'throne' },
  { id: 'R', name: 'Arsenal', category: 'Habilidades', art: 'sword' },
];

const TILT_CARDS = [
  ['01 / Conhecimento', 'Biblioteca', 'books'],
  ['04 / Habilidades', 'Arsenal', 'sword'],
  ['05 / Experimentos', 'Laboratório', 'potion'],
] as const;

/** Live demos of the interaction layer used on the home page. */
export function InteractionShowcase() {
  const magnet = useMagnetic<HTMLButtonElement>(0.16);
  const tilt = useTiltCards<HTMLDivElement>();
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
        <Demo
          title="Magnetic button"
          note={
            <>
              <code style={code}>useMagnetic()</code> escreve <code style={code}>--mx/--my</code>; o CSS usa{' '}
              <code style={code}>translate</code> com 260ms ease-out. Usado no CTA “Entrar no castelo”.
            </>
          }
        >
          <Button ref={magnet} variant="pixel" className="magnetic">
            Entrar no castelo <ArrowRight />
          </Button>
        </Demo>
        <Demo
          title="Dropdown menu"
          note={
            <>
              Menu “Salas” do cabeçalho. Setas, Home/End e Esc; o foco volta ao botão. Abre em 160ms a partir do
              canto do gatilho.
            </>
          }
        >
          <RoomsMenu label="Salas" items={DEMO_ROOMS} onSelect={() => undefined} />
        </Demo>
        <Demo
          title="Back to top"
          note={
            <>
              Aparece depois de 640px de rolagem, no canto inferior direito. Rola suave, ou salta com movimento
              reduzido.
            </>
          }
        >
          <span className="back-to-top" data-visible style={{ position: 'static' }} aria-hidden="true">
            <ArrowUp size={18} />
          </span>
        </Demo>
        <Demo
          title="Custom cursor"
          note={
            <>
              Cursor em pixel art (seta e luva) só para mouse: <code style={code}>(hover: hover) and (pointer: fine)</code>.
              Passe o mouse aqui e nos botões.
            </>
          }
        >
          <span style={{ ...caption, fontSize: 14 }}>Área com o cursor do site</span>
        </Demo>
      </div>

      <h3 style={{ font: '9px/2 var(--font-pixel)', marginTop: 36, marginBottom: 16 }}>Tilt card + cursor spotlight</h3>
      <div ref={tilt} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 18 }}>
        {TILT_CARDS.map(([eyebrow, title, art]) => (
          <div
            key={title}
            data-tilt
            style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 16, border: '2px solid var(--outline)', background: 'var(--surface)' }}
          >
            <ObjectArt kind={art} />
            <div>
              <span style={caption}>{eyebrow}</span>
              <h4 style={{ font: '8px/1.8 var(--font-pixel)', marginTop: 4 }}>{title}</h4>
            </div>
          </div>
        ))}
      </div>
      <p style={{ ...caption, marginTop: 12 }}>
        Um listener por grupo (<code style={code}>useTiltCards()</code>); cada card recebe até 7° de inclinação e um
        brilho dourado que segue o cursor. Usado no diretório de salas da página inicial.
      </p>

      <h3 style={{ font: '9px/2 var(--font-pixel)', marginTop: 36, marginBottom: 12 }}>Comportamento da página</h3>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <tbody>
          {[
            ['Sticky nav', 'Cabeçalho fixo a partir de 1000px de largura; ao rolar encolhe para 68px e ganha fundo translúcido com blur.'],
            ['Scroll reveal', '[data-reveal] sobe 18px e aparece ao entrar na tela (IntersectionObserver, uma vez). Sem JS, o conteúdo fica visível.'],
            ['Smooth scrolling', 'scroll-behavior: smooth só com prefers-reduced-motion: no-preference; scroll-padding-top desconta o cabeçalho.'],
            ['Hover feedback', 'Links de conteúdo ganham sublinhado que cresce da esquerda; hovers só em ponteiros finos.'],
            ['Entrada 3D', 'A câmera voa por uma curva Catmull-Rom até o portão; as portas giram nas dobradiças e a luz do salão vaza pelo túnel antes do fade.'],
          ].map(([name, value]) => (
            <tr key={name}>
              <td style={{ padding: '7px 14px 7px 0', fontFamily: 'monospace', fontSize: 13, color: 'var(--mana)', whiteSpace: 'nowrap', verticalAlign: 'top' }}>{name}</td>
              <td style={{ padding: '7px 0', fontSize: 13, color: 'var(--muted-foreground)', fontFamily: 'var(--font-sans)' }}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

const ROOM_NAMES: Record<RoomId, string> = {
  B: 'Biblioteca',
  T: 'Sala do Trono',
  A: 'Aposentos',
  R: 'Arsenal',
  L: 'Laboratório',
};

/** Every room interior drawn with the shared room-art kit (shell + furniture). */
export function RoomArtGallery() {
  return (
    <>
      <p style={{ ...caption, fontSize: 14, marginBottom: 24 }}>
        As salas são SVG desenhado em código: <code style={code}>RoomShell</code> (piso, parede, decoração) +{' '}
        <code style={code}>Furniture</code> (uma peça por tipo de móvel), sobre uma paleta fixa em{' '}
        <code style={code}>room-art/palette.ts</code>. Vista 3/4, luz vindo de cima à esquerda.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        {(Object.keys(ROOM_NAMES) as RoomId[]).map((id) => (
          <figure key={id} style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <svg
              viewBox="0 0 960 672"
              shapeRendering="crispEdges"
              role="img"
              aria-label={ROOM_NAMES[id]}
              style={{ width: '100%', height: 'auto', border: '3px solid var(--outline)', boxShadow: 'var(--shadow-pixel)', background: '#120e0a' }}
            >
              <RoomShell id={id} />
              {roomLayouts[id].map((f, i) => (
                <Furniture key={i} fixture={f} />
              ))}
            </svg>
            <figcaption style={caption}>
              {ROOM_NAMES[id]} · {roomLayouts[id].length} peças
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
