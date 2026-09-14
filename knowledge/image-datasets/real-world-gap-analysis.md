# KisanAI Crop Vision — Real-World Farmer Photo Gap Analysis

**Date:** 2026-09-14  
**Focus:** Analyzing the Domain Shift between Laboratory Benchmarks and Smallholder Farm Realities in India.

---

## 1. The Domain Shift Dilemma

Computer vision models trained on public agricultural datasets frequently suffer **catastrophic accuracy degradation (from >98% benchmark test accuracy down to <40% real-world accuracy)** when deployed on smallholder farms. This failure is driven by severe covariate shift between benchmark photography and genuine farmer smartphone usage.

---

## 2. Granular Gap Dimensions

### 2.1 The "Clean Background" Artifact in PlantVillage
- **PlantVillage Reality:** Every leaf in PlantVillage was severed from the plant with scissors, transported to an indoor facility, placed flat against a clean, matte grey or black sheet of cardboard, and illuminated under diffuse studio lighting.
- **Farmer Reality:** Leaves are attached to vibrating plants moving in the wind, surrounded by tangled canopies, brown soil, puddles, plastic mulch, weeds, and drip pipes.
- **Failure Mode:** Convolutional neural networks trained on PlantVillage routinely learn spurious background shortcuts (e.g., classifying based on the brightness of the grey cardboard or shadow edges rather than pathogen morphology). When tested on field backgrounds, the feature representations fail completely.

### 2.2 Illumination & Atmospheric Interference
- **Benchmark Datasets:** Uniform white balance, constant color temperature (~5500K), zero direct sun glare.
- **Farmer Reality:**
  - Harsh midday sun in South India (>100,000 lux) causing specular highlights, washed-out whites, and extreme contrast ratios.
  - Deep cast shadows under lower branches.
  - Golden hour warm tint (3000K) vs cloudy monsoon sky (7000K).
  - Dust, water droplets, and morning dew on leaves.

### 2.3 Camera Hardware & Optical Aberrations
- **Benchmark Datasets:** High-end SLR cameras or controlled smartphone captures with stable focus and clean optical lenses.
- **Farmer Reality:**
  - Budget Android smartphones (sub-Rs 10,000 devices) with aggressive noise reduction algorithms, low dynamic range, and chromatic aberration.
  - Scratched or grease-smudged camera lenses from handling in agricultural soil.
  - Motion blur caused by hand tremor, wind movement, or shutter lag.
  - Auto-focus locking onto the soil or background weeds rather than the infected leaf blade.

### 2.4 Biological & Diagnostic Complexity
- **Benchmark Datasets:** Curated textbook examples of a single isolated disease at peak visual expression.
- **Farmer Reality:**
  - **Co-occurring Stresses:** A plant exhibiting nitrogen chlorosis (yellowing) that is simultaneously attacked by thrips and infected with early blight.
  - **Early Staging:** Farmers seek advice at the first appearance of tiny pinpoint flecks (sub-millimeter lesions) before the characteristic diagnostic concentric rings develop.
  - **Whole Plant vs Macro:** Farmers often take wide-angle photos of an entire wilting plant or field patch rather than a macro shot of an individual leaflet.

---

## 3. Gap Mitigation & Preparation Roadmap for KisanAI

```
Mitigation Layer 1: Rigorous Synthetic Augmentations (Immediate)
├── Background Replacement: Mask leaves and paste onto real field soil/mulch backgrounds
├── Solar Simulators: Random sun flare, harsh shadow polygons, and overexposure jitter
└── Optical Degeneracy: Gaussian blur, motion blur, and JPEG compression artifacts (quality 40-90)

Mitigation Layer 2: In-App Smart Camera Guidance (Client UI)
├── Real-Time Quality Check: Reject blurry, dark, or too-distant photos before inference
├── Framing Reticle: Overlay leaf-shaped silhouette instructing farmer to center a single leaf
└── Lighting Assist: Prompt farmer to shade direct sun with their body or turn on flashlight

Mitigation Layer 3: KisanAI Grounded Field Collection (Phase 2 Roadmap)
├── KVK Field Survey: Capture 2,000 authentic smartphone images across AP, Telangana, Maharashtra
├── Targeted Gap Crops: Focus field collection exclusively on Cotton, Groundnut, and Indian Green Chilli
└── Multi-View Capture: Prompt farmer for 2 photos (Photo 1: Close-up of leaf underside; Photo 2: Whole plant vigor)
```
