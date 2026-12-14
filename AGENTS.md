# NÂRİN İstanbul Fine Jewellery — Adakan Software

The owner approved the existing v0 storefront. Its design is locked for this
project's lifetime. These rules apply to every session and delegated agent.

## Scope and approval

- Work on the existing frontend. Do not add backend infrastructure, databases,
  authentication, payments, admin dashboards or external API integrations.
- Preserve Turkish content, product facts, images and the Adakan Software
  credit. Never invent business details or certifications.
- Prefer fixes that leave the rendered appearance unchanged. The current
  authorization covers interaction bugs only. Preserve catalog membership,
  counter rules and displayed content unless the owner approves changes.
- Before any visible change, stop and request explicit approval. Describe
  the change, reason, affected files and components, visual effect and any
  nonvisual alternative. Never infer visual approval from permission to fix a bug.

## Protected design

Preserve the homepage, hero, section order, page compositions, branding,
logo, photography, crops, image placement and aspect ratios. Keep the header,
navigation, footer, product cards, collection layouts, buttons and icons intact.
Keep colors, backgrounds, borders, dividers, fonts, sizes, weights, tracking,
line heights, spacing, widths, grids, responsive layouts, animations and overall
visual atmosphere. No global CSS rewrites, token replacement, aesthetic
Tailwind changes, generic component substitutions or visual normalization.
Do not remove UI, add sections, replace assets or introduce new design patterns.
Approved new states and pages must reuse existing components, typography,
colors, layout, spacing, buttons, animation and photography direction.

## Verification

1. Inspect the source and existing changes, run the app locally and establish
   a Git checkpoint without disturbing unrelated work. Record existing
   interactions and the original visual baseline before implementation.
2. Capture all existing pages when browser tooling is available. Use widths
   360, 390, 430, 768, 1024, 1440 and 1920 px. Keep original screenshots
   separate from subsequent runs. Record viewport heights and browser settings.
3. Run build, independent TypeScript checks and relevant interaction tests.
   After each phase compare updated pages and states to the original baseline.
   Treat unapproved visual differences as regressions. Correct only changes
   introduced by the current work. Do not revert unrelated user changes.
4. Report actual checks, differences and limitations. Never claim visual
   verification without performing the comparison. If a fix cannot preserve
   the approved appearance, stop that change and ask the owner.
