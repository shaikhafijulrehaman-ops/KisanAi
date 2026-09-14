# KisanAI Crop Vision — Architectural Options & Knowledge Engine Interface

**Date:** 2026-09-14  
**Status:** ARCHITECTURAL DESIGN SPECIFICATION — TRAINING NOT YET STARTED

---

## 1. Evaluation of First Model Strategies

We evaluate three foundational architectural paradigms for KisanAI's crop vision engine:

```
Option A: Monolithic Flat Classifier (Single Softmax across all crops & diseases)
    [Image] ──> [Backbone] ──> [Softmax across 26-48 classes]

Option B: Two-Stage Decoupled Pipeline (Crop Detector -> Crop-Specific Disease Classifier)
    [Image] ──> [Stage 1: Crop Detector] ──> Crop ID
                                                │
                                                ├── If Tomato ──> [Tomato Specialist Head (10 classes)]
                                                ├── If Rice   ──> [Rice Specialist Head (10 classes)]
                                                └── If Maize  ──> [Maize Specialist Head (4 classes)]

Option C: Crop-Aware Hierarchical Multi-Task Network (Shared Backbone with Dual Heads)
    [Image] ──> [Shared Feature Backbone]
                      ├── Head 1: Crop Classification (Loss L_crop)
                      └── Head 2: Condition Classification conditioned on Crop Feature Embedding
```

---

## 2. Comparative Evaluation Matrix

| Criteria | Option A: Monolithic Flat Classifier | Option B: Two-Stage Decoupled Pipeline (RECOMMENDED) | Option C: Hierarchical Multi-Task Network |
| :--- | :--- | :--- | :--- |
| **Model Complexity** | Low (Single standard PyTorch/TensorFlow network) | Moderate (Two lightweight modular networks) | High (Custom multi-task loss weighting & conditioning) |
| **Cross-Crop False Positives** | **High** (e.g., Tomato early blight confused with Paddy brown spot) | **Zero** (Disease heads are strictly partitioned by crop) | Moderate (Embedding conditioning mitigates, but leakage occurs) |
| **Handling Class Imbalance** | Very difficult (Tomato has 18K images; Paddy classes have ~400 images) | **Excellent** (Imbalance handled independently per crop specialist) | Difficult (Requires complex dynamic gradient balancing) |
| **Ease of Adding New Crops (Cotton, Groundnut)** | **Poor** (Must retrain entire monolithic model; catastrophic forgetting risks) | **Outstanding** (Simply train a new specialist head for Cotton; zero impact on Tomato) | Moderate (Requires fine-tuning shared backbone and adding head) |
| **Inference Latency** | Fast (~15-25 ms on mobile GPU) | **Fastest in practice** (Active Farm context skips Stage 1 entirely: ~12-18 ms) | Fast (~18-25 ms) |
| **Hackathon Feasibility** | High | **Highest** (Can train Tomato model and Rice model in parallel on separate GPUs) | Moderate (More hyperparameters to tune) |
| **Production Resilience** | Fragile | **Robust and modular** | Sensitive to gradient competition |

---

## 3. Recommended Architecture: Option B (Two-Stage Decoupled Pipeline)

### 3.1 Why Option B is Superior for KisanAI
1. **Leveraging Active Farm Context:**  
   In KisanAI, the farmer has already registered their plot (e.g., Ramesh has registered **Tomato (Arka Rakshak)** or **Paddy (ADT45)** in the app). When a farmer opens the camera from their farm screen:
   - **The Crop ID is already known with 100% certainty from farm context.**
   - Stage 1 is completely bypassed, saving compute, latency, and eliminating cross-crop confusion.
   - Stage 1 crop detector is only invoked if the farmer scans an unknown plant outside their registered plots.
2. **Independent Lifecycle for Future Crops:**  
   When field datasets for Cotton and Groundnut are acquired in Phase 2, we train a standalone `CottonSpecialist` without touching or risking regression on the validated Tomato or Paddy models.

### 3.2 Recommended Backbone
- **Primary Backbone:** `MobileNetV3-Small` or `EfficientNet-B0` (Pretrained on ImageNet).
- **Target Parameters:** < 5 Million parameters per specialist model.
- **Inference Target:** < 50 ms on standard Android CPU / WebAssembly on device.

---

## 4. Structured Output Contract with the KisanAI Knowledge Engine

### 4.1 Strict Safety Principle: What the Vision Model Must NEVER Do
> [!CAUTION]
> **The Vision Model MUST NOT independently output pesticide recommendations, chemical dosages, or guaranteed final diagnoses.**
> An image classifier cannot determine soil moisture, recent rainfall, spray history, or plant age. Visual symptoms like leaf yellowing can stem from nitrogen deficit, overwatering, or viral infection.
> The vision model outputs **structured visual observations only**. The deterministic KisanAI Knowledge Engine processes these observations alongside farm context to synthesize the safe advisory.

### 4.2 Structured Output Schema

The model output pipeline must conform to this exact JSON schema:

```json
{
  "crop": "Tomato",
  "cropConfidence": 0.98,
  "visualStatus": "POSSIBLE_STRESS",
  "observedSigns": [
    "concentric_target_rings",
    "lower_canopy_chlorosis",
    "brown_necrotic_margins"
  ],
  "possibleConditions": [
    {
      "label": "tomato_early_blight",
      "displayName": "Early Blight (Alternaria linariae)",
      "confidence": 0.84,
      "conditionType": "DISEASE"
    },
    {
      "label": "tomato_target_spot",
      "displayName": "Target Spot (Corynespora cassiicola)",
      "confidence": 0.12,
      "conditionType": "DISEASE"
    }
  ],
  "uncertainty": false,
  "visualEvidence": "Concentric dark brown rings observed on lower leaves with distinct yellow chlorotic halos, characteristic of fungal Alternaria infection.",
  "imageQualityScore": 0.91,
  "requiresAdditionalAngle": false
}
```

### 4.3 Pipeline Flow into KisanAI Runtime
```
Camera Snapshot
      │
      ▼
[Vision Inference Engine] ──> Structured Visual Detection JSON
                                       │
                                       ▼
                         [KisanAI Knowledge Resolver]
                         (Integrates plot history, weather forecast,
                          crop stage, and CIBRC safety guidelines)
                                       │
                                       ▼
                         [Response Builder (Voice & Text)]
                         "Your tomato leaves show signs consistent with early blight.
                          Because 15 mm rain is forecast tomorrow, DO NOT spray today..."
```
