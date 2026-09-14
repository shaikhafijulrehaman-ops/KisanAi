# KISANAI // DESIGN SYSTEM MASTER SPECIFICATION
> **Product Philosophy:** Explainable AI Decision Engine for Small & Medium Farmers
> **Core Loop:** Observe → Understand → Simulate → Decide → Act → Learn
> **Central Question:** "WHAT SHOULD I DO NOW?"

---

## 1. DESIGN PHILOSOPHY & PRINCIPLES

1. **Farmer-Centered Clarity:** No telemetry control rooms. No walls of NDVI, nitrogen flux, or evapotranspiration numbers. All telemetry is translated into actionable decisions.
2. **Action-First Hierarchy:**
   - 🔴 **DO NOW**: Immediate, high-impact tasks (disease prevention, pest containment, urgent harvest).
   - 🟡 **CONSIDER LATER**: Deferred decisions contingent on weather or soil changes.
   - 🟢 **MONITOR**: Low-urgency observation items (market price shifts, mild canopy changes).
3. **Voice-First Accessibility:** Prominent 🎙️ **TALK TO KISANAI** interaction in regional languages (Telugu, Hindi, English, Tamil, Kannada, Marathi) with conversational AI reasoning and visual cards.
4. **Explainable Decision Engine:** Every recommendation answers:
   - **Recommendation**
   - **Why?**
   - **Why NOT the alternative?**
   - **Confidence %**
   - **What would change this recommendation?**
5. **Continuous Learning Loop (Farm Memory):** Visually links past recommendations to farmer actions and new photographic observations, proving that the AI learns with the farmer.

---

## 2. COLOR SYSTEM (DUAL CALIBRATED THEMES)

Dual calibrated themes: **Nocturne Soil** (`#0B0E0C`) for cinematic presentation, and **Sunlit Field** (`#FBFBF8`) for direct sunlight legibility on farm plots.

### Color Tokens
| Token Name | Nocturne Soil | Sunlit Field | Purpose |
|---|---|---|---|
| `--color-bg-app` | `#0B0E0C` | `#FBFBF8` | Page background |
| `--color-surface-1` | `#131915` | `#FFFFFF` | Primary card background |
| `--color-surface-2` | `#1A221D` | `#F3F2EC` | Secondary card / tag background |
| `--color-border-subtle` | `rgba(255,255,255,0.08)` | `rgba(18,26,21,0.08)` | Hairline dividers |
| `--color-border-strong` | `rgba(255,255,255,0.18)` | `rgba(18,26,21,0.20)` | Active card borders |
| `--color-text-primary` | `#F4F7F5` | `#121A15` | Main headings & decisions |
| `--color-text-secondary`| `#9EAFA3` | `#48564D` | Explanations & reasoning |
| `--color-text-muted` | `#64756A` | `#78877E` | Metadata, timestamps |
| `--color-brand` | `#10B981` | `#059669` | Primary green (living crop, confirm) |
| `--color-do-now` | `#EF4444` | `#DC2626` | 🔴 DO NOW urgency |
| `--color-consider-later`| `#F59E0B`| `#D97706` | 🟡 CONSIDER LATER advisory |
| `--color-monitor` | `#10B981` | `#059669` | 🟢 MONITOR status |
| `--color-azure-water` | `#38BDF8` | `#0284C7` | Rainfall & irrigation status |

---

## 3. TYPOGRAPHY HIERARCHY

- **Editorial Headlines & Narratives:** `Newsreader` (Serif, optical sizing, italic nuances).
- **Interface & Controls:** `Plus Jakarta Sans` (Crisp geometric sans-serif for buttons, navigation, and badges).
- **Tabular Data & Confidence:** `JetBrains Mono` (Restricted to confidence %, rupee values ₹, and timing metrics).

---

## 4. CORE REUSABLE COMPONENTS

### A. The "What Should I Do Now?" Sticky Action Bar
Fixed at the bottom of the mobile viewport within natural thumb reach.
- Label: `🧠 WHAT SHOULD I DO NOW?`
- Companion: `🎙️ TALK TO KISANAI` (Prominent microphone floating trigger)

### B. The Explainable Decision Component
- Header: Recommendation (e.g. `WAIT 12 HOURS`)
- Block 1: `WHY?` (Clear, plain-language agronomic justification)
- Block 2: `WHY NOT THE ALTERNATIVE?` (Reason why immediate irrigation is wasteful)
- Block 3: `CONFIDENCE SCORE` (e.g. `78% Confidence`)
- Block 4: `WHAT WOULD CHANGE THIS?` (Specific triggering conditions)

### C. The What-If Decision Simulator
Side-by-side animated comparison card:
- Option A vs Option B
- Comparing: Water consumption (L), Financial cost (₹), Weather synergy, and Risk level
- Animated "KisanAI Recommends" badge highlighting the winning option.

### D. Farm Memory & Decision Timeline
Chronological storytelling nodes:
- `DAY 1`: 🌱 Crop stress detected → 💧 Irrigation decision → ⏳ Farmer waited
- `DAY 2`: 📷 New image uploaded → 🟢 Condition Improving ("Yesterday you chose to wait before irrigating.")
