# Design Tokens (Minimalist System)

This project uses a reduced, accessible palette and minimal component styles. Tokens are defined as CSS variables in `src/styles/globals.css` and mapped into Tailwind in `tailwind.config.js`.

Primary brand color (from logo): `#1E6FEA`

## Core Tokens

- --color-background: App background
- --color-surface: Cards, panels, sheets
- --color-border: Dividers and outlines
- --color-text: Primary content
- --color-text-muted: Secondary/tertiary text
- --color-primary: Brand / primary actions
- --color-destructive: Dangerous actions and errors

Dark mode variants are provided under `.dark` using the same token names.

## Usage

- Prefer tokens via Tailwind classes (e.g., `bg-background`, `text-text`, `border-border`, `bg-primary`, `text-muted`).
- Avoid gradients, glassmorphism, heavy shadows, and decorative hover effects.
- Restrict shadows to a minimal elevation scale.

## Accessibility

- Tokens target WCAG AA contrast on both light and dark themes.
- Focus-visible state uses a high-contrast outline with `--color-border` and/or `--color-primary`.

## Deprecation

Legacy pastels, gradients, and excess semantic colors are deprecated. Do not add new variants outside the core tokens. Migrate existing usages to the tokens during feature work.
