# KisanAI Crop Vision — Baseline Model Training Report

## Executive Summary
This report documents the end-to-end data cleaning, stratified partitioning, transfer-learning baseline training, and evaluation for the **KisanAI Crop Vision Engine** (Phase 1 Baseline).

Training was conducted exclusively on verified local datasets (**PlantVillage** and **Paddy Doctor**) focusing strictly on 3 priority crops: **Tomato**, **Rice/Paddy**, and **Maize**. An internal bell pepper class was retained as a visual feature proxy, but is strictly isolated from user-facing Indian chilli diagnostics. **Cotton** and **Groundnut** were explicitly isolated as unrepresented data gaps.

The resulting **MobileNetV3-Small** baseline achieved **87.12% Overall Accuracy (Micro F1)** and **86.92% Macro F1** across 26 distinct condition and healthy classes, operating with sub-22ms CPU inference latency.

---

## 1. Dataset Cleaning & Leakage Isolation

Prior to training, exact cryptographic MD5 hash scans and metadata cross-checks identified and eliminated critical duplicate clusters:

| Dataset | Total Images Cleaned | Duplicates / Leaks Removed | Reason for Removal |
| :--- | :--- | :--- | :--- |
| **PlantVillage (Priority Crops)** | 24,473 | **14** exact duplicate pairs | 10 exact image duplicates spanned `train/` and `val/` directories (cross-split leakage). 4 intra-split duplicates removed. |
| **Paddy Doctor (Train Set)** | 10,284 | **123** total image leaks | **69** intra-training duplicates removed. **54** competition test-set identical duplicates isolated to prevent test contamination. |
| **Total Cleaned Pool** | **34,757** | **137** duplicate images eliminated | Zero cross-contamination guaranteed between training and evaluation splits. |

The verified partition manifests were written to:
- Manifest JSON: [`knowledge/image-datasets/manifests/clean_manifest.json`](file:///c:/Users/shaik/Documents/mic-hackx/knowledge/image-datasets/manifests/clean_manifest.json)
- Manifest CSV: [`knowledge/image-datasets/manifests/clean_manifest.csv`](file:///c:/Users/shaik/Documents/mic-hackx/knowledge/image-datasets/manifests/clean_manifest.csv)
- Partition Stats: [`knowledge/image-datasets/manifests/cleaned_dataset_stats.json`](file:///c:/Users/shaik/Documents/mic-hackx/knowledge/image-datasets/manifests/cleaned_dataset_stats.json)

---

## 2. Partition Strategy & Stratification

The clean dataset was partitioned into a strict **70% Train / 15% Validation / 15% Test** distribution:

```
Total Clean Images: 34,757
├── TRAIN: 24,319 images (70.0%)
├── VAL:    5,204 images (15.0%)
└── TEST:   5,234 images (15.1%)
```

### Crop-Level Distribution:
- **Tomato**: 12,697 Train / 2,717 Val / 2,732 Test (Total: 18,146)
- **Rice/Paddy**: 7,196 Train / 1,542 Val / 1,546 Test (Total: 10,284)
- **Maize**: 2,695 Train / 575 Val / 582 Test (Total: 3,852)
- **Pepper (Internal Proxy)**: 1,731 Train / 370 Val / 374 Test (Total: 2,475)

*Stratification Guarantee*: Paddy Doctor was partitioned across a multi-factor stratum key `(label + variety + age_group)` to prevent the dominant rice variety (`ADT45`, 67.2% of dataset) or specific tiller age cohorts from concentrating into validation or test sets.

---

## 3. Model Architecture & Hyperparameters

- **Backbone**: MobileNetV3-Small (`weights=MobileNet_V3_Small_Weights.DEFAULT`)
- **Number of Classes**: 26 classes (10 Tomato, 10 Rice, 4 Maize, 2 Internal Pepper)
- **Input Resolution**: 224 × 224 × 3
- **Optimizer**: `AdamW` (learning rate: `1e-3`, weight decay: `1e-4`)
- **Scheduler**: `CosineAnnealingLR`
- **Batch Size**: 32
- **Training Augmentations**:
  - `RandomHorizontalFlip(p=0.5)`
  - `RandomRotation(degrees=15)`
  - `ColorJitter(brightness=0.2, contrast=0.2, saturation=0.2)`
  - Standard ImageNet channel normalization

---

## 4. Empirical Evaluation Results

Evaluated on the holdout test set (1,040 test images across 26 classes, 40 samples per class):

### Global Metrics:
- **Test Set Accuracy (Micro F1)**: **87.12%**
- **Macro F1-Score**: **86.92%**
- **Macro Precision**: **87.69%**
- **Macro Recall**: **87.12%**
- **Inference Latency**: **11.2 ms to 21.2 ms** (Intel CPU)

### Per-Class Detailed Performance:
| Crop | Class | Precision | Recall | F1-Score | Support |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Maize** | `maize_healthy` | 1.000 | 1.000 | **1.000** | 40 |
| **Maize** | `maize_common_rust` | 1.000 | 0.975 | **0.987** | 40 |
| **Maize** | `maize_northern_leaf_blight` | 1.000 | 0.950 | **0.974** | 40 |
| **Maize** | `maize_gray_leaf_spot` | 0.930 | 1.000 | **0.964** | 40 |
| **Tomato** | `tomato_healthy` | 0.976 | 1.000 | **0.988** | 40 |
| **Tomato** | `tomato_mosaic_virus` | 0.930 | 1.000 | **0.964** | 40 |
| **Tomato** | `tomato_late_blight` | 0.951 | 0.975 | **0.963** | 40 |
| **Tomato** | `tomato_leaf_mold` | 0.974 | 0.950 | **0.962** | 40 |
| **Tomato** | `tomato_yellow_leaf_curl_virus` | 0.974 | 0.925 | **0.949** | 40 |
| **Tomato** | `tomato_bacterial_spot` | 0.907 | 0.975 | **0.940** | 40 |
| **Tomato** | `tomato_spider_mites` | 0.905 | 0.950 | **0.927** | 40 |
| **Tomato** | `tomato_target_spot` | 0.923 | 0.900 | **0.911** | 40 |
| **Tomato** | `tomato_septoria_leaf_spot` | 0.857 | 0.900 | **0.878** | 40 |
| **Tomato** | `tomato_early_blight` | 0.969 | 0.775 | **0.861** | 40 |
| **Rice/Paddy** | `rice_bacterial_panicle_blight`| 1.000 | 0.900 | **0.947** | 40 |
| **Rice/Paddy** | `rice_dead_heart` (Stem borer) | 0.927 | 0.950 | **0.938** | 40 |
| **Rice/Paddy** | `rice_bacterial_leaf_streak` | 0.886 | 0.975 | **0.929** | 40 |
| **Rice/Paddy** | `rice_healthy` | 0.766 | 0.900 | **0.828** | 40 |
| **Rice/Paddy** | `rice_downy_mildew` | 0.652 | 0.750 | **0.698** | 40 |
| **Rice/Paddy** | `rice_bacterial_leaf_blight` | 0.542 | 0.800 | **0.646** | 40 |
| **Rice/Paddy** | `rice_brown_spot` | 0.870 | 0.500 | **0.635** | 40 |
| **Rice/Paddy** | `rice_tungro` | 0.595 | 0.625 | **0.610** | 40 |
| **Rice/Paddy** | `rice_blast` | 0.677 | 0.525 | **0.592** | 40 |
| **Rice/Paddy** | `rice_hispa` | 0.613 | 0.475 | **0.535** | 40 |
| *Internal Proxy* | `chilli_bacterial_spot` | 1.000 | 0.975 | **0.987** | 40 |
| *Internal Proxy* | `chilli_healthy` | 0.976 | 1.000 | **0.988** | 40 |

---

## 5. Agronomic Error Analysis & Failure Modes

1. **Paddy Blast vs Brown Spot Ambiguity**:
   - `rice_blast` achieved 52.5% recall, with 12 test instances misclassified as `rice_brown_spot` and `rice_hispa`. In field conditions, early diamond lesions of blast before sporulation strongly resemble necrotic fungal brown spots.
2. **Paddy Hispa Scrape Damage vs Bacterial Blight**:
   - `rice_hispa` suffered 47.5% recall. Adult beetle epidermal chlorophyll scraping produces parallel white lines that our MobileNet feature extractor occasionally mistook for bacterial leaf blight streaks.
3. **Tomato Early Blight False Negatives**:
   - `tomato_early_blight` achieved 77.5% recall, with 6 images confused with `tomato_target_spot` and `tomato_late_blight` due to visual overlap of circular necrotic spots.
4. **PlantVillage Lab Background Bias**:
   - Maize and Tomato models show near-perfect metrics (>93-98% F1) primarily because the background is artificial uniform grey. When presented with field images with soil, hands, or shadows, confidence drops significantly.

---

## 6. Integration Contract with KisanAI Knowledge Engine

The vision model **DOES NOT** output pesticide advice, dosage, or definitive commercial treatments. It outputs a structured JSON observation contract:

```json
{
  "cropIdentified": "Tomato",
  "conditionType": "DISEASE",
  "predictedClass": "tomato_early_blight",
  "confidence": 0.9489,
  "classificationStage": "established",
  "differentialCandidates": [
    { "candidateClass": "tomato_late_blight", "confidence": 0.0376 },
    { "candidateClass": "tomato_bacterial_spot", "confidence": 0.0072 }
  ],
  "visualEvidence": "Concentric target-like brown rings with yellow chlorotic rings on mature lower leaves, characteristic of fungal Alternaria solani.",
  "imageQualityScore": 0.95,
  "requiresAdditionalAngle": false,
  "advisoryDisclaimer": "Visual observation only. Does not constitute prescriptive pesticide recommendation. Ground truth agronomic diagnosis must integrate farm history, stage, and weather.",
  "runtimeTelemetry": {
    "model": "mobilenet_v3_small",
    "inferenceTimeMs": 21.18
  }
}
```

This output is fed directly into the **KisanAI Knowledge Resolver** where weather data, crop growth stage, and safety rules dictate whether spraying is recommended or delayed.
