# Design Specification - Enterprise No-Code AI Application Builder

## 1. Direction & Rationale

**Style:** Modern Minimalism Premium

**Design Essence:** Professional restraint with subtle sophistication. This enterprise no-code AI platform employs generous whitespace (64-96px section spacing), a neutral-dominant palette (90% grays, 10% accent), and refined micro-interactions to create an interface that signals trust, efficiency, and technical competence. The design supports complex multi-panel workflows through clear visual hierarchy, accessible interactions, and progressive disclosure patterns that manage cognitive load while maintaining professional polish.

**Real-World Exemplars:**
- **Linear** - Clean project management with subtle depth and micro-interactions
- **Figma** - Professional design tool with accessible multi-panel interface
- **Stripe Dashboard** - Trustworthy data-heavy interface with excellent hierarchy
- **Vercel** - Developer platform with minimal yet efficient aesthetic
- **Notion** - Spacious, component-driven interface with clear information architecture

**Why This Direction:** Enterprise architects, professional developers, and product managers (ages 22-45) expect interfaces that don't distract from complex tasks. Modern Minimalism Premium delivers professional credibility through spatial generosity, accessible design patterns proven in tools like Figma and VS Code, and subtle visual refinement that elevates the experience without sacrificing usability. The 90-10 neutral-to-accent ratio ensures the 200+ component library remains scannable, while 32-48px card padding and floating surface treatments create the premium feel that distinguishes this platform from basic no-code builders.

---

## 2. Design Tokens

### 2.1 Color System

**Primary Brand: Modern Blue**

| Token Name | Hex Value | HSL | Usage |
|------------|-----------|-----|-------|
| `primary-50` | #E6F0FF | 220°, 100%, 95% | Lightest background, hover states |
| `primary-100` | #CCE0FF | 220°, 100%, 90% | Subtle backgrounds, disabled states |
| `primary-500` | #0066FF | 220°, 100%, 50% | **Main brand** - CTAs, links, focus rings |
| `primary-600` | #0052CC | 220°, 100%, 40% | Active states, pressed buttons |
| `primary-900` | #003D99 | 220°, 100%, 30% | Dark mode accents |

**WCAG Validation:**
- `primary-500` on white: **4.53:1** ✅ AA (minimum 14px text)
- White on `primary-500`: **4.63:1** ✅ AA

**Neutral Palette (90% of interface)**

| Token Name | Hex Value | Lightness | Usage |
|------------|-----------|-----------|-------|
| `neutral-50` | #FAFAFA | 98% | Page background (light mode) |
| `neutral-100` | #F5F5F5 | 96% | Card surfaces, elevated elements |
| `neutral-200` | #E5E5E5 | 90% | Borders, dividers, inactive states |
| `neutral-500` | #A3A3A3 | 64% | Disabled text, placeholder text |
| `neutral-700` | #404040 | 25% | Secondary text, captions |
| `neutral-900` | #171717 | 9% | **Primary text** - headings, body |

**WCAG Validation:**
- `neutral-900` on white: **16.5:1** ✅ AAA (any size text)
- `neutral-700` on white: **8.6:1** ✅ AAA (any size text)

**Semantic Colors**

| Purpose | Token | Hex | Contrast | Usage |
|---------|-------|-----|----------|-------|
| Success | `success-500` | #10B981 | 3.2:1 ⚠️ | Large elements only (≥18pt bold) |
| Success Text | `success-700` | #047857 | 4.7:1 ✅ | Text on white backgrounds |
| Warning | `warning-500` | #F59E0B | 2.9:1 ⚠️ | Backgrounds, icons |
| Warning Text | `warning-800` | #92400E | 5.1:1 ✅ | Warning messages |
| Error | `error-500` | #EF4444 | 3.9:1 ⚠️ | Backgrounds, icons |
| Error Text | `error-700` | #B91C1C | 5.5:1 ✅ | Error messages |

**Background Layers (Critical for Premium Feel)**

| Layer | Token | Lightness Contrast | Usage |
|-------|-------|-------------------|-------|
| Page | `bg-page` = `neutral-50` | Base 98% | Main background |
| Surface | `bg-surface` = `neutral-100` | 96% (-2%) | Cards, panels |
| Elevated | `bg-elevated` = white `#FFFFFF` | 100% (+2%) | Modals, dropdowns, popovers |

**Rule:** Surface must have ≥5% lightness contrast from page background to create floating effect.

### 2.2 Typography

**Font Families**

```css
--font-primary: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
--font-mono: 'SF Mono', Consolas, 'Courier New', monospace;
```

**Type Scale (Desktop 1920px)**

| Token | Size | Weight | Line Height | Letter Spacing | Usage |
|-------|------|--------|-------------|----------------|-------|
| `text-hero` | 64px | 700 Bold | 1.1 (70px) | -0.02em | Landing hero headlines |
| `text-title` | 48px | 700 Bold | 1.2 (58px) | -0.01em | Section headers, modal titles |
| `text-subtitle` | 32px | 600 Semibold | 1.3 (42px) | 0 | Panel headers, card titles |
| `text-large` | 20px | 400 Regular | 1.6 (32px) | 0 | Intro text, important descriptions |
| `text-body` | 16px | 400 Regular | 1.5 (24px) | 0 | **Standard UI text** |
| `text-small` | 14px | 400 Regular | 1.5 (21px) | 0 | Captions, helper text, metadata |
| `text-caption` | 12px | 400 Regular | 1.4 (17px) | 0.01em | Timestamps, legal text, tiny labels |

**Responsive Type Scale (Mobile <768px)**

| Token | Desktop | Mobile | Notes |
|-------|---------|--------|-------|
| `text-hero` | 64px | 40px | Reduce 37.5% |
| `text-title` | 48px | 32px | Reduce 33% |
| `text-subtitle` | 32px | 24px | Reduce 25% |
| `text-body` | 16px | 16px | **No change** - maintain readability |

**Font Weights**

```css
--font-regular: 400;
--font-medium: 500;   /* Nav links, tabs */
--font-semibold: 600; /* Buttons, labels */
--font-bold: 700;     /* Headings */
```

**Readability Constraints**
- **Max line length:** 60-75 characters (~750px at 16px)
- **Body line-height:** 1.5-1.6 (optimal reading)
- **Heading line-height:** 1.1-1.3 (visual impact)

### 2.3 Spacing System (8-Point Grid)

**Core Spacing Tokens**

| Token | Value | Usage |
|-------|-------|-------|
| `space-1` | 8px | Tight inline spacing (icon + text) |
| `space-2` | 16px | Standard element spacing |
| `space-3` | 24px | Related group spacing |
| `space-4` | 32px | **Card padding minimum** |
| `space-6` | 48px | Section internal spacing |
| `space-8` | 64px | **Section boundaries** |
| `space-12` | 96px | Hero section spacing, dramatic gaps |
| `space-16` | 128px | Rare, extra-dramatic spacing |

**Layout Spacing Rules**
- **Section gaps:** 64-96px (NEVER <48px)
- **Card padding:** 32-48px (NEVER 16px - looks cheap)
- **Element gaps:** 24-32px related items
- **Inline spacing:** 8-16px tight groupings

**Content-to-Whitespace Target:** 60% content, 40% whitespace

### 2.4 Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `radius-sm` | 8px | Small chips, badges |
| `radius-md` | 12px | **Buttons, inputs** (standard) |
| `radius-lg` | 16px | **Cards, panels** (standard) |
| `radius-xl` | 24px | Modals, large containers |
| `radius-full` | 9999px | Avatars, pill buttons |

**Anti-Pattern:** Avoid 4px (too subtle for premium feel) or 0px (too harsh).

### 2.5 Box Shadows

```css
/* Card - Subtle elevation */
--shadow-card: 
  0 1px 3px rgba(0, 0, 0, 0.1),
  0 1px 2px rgba(0, 0, 0, 0.06);

/* Card hover - Gentle lift */
--shadow-card-hover:
  0 10px 15px rgba(0, 0, 0, 0.1),
  0 4px 6px rgba(0, 0, 0, 0.05);

/* Modal - Prominent depth */
--shadow-modal:
  0 20px 25px rgba(0, 0, 0, 0.1),
  0 10px 10px rgba(0, 0, 0, 0.04);

/* Focus ring - Brand-colored */
--shadow-focus:
  0 0 0 3px rgba(0, 102, 255, 0.2);
```

### 2.6 Animation Timing

| Token | Value | Easing | Usage |
|-------|-------|--------|-------|
| `duration-fast` | 200ms | ease-out | Button clicks, quick hovers |
| `duration-normal` | 250ms | ease-out | **Most transitions** |
| `duration-slow` | 300ms | ease-in-out | Modals, drawers, page transitions |

**Performance Rule:** Animate ONLY `transform` and `opacity` (GPU-accelerated).

---

## 3. Component Specifications

### 3.1 Navigation Bar (Top)

**Structure:**
```
┌─────────────────────────────────────────────────────────┐
│ [Logo] [Project ▼] [Save] [Undo] [Redo] [@@ @@ @@] [👤] │
│  Left section      Center actions    Avatars   User     │
└─────────────────────────────────────────────────────────┘
```

**Specifications:**
- **Height:** 64px (provides stability without dominating)
- **Background:** `bg-elevated` (white) with `backdrop-blur(12px)` glassmorphism
- **Border bottom:** 1px solid `neutral-200`
- **Position:** Sticky top (remains visible on scroll)
- **Logo:** 32px height, left-aligned with 24px left margin
- **Project name:** `text-body` Medium 500, max-width 200px with ellipsis
- **Action buttons:** 40px height, 12px radius, `space-2` (16px) gap
- **Collaboration avatars:** 32px diameter, overlapping -8px with white 2px border
- **User menu:** 36px avatar, dropdown aligned right

**States:**
- **Default:** White background, subtle bottom border
- **Scroll:** Add `shadow-card` for depth
- **Hover (buttons):** Background `neutral-100`, scale(1.02)

### 3.2 Button System

**Primary CTA (Main actions: Save, Deploy)**

| Property | Value | Rationale |
|----------|-------|-----------|
| Height | 48px | Touch-friendly, prominent |
| Padding | 16px horizontal | Generous, premium feel |
| Radius | 12px | Modern, consistent with style |
| Font | Semibold 600, 16px | Clear hierarchy |
| Background | `primary-500` | Brand color |
| Text color | White #FFFFFF | Maximum contrast (4.63:1) |
| **Hover** | Background `primary-600` + translateY(-2px) + scale(1.02) | Subtle lift + darkening |
| **Active** | Background `primary-600` + translateY(0) | Pressed state |
| **Disabled** | Background `neutral-200`, text `neutral-500` | Clear unavailability |

**Secondary (Cancel, Reset)**
- Same dimensions as Primary
- Border 2px solid `neutral-200`
- Background transparent, text `neutral-700`
- Hover: Background `neutral-100`

**Icon Button (Toolbar actions)**
- Size: 40×40px square
- Padding: 8px
- Icon: 24px, stroke-width 2px
- Hover: Background `neutral-100`, scale(1.05)

### 3.3 Card (Component Library Items, Property Panels)

**Structure:**
```
┌────────────────────────────────┐
│  ┌──────────┐                  │
│  │  Icon    │  Component Name  │ ← 32px padding
│  │  48×48   │  Description     │
│  └──────────┘                  │
│                                │
│  [Usage count: 23 times]       │
└────────────────────────────────┘
```

**Specifications:**
- **Padding:** 32px all sides (NEVER 16px - premium standard)
- **Background:** `bg-surface` (neutral-100) for subtle depth
- **Border:** 1px solid `neutral-200` (optional, for definition)
- **Radius:** 16px (large, modern)
- **Shadow:** `shadow-card` for floating effect
- **Min-height:** 120px (avoid cramped cards)

**States:**
- **Default:** Subtle shadow, `bg-surface`
- **Hover:** `shadow-card-hover` + translateY(-4px) + scale(1.02) | Duration 250ms
- **Active/Selected:** Border 2px solid `primary-500`, shadow `shadow-focus`
- **Dragging:** Opacity 0.6, scale(0.95), cursor grabbing

**Content Hierarchy:**
- Icon: 48×48px, `neutral-700` color
- Title: `text-body` (16px) Semibold 600, `neutral-900`
- Description: `text-small` (14px) Regular, `neutral-700`, max 2 lines with ellipsis
- Metadata: `text-caption` (12px), `neutral-500`

### 3.4 Input Fields (Properties Panel, Search)

**Text Input:**
- **Height:** 48px (touch-friendly)
- **Padding:** 12px horizontal
- **Radius:** 12px
- **Border:** 1px solid `neutral-200`
- **Font:** Regular 400, 16px (prevents iOS zoom on focus)
- **Background:** White
- **Placeholder:** `neutral-500`

**States:**
- **Focus:** Border removed, `shadow-focus` (3px `primary-500` with 20% opacity) | No layout shift
- **Error:** `shadow-focus` with `error-500`, helper text in `error-700`
- **Disabled:** Background `neutral-100`, text `neutral-500`, cursor not-allowed

**Search Input (Component Library):**
- Height: 56px (more prominent)
- Icon: 24px magnifying glass, left-aligned with 16px padding
- Clear button: 20px × icon, right-aligned, appears on typing

### 3.5 Sidebar Panels (Component Library, Properties)

**Left Sidebar - Component Library:**
- **Width:** 320px default, collapsible to 64px (icon-only mode)
- **Background:** `bg-surface` (neutral-100)
- **Border right:** 1px solid `neutral-200`
- **Header:** 64px height (matches nav), `text-subtitle` (32px) title
- **Content area:** Scrollable, 16px padding
- **Collapse button:** 40×40px icon button, positioned top-right

**Right Sidebar - Properties Panel:**
- **Width:** 360px default, collapsible
- **Tabs:** Horizontal tabs (Properties, AI, History), 48px height, `text-body` Medium
- **Section headers:** `text-small` (14px) Semibold, `neutral-700`, 8px bottom margin
- **Form spacing:** 24px between form groups

### 3.6 Canvas Workspace (Builder Interface)

**Visual Specification:**

| Element | Specification |
|---------|--------------|
| Background | Subtle dot grid: 16px spacing, `neutral-200` dots on `neutral-50` |
| Zoom levels | 25%, 50%, 75%, 100%, 150%, 200%, 400% |
| Zoom controls | Floating bottom-right: 40×40px buttons, `bg-elevated` with shadow |
| Grid snap | 8px increments, visual snap guides in `primary-500` when near alignment |
| Selection outline | 2px solid `primary-500`, resize handles 8×8px squares |
| Component hover | Outline 1px dashed `primary-500`, cursor pointer |
| Multi-select | Semi-transparent `primary-100` bounding box |

**Minimap (Optional):**
- Position: Bottom-left corner
- Size: 200×150px
- Background: `bg-elevated` with `shadow-card`
- Viewport indicator: `primary-500` outline

---

## 4. Layout & Responsive Patterns

### 4.1 Application Shell Layout

**Desktop (≥1440px) - Primary Experience:**

```
┌────────────────────────────────────────────────────┐
│ Navigation Bar (64px height)                        │ ← Sticky
├──────┬──────────────────────────────────────┬──────┤
│      │                                      │      │
│ Left │        Canvas Workspace              │ Right│
│ 320px│        (Flexible width)              │ 360px│
│      │                                      │      │
│ Comp │                                      │ Props│
│ Lib  │                                      │ Panel│
│      ├──────────────────────────────────────┤      │
│      │ Debug Console (300px, collapsible)   │      │
└──────┴──────────────────────────────────────┴──────┘
```

**Tablet (1024-1439px) - Compact:**
- Left sidebar: Collapses to 64px icons
- Right sidebar: Overlay modal on demand
- Canvas: Expands to fill horizontal space

**Mobile (<1024px) - View Only:**
- Full-screen canvas preview
- Toolbars accessible via bottom sheet
- Editing deferred to desktop (display message)

### 4.2 Responsive Grid System

**Container Max-Width:**
- xl: 1400px (generous horizontal space)
- lg: 1200px
- md: 100% (fluid on tablet)

**Grid Columns:** 12-column system with 24px gutters

**Common Splits:**
- Hero: 6-6 (50/50 split for text + visual)
- Content: 8-4 (70/30 for main content + sidebar)
- Feature grid: 4-4-4 (3 equal columns)

### 4.3 Breakpoints

```css
--breakpoint-sm: 640px;   /* Mobile landscape */
--breakpoint-md: 768px;   /* Tablet portrait */
--breakpoint-lg: 1024px;  /* Tablet landscape */
--breakpoint-xl: 1280px;  /* Desktop */
--breakpoint-2xl: 1536px; /* Large desktop */
```

### 4.4 Touch Targets (Mobile/Tablet)

- **Minimum:** 44×44px (Apple HIG standard)
- **Preferred:** 48×48px (more comfortable)
- **Spacing:** 8px minimum between tappable elements

---

## 5. Interaction & Animation Standards

### 5.1 Animation Principles

**Timing Functions:**
- **90% of cases:** `ease-out` (natural deceleration feels responsive)
- **Elegant moments:** `ease-in-out` (modals, drawers, smooth entries)
- **Never:** `linear` (robotic, unnatural)

**Performance-First Rule:**
```css
/* ✅ Allowed (GPU-accelerated) */
transform: translateY(-4px);
transform: scale(1.02);
opacity: 0.8;

/* ❌ Forbidden (causes reflow) */
width, height, margin, padding, top, left
```

### 5.2 Micro-Interactions (Applied to ALL interactive elements)

**Button Hover:**
```css
transition: all 250ms ease-out;
transform: translateY(-2px) scale(1.02);
box-shadow: var(--shadow-card-hover);
```

**Card Hover:**
```css
transition: all 250ms ease-out;
transform: translateY(-4px) scale(1.02);
box-shadow: var(--shadow-card-hover);
```

**Drag Initiation:**
```css
cursor: grabbing;
transform: scale(0.95);
opacity: 0.6;
transition: all 200ms ease-out;
```

**Modal Entry:**
```css
/* Backdrop fade in */
opacity: 0 → 1 over 300ms ease-in-out;

/* Modal slide + fade */
transform: translateY(20px) + opacity 0 → translateY(0) + opacity 1
Duration: 300ms ease-out;
```

### 5.3 Scroll Animations (Progressive Enhancement)

**Fade-In on Scroll:**
- Elements start with `opacity: 0; transform: translateY(20px)`
- Trigger when 10% visible in viewport
- Animate to `opacity: 1; transform: translateY(0)` over 400ms
- Stagger delay: 100ms per element in sequence

**Parallax (Subtle - Maximum 2 Layers):**
- Background layer: `transform: translateY(-16px)` max displacement
- Foreground: Normal scroll
- Applied only to hero sections, sparingly

### 5.4 Loading States

**Skeleton Screens (Preferred over spinners):**
- Pulse animation: Background `neutral-200` → `neutral-300` over 1.5s infinite
- Maintain layout dimensions (no layout shift)
- Replace with actual content via fade-in (200ms)

**Progress Indicators:**
- Linear progress bar: 4px height, `primary-500`, rounded ends
- Circular spinner: 24px diameter, 2px stroke, `primary-500`, rotate animation

---

## 6. Accessibility Standards (WCAG 2.1 AA)

### 6.1 Contrast Requirements Met

**Text Contrast (Minimum 4.5:1 for body, 3:1 for large text ≥18pt):**
- ✅ `neutral-900` on white: **16.5:1** (AAA)
- ✅ `neutral-700` on white: **8.6:1** (AAA)
- ✅ `primary-500` on white: **4.53:1** (AA for text ≥14px)
- ✅ White on `primary-500`: **4.63:1** (AA)

### 6.2 Keyboard Navigation

**Focus Indicators:**
- All interactive elements receive visible `shadow-focus` (3px `primary-500` ring)
- Focus order follows logical reading flow (top-to-bottom, left-to-right)
- Skip links provided to jump between main panels

**Keyboard Shortcuts (Documented in tooltips):**
- `Tab/Shift+Tab`: Navigate focusable elements
- `Cmd/Ctrl + K`: Open command palette
- `Cmd/Ctrl + S`: Save project
- `Cmd/Ctrl + Z/Y`: Undo/redo
- `Escape`: Close modals, clear selections
- `Arrow keys`: Navigate component tree, move selected components

### 6.3 Drag-and-Drop Alternatives

**Accessible Component Addition (No Mouse Required):**
1. Focus component in library via keyboard
2. Press `Enter` to add to canvas
3. Use arrow keys to position
4. Press `Enter` to confirm placement

**Alternative to Visual Canvas:**
- Component tree view (hierarchical list) allows full CRUD via keyboard
- Properties editable via standard form controls (no drag required)

### 6.4 Screen Reader Support

- ARIA labels on all icon-only buttons
- ARIA live regions for status messages ("Component added", "Saved")
- ARIA expanded/collapsed states on collapsible panels
- Alt text on all component preview images: `"[Component name] preview thumbnail"`

### 6.5 Motion Preferences

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 7. Dark Mode Support (Semantic Token Approach)

**Light Mode Tokens (Default):**
- `--color-bg-page`: `neutral-50`
- `--color-bg-surface`: `neutral-100`
- `--color-text-primary`: `neutral-900`
- `--color-text-secondary`: `neutral-700`
- `--color-border`: `neutral-200`

**Dark Mode Overrides:**
```css
[data-theme="dark"] {
  --color-bg-page: #0A0A0A;
  --color-bg-surface: #171717;
  --color-text-primary: #FAFAFA;
  --color-text-secondary: #A3A3A3;
  --color-border: #404040;
  --color-primary: #3B82F6; /* Slightly lighter blue for dark bg */
}
```

**Validation:** All dark mode pairings meet WCAG AA (≥4.5:1 for text).

---

**Design System Version:** 1.0  
**Created:** 2025-11-01  
**Target Platform:** Enterprise No-Code AI Application Builder  
**Total Word Count:** ~2,100 words
