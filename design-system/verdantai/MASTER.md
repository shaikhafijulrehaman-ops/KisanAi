# VERDANTAI // DESIGN SYSTEM SPECIFICATION (MASTER)
> **Product Philosophy:** Cinematic · Editorial · Minimal · Premium · Human-Centered · Agriculture-Focused · AI-Native · Mobile-First · Accessible

---

## 1. DESIGN SYSTEM ARCHITECTURE

The VerdantAI design system uses a **Three-Layer Design Token Architecture** conforming to the W3C Design Tokens Community Group (DTCG) specification:

```
┌─────────────────────────────────────────────────────────────┐
│ 1. PRIMITIVE TOKENS (Raw scales: colors, metrics, fonts)    │
│    --geo-soil-900, --geo-leaf-500, --space-4, --font-serif  │
├─────────────────────────────────────────────────────────────┤
│ 2. SEMANTIC TOKENS (Purpose-driven aliases & themes)        │
│    --bg-surface, --text-primary, --telemetry-optimal        │
├─────────────────────────────────────────────────────────────┤
│ 3. COMPONENT TOKENS (Component-specific bindings)           │
│    --btn-primary-bg, --card-telemetry-border, --pill-height │
└─────────────────────────────────────────────────────────────┘
```

### Core Design Pillars
1. **Cinematic Organicism:** Deep soil ebony tones paired with natural foliage accents, reminiscent of high-end editorial nature journals and precision spatial optics.
2. **Editorial Typographic Tension:** The elegance of an optical serif for human insight paired with the surgical precision of monospace tabular telemetry and high-legibility modern sans for navigational controls.
3. **Zero "AI Cliché":** Explicitly avoids purple/cyan neon gradients, generic glowing orbs, noisy glassmorphism, and bloated card grids. Every element represents real physical agronomic reality.
4. **Mobile-First Field Usability:** Designed for bright sunlight, one-handed mobile field operation with 48px minimum touch targets, high contrast, and bottom-anchored primary action bars.

---

## 2. TYPOGRAPHY HIERARCHY

VerdantAI uses a curated **Triple-Font Typography Stack**:
- **Editorial Display & Insight:** `Newsreader` (or `Playfair Display`), serif with optical sizing and expressive italic forms for AI narratives and field summaries.
- **Interface & Control:** `Plus Jakarta Sans` / `Inter`, crisp sans-serif with neutral geometric rhythm for labels, navigation, and inputs.
- **Telemetry & Agronomic Metrics:** `JetBrains Mono`, tabular-numeric monospace for sensor data, GPS coordinates, NDVI values, and timestamp logging.

### Type Scale Specification

| Role | Font Family | Size | Weight | Line-Height | Tracking | Example Usage |
|------|-------------|------|--------|-------------|----------|---------------|
| **Display 1 (Hero)** | Serif (Italic/Reg) | `40px` (m) / `52px` (d) | 400/500 | `1.15` | `-0.03em` | Cinematic parcel banner, major harvest status |
| **Display 2 (Module)** | Serif Regular | `28px` (m) / `36px` (d) | 500 | `1.2` | `-0.025em` | Section anchors, field advisory title |
| **Heading 1** | Sans-Serif | `22px` (m) / `26px` (d) | 600 | `1.3` | `-0.02em` | Card titles, modal headers |
| **Heading 2** | Sans-Serif | `17px` (m) / `19px` (d) | 600 | `1.35` | `-0.015em` | Sub-section labels, telemetry cluster headers |
| **Body Large (Lead)** | Serif / Sans | `16px` | 400 | `1.6` | `0` | AI synthesized field summary, farmer advisory |
| **Body Default** | Sans-Serif | `14px` | 400 | `1.55` | `0` | General field notes, parameter descriptions |
| **Body Small** | Sans-Serif | `13px` | 400 | `1.5` | `0` | Secondary descriptions, helper micro-copy |
| **Telemetry Large** | Mono (Tabular) | `32px` (m) / `40px` (d) | 500 | `1.0` | `-0.02em` | Primary sensor readout (e.g. `24.8°C`, `7.2 pH`) |
| **Telemetry Medium**| Mono (Tabular) | `18px` / `22px` | 500 | `1.1` | `0` | Secondary index (e.g. `NDVI 0.82`, `840 L/hr`) |
| **Micro / Overline** | Mono Uppercase | `11px` | 600 | `1.4` | `+0.08em`| Telemetry badges, sensor IDs (`SENSOR-US-09`) |

### CSS Font Imports
```css
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
```

---

## 3. COLOR SYSTEM

VerdantAI supports dual calibrated themes: **Cinematic Dark ("Nocturne Soil")** and **Editorial Light ("Sunlit Field")**. Contrast strictly exceeds WCAG 2.2 AA (4.5:1 for body, 3:1 for UI controls) and reaches AAA (7:1) for primary text.

### Color Tokens Reference Table

| Token Name | Cinematic Dark | Editorial Light | Semantic Purpose |
|------------|----------------|-----------------|------------------|
| `--bg-app` | `#0B0E0C` | `#FBFBF8` | Root page background |
| `--bg-surface-1` | `#121714` | `#FFFFFF` | Primary cards, content sheets |
| `--bg-surface-2` | `#18201B` | `#F4F3EE` | Secondary modules, table headers |
| `--bg-surface-elevated`| `#202A24`| `#FFFFFF` | Dropdowns, modals, floating action bars |
| `--border-subtle` | `rgba(255,255,255,0.08)` | `rgba(0,0,0,0.08)` | Structural hairline borders |
| `--border-strong` | `rgba(255,255,255,0.18)` | `rgba(0,0,0,0.16)` | Active card borders, inputs |
| `--text-primary` | `#F2F5F3` | `#131A15` | Headlines, primary data |
| `--text-secondary`| `#9AA89E` | `#4B584F` | Explanatory text, labels |
| `--text-muted` | `#607065` | `#7C8B81` | Metadata, disabled cues |
| `--brand-emerald` | `#10B981` | `#059669` | Primary chlorophyll accent & positive status |
| `--brand-emerald-glow`| `rgba(16,185,129,0.12)`| `rgba(5,150,105,0.1)` | Subtle active surface highlight |
| `--status-amber` | `#F59E0B` | `#D97706` | Moisture warning, harvest alert |
| `--status-crimson` | `#EF4444` | `#DC2626` | Frost danger, pathogen outbreak |
| `--status-azure` | `#38BDF8` | `#0284C7` | Irrigation active, humidity metric |

---

## 4. SPACING SCALE

A strict 4px / 8px baseline rhythm guarantees harmonious vertical alignment and touch-target clearance:

| Token | Value (px / rem) | Applied Layout Context |
|-------|------------------|------------------------|
| `--space-2xs` | `2px` / `0.125rem` | Hairline offsets, border compensations |
| `--space-xs` | `4px` / `0.25rem` | Badge padding, micro tag gaps |
| `--space-sm` | `8px` / `0.5rem` | Icon-to-text gap, compact button padding |
| `--space-md` | `12px` / `0.75rem` | Form input vertical padding, item gaps |
| `--space-lg` | `16px` / `1.0rem` | Default card padding, mobile screen gutters |
| `--space-xl` | `24px` / `1.5rem` | Section module gaps, desktop card padding |
| `--space-2xl`| `32px` / `2.0rem` | Page headers, major division margins |
| `--space-3xl`| `48px` / `3.0rem` | Editorial section separations |
| `--space-4xl`| `64px` / `4.0rem` | Hero container breathing space |

---

## 5. BORDER-RADIUS SYSTEM

Curvature is restrained and deliberate, mirroring precision industrial instruments rather than generic pill-heavy app interfaces:

| Token | Value | Applied Elements |
|-------|-------|------------------|
| `--radius-xs` | `3px` | Micro tags, sensor status indicators |
| `--radius-sm` | `6px` | Inline code badges, telemetry chip containers |
| `--radius-md` | `8px` | Standard buttons, input fields, dropdown menus |
| `--radius-lg` | `12px` | Primary telemetry cards, summary containers |
| `--radius-xl` | `16px` | Modal dialogs, bottom sheets, mobile drawers |
| `--radius-full`| `9999px`| Status dots, circular avatar clips, segmented pills |

---

## 6. ELEVATION & SHADOW SYSTEM

VerdantAI avoids opaque muddy shadows. Elevation is achieved primarily through **1px precision borders and luminous ambient occlusion**:

```css
/* Dark Theme Elevation */
--shadow-flat: 0 0 0 1px var(--border-subtle);
--shadow-card: 0 0 0 1px var(--border-subtle), 0 2px 4px rgba(0, 0, 0, 0.4);
--shadow-floating: 0 0 0 1px var(--border-strong), 0 8px 24px -4px rgba(0, 0, 0, 0.6);
--shadow-modal: 0 0 0 1px var(--border-strong), 0 24px 48px -8px rgba(0, 0, 0, 0.85);

/* Light Theme Elevation */
--shadow-flat-light: 0 0 0 1px var(--border-subtle);
--shadow-card-light: 0 0 0 1px var(--border-subtle), 0 1px 3px rgba(0, 0, 0, 0.05);
--shadow-floating-light: 0 0 0 1px var(--border-strong), 0 10px 25px -5px rgba(0, 0, 0, 0.08);
```

---

## 7. COMPONENT LANGUAGE

### A. The Primary Action Unit
- **Mobile First Anchor:** Fixed sticky bottom bar on mobile (`z-index: 50`), ensuring thumb-zone reachability without viewport obstruction.
- **Rule:** Exactly **one primary action** per viewport (e.g. `Synthesize Crop Protocol` or `Calibrate Irrigation Node`). Secondary actions are quiet text buttons or icon siblings.

### B. Telemetry Cluster Card
- Structured with three visual tiers:
  1. Overline sensor label & real-time connectivity status.
  2. Tabular metric readout with engineering unit (e.g., `58.2 % moisture`).
  3. Contextual baseline delta (`+3.1% vs 24h optimal`) and sparkline trace.

### C. The AI Synthesis Capsule
- Instead of a generic chat box or cartoon chatbot avatar, AI insight is presented as a **Surgical Agronomic Advisory**:
  - Editorial headline synthesizing field conditions.
  - Transparent confidence metric (`94.2% Agronomic Confidence`).
  - Expandable evidence tree (satellite pass time, sensor calibration, soil temperature).

### D. Segmented Filter & Controls
- Low-profile toggle surfaces with tactile sliding thumb indicator, respecting keyboard navigation (`ArrowLeft` / `ArrowRight`).

---

## 8. ANIMATION LANGUAGE

Motion in VerdantAI is **subtle, physical, and functional**—reinforcing cause-and-effect rather than decorating empty space:

- **Timing Curves:**
  - Micro-interactions (hover, click): `150ms cubic-bezier(0.16, 1, 0.3, 1)` (snappy spring deceleration).
  - Surface reveals & Accordions: `250ms cubic-bezier(0.32, 0.72, 0, 1)` (smooth natural damping).
  - Telemetry Value Transition: `300ms ease-out` with tabular numeric crossfade.
- **Accessibility Rule:**
  ```css
  @media (prefers-reduced-motion: reduce) {
    *, ::before, ::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
  ```

---

## 9. RESPONSIVE BEHAVIOR (MOBILE-FIRST)

| Viewport | Range | Layout Strategy |
|----------|-------|-----------------|
| **Mobile (Compact)** | `< 640px` | Single-column flow, bottom-docked action bar, swipeable telemetry carousel, 16px gutter |
| **Tablet (Medium)** | `640px - 1023px` | Two-column asymmetric grid, collapsible filter sidebar, 24px gutter |
| **Desktop (Expanded)**| `≥ 1024px` | Three-zone architecture: Field Directory (240px) + Main Telemetry Canvas + AI Advisory Drawer (340px) |

---

## 10. ACCESSIBILITY (WCAG 2.2 AA / AAA)

1. **Strict 44px+ Hit Targets:** All buttons, toggle pills, and selectable rows provide minimum 44×44pt touch bounding boxes.
2. **Dual-Channel Feedback:** Status changes never rely purely on color. Every status indicator combines a colored dot with distinct icon glyphs and semantic text (e.g. `[●] Optimal`, `[▲] Warning`, `[✖] Critical`).
3. **High-Visibility Keyboard Focus:** A deliberate 2px offset emerald focus ring (`outline: 2px solid var(--brand-emerald); outline-offset: 2px`).
4. **Live Regions:** Dynamic AI telemetry updates and alert notices use `aria-live="polite"` and `role="status"`.

---

## 11. INTERACTION STATES SPECIFICATION

For every interactive primitive:

| State | Visual Treatment (Dark Mode) | Visual Treatment (Light Mode) |
|-------|------------------------------|-------------------------------|
| **Default** | Surface background, subtle 1px border | Clean white/light, subtle 1px border |
| **Hover** | 4% white surface overlay, border luminance +10% | 2% black overlay, border darkening |
| **Focus-Visible** | 2px solid emerald ring, 2px gap | 2px solid emerald ring, 2px gap |
| **Active / Pressed** | Scale `0.985`, background +8% contrast | Scale `0.985`, background +4% contrast |
| **Disabled** | Opacity `0.42`, cursor `not-allowed` | Opacity `0.42`, cursor `not-allowed` |
| **Loading / Busy** | Inline micro-spinner replacing icon, text preserved | Inline micro-spinner replacing icon, text preserved |

---

## 12. EMPTY, LOADING & ERROR STATES

### A. Empty State
- **Principle:** Never display a blank void. Offer immediate actionable calibration.
- **Visuals:** Architectural hairline contour illustration (e.g. parcel boundary), editorial headline: *"No Active Soil Sensor Found"*, explanation: *"Parcel Sector 4-B has no synchronized IoT probes. Pair an LoRaWAN gateway or import NDVI satellite telemetry."*, and primary CTA button: `Pair Field Sensor`.

### B. Loading State
- **Principle:** Zero generic spinning wheels. Use content-matched skeleton cards with a gentle 1.5s linear shimmer that mirrors exact typography height and proportions.
- **AI Synthesis Loading:** Progressive status narrative: *"Aggregating multispectral band data... Correlating Sentinel-2 soil moisture... Computing nitrogen flux..."*

### C. Error State
- **Principle:** Blameless, diagnostic, and resilient.
- **Visuals:** Deep soil warning banner with telemetry fallback timestamp: *"Gateway Telemetry Sync Interrupted — Displaying cached sensor readings from 18 minutes ago [Reconnect Node]"*.
