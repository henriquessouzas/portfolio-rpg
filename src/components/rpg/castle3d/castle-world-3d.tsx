import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, Sparkles, Stars, useGLTF } from '@react-three/drei';
import { Box3, CanvasTexture, CatmullRomCurve3, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, PointLight, RepeatWrapping, SRGBColorSpace, Vector3 } from 'three';
import { wall, base, mid, roof, keepBase, keepMid, keepRoof, tree, rock } from './castle-assets';

type Palette = Record<'sky' | 'grass' | 'grassLight' | 'water' | 'foam' | 'earth' | 'path' | 'flag' | 'pole', string>;
type Props = { reducedMotion: boolean; entering: boolean; reset: number; onReady: () => void; onFailure: () => void };

/** Progress of the enter-castle sequence, 0..1, written by the camera rig and read by the gate. */
type Entry = { current: number };
/** Seconds the whole entry takes; portfolio.tsx waits a little longer before swapping screens. */
export const ENTRY_SECONDS = 2.9;
const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const easeOutBack = (x: number) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
/** Maps overall progress p onto a sub-range [a, b], clamped to 0..1. */
const span = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));

const isNight = () => document.documentElement.classList.contains('dark');

function readPalette(): Palette {
  const vars = getComputedStyle(document.documentElement);
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d');
  const color = (token: string) => {
    if (!ctx) return vars.getPropertyValue(token).trim();
    ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = vars.getPropertyValue(token).trim(); ctx.fillRect(0, 0, 1, 1);
    const p = ctx.getImageData(0, 0, 1, 1).data;
    return new Color().setRGB((p[0] ?? 0) / 255, (p[1] ?? 0) / 255, (p[2] ?? 0) / 255, SRGBColorSpace).getStyle();
  };
  return { sky: color('--castle-sky'), grass: color('--castle-grass'), grassLight: color('--castle-grass-light'), water: color('--castle-water'), foam: color('--steel'), earth: color('--stone-dark'), path: color('--floor'), flag: color('--gold'), pole: color('--wood') };
}

function texture(p: Palette, water = false) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = water ? p.water : p.grass; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = water ? p.foam : p.grassLight; ctx.globalAlpha = water ? .22 : .35;
    for (let i = 0; i < 380; i++) {
      const x = (i * 83 + Math.sin(i) * 50 + 256) % 256, y = (i * 47 + 256) % 256;
      ctx.fillRect(x, y, water ? 12 : 2, water ? 1 : 3);
    }
  }
  const tex = new CanvasTexture(canvas); tex.colorSpace = SRGBColorSpace; tex.wrapS = tex.wrapT = RepeatWrapping; tex.repeat.set(3, 3);
  return tex;
}

function Piece({ url, position, scale = 1, rotation = 0, sway = false, reducedMotion = false }: { url: string; position: [number, number, number]; scale?: number | [number, number, number]; rotation?: number; sway?: boolean; reducedMotion?: boolean }) {
  const { scene } = useGLTF(url);
  const ref = useRef<Group>(null);
  const model = useMemo(() => {
    const clone = scene.clone(true);
    const bounds = new Box3().setFromObject(clone); const center = bounds.getCenter(new Vector3());
    clone.position.set(-center.x, -bounds.min.y, -center.z);
    clone.traverse(obj => { if (obj instanceof Mesh) { obj.castShadow = true; obj.receiveShadow = true; } });
    return clone;
  }, [scene]);
  const time = useRef(position[0]);
  useFrame((_, delta) => {
    if (!sway || reducedMotion || !ref.current) return;
    time.current += Math.min(delta, .05);
    ref.current.rotation.z = Math.sin(time.current * 1.5) * .022;
  });
  return <group ref={ref} position={position} scale={scale} rotation-y={rotation}><primitive object={model}/></group>;
}

function Flag({ position, palette, reducedMotion }: { position: [number, number, number]; palette: Palette; reducedMotion: boolean }) {
  const geo = useMemo(() => { const g = new PlaneGeometry(.7, .36, 12, 3); g.translate(.35, -.18, 0); return g; }, []);
  const time = useRef(0);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame((_, delta) => {
    if (reducedMotion) return;
    time.current += Math.min(delta, .05);
    const vertices = geo.attributes['position'];
    if (!vertices) return;
    for (let i = 0; i < vertices.count; i++) vertices.setZ(i, Math.sin(vertices.getX(i) * 9 - time.current * 4) * vertices.getX(i) * .16);
    vertices.needsUpdate = true; geo.computeVertexNormals();
  });
  return <group position={position}>
    <mesh position-y={.38} castShadow><cylinderGeometry args={[.018, .018, .8, 6]}/><meshStandardMaterial color={palette.pole}/></mesh>
    <mesh position-y={.77} geometry={geo} castShadow><meshStandardMaterial color={palette.flag} side={DoubleSide} roughness={.8}/></mesh>
  </group>;
}

function Landscape({ palette, reducedMotion }: { palette: Palette; reducedMotion: boolean }) {
  const grass = useMemo(() => texture(palette), [palette]);
  const water = useMemo(() => texture(palette, true), [palette]);
  useEffect(() => () => { grass.dispose(); water.dispose(); }, [grass, water]);
  useFrame((_, delta) => { if (!reducedMotion) water.offset.x += Math.min(delta, .05) * .018; });
  return <>
    <mesh position-y={-.42} receiveShadow><cylinderGeometry args={[5.2, 4.8, .8, 48]}/><meshStandardMaterial color={palette.earth} roughness={1} flatShading/></mesh>
    <mesh rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[5.2, 48]}/><meshStandardMaterial map={grass} roughness={1}/></mesh>
    <mesh position-y={.025} rotation-x={-Math.PI / 2}><ringGeometry args={[3.2, 4.05, 64]}/><meshStandardMaterial map={water} metalness={.22} roughness={.24}/></mesh>
  </>;
}

// ─── Gate entrance: portal frame, wooden doors, and bridge ──────────────────
//
// Geometry reference (world units, Y-up, Z+ toward camera):
//   Wall face:        z = 2.00  (front of the muraille)
//   Doorway gap:      x = ±0.375 edges, total width ≈ 0.75
//   Wall height:      1.31 (glb) × scaleY 0.9 ≈ 1.18  → opening height 1.10
//   Wall depth (Z):   1.0 (glb) × scaleZ 0.45 = 0.45
//   All Y values measured from ground (y=0.065 baseline)

// ── 1. Stone portal frame ────────────────────────────────────────────────────
// A flat-faced stone frame sitting on the wall face (z=2.0), flush with the
// opening.  Uses a straight lintel — no arch — so it never overshoots the wall
// height and creates no floating geometry.

function StonePortal({ palette }: { palette: Palette }) {
  const STONE  = palette.earth;
  const STONE2 = '#a89880';   // lighter accent for lintel / quoins

  // Opening dimensions (must stay within the doorway gap)
  const OW = 0.72;   // opening width  (< gap 0.75 to leave room for frame)
  const OH = 1.10;   // opening height (< wall height 1.18)

  // Frame dimensions
  const PW = 0.10;   // pier width (each side)
  const LH = 0.12;   // lintel height
  const FD = 0.06;   // frame projection depth (toward camera)

  const Y = 0.065;   // ground offset
  const Z = 2.32;    // front face of the gatehouse

  // Quoin block positions on each pier (decorative raised blocks)
  const quoinY = [0.18, 0.46, 0.74, 1.00];

  return (
    <group position={[0, Y, Z]} name="stone-portal">
      {/* Left pier */}
      <mesh position={[-(OW / 2 + PW / 2), OH / 2, FD / 2]} castShadow receiveShadow>
        <boxGeometry args={[PW, OH + LH, FD]} />
        <meshStandardMaterial color={STONE} roughness={0.92} metalness={0} />
      </mesh>
      {/* Right pier */}
      <mesh position={[(OW / 2 + PW / 2), OH / 2, FD / 2]} castShadow receiveShadow>
        <boxGeometry args={[PW, OH + LH, FD]} />
        <meshStandardMaterial color={STONE} roughness={0.92} metalness={0} />
      </mesh>
      {/* Lintel (straight header over the opening) */}
      <mesh position={[0, OH + LH / 2, FD / 2]} castShadow receiveShadow>
        <boxGeometry args={[OW + PW * 2 + 0.02, LH, FD + 0.02]} />
        <meshStandardMaterial color={STONE2} roughness={0.85} metalness={0} />
      </mesh>
      {/* Quoin blocks on left pier */}
      {quoinY.map((qy, i) => (
        <mesh key={i} position={[-(OW / 2 + PW / 2), qy, FD + 0.008]} castShadow>
          <boxGeometry args={[PW + 0.02, 0.09, 0.022]} />
          <meshStandardMaterial color={STONE2} roughness={0.82} metalness={0} />
        </mesh>
      ))}
      {/* Quoin blocks on right pier */}
      {quoinY.map((qy, i) => (
        <mesh key={i} position={[(OW / 2 + PW / 2), qy, FD + 0.008]} castShadow>
          <boxGeometry args={[PW + 0.02, 0.09, 0.022]} />
          <meshStandardMaterial color={STONE2} roughness={0.82} metalness={0} />
        </mesh>
      ))}
      {/* Stone threshold (soleira) */}
      <mesh position={[0, -0.03, FD * 1.5]} receiveShadow>
        <boxGeometry args={[OW + PW * 2, 0.065, FD * 3]} />
        <meshStandardMaterial color={STONE2} roughness={0.95} metalness={0} />
      </mesh>
    </group>
  );
}

// ── 1b. Gatehouse ───────────────────────────────────────────────────────────
// Built from boxes so it has a real opening the camera can fly through:
// two piers, a lintel with merlons, and a short dark tunnel behind the doors.

const GATE_STONE = '#e6c39c';
const GATE_STONE_DARK = '#c9a27e';

function Gatehouse() {
  const Y = 0.065;
  const H = 1.7;      // gatehouse height
  const D = 0.65;     // wall depth (front face at z = 2 + D / 2)
  const OPEN_W = 0.72;
  const OPEN_H = 1.1;
  const pierW = (1.5 - OPEN_W) / 2;
  const merlons = [-0.6, -0.3, 0, 0.3, 0.6];
  return (
    <group name="gatehouse" position={[0, Y, 2]}>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (OPEN_W / 2 + pierW / 2), H / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[pierW, H, D]} />
          <meshStandardMaterial color={GATE_STONE} roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, OPEN_H + (H - OPEN_H) / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[OPEN_W, H - OPEN_H, D]} />
        <meshStandardMaterial color={GATE_STONE} roughness={0.9} />
      </mesh>
      {merlons.map((x) => (
        <mesh key={x} position={[x, H + 0.08, 0]} castShadow>
          <boxGeometry args={[0.18, 0.16, D]} />
          <meshStandardMaterial color={GATE_STONE_DARK} roughness={0.9} />
        </mesh>
      ))}
      {/* tunnel: floor, walls and ceiling in shadow */}
      <mesh position={[0, 0.005, -0.1]} receiveShadow>
        <boxGeometry args={[OPEN_W, 0.01, D + 0.2]} />
        <meshStandardMaterial color="#5a4636" roughness={1} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (OPEN_W / 2 - 0.005), OPEN_H / 2, -0.05]}>
          <boxGeometry args={[0.01, OPEN_H, D]} />
          <meshStandardMaterial color="#4a3426" roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, OPEN_H - 0.005, -0.05]}>
        <boxGeometry args={[OPEN_W, 0.01, D]} />
        <meshStandardMaterial color="#3a281e" roughness={1} />
      </mesh>
    </group>
  );
}

// ── 2. Wooden gate ──────────────────────────────────────────────────────────
// Two closed door leaves, fully procedural, no animation.
// Each leaf: main panel + plank lines + cross-rails + metal hinges.

function WoodenDoorLeaf({ side, entry }: { side: -1 | 1; entry: Entry }) {
  // Leaf dimensions
  const W = 0.325;   // width — two leaves cover 0.65 of the 0.72 opening
  const H = 1.09;    // fills the 1.1 opening of the gatehouse
  const D = 0.055;   // depth (3D thickness)

  // The gatehouse is 0.65 deep and centred at z=2.0, so its front face is at z = 2.325.
  // Place the gate right at that front face so it is fully visible.
  const HINGE = side * (W + 0.01);
  const Z  = 2.30;   // front face of the doorway arch
  const Y  = 0.065 + H / 2;
  const pivot = useRef<Group>(null);
  // Leaves swing inward (towards -z) around their outer hinge, with a small overshoot.
  useFrame(() => {
    if (!pivot.current) return;
    const open = easeOutBack(span(entry.current, 0.22, 0.62));
    pivot.current.rotation.y = -side * open * 1.45;
  });

  const WOOD_DARK  = '#4a3020';
  const WOOD_MID   = '#5c3c22';
  const WOOD_LIGHT = '#6b4828';
  const IRON       = '#2a2825';

  const plankX = [-W * 0.25, W * 0.25];
  const railY  = [H * 0.18 - H / 2, H * 0.50 - H / 2, H * 0.82 - H / 2];

  return (
    <group ref={pivot} position={[HINGE, Y, Z]}>
    <group position={[-side * W / 2, 0, -D / 2]} name={`door-leaf-${side < 0 ? 'left' : 'right'}`}>
      {/* Main panel */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[W, H, D]} />
        <meshStandardMaterial color={WOOD_DARK} roughness={0.88} metalness={0.04} />
      </mesh>

      {/* Vertical plank lines */}
      {plankX.map((px, i) => (
        <mesh key={i} position={[px, 0, D / 2 + 0.003]}>
          <boxGeometry args={[0.012, H * 0.96, 0.008]} />
          <meshStandardMaterial color={WOOD_MID} roughness={0.9} metalness={0} />
        </mesh>
      ))}

      {/* Horizontal cross-rails */}
      {railY.map((ry, i) => (
        <mesh key={i} position={[0, ry, D / 2 + 0.006]} castShadow>
          <boxGeometry args={[W * 0.92, 0.055, 0.014]} />
          <meshStandardMaterial color={WOOD_LIGHT} roughness={0.84} metalness={0} />
        </mesh>
      ))}

      {/* Metal hinge plates on outer edge */}
      {[H * 0.22 - H / 2, H * 0.78 - H / 2].map((hy, i) => (
        <mesh key={i} position={[side * W / 2, hy, 0]} castShadow>
          <boxGeometry args={[0.018, 0.07, D + 0.008]} />
          <meshStandardMaterial color={IRON} roughness={0.55} metalness={0.7} />
        </mesh>
      ))}

      {/* Centre seam (closing edge) */}
      <mesh position={[-side * W / 2, 0, D / 2 + 0.002]}>
        <boxGeometry args={[0.008, H, 0.006]} />
        <meshStandardMaterial color="#1a0f08" roughness={1} metalness={0} />
      </mesh>
    </group>
    </group>
  );
}

function CastleGate({ entry }: { entry: Entry }) {
  const glow = useRef<MeshBasicMaterial>(null);
  const light = useRef<PointLight>(null);
  // Warm hall light spills out as the leaves part.
  useFrame(() => {
    const p = span(entry.current, 0.2, 0.6);
    if (glow.current) glow.current.opacity = p * 0.95;
    if (light.current) light.current.intensity = p * 3.5;
  });
  return (
    <group name="castle-gate">
      <mesh position={[0, 0.065 + 0.55, 1.72]}>
        <planeGeometry args={[0.72, 1.1]} />
        <meshBasicMaterial ref={glow} color="#ffcf7a" transparent opacity={0} toneMapped={false} />
      </mesh>
      <pointLight ref={light} position={[0, 0.6, 1.95]} color="#ffb860" intensity={0} distance={2.6} decay={1.6} />
      <WoodenDoorLeaf side={-1} entry={entry} />
      <WoodenDoorLeaf side={1} entry={entry} />
    </group>
  );
}

// ── 3. Bridge ────────────────────────────────────────────────────────────────
// Stone-slab bridge replacing the old flat path.  Width matches the opening,
// stone slabs on top, low guard edges, stone abutments at each end.

function GateBridge({ palette }: { palette: Palette }) {
  const W      = 0.80;   // bridge width = slightly wider than door opening (0.72)
  const LEN    = 4.20;   // total bridge length (same footprint as old path)
  const Z_CTR  = 2.35;   // z centre
  const Y_DECK = 0.062;  // deck surface Y
  const SLAB_D = 0.05;   // deck thickness

  const STONE  = palette.earth;
  const STONE2 = '#a89880';

  // Slab division lines (top face) — every ~0.4 units along Z
  const slabCount = 10;

  return (
    <group name="gate-bridge">
      {/* ── Deck slab ── */}
      <mesh position={[0, Y_DECK - SLAB_D / 2, Z_CTR]} castShadow receiveShadow>
        <boxGeometry args={[W, SLAB_D, LEN]} />
        <meshStandardMaterial color={STONE} roughness={0.96} metalness={0} />
      </mesh>

      {/* ── Slab joint lines (thin dark strips across the bridge top) ── */}
      {Array.from({ length: slabCount - 1 }, (_, i) => {
        const z = Z_CTR - LEN / 2 + (i + 1) * (LEN / slabCount);
        return (
          <mesh key={i} position={[0, Y_DECK + 0.001, z]}>
            <boxGeometry args={[W, 0.004, 0.012]} />
            <meshStandardMaterial color="#3a2e22" roughness={1} metalness={0} />
          </mesh>
        );
      })}

      {/* ── Low guard edges (left and right) ── */}
      {([-1, 1] as const).map(side => (
        <mesh key={side} position={[side * (W / 2 + 0.025), Y_DECK + 0.04, Z_CTR]} castShadow receiveShadow>
          <boxGeometry args={[0.05, 0.08, LEN]} />
          <meshStandardMaterial color={STONE2} roughness={0.9} metalness={0} />
        </mesh>
      ))}

      {/* ── Stone abutment at castle end (connects bridge to threshold) ── */}
      <mesh position={[0, Y_DECK - 0.02, 2.06]} castShadow receiveShadow>
        <boxGeometry args={[W + 0.14, 0.10, 0.18]} />
        <meshStandardMaterial color={STONE2} roughness={0.88} metalness={0} />
      </mesh>

      {/* ── Stone abutment at far end ── */}
      <mesh position={[0, Y_DECK - 0.02, 4.44]} castShadow receiveShadow>
        <boxGeometry args={[W + 0.14, 0.10, 0.18]} />
        <meshStandardMaterial color={STONE2} roughness={0.88} metalness={0} />
      </mesh>
    </group>
  );
}



function Castle({ palette, reducedMotion, onReady, entry }: { palette: Palette; reducedMotion: boolean; onReady: () => void; entry: Entry }) {
  useEffect(() => { onReady(); }, [onReady]);
  const corners: [number, number, number][] = [[-2, .06, -2], [2, .06, -2], [-2, .06, 2], [2, .06, 2]];
  return <>
    {corners.map(([x, y, z], i) => <group key={i} position={[x, y, z]}>
      <Piece url={base.url} position={[0, 0, 0]} scale={1.25}/>
      <Piece url={mid.url} position={[0, 1.5, 0]} scale={1.25}/>
      <Piece url={roof.url} position={[0, 2.02, 0]} scale={1.35}/>
      <Flag position={[0, 3.08, 0]} palette={palette} reducedMotion={reducedMotion}/>
    </group>)}
    {[-1, 0, 1].map(x => <group key={x}>
      <Piece url={wall.url} position={[x, .06, -2]} scale={[1, .9, .45]}/>
      {x !== 0 && <Piece url={wall.url} position={[x, .06, 2]} scale={[1, .9, .45]}/>}
      <Piece url={wall.url} position={[-2, .06, x]} scale={[1, .9, .45]} rotation={Math.PI / 2}/>
      <Piece url={wall.url} position={[2, .06, x]} scale={[1, .9, .45]} rotation={Math.PI / 2}/>
    </group>)}
    <Gatehouse />
    <StonePortal palette={palette}/>
    <GateBridge palette={palette}/>
    <CastleGate entry={entry} />
    <group position={[0, .06, -.65]}>
      <Piece url={keepBase.url} position={[0, 0, 0]} scale={[1.7, 1.3, 1.5]}/>
      <Piece url={keepMid.url} position={[0, 1.3, 0]} scale={[1.7, 1.25, 1.5]}/>
      <Piece url={keepRoof.url} position={[0, 2.55, 0]} scale={[1.8, 1.1, 1.6]}/>
      <Flag position={[0, 4.04, 0]} palette={palette} reducedMotion={reducedMotion}/>
    </group>
    {[-1, 1].map(side => <Piece key={side} url={keepRoof.url} position={[side * 1.05, 1.22, -.65]} scale={[.8, .75, 1.3]}/>)}
    {Array.from({ length: 10 }, (_, i) => {
      const angle = (i / 10) * Math.PI * 2 + .5;
      return <Piece key={i} url={tree.url} position={[Math.cos(angle) * 4.45, .05, Math.sin(angle) * 4.45]} scale={.65 + (i % 3) * .12} sway reducedMotion={reducedMotion}/>;
    })}
    {[[-4, .02, 1], [3.8, .02, -2.6], [-1.5, .02, 4.4]].map((p, i) => <Piece key={i} url={rock.url} position={p as [number, number, number]} scale={.65}/>)}
  </>;
}

function CameraRig({ entering, reset, reducedMotion, entry }: Pick<Props, 'entering' | 'reset' | 'reducedMotion'> & { entry: Entry }) {
  const { camera, size, invalidate } = useThree();
  const controls = useRef<React.ElementRef<typeof OrbitControls>>(null);
  const initial = useMemo(() => new Vector3(8, 6.8, 10).multiplyScalar(size.width < 600 ? 1.35 : 1), [size.width]);
  const target = useMemo(() => new Vector3(0, 1.2, 0), []);
  const elapsed = useRef(0);
  const path = useRef<{ eye: CatmullRomCurve3; look: CatmullRomCurve3 } | null>(null);
  useEffect(() => {
    elapsed.current = 0;
    entry.current = 0;
    path.current = null;
  }, [entering, entry]);
  useEffect(() => { camera.position.copy(initial); controls.current?.target.copy(target); controls.current?.update(); invalidate(); }, [reset, initial, camera, target, invalidate]);
  useFrame((_, rawDelta) => {
    if (!entering || reducedMotion) return;
    // Built on the first frame so the flight starts wherever the visitor left the orbit.
    if (!path.current) {
      const from = camera.position.clone();
      const look = controls.current?.target.clone() ?? target.clone();
      path.current = {
        eye: new CatmullRomCurve3([from, new Vector3(from.x * 0.45, 2.6, 7.4), new Vector3(0, 1.25, 5.2), new Vector3(0, 0.95, 3.3), new Vector3(0, 0.85, 1.6)]),
        look: new CatmullRomCurve3([look, new Vector3(0, 1.0, 2.2), new Vector3(0, 0.85, 1.0), new Vector3(0, 0.8, -1)]),
      };
    }
    elapsed.current += Math.min(rawDelta, 0.05);
    const p = Math.min(1, elapsed.current / ENTRY_SECONDS);
    entry.current = p;
    // Approach first, hold while the gate opens, then glide through it.
    const t = easeInOutCubic(p < 0.5 ? span(p, 0, 0.5) * 0.62 : 0.62 + span(p, 0.5, 1) * 0.38);
    camera.position.copy(path.current.eye.getPointAt(t));
    camera.lookAt(path.current.look.getPointAt(t));
  });
  return <OrbitControls ref={controls} enabled={!entering} target={[0, 1.2, 0]} enablePan={false} enableZoom={false} minPolarAngle={.6} maxPolarAngle={1.35} enableDamping={!reducedMotion} autoRotate={false}/>;
}

export default function CastleWorld3D(props: Props) {
  const [palette, setPalette] = useState<Palette>(readPalette);
  const [night, setNight] = useState(isNight);
  const entry = useRef(0);
  useEffect(() => {
    // Relê as cores quando o tema (classe "dark" em <html>) muda.
    const observer = new MutationObserver(() => { setPalette(readPalette()); setNight(isNight()); });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return <Canvas shadows="percentage" dpr={[1, 1.5]} camera={{ position: [8, 6.8, 10], fov: 44 }} frameloop={props.reducedMotion ? 'demand' : 'always'} gl={{ antialias: true, preserveDrawingBuffer: true }} onCreated={({ gl }) => { gl.domElement.addEventListener('webglcontextlost', props.onFailure, { once: true }); }}>
    <color attach="background" args={[palette.sky]}/>
    <hemisphereLight args={[palette.sky, palette.grass, night ? .9 : 1.3]}/>
    {night ? <>
      {/* Night: cool moonlight, warm light spilling from the keep, stars and fireflies. */}
      <Stars radius={40} depth={20} count={900} factor={2.5} saturation={0} fade speed={props.reducedMotion ? 0 : .4}/>
      <pointLight position={[0, 1.6, 1.4]} color="#ffb860" intensity={6} distance={6} decay={1.6}/>
      <Sparkles count={36} scale={[8, 1.6, 8]} position={[0, .6, 0]} size={2.4} speed={props.reducedMotion ? 0 : .3} color="#ffd27a" opacity={.8}/>
    </> : null}
    <directionalLight color={night ? '#b8c8ff' : '#ffffff'} position={[-5, 10, 6]} intensity={night ? 1.4 : 2.4} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-bias={-.0003}/>
    <Environment resolution={64}><Lightformer position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} intensity={.7}/><Lightformer color={palette.sky} position={[-5, 3, 0]} rotation-y={Math.PI / 2} scale={[10, 10, 1]} intensity={.5}/></Environment>
    <Landscape palette={palette} reducedMotion={props.reducedMotion}/>
    <Suspense fallback={null}><Castle palette={palette} reducedMotion={props.reducedMotion} onReady={props.onReady} entry={entry}/></Suspense>
    <CameraRig entering={props.entering} reducedMotion={props.reducedMotion} reset={props.reset} entry={entry}/>
  </Canvas>;
}
