# Design Direction

## Design objective

The website must create an immediate premium impression.

The design should communicate:
- seriousness,
- expertise,
- elegance,
- technical clarity,
- modernity.

## Visual principles
- sober
- premium
- mobile-first
- minimal but striking
- smooth and polished
- visually controlled

## Current preferences
- Typography: **Satoshi**
- Style: premium tech
- Layout: likely Bento-inspired
- Footer: minimal
- Navigation: simple anchor-based scroll
- Icons: small, refined, carefully chosen
- Motion: smooth, elegant, restrained

## Avoid
- noisy effects
- overloaded pages
- fake startup aesthetics
- training-sales vibes
- geeky UI clichés
- visual clutter

## Open design decisions
Still to define:
- final color palette
- exact Bento intensity
- exact icon set
- photography style and selection
- whether dark references influence the final palette

## Resolved (2026-09 redesign)

All the open decisions above are now locked — see [redesign-2026-09.md](redesign-2026-09.md):
- **Palette:** Neutral + Iris (bg `#0b0b10`, accent `#8d8af0`), dark only
- **Typography:** Satoshi Variable (self-hosted), headings + body
- **Layout:** section-based one-page with card/bento-flavored grids
- **Icons:** astro-icon with mdi + skill-icons packs
- **Motion:** restrained reveals only; matrix rain and floating effects removed (they were on the "Avoid" list)

## Superseded — "Wow électrique" (2026-12-15)

Camille a demandé explicitement un effet « whaou » (animations stylées,
couleurs qui claquent) en gardant contenus et fonctionnalités. La direction
« sober / restrained » ci-dessus est donc dépassée sur la forme (pas sur le
fond : même structure, mêmes données, même ton sobre du contenu) :

- **Palette:** indigo-noir profond `#070514`, accent iris éclairci `#a78bfa`,
  néons violet `#7c3aed` → cyan `#22d3ee` → rose `#f472b6` en dégradés animés
  (textes/titres en dégradé, bordures de cartes au survol, halos).
- **Fond:** aurora fixe animée (3 blobs flous en dérive lente, `global.css`)
  + barre de progression de scroll en dégradé + scrollbar dégradée.
- **Motion:** reveal au scroll unifié (`.reveal-scroll`, blur + easing
  ressort, variantes gauche/droite/zoom), anneau conique rotatif sur la
  photo du hero, CTA dégradé animé avec reflet balayant, halo « spotlight »
  qui suit le curseur sur les cartes (`.spotlight`, `scripts/spotlight.ts`),
  soulignement dégradé de la nav active.
- **Accessibilité inchangée:** `prefers-reduced-motion` coupe toutes les
  animations, focus visible cyan, aucun contenu masqué sans JS.