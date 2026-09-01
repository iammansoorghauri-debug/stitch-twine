# Dark mode layered palette

**Status:** Implemented in the repo (`src/app/globals.css` and related components). The sections below remain as a **reference** for the token layout and follow-up tweaks.

---

<details>
<summary>Historical: original apply instructions (now done in code)</summary>

Find the comment `COLOUR CUSTOMIZATION GUIDE` through the closing `}` of `.dark` (before `* { box-sizing`). Replace that entire region with the content in the collapsed section below.

<details>
<summary>globals.css — :root and .dark (copy from here)</summary>

```css
  /* ═══════════════════════════════════════════════════════════════
     🎨 COLOUR CUSTOMIZATION GUIDE — Edit these values to change
     the look of the entire website. Save the file to see changes.
     ───────────────────────────────────────────────────────────────
     --canvas          → deepest layer (gradient ends, footer in dark)
     --background      → main page “paper”
     --section-band    → full-width stripes (e.g. category rows on home)
     --surface         → panels, drawers, modals (mid elevation)
     --surface-elevated→ cards & tiles (brighter than --surface)
     --input-bg        → form fields (slightly inset vs cards)
     --card-bg         → product cards (usually = surface-elevated)
     --text-primary    → main body text
     --text-secondary  → muted text
     --accent-gold     → gold/tan accent (borders, labels)
     --soft-beige      → chips, hovers, subtle fills
     --pink-soft       → soft pink (badges, hover tints)
     --pink-light      → very light pink (hover backgrounds)
     --pink-medium     → medium pink (buttons, gradients)
     ═══════════════════════════════════════════════════════════════ */
  :root {
    --canvas:         #F0E9E0;
    --background:     #F6F2EA;
    --section-band:   #EDE6DA;
    --surface:        #FFFFFF;
    --surface-elevated: #FFFFFF;
    --input-bg:       #FFFFFF;
    --input-border:   rgba(196, 164, 132, 0.3);
    --text-primary:   #2E2E2E;
    --text-secondary: #6B6B6B;
    --accent-gold:    #C4A484;
    --soft-beige:     #EDE6DA;
    --pink-soft:      #F2C4CE;
    --pink-light:     #FAE8ED;
    --pink-medium:    #E8A0B0;
    --border-color:   rgba(196, 164, 132, 0.25);
    --shadow-soft:    0 4px 24px rgba(0, 0, 0, 0.06);
    --shadow-medium:  0 8px 40px rgba(0, 0, 0, 0.1);
    --shadow-card:    0 4px 24px rgba(0, 0, 0, 0.06), 0 1px 4px rgba(196, 164, 132, 0.1);
    --shadow-card-lg: 0 8px 40px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(196, 164, 132, 0.15);
    --shadow-card-hover: 0 20px 60px rgba(232, 160, 176, 0.3), 0 2px 8px rgba(196, 164, 132, 0.2);
    --shadow-drawer:  -8px 0 40px rgba(0, 0, 0, 0.18);
    --skeleton:       #e8e0d5;
    --radius:         0.75rem;
    --motion-fast:    180ms;
    --motion-base:    280ms;
    --motion-slow:    420ms;
    --ease-standard:  cubic-bezier(0.22, 1, 0.36, 1);
    --body-bg:        linear-gradient(135deg, #F5E6EA 0%, #F6F2EA 42%, #EDE6DA 100%);
    --nav-text:       #2E2E2E;
    --nav-hover-bg:   #F6F2EA;
    --dropdown-bg:    #FFFFFF;
    --dropdown-border:#EDE6DA;
    --mobile-bg:      rgba(255,255,255,0.95);
    --logo-text:      #2E2E2E;
    --glass-bg:       rgba(255, 255, 255, 0.88);
    --glass-border:   rgba(196, 164, 132, 0.2);
    --card-bg:        #FFFFFF;
    --scrollbar-track: #F6F2EA;
    --toast-bg:       rgba(255, 255, 255, 0.94);
    --toast-border:   rgba(196, 164, 132, 0.24);
    --overlay-tint:   rgba(255, 255, 255, 0.06);
    --footer-strip-bg:#2E2E2E;
  }

  .dark {
    --canvas:         #0f0c0a;
    --background:     #1a1614;
    --section-band:   #252019;
    --surface:        #2a231f;
    --surface-elevated: #352d27;
    --input-bg:       #1c1714;
    --input-border:   rgba(218, 182, 140, 0.22);
    --text-primary:   #F5EBE1;
    --text-secondary: #B9A99B;
    --accent-gold:    #DAB68C;
    --soft-beige:     #322a25;
    --pink-soft:      #8A606A;
    --pink-light:     #3d2e32;
    --pink-medium:    #D18B9D;
    --border-color:   rgba(218, 182, 140, 0.28);
    --shadow-soft:    0 4px 28px rgba(0, 0, 0, 0.45);
    --shadow-medium:  0 10px 44px rgba(0, 0, 0, 0.5);
    --shadow-card:    0 4px 28px rgba(0, 0, 0, 0.45), 0 1px 0 rgba(218, 182, 140, 0.1);
    --shadow-card-lg: 0 12px 48px rgba(0, 0, 0, 0.52), 0 2px 0 rgba(218, 182, 140, 0.08);
    --shadow-card-hover: 0 22px 56px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(209, 139, 157, 0.18), 0 0 32px rgba(209, 139, 157, 0.12);
    --shadow-drawer:  -12px 0 48px rgba(0, 0, 0, 0.55);
    --skeleton:       #3a322c;
    --body-bg:        linear-gradient(152deg, #0f0c0a 0%, #1a1614 38%, #221c18 72%, #14110e 100%);
    --nav-text:       #F5EBE1;
    --nav-hover-bg:   rgba(218, 182, 140, 0.12);
    --dropdown-bg:    #352d27;
    --dropdown-border: rgba(218, 182, 140, 0.2);
    --mobile-bg:      rgba(26, 22, 20, 0.97);
    --logo-text:      #F5EBE1;
    --glass-bg:       rgba(37, 31, 28, 0.92);
    --glass-border:   rgba(218, 182, 140, 0.18);
    --card-bg:        #3a322b;
    --scrollbar-track: #1a1614;
    --toast-bg:       rgba(42, 35, 31, 0.96);
    --toast-border:   rgba(218, 182, 140, 0.22);
    --overlay-tint:   rgba(0, 0, 0, 0.35);
    --footer-strip-bg:#0f0c0a;
  }
```

</details>

## 2. In the same file — `@layer utilities`

After `.bg-surface { ... }` add:

```css
  .bg-section-band {
    background-color: var(--section-band);
  }
```

Replace `.shadow-boutique` and `.shadow-boutique-lg` rules with:

```css
  .shadow-boutique {
    box-shadow: var(--shadow-card);
  }

  .shadow-boutique-lg {
    box-shadow: var(--shadow-card-lg);
  }

  .dark .border-gold {
    border-color: rgba(218, 182, 140, 0.32);
  }
```

## 3. In `@layer components`

- **`.product-card:hover`**: change `box-shadow` to `var(--shadow-card-hover)`.
- **`.input-boutique`**: set `background: var(--input-bg);` and `border: 1px solid var(--input-border);` (remove the old hardcoded border line).
- **`.input-boutique:focus`**: use `border-color: var(--accent-gold);`
- **`.cart-drawer`**: set `box-shadow: var(--shadow-drawer);`
- **`.toast-card`**: set `box-shadow: var(--shadow-card-lg);` (replacing the fixed rgba line).
- After `.category-overlay { ... }` block, add:

```css
  .dark .category-overlay {
    background: linear-gradient(to top, rgba(8, 6, 5, 0.82), rgba(209, 139, 157, 0.22));
  }
```

- After `.star-empty { ... }` add:

```css
  .dark .star-empty {
    color: rgba(245, 235, 225, 0.28);
  }
```

## 4. After `body { ... }` closing brace in `@layer base`

Add:

```css
  html.dark ::selection {
    background: rgba(218, 182, 140, 0.28);
    color: var(--text-primary);
  }
```

## 5. `src/components/home/HomeSections.tsx`

Replace `bg-[var(--soft-beige)]` with `bg-section-band` on both section wrappers (categories + the second striped section).

## 6. `src/app/custom-order/page.tsx`

- Panels: use `bg-[var(--surface-elevated)]` instead of `bg-[var(--surface)] dark:bg-[#2A2A2A]`.
- Remove all `dark:text-[#F0EBE3]` and redundant `dark:text-[var(--text-secondary)]` (keep `text-[var(--text-secondary)]` only).
- All `input-boutique` classes: strip every `dark:bg-...`, `dark:border-...`, `dark:text-...`, `dark:placeholder-...` override (global `.input-boutique` handles it).
- Size chips: selected state use `bg-[var(--input-bg)]` instead of `bg-[var(--background)] dark:bg-[#3E3E3E]`; unselected remove `dark:border-[#4E4E4E]` (border-color token is enough).

## 7. `src/app/product/[slug]/page.tsx`

- “You Might Also Love” heading: use only `text-[var(--text-primary)]` (remove `dark:text-[#F0EBE3]`).

## 8. `src/app/cart/page.tsx`

- Step circles: inactive `bg-[var(--section-band)]` instead of `bg-[#F1ECE3]`; keep active `bg-[var(--accent-gold)]`.
- Step arrows: `text-[var(--text-secondary)]` instead of `#CFC3B3`.
- Coupon Apply button: `hover:bg-[var(--pink-light)]` instead of `hover:bg-[#E5DCD0]` (works in both themes).

## 9. `src/components/layout/Footer.tsx`

Replace footer root class:

`bg-[#2E2E2E] dark:bg-[var(--background)]` → `bg-[var(--footer-strip-bg)]`

</details>
