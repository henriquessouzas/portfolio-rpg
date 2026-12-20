import { describe, expect, it } from 'vitest';
import {
  castleMap,
  castleNavigationGrid,
  castleObstacles,
  certificateBooks,
  entrance,
  findPath,
  getRooms,
  profile,
  rooms,
} from './portfolio-data';

const findProject = (lang: 'pt' | 'en', name: string) =>
  getRooms(lang)
    .flatMap((room) => room.objects)
    .find((obj) => obj.project?.name === name)?.project;

describe('castle pathfinding', () => {
  it('reaches every room from the entrance without crossing walls', () => {
    for (const room of rooms) {
      const path = findPath(entrance, room.destination);
      expect(path[0]).toEqual(entrance);
      expect(path.at(-1)).toEqual(room.destination);
      path.forEach((tile, i) => {
        expect(castleMap[tile.y]?.[tile.x]).not.toBe('#');
        const previous = path[i - 1];
        if (previous) expect(Math.abs(previous.x - tile.x) + Math.abs(previous.y - tile.y)).toBe(1);
      });
    }
  });
  it('connects every pair of rooms', () => {
    rooms.forEach((a) =>
      rooms.forEach((b) =>
        expect(findPath(a.destination, b.destination).at(-1)).toEqual(b.destination),
      ),
    );
  });
  it('walks around the courtyard fountain on every route', () => {
    for (const start of [entrance, ...rooms.map((room) => room.destination)]) {
      for (const room of rooms) {
        const path = findPath(start, room.destination);
        expect(path.at(-1)).toEqual(room.destination);
        path.forEach((tile) => expect(castleNavigationGrid[tile.y]?.[tile.x]).not.toBe('#'));
        expect(
          path.some((tile) => castleObstacles.some((p) => p.x === tile.x && p.y === tile.y)),
        ).toBe(false);
      }
    }
  });
  it('rejects walls, out of bounds, and unreachable targets', () => {
    expect(findPath(entrance, { x: 0, y: 0 })).toEqual([]);
    expect(findPath(entrance, { x: -1, y: 0 })).toEqual([]);
    expect(findPath({ x: 0, y: 0 }, { x: 2, y: 0 }, ['.#.'])).toEqual([]);
  });
  it('handles the current position as a destination', () => {
    expect(findPath(entrance, entrance)).toEqual([entrance]);
  });

  it('uses clean certificate names without codes, duplicated entries, or institution noise', () => {
    expect(certificateBooks.some((book) => book.title === 'AI Fundamentals with IBM SkillsBuild')).toBe(true);
    expect(certificateBooks.some((book) => book.title === 'Introduction to Cybersecurity')).toBe(true);
    expect(certificateBooks.every((book) => !/[0-9]{6,}/.test(book.title))).toBe(true);
    expect(certificateBooks.every((book) => !/cotemig/i.test(book.title))).toBe(true);
    expect(new Set(certificateBooks.map((book) => book.title)).size).toBe(certificateBooks.length);
  });

  it('groups Arsenal items by objective technology categories and tracks known skills', () => {
    const arsenal = rooms.find((room) => room.id === 'R');
    expect(arsenal).toBeDefined();
    expect(arsenal?.objects.every((obj) => Array.isArray(obj.categories) && obj.categories.length > 0)).toBe(true);
    expect(arsenal?.objects.flatMap((obj) => obj.categories ?? [])).toEqual(
      expect.arrayContaining(['Linguagens', 'Front-end', 'Back-end', 'Dados', 'Ferramentas']),
    );
    expect(profile.technologies.some((tech) => tech.category === 'Front-end' && tech.name === 'React')).toBe(true);
  });

  it.each([
    ['pt', 'Poção azul', 'Poção verde', 'Caldeirão'],
    ['en', 'Blue Potion', 'Green Potion', 'Cauldron'],
  ] as const)('shows each project only on its own laboratory object (%s)', (lang, blue, green, cauldron) => {
    const withProject = getRooms(lang).flatMap((room) => room.objects.filter((obj) => obj.project));
    expect(withProject.map((obj) => [obj.name, obj.project?.name])).toEqual([
      [blue, 'Invada o Castelo'],
      [green, 'Aurora'],
      [cauldron, 'Alquimista'],
    ]);
  });

  it.each([
    ['pt', 'Aurora é um jogo'],
    ['en', 'Aurora is a game'],
  ] as const)('describes Aurora without linking to its private repository (%s)', (lang, text) => {
    const project = findProject(lang, 'Aurora');
    expect(project?.status).toEqual(['in-development']);
    expect(project?.description).toContain(text);
    expect(project?.codeUrl).toBeUndefined();
    expect(project?.demoUrl).toBeUndefined();
  });

  it.each(['pt', 'en'] as const)('links Invada o Castelo to its site and code (%s)', (lang) => {
    expect(findProject(lang, 'Invada o Castelo')).toMatchObject({
      status: ['published', 'in-development'],
      demoUrl: 'https://invada-o-castelo.vercel.app',
      codeUrl: 'https://github.com/henriquessouzas/invada-o-castelo',
    });
  });

  it.each(['pt', 'en'] as const)('links Alquimista to its code while it has no demo (%s)', (lang) => {
    const project = findProject(lang, 'Alquimista');
    expect(project?.status).toEqual(['in-development']);
    expect(project?.codeUrl).toBe('https://github.com/henriquessouzas/alquimista');
    expect(project?.demoUrl).toBeUndefined();
  });
});
