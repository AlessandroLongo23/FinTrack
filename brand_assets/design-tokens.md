# FinTrack Design Tokens

Reference for all CSS custom properties and semantic component classes. All color tokens use **oklch channel-only format** (`L C H`) so Tailwind alpha modifiers work (e.g., `bg-brand/20`).

---

## Color Tokens

### Light Mode (`:root`)

| Token | Channels | Approx Hex | Purpose |
|-------|----------|------------|---------|
| `--background` | `0.982 0.003 247` | `#F8F9FA` | App/page background |
| `--card` | `1 0 0` | `#FFFFFF` | Card/widget surface |
| `--surface-hover` | `0.968 0.004 247` | `#F1F2F4` | Hovered surface |
| `--foreground` | `0.145 0.012 264` | `#111827` | Primary text |
| `--muted-foreground` | `0.500 0.010 264` | `#6B7280` | Secondary/label text |
| `--border` | `0.918 0.006 264` | `#E5E7EB` | Borders, dividers |
| `--input-bg` | `0.960 0.005 264` | `#F3F4F6` | Input backgrounds |
| `--brand` | `0.553 0.218 27` | `#E53935` | Brand red — constant across modes |
| `--brand-hover` | `0.490 0.200 27` | `#C62828` | Brand red hover state |
| `--brand-foreground` | `1 0 0` | `#FFFFFF` | Text on brand red |
| `--success` | `0.702 0.167 162` | `#10B981` | Income / positive values |
| `--success-bg` | `0.950 0.050 162` | `#D1FAE5` | Success badge background |
| `--success-foreground` | `0.390 0.100 162` | `#065F46` | Success badge text |
| `--danger` | `0.580 0.200 27` | `#EF4444` | Expense / negative values |
| `--danger-bg` | `0.970 0.030 27` | `#FEF2F2` | Danger badge background |
| `--danger-foreground` | `0.440 0.160 27` | `#B91C1C` | Danger badge text |
| `--warning-bg` | `0.980 0.040 90` | `#FFFBEB` | Warning box background |
| `--warning-border` | `0.900 0.120 90` | `#FDE68A` | Warning box border |
| `--warning-foreground` | `0.450 0.130 65` | `#92400E` | Warning text |

### Dark Mode (`.dark`)

| Token | Channels | Purpose |
|-------|----------|---------|
| `--background` | `0.090 0.005 264` | Very dark navy — app background |
| `--card` | `0.120 0.005 264` | Slightly lighter — card surface |
| `--surface-hover` | `0.150 0.006 264` | Hover state |
| `--foreground` | `0.980 0 0` | Near-white text |
| `--muted-foreground` | `0.560 0.010 264` | Dimmed text |
| `--border` | `0.220 0.006 264` | Dark borders |
| `--input-bg` | `0.170 0.005 264` | Dark input bg |
| `--brand` | *(unchanged)* | Red stays red |
| `--success-bg` | `0.180 0.060 162` | Dark success tint |
| `--danger-bg` | `0.180 0.040 27` | Dark danger tint |

---

## Spacing & Shape

| Token | Value | Purpose |
|-------|-------|---------|
| `--radius` | `0.625rem` (10px) | Base border radius |
| `--radius-sm` | `0.375rem` (6px) | Badges, pills |
| `--radius-lg` | `0.875rem` (14px) | Modals |
| `--shadow-card` | `0 1px 3px oklch(0 0 0 / 0.06), 0 1px 2px oklch(0 0 0 / 0.04)` | Card elevation |
| `--shadow-lg` | `0 8px 24px oklch(0 0 0 / 0.10), 0 2px 4px oklch(0 0 0 / 0.05)` | Popups, toasts |

---

## Motion

| Token | Value | Purpose |
|-------|-------|---------|
| `--duration-fast` | `120ms` | Quick state changes |
| `--duration-base` | `200ms` | Standard transitions |
| `--duration-slow` | `350ms` | Layout shifts, modals |
| `--ease-standard` | `cubic-bezier(0.4,0,0.2,1)` | Default easing |
| `--ease-spring` | `cubic-bezier(0.34,1.56,0.64,1)` | Bouncy/spring feel |

---

## Z-Index Layers

| Token | Value | Layer |
|-------|-------|-------|
| `--z-base` | `0` | Page content |
| `--z-elevated` | `10` | Sticky headers, cards |
| `--z-dropdown` | `100` | Menus, popovers |
| `--z-modal` | `200` | Dialogs, drawers |
| `--z-toast` | `300` | Notifications |
| `--z-tooltip` | `400` | Tooltips |

---

## Tailwind Color Extensions

These are wired in `tailwind.config.js` so all Tailwind utilities + alpha modifiers work:

```
bg-brand          bg-brand/50       text-brand         border-brand/30
bg-success        bg-success-bg     text-success        text-success-foreground
bg-danger         bg-danger-bg      text-danger         text-danger-foreground
bg-surface        bg-surface-hover
text-foreground   text-muted-foreground
bg-card           border-border     bg-input-bg
```

---

## Semantic Component Classes

All defined in `src/app.css` under `@layer components`.

### Cards & Surfaces
| Class | Description |
|-------|-------------|
| `.card` | White surface with border + micro shadow + 10px radius |
| `.card-padded` | `.card` + `p-6` |
| `.card-header` | Flex row, `p-4`, bottom border — for card title bars |
| `.card-body` | `p-6` padding for card content |

### Buttons
| Class | Description |
|-------|-------------|
| `.btn-brand` | Solid red primary action button |
| `.btn-secondary` | Bordered ghost, neutral |
| `.btn-ghost` | Text-only, subtle hover |
| `.btn-danger` | Solid red destructive action |
| `.btn-icon` | Square icon button, ghost style |

### Forms
| Class | Description |
|-------|-------------|
| `.input-base` | Full-width input with focus ring (brand color at 30% opacity) |
| `.label-base` | Uppercase 12px label above inputs |
| `.form-group` | Flex column with `gap-1.5` for label + input pairing |

### Navigation
| Class | Description |
|-------|-------------|
| `.nav-link` | Sidebar nav item — muted text, hover bg |
| `.nav-link-active` | Active nav item — brand text, white card bg, shadow |

### Badges & Status Pills
| Class | Description |
|-------|-------------|
| `.badge-success` | Green pill — income, positive |
| `.badge-danger` | Red pill — expense, negative |
| `.badge-neutral` | Gray pill — neutral info |
| `.badge-warning` | Amber pill with border |
| `.trend-up` | KPI trend pill — green arrow up |
| `.trend-down` | KPI trend pill — red arrow down |

### Dashboard / KPI
| Class | Description |
|-------|-------------|
| `.kpi-value` | `3xl bold` — large metric number |
| `.kpi-label` | `xs uppercase tracking-wider muted` — metric label |
| `.section-title` | `base semibold` — widget/section headings |
| `.page-title` | `xl semibold` — page-level headings |

### Data Table
| Class | Description |
|-------|-------------|
| `.table-th` | Header cell — xs uppercase, bottom border |
| `.table-td` | Data cell — sm, bottom border |
| `.data-row` | Table row with hover bg transition |

### Amounts & Status Text
| Class | Description |
|-------|-------------|
| `.amount-income` | Green medium-weight number |
| `.amount-expense` | Red medium-weight number |

### Utility
| Class | Description |
|-------|-------------|
| `.warning-box` | Amber-tinted warning container |
| `.divider` | 1px top border using `--border` |
| `.sr-only` | Screen-reader only (visually hidden) |

---

## Usage Examples

```svelte
<!-- Card with header -->
<div class="card">
  <div class="card-header">
    <span class="section-title">Recent Transactions</span>
  </div>
  <div class="card-body">...</div>
</div>

<!-- Form field -->
<div class="form-group">
  <label for="amount" class="label-base">Amount</label>
  <input id="amount" class="input-base" type="number" />
</div>

<!-- KPI card stat -->
<p class="kpi-label">Monthly Income</p>
<p class="kpi-value">€3,240</p>
<span class="trend-up">+12%</span>

<!-- Inline amount coloring -->
<span class="amount-income">+€540.00</span>
<span class="amount-expense">-€120.00</span>

<!-- Status badges -->
<span class="badge-success">Paid</span>
<span class="badge-danger">Overdue</span>
<span class="badge-neutral">Pending</span>
```
