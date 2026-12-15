// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TravelDock, type TravelDockRoom } from './travel-dock';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const rooms: TravelDockRoom[] = [
  { id: 'B', name: 'Library', art: 'books' },
  { id: 'T', name: 'Throne Room', art: 'throne' },
];

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

function render(current: 'B' | 'T' | null, onTravel = vi.fn(), onMapClick = vi.fn()) {
  act(() =>
    root.render(
      <TravelDock
        label="Quick travel"
        mapLabel="Map"
        youAreHere="You are here"
        travelTo={(name) => `Travel to ${name}`}
        rooms={rooms}
        current={current}
        onMap={current === null}
        visited={['B']}
        onMapClick={onMapClick}
        onTravel={onTravel}
      />,
    ),
  );
  return { onTravel, onMapClick };
}

describe('TravelDock', () => {
  it('travels to another room', () => {
    const { onTravel } = render('B');
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Travel to Throne Room"]')!.click());
    expect(onTravel).toHaveBeenCalledWith('T');
  });

  it('marks the current room and ignores clicks on it', () => {
    const { onTravel } = render('B');
    const here = host.querySelector<HTMLButtonElement>('[aria-current="location"]')!;
    expect(here.getAttribute('aria-label')).toBe('Library · You are here');
    act(() => here.click());
    expect(onTravel).not.toHaveBeenCalled();
  });

  it('goes back to the map', () => {
    const { onMapClick } = render('T');
    act(() => host.querySelector<HTMLButtonElement>('.travel-dock-map')!.click());
    expect(onMapClick).toHaveBeenCalledOnce();
  });
});
