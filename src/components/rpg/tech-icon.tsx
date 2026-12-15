import type { CSSProperties } from 'react';
import {
  siCss,
  siDotnet,
  siGit,
  siGithub,
  siGodotengine,
  siHtml5,
  siJavascript,
  siNodedotjs,
  siOpenjdk,
  siPython,
  siReact,
  siSpringboot,
  siTypescript,
  siUipath,
} from 'simple-icons';

type Glyph = { path: string; hex: string };

/** Database cylinder, for SQL engines that have no brand mark in simple-icons. */
const DATABASE =
  'M12 2C7.03 2 3 3.57 3 5.5v13C3 20.43 7.03 22 12 22s9-1.57 9-3.5v-13C21 3.57 16.97 2 12 2zm0 2c4.42 0 7 1.27 7 1.5S16.42 7 12 7 5 5.73 5 5.5 7.58 4 12 4zm7 14.5c0 .23-2.58 1.5-7 1.5s-7-1.27-7-1.5v-2.56C6.6 16.6 9.2 17 12 17s5.4-.4 7-1.06zm0-4.5c0 .23-2.58 1.5-7 1.5s-7-1.27-7-1.5v-2.56C6.6 12.1 9.2 12.5 12 12.5s5.4-.4 7-1.06zm0-4.5c0 .23-2.58 1.5-7 1.5S5 9.73 5 9.5V7.94C6.6 8.6 9.2 9 12 9s5.4-.4 7-1.06z';

const ICONS: Record<string, Glyph> = {
  Java: { path: siOpenjdk.path, hex: 'E76F00' },
  TypeScript: siTypescript,
  JavaScript: siJavascript,
  Python: siPython,
  'C#': { path: siDotnet.path, hex: '9B4F96' },
  HTML: siHtml5,
  CSS: siCss,
  React: siReact,
  'Node.js': siNodedotjs,
  'Spring Boot': siSpringboot,
  SQL: { path: DATABASE, hex: '4479A1' },
  'SQL Server': { path: DATABASE, hex: 'CC2927' },
  Git: siGit,
  GitHub: siGithub,
  RPA: siUipath,
  Godot: siGodotengine,
};

/** Brand marks that are near-black would vanish on the dark theme; they follow the text colour instead. */
function isDark(hex: string) {
  const n = parseInt(hex, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 60;
}

export function techColor(name: string) {
  const glyph = ICONS[name];
  if (!glyph || isDark(glyph.hex)) return 'var(--foreground)';
  return `#${glyph.hex}`;
}

/** The technology's logo on a tinted tile; falls back to its initial. */
export function TechIcon({ name, size = 28, className = '' }: { name: string; size?: number; className?: string }) {
  const glyph = ICONS[name];
  const color = techColor(name);
  const style = { '--tech': color, width: size, height: size } as CSSProperties;
  return (
    <span className={`tech-icon ${className}`} style={style} aria-hidden="true">
      {glyph ? (
        <svg viewBox="0 0 24 24">
          <path d={glyph.path} />
        </svg>
      ) : (
        <span className="tech-icon-letter">{name.slice(0, 1)}</span>
      )}
    </span>
  );
}
