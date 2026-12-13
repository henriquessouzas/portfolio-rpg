# CREDITS

## Original reference — SkillsGlobe

- Source: `src/components/rpg/tech-sphere/original/SkillsGlobe.jsx`
- Origin: professor-provided reference component for a 3D tech globe using three.js / @react-three/fiber.
- Author/credit: the original file does not declare a named author or explicit license. The professor's name is therefore not confirmed in the current source copy.

## Local adaptation — SkillsGlobeAdapter

- File: `src/components/rpg/tech-sphere/SkillsGlobeAdapter.tsx`
- This file is a TypeScript port of the original `SkillsGlobe.jsx`.
- Changes from the original (minimal, for compilation only):
  1. `import { useTranslation } from 'react-i18next'` → inline shim mapped onto the app's PT/EN dictionary (`useLang`).
  2. `import { useTheme } from '../theme/themeContext'` → `@/hooks/use-theme` (project's own hook).
  3. `import './SkillsGlobe.css'` → `./original/SkillsGlobe.css` (path adjusted).
  4. TypeScript type annotations added throughout.
  5. `icon` prop accepts `string` (single letter) in addition to a React component.
  6. Optional `onSelect`/`selectedName` props: items select a technology in-page instead of opening a link.
- All logic and constants are otherwise identical to the original.

## Pixel art effects — pixelfx

- Files: `src/assets/fx/torch.png`, `src/assets/fx/arcane-orb.png`, `src/assets/fx/collect-burst.png`
- Rendered as sprite sheets from [pixelfx](https://github.com/patch-gg/pixelfx) (`fire/torch`, `arcane/arcane-orb` recoloured to the site's mana blue, `pickups/collect-burst`).
- License: MIT — Copyright (c) 2026 Patch, Copyright (c) 2026 Hugo Duprez (effects adapted from Sprite Fusion's open-source pixel art VFX).

## Legal note

No explicit license was found in the original reference files. Public publication or redistribution of the adapted code should wait for the professor's written confirmation before release.
