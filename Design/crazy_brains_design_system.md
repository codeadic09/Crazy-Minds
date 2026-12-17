---
name: "Crazy Brains Design System"
description: "Quiet, spacious, Linear- and Notion-inspired light design system for Crazy Brains, a casual final-year project idea board."
---

## Overview

Crazy Brains is a private, casual idea-sharing board for a small group of college friends brainstorming their final-year project. The aesthetic is clean, quiet, and spacious—modeled after Linear and Notion—with a warm, creative, and approachable tone rather than an academic or formal one.

Visual hierarchy relies on generous negative space, crisp 1px hairline borders, and subtle indigo/violet accents rather than heavy shadows, gradients, or decorative chrome.

## Colors

The palette pairs a soft off-white canvas with crisp white cards, dark charcoal ink, muted grey metadata, and a single subtle indigo/violet accent (`#5B5BD6`) reserved for the primary action button, focus rings, and the small brand mark.

- **Canvas & Surfaces:** Soft off-white page background (`#F8F8F7`) with pure white (`#FFFFFF`) elevated cards and input surfaces.
- **Text:** Dark charcoal (`#1A1A1A`) for headings, author names, and idea copy; muted grey (`#6B7280`) for subtitles, timestamps, placeholders, and empty-state hints.
- **Borders:** Hairline 1px borders (`#E5E7EB`) with a subtle darkening (`#D1D5DB`) on card hover.
- **Accent:** Subtle indigo/violet (`#5B5BD6`) with a slightly deeper hover state (`#4E4EC9`) and white foreground text (`#FFFFFF`).

```yaml
colors:
  background: "#F8F8F7"
  surface: "#FFFFFF"
  on-surface: "#1A1A1A"
  on-surface-muted: "#6B7280"
  border: "#E5E7EB"
  border-hover: "#D1D5DB"
  accent: "#5B5BD6"
  accent-hover: "#4E4EC9"
  on-accent: "#FFFFFF"
  accent-tint: "#F2EFFF"
  on-accent-tint: "#3533B0"
  success: "#166534"
  success-surface: "#F0FDF4"
  success-border: "#BBF7D0"
```

## Typography

Crazy Brains uses **Inter** across all roles (falling back to the system sans-serif stack) for crisp legibility at every size. Hero headings use tight tracking and balanced line breaks, while body text and timestamps maintain comfortable reading rhythm.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.5px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.25px
  title-sm:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Crazy Brains uses a centered single-column layout (`max-width: 680px` for the submission card and shared idea feed) with generous vertical breathing room. A strict 4px/8px spacing scale keeps internal card padding, form field gaps, and vertical section rhythm aligned across both desktop and mobile viewports.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  4xl: 64px
```

## Elevation & Depth

Crazy Brains is a flat, border-driven interface with **no heavy drop shadows, gradients, or blurs**. Visual separation comes from tonal contrast (`#FFFFFF` cards on `#F8F8F7` canvas) and crisp 1px `#E5E7EB` hairline borders. On card hover, the border subtly darkens to `#D1D5DB` with a whisper-light `0 1px 2px rgba(26, 26, 26, 0.04)` elevation shift.

## Shapes

Corners are softly rounded to feel modern and approachable: `12px` for elevated cards (submission card and idea feed cards), `8px` for text inputs, textareas, and buttons, and `9999px` for the subtle brand dot and confirmation pills.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  full: 9999px
```

## Motion & Micro-interaction

Motion is understated and immediate. Button hovers, input focus rings, and card border transitions settle within `150ms` using `ease-out`. Newly posted ideas and the friendly confirmation toast enter with a gentle `200ms` fade-and-slide. Nothing loops or bounces.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Warm, casual, creative, and encouraging—like texting in a group chat with friends, never academic or corporate.
- **Capitalisation:** Sentence case for headings, subtitles, and confirmations; title case for short form labels and primary button ("Post Idea").
- **Action labels:** Clear and specific ("Post Idea"), disabled when required fields are empty or while submitting.
- **Confirmations & Empty States:** Friendly and concise (e.g., "Idea posted. Nice one." for confirmation, and an inviting message when the feed is empty).
- **Timestamps:** Concise relative time ("Just now", "12m ago", "2h ago", "Yesterday").

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Toast** → `@components/toast.html` — `toast-success`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
