// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import TechSphere from './tech-sphere';

vi.mock('@/lib/webgl', () => ({ canUse3D: vi.fn(() => true) }));
// The real globe needs WebGL; a light stand-in exercises the selection contract.
vi.mock('./SkillsGlobeAdapter', () => ({
  default: ({ skills, onSelect }: { skills: { name: string }[]; onSelect?: (n: string) => void }) => (
    <ul>
      {skills.map((s) => (
        <li key={s.name}>
          <a role="button" aria-label={s.name} onClick={() => onSelect?.(s.name)}>
            {s.name}
          </a>
        </li>
      ))}
    </ul>
  ),
}));

const items = [
  { name: 'React', category: 'Front-end', level: 3 },
  { name: 'Docker', category: 'Ferramentas', level: 1 },
];

afterEach(() => {
  cleanup();
});

describe('TechSphere', () => {
  it('renders the globe without a list toggle', async () => {
    render(<TechSphere items={items} reducedMotion={false} />);
    expect(await screen.findByLabelText('React')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Ver como lista' })).toBeNull();
  });

  it('renders nothing with reduced motion (the popup sidebar already lists everything)', () => {
    const { container } = render(<TechSphere items={items} reducedMotion={true} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('calls onSelect when a sphere item is clicked', async () => {
    const onSelect = vi.fn();
    render(<TechSphere items={items} onSelect={onSelect} reducedMotion={false} />);
    fireEvent.click(await screen.findByLabelText('React'));
    expect(onSelect).toHaveBeenCalledWith('React');
  });
});
