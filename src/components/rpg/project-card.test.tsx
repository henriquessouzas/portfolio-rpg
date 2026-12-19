// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Project } from '@/lib/portfolio-data';
import { ProjectCard } from './project-card';

afterEach(cleanup);

const minimal: Project = { name: 'Projeto', status: ['in-development'], description: 'Um texto.' };

describe('ProjectCard', () => {
  it('leaves out every optional field without content', () => {
    const { container } = render(
      <ProjectCard project={{ ...minimal, technologies: [], contribution: '', demoUrl: '', codeUrl: '' }} />,
    );
    expect(screen.getByRole('region', { name: 'Projeto' })).toBeTruthy();
    expect(screen.getByText('Em desenvolvimento')).toBeTruthy();
    expect(screen.getByText('Um texto.')).toBeTruthy();
    expect(container.querySelector('a, button, img, ul, h5')).toBeNull();
  });

  it('shows the optional fields that are filled in', () => {
    render(
      <ProjectCard
        project={{
          ...minimal,
          status: ['published', 'in-development'],
          technologies: ['TypeScript'],
          contribution: 'Minha parte.',
          image: { src: '/tela.png', alt: 'Tela inicial' },
          demoUrl: 'https://example.com/demo',
          codeUrl: 'https://example.com/code',
        }}
      />,
    );
    expect(screen.getByText('Publicado')).toBeTruthy();
    expect(screen.getByText('Em desenvolvimento')).toBeTruthy();
    expect(screen.getByText('TypeScript')).toBeTruthy();
    expect(screen.getByText('Minha parte.')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Tela inicial' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Testar' }).getAttribute('href')).toBe('https://example.com/demo');
    expect(screen.getByRole('link', { name: 'Ver código' }).getAttribute('href')).toBe('https://example.com/code');
  });
});
