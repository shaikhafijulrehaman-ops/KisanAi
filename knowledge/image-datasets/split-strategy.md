# KisanAI Crop Vision — Training Split & Leakage Prevention Strategy

**Author:** KisanAI Agronomy & ML Engineering Working Group  
**Objective:** Formulate a scientifically rigorous, data-leakage-free train/validation/test split for PlantVillage and Paddy Doctor datasets.

---

## 1. Identified Leakage Vulnerabilities in Raw Datasets

During the byte-level hash audit, three major sources of data leakage were detected that would invalidate scientific metrics if unaddressed:

1. **PlantVillage Cross-Split Duplicates (10 pairs):**  
   The downloaded archive contains 10 image pairs where identical image files exist in both `train/` and `val/` under different randomly generated UUID names (e.g., `RS_HL 6271.JPG` in `Apple___healthy`).
2. **Paddy Doctor Intra-Train Duplicates (74 duplicates across 72 hash groups):**  
   Multiple identical images exist within the training set with different image IDs.
3. **Paddy Doctor Train-Test Overlap (51 images):**  
   51 images in the official competition `test_images/` directory are exact byte-for-byte duplicates of images in `train_images/`. Using the test folder without isolation leads to inflated generalization claims.
4. **Varietal & Temporal Clumping in Paddy Doctor:**  
   67.2% of images belong to variety `ADT45`, and nearly 50% of images are taken at ages 66–75 days. Naive random splitting would cause validation to evaluate the exact same field conditions and variety as training.

---

## 2. Four-Phase Data Preparation & Splitting Protocol

```
Raw Images
    │
    ▼
[Phase 1: Exact Hash Deduplication]
    ├── Remove 10 cross-split duplicates in PlantVillage
    ├── Remove 74 duplicate files within Paddy Doctor training set
    └── Isolate 51 overlapping images from Paddy Doctor test set
    │
    ▼
[Phase 2: Stratified Partitioning]
    ├── PlantVillage: Stratified 70% Train / 15% Validation / 15% Test per Class
    └── Paddy Doctor: Grouped Stratification by (Class + Variety + Age Group)
    │
    ▼
[Phase 3: Clean Canonical Splits]
    ├── TRAIN SET (Model weight updates)
    ├── VALIDATION SET (Hyperparameter tuning & early stopping)
    └── IN-DOMAIN TEST SET (Clean, unbiased held-out benchmark)
    │
    ▼
[Phase 4: Out-Of-Domain (OOD) Real-World Benchmark]
    └── Independent smartphone images from real Indian farms (zero overlap with lab data)
```

---

## 3. Detailed Split Specifications

### 3.1 PlantVillage Partition (Target Classes: Tomato, Maize, Chilli Proxy)
For the 16 KisanAI priority crop classes (10 Tomato, 4 Maize, 2 Chilli proxy = 24,487 images after deduping):

| Partition | Share | Approximate Image Count | Purpose |
| :--- | :---: | :---: | :--- |
| **TRAIN** | 70% | ~17,140 images | Supervised training with extensive data augmentation (rotations, flips, color jitter, CutMix) |
| **VALIDATION** | 15% | ~3,670 images | Checkpoint selection, early stopping, LR scheduling (evaluated without augmentation) |
| **TEST (In-Domain)** | 15% | ~3,670 images | Final in-domain benchmark reporting |
| **Total** | 100% | 24,480 images | Clean, deduplicated priority subset |

*Note on Non-Priority PlantVillage Crops (Apple, Grape, Peach, etc.):*  
Non-priority crops (29,818 images) can either be preserved in background training (to train a universal plant feature extractor) or excluded to create a focused, low-latency agricultural model.

### 3.2 Paddy Doctor Partition (10 Rice Classes)
Total clean training images after removing 74 duplicates: **10,333 images**.

To guard against varietal over-fitting:
- **Stratification Keys:** `label` (10 classes) + `variety` (grouped into ADT45 vs Non-ADT45) + `age_bracket` (Tillering 45-55d, Heading 56-70d, Ripening 71-82d).

| Partition | Share | Image Count | Selection Constraints |
| :--- | :---: | :---: | :--- |
| **TRAIN** | 70% | ~7,233 images | Balanced across varieties; includes representative subset of all 10 cultivars |
| **VALIDATION** | 15% | ~1,550 images | Proportional distribution of classes, ages, and varieties |
| **TEST (In-Domain)** | 15% | ~1,550 images | Clean evaluation set with 0 overlap with training hashes |
| **Total** | 100% | 10,333 images | Fully deduplicated and leak-free |

*Competition Test Set (3,418 clean images):*  
The official competition test set (minus the 51 leaked hashes) will be maintained strictly for Kaggle submission benchmarking and must NEVER be used for model training or validation tuning.

---

## 4. The Out-Of-Domain (OOD) Test Set Design

Neither the PlantVillage test split nor the Paddy Doctor test split represents real-world generalization to an Indian smallholder farmer in Andhra Pradesh, Telangana, or Maharashtra photographing their tomato crop with a low-cost Android device.

### OOD Benchmark Composition:
- **Target Size:** 300–500 verified real-world farmer photos across our 6 priority crops.
- **Collection Criteria:**
  1. Handheld smartphone capture in natural sunlight.
  2. Diverse background clutter (weeds, bare soil, drip lines, farmer boots, hands holding stems).
  3. Real field lighting (harsh direct noon sunlight, evening shadow, cloudy monsoon diffuse light).
  4. Natural symptom co-occurrence (e.g., nitrogen yellowing alongside early blight lesions).
- **Evaluation Role:** Serves as the **ultimate production readiness benchmark**. A model achieving 99% on PlantVillage test but dropping to 45% on the OOD test set is NOT production ready.
