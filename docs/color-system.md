# Color system

All raw CSS color values live in `src/app/tokens.css`, imported once by `globals.css`. CSS Modules inherit these custom properties; they do not import the token file themselves.

The migration preserves existing color values. Exact duplicates share a definition, while distinct shades retain named roles. Ticket categories and admin states keep their own organized palettes.

## Choosing a token

- Use shared roles such as `--surface-page`, `--text-primary`, `--text-inverse`, `--text-price`, `--border-default` and `--focus-ring` for normal component styling.
- Use the menu, footer, legal and admin role groups when a component has an intentional variation.
- Ticket styles bind their local `--ticket-*` and `--foil-*` settings to the shared category palette. RGB channel tokens drive the transparent foil effects and their opaque equivalents together.
- Palette primitives define the underlying brand colors. Prefer semantic roles in component rules so a future palette change does not tie unrelated uses together accidentally.
- `transparent` and `currentColor` remain valid CSS keywords. Functional masks use the shared black/white primitives.
- Existing `--brand`, `--foreground`, `--primary` and other compatibility variables resolve to the shared system. Tailwind's existing mappings remain available.

```css
.page {
  background: var(--surface-page);
  color: var(--text-primary);
}

.price {
  color: var(--text-price);
}
```

Change a shared role to update that purpose throughout the site. Change a palette primitive when the underlying brand color should change everywhere it is used. Review desktop and mobile screenshots when deliberately changing a value.

Run `npm run check:colors` to detect raw colors outside the shared file, missing shared dependencies, circular token references, and inline button-color literals. The normal `npm run lint` command also runs this check. Raw color data inside original images and SVG assets is outside this stylesheet rule.
