---
name: web-design-guidelines
description: Review UI code for Web Interface Guidelines compliance. Use when asked to "review my UI", "check accessibility", "audit design", "review UX", or "check my site against best practices".
metadata:
  author: vercel
  version: "1.0.0"
  source: vercel-labs/agent-skills@web-design-guidelines
---

# Web Interface Guidelines

Review files for compliance with Web Interface Guidelines.

## How It Works

1. Read the rules below
2. Read the specified files (or prompt user for files/pattern)
3. Check against all rules
4. Output findings in the terse `file:line` format

## Categories Covered

- **Accessibility** (aria-labels, semantic HTML, keyboard handlers)
- **Focus States** (visible focus, focus-visible patterns)
- **Forms** (autocomplete, validation, error handling)
- **Animation** (prefers-reduced-motion, compositor-friendly transforms)
- **Typography** (curly quotes, ellipsis, tabular-nums)
- **Images** (dimensions, lazy loading, alt text)
- **Performance** (virtualization, layout thrashing, preconnect)
- **Navigation & State** (URL reflects state, deep-linking)
- **Dark Mode & Theming** (color-scheme, theme-color meta)
- **Touch & Interaction** (touch-action, tap-highlight)
- **Locale & i18n** (Intl.DateTimeFormat, Intl.NumberFormat)

## Concrete Rules to Apply

### Accessibility
- Interactive elements use `<button>` or `<a>`, never `<div>` with onClick.
- Every form input has an associated `<label>` (via `for`/`id` or wrapping).
- Icon-only buttons have `aria-label`.
- Headings follow strict h1 → h6 order with no skips.
- Decorative SVGs have `aria-hidden="true"`; informative SVGs have `<title>` or `aria-label`.
- Live regions (`aria-live="polite"`) for async updates like toast/queue changes.

### Focus States
- Never `outline: none` without a replacement focus style.
- Use `:focus-visible` (not `:focus`) so mouse clicks don't show rings.
- Custom focus rings should be ≥ 2px and contrast ≥ 3:1 against background.

### Forms
- Inputs declare `autocomplete` (e.g. `name`, `email`, `current-password`).
- `inputmode` set on numeric/email/tel mobile inputs.
- Error messages reference the field via `aria-describedby`.
- Submit buttons disabled state must still communicate why.

### Animation
- Wrap non-essential animations in `@media (prefers-reduced-motion: no-preference)`.
- Animate `transform` / `opacity`, not `top` / `left` / `width` / `height`.
- Stagger reveals with `animation-delay` rather than per-element `setTimeout`.
- Page-load animations should finish under 800ms total.

### Typography
- Use curly quotes “ ” ‘ ’ in copy, not straight ".
- Use `…` ellipsis, not three dots.
- Numerical columns use `font-variant-numeric: tabular-nums`.
- Body line-height ≥ 1.5; headings 0.9–1.1.
- Body font size ≥ 16px on mobile.

### Images
- Every `<img>` declares `width` and `height` to prevent CLS.
- Below-the-fold images use `loading="lazy"`.
- Critical hero image preloaded with `<link rel="preload" as="image">`.
- Decorative images have empty `alt=""`.

### Performance
- Long lists (>50 items) virtualized.
- Avoid forced sync layout (reading `offsetHeight` after writing styles).
- Use `<link rel="preconnect">` for cross-origin asset hosts.
- Defer non-critical JS with `<script defer>` or dynamic import.

### Navigation & State
- View state (selected tab, filter, modal) reflected in URL where shareable.
- Back button restores prior view.
- 404 returns proper status code, not just a styled page.

### Dark Mode & Theming
- Set `<meta name="color-scheme" content="dark light">`.
- Set `<meta name="theme-color">` for mobile browser chrome.
- Avoid hard-coded white/black; use CSS variables driven by media query.

### Touch & Interaction
- Tap targets ≥ 44×44 px.
- Set `touch-action: manipulation` on buttons to remove 300ms delay.
- Disable `-webkit-tap-highlight-color` only if you replace it with a visible state.

### Locale & i18n
- Format dates with `Intl.DateTimeFormat`, not string concat.
- Format numbers with `Intl.NumberFormat`.
- Currency formatting uses the user's locale, not hard-coded `$`.

## Output Format

When auditing, report findings as:

```
src/views/Player.tsx:42  no-aria-label-on-icon-button
src/views/Profile.tsx:88 missing-prefers-reduced-motion-guard
```

Group by severity: `error` (a11y blockers, broken keyboard nav), `warn` (best practice), `info` (style nit). End with a one-line summary count.
