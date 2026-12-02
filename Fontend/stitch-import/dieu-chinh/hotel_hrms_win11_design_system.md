---
name: "Fluent Hotel HRMS"
description: "Windows 11 Fluent-inspired Enterprise Hotel HRMS design system for Employee Movement & Compensation management in Vietnamese."
---

## Overview

**Fluent Hotel HRMS** is an enterprise human resource management system tailored for luxury and full-service hospitality operations, designed with a **Windows 11 Fluent 2 Enterprise** aesthetic. The interface prioritizes operational clarity, high-density scannability, and strict compliance across multi-step employee movement and compensation decisions.

- **Audience:** Hotel HR Directors, HR Specialists, Heads of Department (HOD), and Board of Directors (BGĐ / General Manager).
- **Design Style:** Corporate / Modern — crisp layered Mica-inspired light surfaces, hairline 1px borders, subtle elevation steps, and disciplined semantic status indicators.

## Colors

The palette anchors on **Fluent Enterprise Blue** (`#005396` / `#0F6CBD`) for primary actions, active navigation states, and focus rings, paired with cool slate neutrals for high-density DataGrids and warm amber-terracotta (`#834000`) for hospitality-grade highlights and pending-approval alerts. Semantic status tokens (`success`, `warning`, `error`) are reserved strictly for workflow states, payroll impact deltas, and validation feedback.

```yaml
colors:
  success: "#107C10"
  on-success: "#FFFFFF"
  success-container: "#DFF6DD"
  on-success-container: "#0B530B"
  warning: "#9A5B00"
  on-warning: "#FFFFFF"
  warning-container: "#FFF4CE"
  on-warning-container: "#5C3600"
  light:
    primary: "#005396"
    on-primary: "#FFFFFF"
    primary-container: "#0F6CBD"
    on-primary-container: "#E3ECFF"
    secondary: "#486080"
    on-secondary: "#FFFFFF"
    secondary-container: "#C1D9FF"
    on-secondary-container: "#18314F"
    tertiary: "#834000"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFE7DA"
    on-tertiary-container: "#502400"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F3F4F8"
    on-background: "#191C21"
    surface: "#F8F9FF"
    surface-dim: "#D8DAE1"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2F3FB"
    surface-container: "#ECEDF5"
    surface-container-high: "#E6E8EF"
    surface-container-highest: "#E0E2E9"
    on-surface: "#191C21"
    surface-variant: "#DDE3F0"
    on-surface-variant: "#414751"
    outline: "#717783"
    outline-variant: "#C1C7D3"
    inverse-surface: "#2D3036"
    inverse-on-surface: "#EFF0F8"
    inverse-primary: "#A3C9FF"
  dark:
    primary: "#A3C9FF"
    on-primary: "#00315C"
    primary-container: "#0F6CBD"
    on-primary-container: "#E3ECFF"
    secondary: "#B0C8ED"
    on-secondary: "#18314F"
    secondary-container: "#334A6A"
    on-secondary-container: "#EBF1FF"
    tertiary: "#FFB786"
    on-tertiary: "#502400"
    tertiary-container: "#A85300"
    on-tertiary-container: "#FFE7DA"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#101419"
    on-background: "#E0E2E9"
    surface: "#101419"
    surface-dim: "#101419"
    surface-bright: "#36393F"
    surface-container-lowest: "#0B0E13"
    surface-container-low: "#191C21"
    surface-container: "#1D2025"
    surface-container-high: "#272A30"
    surface-container-highest: "#32353B"
    on-surface: "#E0E2E9"
    surface-variant: "#414751"
    on-surface-variant: "#C1C7D3"
    outline: "#8B919D"
    outline-variant: "#414751"
    inverse-surface: "#E0E2E9"
    inverse-on-surface: "#2D3036"
    inverse-primary: "#0060AB"
```

## Typography

**Red Hat Text** anchors display KPIs and section headings with geometric clarity, **Instrument Sans** handles dense Vietnamese table cells, form labels, and navigation with high x-height legibility, and **Spline Sans Mono** renders decision codes (`QD-2026-001`), employee IDs (`070001`), and tabular VND currency figures.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Text"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Text"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Text"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Red Hat Text"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.25px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop-first **Windows 11 Enterprise Shell** featuring a fixed 256px left navigation sidebar, a 56px top command/breadcrumb header, and a fluid 12-column main workspace with 16px–24px gutters on an 8px spacing grid (with 4px half-steps for compact DataGrid cells).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Windows 11 Fluent 2 layering: the application shell rests on `light-background` (`#F3F4F8`), primary content cards and DataGrids sit on `light-surface-container-lowest` (`#FFFFFF`) with crisp 1px `light-outline-variant` (`#C1C7D3`) hairline borders and minimal ambient shadow. Interactive drawers and dialogs use elevated `surface-bright` layers with subtle shadows.

## Shapes

Restrained, precision-oriented Windows 11 corner radii: `4px` for inputs, badges, and table checkboxes; `8px` for cards, DataGrids, and primary buttons; `12px` for dialogs and drawers.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Crisp, immediate enterprise feedback: `100ms` for button/row hover and tab switches, `200ms` decelerating transitions for drawers, modals, and stepper panels. Honors `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Language & Tone:** Professional, concise Vietnamese enterprise HR terminology.
- **Dates & Currency:** Strict `DD/MM/YYYY` date format and `VND` currency formatting with thousand separators (e.g., `18.500.000 ₫`) using `tabular-nums`.
- **Action Labels:** Clear verb-noun phrases (`Tạo quyết định`, `Gửi phê duyệt`, `Ban hành quyết định`, `Xuất Excel`).
- **Status Discipline:** Workflow states (`Bản nháp`, `Chờ HOD`, `Chờ HR`, `Chờ BGĐ`, `Đã phê duyệt`, `Chờ ban hành`, `Đã ban hành`, `Từ chối`, `Đã hủy`) always pair color with text label and icon.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Stepper** → `@components/stepper.html` — `stepper-standard`, `stepper-invalid`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
