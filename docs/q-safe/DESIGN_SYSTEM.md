# Q-SAFE — Global Scientific Design System Specification

## 1. Color Palette Tokens

### Dark Theme (Default Experience)
- **Primary Background:** `#060810` — Void-inspired deep cosmic obsidian.
- **Secondary Background:** `#0B1020` — Deep scientific slate.
- **Surface:** `#11192B` — Laboratory instrument console surface.
- **Card Surface:** `#162035` — Elevated interactive datum surface.
- **Primary Accent (Quantum Cyan):** `#65E4EF` — Lattice resonance marker & primary action state.
- **Secondary Accent (Violet):** `#8C79FF` — Deep quantum phase shift & NISQ indicators.
- **Primary Text:** `#F3F5FA` — High-contrast legibility text.
- **Secondary Text:** `#94A3B8` — Subdued technical commentary and metadata.

### Light Theme
- **Background:** `#F5F7FA` — Clinical laboratory clean white-slate.
- **Surface:** `#FFFFFF` — High-brightness sheet surface.
- **Primary Text:** `#101827` — Deep charcoal contrast text.
- **Secondary Text:** `#526174` — Medium slate body text.
- **Primary Accent:** `#087D91` — Deep scientific cyan.
- **Secondary Accent:** `#6254C7` — Deep violet indigo.

---

## 2. Typography Hierarchy

| Style | Font Family | Weight | Purpose |
| :--- | :--- | :--- | :--- |
| **Display Headings** | `Space Grotesk` | 600 / 700 Bold | Section titles, brand logo, hero headline |
| **Body Content** | `Inter` | 400 Regular / 500 Medium | Narrative descriptions, abstracts, articles |
| **Scientific Labels** | `JetBrains Mono` | 400 Regular / 600 SemiBold | Coordinates, DOIs, formulas, status indicators |

---

## 3. UI Component Specifications

### 1. Buttons (`Button.jsx`)
- **Variants:** `primary` (cyan glow, inverted on hover), `secondary` (violet accent), `outline` (subtle border with cyan glow on hover), `ghost` (clean text link), `danger` (threat revocation red).
- **Sizes:** `sm` (32px), `md` (40px), `lg` (48px).
- **Micro-interactions:** `active:scale-[0.98]`, animated loading spinners, left/right icon slots.

### 2. Research Cards (`ResearchCard.jsx`)
- Laser-cut corner crosshairs (`border-quantum-cyan/40`) evoking laboratory instrumentation.
- Holographic surface gradients with subtle border luminance on hover.
- Dedicated header for coordinates (`LAT: ... | LON: ...`) and status badges.

### 3. Scientific Status Badges (`ScientificBadge.jsx`)
- Pulsating status light indicators (`cyan`, `violet`, `emerald`, `amber`, `neutral`).
- Monospace uppercase typography with rounded-full pill boundary.

### 4. Interactive Bloch Sphere (`BlochSphereVisualizer.jsx`)
- Real-time trigonometric state vector projection ($x = r\sin\theta\cos\phi$, $y = r\sin\theta\sin\phi$, $z = r\cos\theta$).
- Interactive quantum gates: Hadamard ($H$), Pauli-X ($X$), Pauli-Z ($Z$), and Reset.
- Probability outcome progress bars calculated live via Born rule: $P(\|0\rangle) = \cos^2(\theta/2)$.
