import { Suspense, lazy, useState } from 'react';
import { useLang } from '@/hooks/use-lang';
import { TechSearch } from '../arsenal/tech-search';
import { canUse3D } from '@/lib/webgl';
import { TechIcon, techColor } from '../tech-icon';

const LazyGlobe = lazy(() => import('./SkillsGlobeAdapter'));

export type TechSphereItem = {
  name: string;
  category: string;
  level: number;
};

export type TechSphereProps = {
  items: TechSphereItem[];
  onSelect?: (name: string) => void;
  selectedName?: string;
  reducedMotion: boolean;
  className?: string;
};

// Color palette mapped to CSS tokens (resolved at render time)
const CATEGORY_COLORS: Record<string, string> = {
  Linguagens: 'var(--ember)',
  'Front-end': 'var(--mana)',
  'Back-end': 'var(--forest)',
  Dados: 'var(--royal)',
  Ferramentas: 'var(--gold)',
};

function toGlobeSkills(items: TechSphereItem[]) {
  return items.map((item) => ({
    name: item.name,
    color: techColor(item.name) ?? CATEGORY_COLORS[item.category] ?? 'var(--primary)',
    link: '#',
    // The technology's own logo floats on the globe.
    icon: function SkillIcon({ className }: { className?: string }) {
      return <TechIcon name={item.name} size={40} className={className} />;
    },
  }));
}

export default function TechSphere({
  items,
  onSelect,
  selectedName,
  reducedMotion,
  className,
}: TechSphereProps) {
  const { t } = useLang();
  // Decided once per mount: WebGL support and motion preference don't change mid-popup.
  const [sphereAvailable] = useState(() => !reducedMotion && items.length > 0 && canUse3D());
  const [showList, setShowList] = useState(false);

  const listItems = items.map(({ name, category, level }) => ({
    name,
    category,
    years: Math.max(1, Math.round(level)),
  }));

  // Without the sphere there is nothing extra to show here: the popup sidebar
  // already renders the searchable list, so only render the list when the
  // user explicitly asks for it instead of the sphere.
  if (!sphereAvailable) return null;

  return (
    <div className={className ?? 'tech-sphere-shell'}>
      <div className="tech-sphere-toolbar">
        <button
          type="button"
          className="tech-sphere-toggle"
          aria-pressed={showList}
          onClick={() => setShowList((v) => !v)}
        >
          {showList ? t.viewAsSphere : t.viewAsList}
        </button>
      </div>
      {showList ? (
        <TechSearch items={listItems} selectedName={selectedName} onSelect={onSelect} />
      ) : (
        <div aria-hidden="true" className="tech-sphere-surface">
          <Suspense fallback={<div className="tech-sphere-loading" />}>
            <LazyGlobe skills={toGlobeSkills(items)} onSelect={onSelect} selectedName={selectedName} />
          </Suspense>
        </div>
      )}
    </div>
  );
}
