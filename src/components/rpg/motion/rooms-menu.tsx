import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronDown } from 'lucide-react';
import { ObjectArt } from '../art';

export type RoomsMenuItem = { id: string; name: string; category: string; art: string };

/**
 * Header dropdown that jumps straight to a room. Follows the menu-button
 * pattern: arrow keys move, Home/End jump, Escape or a click outside closes
 * and focus returns to the trigger.
 */
export function RoomsMenu({
  label,
  items,
  onSelect,
}: {
  label: string;
  items: RoomsMenuItem[];
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;
    itemRefs.current[0]?.focus();
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  };

  const onMenuKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const list = itemRefs.current.filter(Boolean) as HTMLButtonElement[];
    const index = list.indexOf(document.activeElement as HTMLButtonElement);
    const focusAt = (i: number) => list[(i + list.length) % list.length]?.focus();
    if (event.key === 'ArrowDown') focusAt(index + 1);
    else if (event.key === 'ArrowUp') focusAt(index - 1);
    else if (event.key === 'Home') focusAt(0);
    else if (event.key === 'End') focusAt(list.length - 1);
    else if (event.key === 'Escape') close();
    else if (event.key === 'Tab') setOpen(false);
    else return;
    if (event.key !== 'Tab') event.preventDefault();
  };

  return (
    <div className="rooms-menu" ref={root}>
      <button
        ref={trigger}
        type="button"
        className="rooms-menu-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' && !open) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        {label}
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      <div
        id={menuId}
        role="menu"
        aria-label={label}
        className="rooms-menu-list"
        data-open={open || undefined}
        hidden={!open}
        onKeyDown={onMenuKey}
      >
        {items.map((item, i) => (
          <button
            key={item.id}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            type="button"
            role="menuitem"
            tabIndex={-1}
            className="rooms-menu-item"
            onClick={() => {
              close(false);
              onSelect(item.id);
            }}
          >
            <ObjectArt kind={item.art} />
            <span>
              <strong>{item.name}</strong>
              <small>{item.category}</small>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
