import { useRef, type KeyboardEvent } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/use-theme';
import { useLang } from '@/hooks/use-lang';
import type { Theme } from '@/lib/theme';

const OPTIONS: { value: Theme; Icon: typeof Sun }[] = [
  { value: 'light', Icon: Sun },
  { value: 'dark', Icon: Moon },
];

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const { t } = useLang();
  const labels: Record<Theme, string> = { light: t.themeLight, dark: t.themeDark };
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const current = OPTIONS.findIndex((o) => o.value === theme);
    let next: number;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (current + 1) % OPTIONS.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (current - 1 + OPTIONS.length) % OPTIONS.length;
    else return;
    e.preventDefault();
    const opt = OPTIONS[next];
    if (opt) {
      setTheme(opt.value);
      refs.current[next]?.focus();
    }
  }

  return (
    <div role="radiogroup" aria-label={t.themeLabel} className="theme-toggle" onKeyDown={onKeyDown}>
      {OPTIONS.map(({ value, Icon }, i) => {
        const label = labels[value];
        const checked = theme === value;
        return (
          <button
            key={value}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            className={`theme-toggle-btn pixel-button${checked ? ' theme-toggle-active' : ''}`}
            onClick={() => setTheme(value)}
            aria-label={label}
          >
            <Icon size={14} aria-hidden="true" />
            <span className="theme-toggle-label">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
