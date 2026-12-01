---
name: concentric-radius
description: Calculate the border radius of a rounded element nested inside another rounded element (button in a card, image in a card, input in a field group, avatar in a frame, tab in a tab bar, menu item in a dropdown) so the corners share a center. Use whenever writing, reviewing, or auditing CSS where a child with border-radius sits inside a parent with border-radius, or when the user mentions concentric, nested, or mismatched corners.
---

# Concentric border radius

When a rounded element sits inside a rounded container, giving both the same radius makes the inner corner look too round and the gap between them look uneven at the corners. The corners look right when they share one center point.

## The rule

```
inner radius = outer radius - (border width + padding)
```

- **outer radius**: the container's `border-radius`.
- **border width**: the container's border, because the gap is measured from the container's outer edge to the inner element's edge.
- **padding**: the space between the container's inside edge and the inner element.
- **Clamp at a minimum**, 0 by default. In CSS, `max()` needs a unit on zero: `max(0px, ...)`.
- **Different padding per axis**: compute each axis on its own and write an elliptical radius, `border-radius: <x>px / <y>px`.

When the gap is as large as the outer radius or larger, the raw result is 0 or below. At that point the corners cannot share a center, and the two shapes no longer read as nested. Give the inner element its own radius from the design system, no larger than the outer radius, instead of a concentric value.

## How to apply it

1. Read the container's `border-radius`, `border-width`, and the padding (or gap) around the inner element from the actual CSS, not from memory.
2. Run the calculator instead of doing the arithmetic in your head:

   ```bash
   node .claude/skills/concentric-radius/scripts/radius.js --outer 12 --padding 4 --border 1
   # outer 12px, gap 1 + 4
   # inner border-radius: 7px;
   ```

   Options: `--padding-x` and `--padding-y` for different padding per axis, `--min` for a minimum radius, and `--json` for machine-readable output. All values are in pixels.
3. Write the value with a short comment naming the source numbers, so the next person can see where it came from:

   ```css
   .card { border-radius: 12px; border: 1px solid; padding: 4px; }
   .card > .button { border-radius: 7px; /* 12 - (1 + 4), concentric with .card */ }
   ```

4. When the values live in custom properties, compute in CSS so the relationship survives later changes:

   ```css
   .card {
     --outer-radius: 12px;
     --border-width: 1px;
     --gap: 4px;
     border-radius: var(--outer-radius);
     border: var(--border-width) solid;
     padding: var(--gap);
   }
   .card > .button {
     border-radius: max(0px, calc(var(--outer-radius) - var(--border-width) - var(--gap)));
   }
   ```

## When auditing

Flag a nested pair when the inner radius differs from the concentric value by more than 1px, and report both numbers. For example: `.card` 12px with 1px border and 4px padding, `.button` 8px, expected 7px. Do not flag pairs where the gap is at least the outer radius; those are no longer nested shapes (see above).

This skill only decides the relationship between nested radii. Which outer radius a product uses is a design decision for `DESIGN.md`, and with antislop installed, R-11 (radius consistent with the design system, not everything pill-shaped) still applies.
