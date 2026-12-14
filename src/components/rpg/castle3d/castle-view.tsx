import { Component, Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import { ArrowRight, RotateCcw, Pause, Play } from 'lucide-react';
import { Button } from '@/components/rpg/ui/button';
import { WindScene } from '../wind-scene';
import { useLang } from '@/hooks/use-lang';
import { useMagnetic } from '../motion/pointer';

const CastleWorld = lazy(() => import('./castle-world-3d'));

class GraphicsBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export type CastleMode = '3d' | 'image';

function detectWebGL2(): boolean {
  try {
    const probe = document.createElement('canvas');
    const context = probe.getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

export function CastleView({ reducedMotion, entering, onEnter, onModeChange }: { reducedMotion: boolean; entering: boolean; onEnter: () => void; onModeChange?: (mode: CastleMode) => void }) {
  const { t } = useLang();
  const [supported, setSupported] = useState(detectWebGL2);
  const [paused, setPaused] = useState(false);
  const [reset, setReset] = useState(0);
  const [ready, setReady] = useState(false);
  const cta = useMagnetic<HTMLButtonElement>(0.16);
  useEffect(() => { onModeChange?.(supported ? '3d' : 'image'); }, [supported, onModeChange]);
  // Sem 3D, mantém a imagem em pixel art com vento (a cena anterior).
  const fallback = <WindScene reducedMotion={reducedMotion} />;
  return <div className={`castle-stage ${entering ? (supported && !reducedMotion ? 'is-entering-3d' : 'castle-entering') : ''}`} role="group" aria-label={t.castleLabel}>
    <GraphicsBoundary fallback={fallback}>
      {supported ? <Suspense fallback={fallback}>
        <CastleWorld reducedMotion={reducedMotion || (paused && !entering)} entering={entering} reset={reset} onReady={() => setReady(true)} onFailure={() => setSupported(false)} />
      </Suspense> : fallback}
    </GraphicsBoundary>
    {supported && !ready && <span className="castle-loading" role="status">{t.buildingRealm}</span>}
    <span className="world-label"><span className="live-dot"/> {t.worldLabel}</span>
    {supported && <div className="castle-tools">
      <Button variant="parchment" size="icon" title={t.resetView} aria-label={t.resetView} onClick={() => setReset(v => v + 1)} disabled={entering}><RotateCcw/></Button>
      <Button variant="parchment" size="icon" title={paused ? t.resumeAnimation : t.pauseAnimation} aria-label={paused ? t.resumeAnimation : t.pauseAnimation} aria-pressed={paused} onClick={() => setPaused(v => !v)} disabled={entering || reducedMotion}>{paused ? <Play/> : <Pause/>}</Button>
    </div>}
    <Button ref={cta} variant="pixel" className="castle-cta magnetic" disabled={entering} onClick={onEnter}>{entering ? t.openingGates : t.enterCastle}{!entering && <ArrowRight size={18}/>}</Button>
    <span className="castle-coordinate">{t.castleCoordinate}</span>
  </div>;
}
