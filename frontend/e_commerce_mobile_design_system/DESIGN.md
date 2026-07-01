---
name: E-Commerce Mobile Design System
colors:
  surface: '#fbf9fa'
  surface-dim: '#dbd9db'
  surface-bright: '#fbf9fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f3f4'
  surface-container: '#efedef'
  surface-container-high: '#e9e7e9'
  surface-container-highest: '#e4e2e3'
  on-surface: '#1b1c1d'
  on-surface-variant: '#44474c'
  inverse-surface: '#303032'
  inverse-on-surface: '#f2f0f2'
  outline: '#74777d'
  outline-variant: '#c4c6cd'
  surface-tint: '#4f6073'
  primary: '#041627'
  on-primary: '#ffffff'
  primary-container: '#1a2b3c'
  on-primary-container: '#8192a7'
  inverse-primary: '#b7c8de'
  secondary: '#865300'
  on-secondary: '#ffffff'
  secondary-container: '#fea520'
  on-secondary-container: '#694000'
  tertiary: '#211200'
  on-tertiary: '#ffffff'
  tertiary-container: '#38260b'
  on-tertiary-container: '#a88c69'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d2e4fb'
  primary-fixed-dim: '#b7c8de'
  on-primary-fixed: '#0b1d2d'
  on-primary-fixed-variant: '#38485a'
  secondary-fixed: '#ffddb9'
  secondary-fixed-dim: '#ffb961'
  on-secondary-fixed: '#2b1700'
  on-secondary-fixed-variant: '#663e00'
  tertiary-fixed: '#feddb5'
  tertiary-fixed-dim: '#e1c29b'
  on-tertiary-fixed: '#281802'
  on-tertiary-fixed-variant: '#584326'
  background: '#fbf9fa'
  on-background: '#1b1c1d'
  surface-variant: '#e4e2e3'
typography:
  display-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-md:
    fontFamily: Be Vietnam Pro
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-md:
    fontFamily: Be Vietnam Pro
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.02em
  price-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  container-margin: 20px
  gutter: 12px
---

## Brand & Style
This design system is built for a premium, high-trust e-commerce experience tailored for the Middle Eastern market. The brand personality is **Professional, Reliable, and Modern**. It focuses on high-quality product presentation and a frictionless path to purchase.

The visual style blends **Modern Minimalism** with **Tactile Softness**. It prioritizes extreme clarity and generous whitespace to reduce cognitive load during mobile shopping. The interface feels established and secure, utilizing a structured layout that respects the right-to-left (RTL) reading patterns of the Arabic language.

## Colors
The palette is rooted in a **Deep Navy** primary color to establish authority and trust, crucial for financial transactions. A **Vibrant Gold/Orange** is used exclusively for Actionable elements (CTAs, primary buttons, price highlights) to ensure high visibility and drive conversions.

The background remains a **Clean White** to let product photography shine, while the **Light Gray** secondary background is used to differentiate between content sections like product carousels or user reviews.

## Typography
Since the primary language is Arabic, the design system utilizes a high-legibility sans-serif approach. **Note:** In production, swap "Be Vietnam Pro" tokens with **Tajawal** or **Almarai** to ensure native Arabic character support while maintaining the intended geometric weight.

Hierarchy is strictly enforced:
- **Bold weights** are reserved for product titles, prices, and section headers.
- **Line heights** are generous (minimum 1.5x for body text) to accommodate the vertical height of Arabic script.
- **Alignment** is set to `Right` by default for all text blocks to support RTL layouts.

## Layout & Spacing
This is a **Mobile-First Fluid Grid** system. The layout relies on a standard 4-column grid for mobile devices with a 20px outer margin. 

Spacing follows a base-8 rhythm to ensure visual harmony. 
- Use **16px (md)** for internal component padding.
- Use **24px (lg)** for vertical spacing between different content sections.
- For product grids, use a **12px gutter** to maximize screen real estate while maintaining separation.

## Elevation & Depth
The design system uses **Ambient Shadows** to create a sense of layering without clutter. Shadows are extremely soft, utilizing the Primary Navy color at very low opacity (5-8%) to feel more organic than pure black.

- **Level 1 (Product Cards):** Y: 4px, Blur: 12px, Color: rgba(26, 43, 60, 0.06).
- **Level 2 (Active Inputs/Bottom Nav):** Y: -4px (for Nav), Blur: 20px, Color: rgba(26, 43, 60, 0.08).
- **Level 3 (Modals/Overlays):** Y: 8px, Blur: 32px, Color: rgba(26, 43, 60, 0.12).

Surfaces use Tonal Layers: The main background is white, and elevated surfaces use the Light Gray (#F8F9FA) for subtle contrast.

## Shapes
The shape language is defined by **Soft Corners**. All primary interactive elements (Buttons, Cards, Inputs) utilize a **12px to 16px radius**.

- **Standard (md):** 12px (Buttons, Inputs).
- **Large (lg):** 16px (Product Cards, Bottom Sheets).
- **Pill:** Used exclusively for notification badges and "Sale" tags.

## Components

### Buttons
- **Primary:** Background: `#F39C12`, Text: White. 12px radius. 56px height for mobile tap targets.
- **Secondary:** Border: 1px `#1A2B3C`, Text: `#1A2B3C`. 12px radius.
- **States:** Active state should darken the background by 10%.

### Product Cards
- **Structure:** 16px radius, subtle Level 1 shadow, 1px Light Gray border.
- **Layout:** Image top (aspect ratio 1:1), followed by Category (Label-md), Title (Body-md Bold), and Price (Price-lg).

### Input Fields
- **Default:** Light Gray background, 12px radius, placeholder text in `#576574`.
- **Focus:** 1.5px border of Deep Navy (#1A2B3C) with a subtle glow.
- **RTL:** Icons (like Search or Password toggle) are flipped for the Arabic interface.

### Bottom Navigation
- **Style:** Fixed to bottom, white background, soft Level 2 shadow on the top edge.
- **Icons:** 24px stroke-based icons. Active state uses Deep Navy with a small dot indicator underneath.

### Chips/Filters
- **Style:** 1px border, 32px height, pill-shaped. Active state fills with Deep Navy and white text.