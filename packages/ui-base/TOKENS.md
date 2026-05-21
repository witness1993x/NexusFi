# Design Tokens

Single source: `packages/ui-base/src/tokens.json`.
CSS mirror: `apps/web/src/styles/globals.css` (`@layer base { :root { ... } }`).

## Tiers

1. **Primitive** — raw scale values. `lime-500`, `neutral-950`, `green-400`, `radius.md`, `spacing.4`. Never reference primitives in product code; reference semantic tokens.
2. **Semantic** — meaning-bound. `--semantic-up`, `--text-muted-time`, `--brand-muted`. This is the layer product code consumes.
3. **Component** — last-resort, component-scoped. Empty by default; promote to semantic once 3+ components share a value.

## Naming

- CSS variables follow `--<scope>-<name>`:
  - `--aw-*` (legacy Axiom Web tier) is kept untouched — downstream still reads it.
  - `--semantic-*` for signaling (up/down/long/short/bid/ask/yes/no).
  - `--brand-*` for brand chrome decoupled from the primary CTA hue.
  - `--text-*` for typography color slots.
- JSON keys use kebab-case. `$value` holds the resolved literal; nested aliases use `{path.to.token}`.

## Adding a token

1. Add the primitive in `tokens.json` under `primitive.color.*` (or spacing/radius/typography).
2. If it carries product meaning, expose it under `semantic.*` with a `css` field naming the variable.
3. Mirror the CSS variable in `apps/web/src/styles/globals.css` under `@layer base { :root { ... } }`. Keep ordering: surface, text, semantic, brand, status.
4. If the token must be Tailwind-arbitrary-class consumable, no further work — `bg-[var(--semantic-up)]` works directly.
5. If the token should be a Tailwind class (e.g. `text-up`), extend the Tailwind theme in `apps/web/tailwind.config.*` or in the per-package theme bridge.

## Consuming

| Context | How to read |
| --- | --- |
| TSX className | `className="text-[var(--semantic-up)]"` or `bg-[var(--brand-muted)]` |
| Inline style | `style={{ color: "var(--semantic-down)" }}` |
| CSS / SCSS  | `color: var(--semantic-up);` |
| JS/TS logic | `import tokens from "@liberfi/ui-base/src/tokens.json"` (typed JSON) |
| HeroUI theme | bridged via `packages/ui-base/src/styles/heroui.ts` — keep that file in sync when adding brand tokens |

## What NOT to do

- Don't hard-code `#c7ff2e`, `#c8ff3d`, `#4ade80`, `#f6465b` in components. Use the semantic token.
- Don't repurpose `--aw-accent` for non-brand surfaces — that's what `--brand-muted` is for.
- Don't add a token without a `use` note when it's semantic — future maintainers need the intent.
