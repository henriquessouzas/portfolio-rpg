/**
 * Fixed pixel-art palette for the room interiors. Like the castle map, the
 * rooms keep their own lighting in both themes, so these are plain colours
 * rather than theme tokens. Each material has a dark / base / light step so
 * every piece can be shaded from a top-left light.
 */
export const P = {
  o: '#1a1220',
  void: '#0c080e',

  woodDk: '#3e2418',
  wood: '#6a3f26',
  woodMd: '#86532f',
  woodLt: '#a86c3c',
  woodHi: '#c98e52',

  stoneDk: '#2e2c36',
  stone: '#4a4856',
  stoneMd: '#625f70',
  stoneLt: '#7e7b8e',
  stoneHi: '#9c99ac',

  gold: '#e0a440',
  goldDk: '#9a6a22',
  goldHi: '#ffe08a',

  red: '#a8303a',
  redDk: '#661c28',
  redHi: '#d85a52',

  blue: '#3458a8',
  blueDk: '#1f3070',
  blueHi: '#6a9ae6',

  green: '#3a8a48',
  greenDk: '#1f5232',
  greenHi: '#7cc86a',

  purple: '#6a3488',
  purpleDk: '#40205a',
  purpleHi: '#a86ac8',

  teal: '#2a8080',
  tealDk: '#164a4e',

  paper: '#f2e6c8',
  paperDk: '#c8b48a',

  steel: '#8a94a6',
  steelDk: '#525c6c',
  steelHi: '#d0d8e4',
  iron: '#2c2a34',

  glass: '#a8e0f0',

  fire: '#ff8a2a',
  fireHi: '#ffd25a',
  fireDk: '#c83a1a',

  leaf: '#3e8a3a',
  leafDk: '#245a28',
  leafHi: '#78c050',

  pot: '#b0563a',
  potDk: '#7a3424',
  potHi: '#d27a52',

  night: '#16224e',
  nightHi: '#2e4a8e',
  moon: '#eef2fc',
} as const;

/** Small deterministic hash so generated details (books, stones) never change between renders. */
export function hash(n: number): number {
  let x = (n ^ 61) ^ (n >>> 16);
  x = x + (x << 3);
  x = x ^ (x >>> 4);
  x = Math.imul(x, 0x27d4eb2d);
  x = x ^ (x >>> 15);
  return x >>> 0;
}
