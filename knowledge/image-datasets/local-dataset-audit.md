# KisanAI Crop Vision — Local Dataset Audit Report

**Date:** 2026-09-14  
**Audit Scope:** Local PlantVillage Archive and Kaggle Paddy Doctor Datasets  
**Audited Paths:**  
- **PlantVillage:** `C:\Users\shaik\Downloads\archive\PlantVillage`
- **Paddy Doctor:** `C:\Users\shaik\Downloads\paddy-disease-classification`

---

## Executive Summary

A comprehensive, byte-level dataset audit was conducted across the two locally downloaded agricultural image collections. The inspection verified file integrity, dimensions, color spaces, label distributions, duplicate hashes, train/val leakage, metadata attributes, and agronomic relevance for KisanAI's 6 priority crops (**Tomato, Chilli, Rice/Paddy, Cotton, Maize, Groundnut**).

| Metric | PlantVillage | Paddy Doctor | Combined Local Total |
| :--- | :--- | :--- | :--- |
| **Total Images** | 54,305 | 13,876 (10,407 train + 3,469 test) | **68,181 images** |
| **Total Usable Labeled Images** | 54,305 | 10,407 | **64,712 images** |
| **Total Classes** | 38 classes | 10 classes | **48 classes** |
| **Crops Represented** | 14 crops | 1 crop (Rice/Paddy) | **14 crops** |
| **Healthy Classes** | 12 classes (15,313 images) | 1 class (`normal`: 1,764 images) | **13 healthy classes** |
| **Disease/Pest Classes** | 26 classes (38,992 images) | 9 classes (8,643 images) | **35 disease/pest classes** |
| **Image Resolution** | 100% 256 x 256 square | 10,403 @ 480x640 portrait, 4 @ 640x480 | Fixed studio vs Handheld field |
| **File Formats** | 54,303 JPG, 1 PNG, 1 JPEG | 10,407 JPG (train), 3,469 JPG (test) | Standard JPEG |
| **Corrupt Files** | 0 (0.00%) | 0 (0.00%) | **0 corrupt files** |
| **Exact Duplicate Files** | 21 duplicates (10 train-val leaks) | 74 duplicates (51 train-test leaks) | **95 exact duplicates identified** |
| **KisanAI Priority Crop Support** | Tomato (10), Maize (4), Pepper/Chilli (2) | Rice/Paddy (10) | **4 of 6 crops supported** (Cotton & Groundnut missing) |

---

## 1. PlantVillage Audit

### 1.1 Dataset Topology & Structure
The downloaded archive contains an 80/20 partition:
- `train/`: 43,444 images across 38 class directories
- `val/`: 10,861 images across 38 class directories
- Total: **54,305 images**

### 1.2 Crop-Wise Image Breakdown (14 Crops)

| Crop | Classes Count | Total Images | Healthy Images | Disease Images | KisanAI Priority Status |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Tomato** | 10 | 18,160 | 1,591 | 16,569 | **PRIORITY CROP #1 (Full Coverage)** |
| **Orange** | 1 | 5,507 | 0 | 5,507 | Secondary / Not in 6 Priority |
| **Soybean** | 1 | 5,090 | 5,090 | 0 | Secondary / Not in 6 Priority |
| **Grape** | 4 | 4,062 | 423 | 3,639 | Secondary / Not in 6 Priority |
| **Corn (maize)** | 4 | 3,852 | 1,162 | 2,690 | **PRIORITY CROP #5 (Good Coverage)** |
| **Apple** | 4 | 3,171 | 1,645 | 1,526 | Secondary / Not in 6 Priority |
| **Peach** | 2 | 2,657 | 360 | 2,297 | Secondary / Not in 6 Priority |
| **Pepper, bell** | 2 | 2,475 | 1,478 | 997 | **PRIORITY CROP #2 (Partial / Proxy)** |
| **Potato** | 3 | 2,152 | 152 | 2,000 | Secondary / Solanaceae Reference |
| **Cherry (including sour)** | 2 | 1,906 | 854 | 1,052 | Secondary / Not in 6 Priority |
| **Squash** | 1 | 1,835 | 0 | 1,835 | Secondary / Not in 6 Priority |
| **Strawberry** | 2 | 1,565 | 456 | 1,109 | Secondary / Not in 6 Priority |
| **Blueberry** | 1 | 1,502 | 1,502 | 0 | Secondary / Not in 6 Priority |
| **Raspberry** | 1 | 371 | 371 | 0 | Secondary / Not in 6 Priority |
| **Total** | **38** | **54,305** | **15,313** | **38,992** | |

### 1.3 Complete Class Distribution Table (Crop | Class | Image Count)

| Crop | Class Name | Train Images | Val Images | Total Images | Condition Type |
| :--- | :--- | :---: | :---: | :---: | :--- |
| Apple | `Apple___Apple_scab` | 504 | 126 | 630 | DISEASE |
| Apple | `Apple___Black_rot` | 496 | 125 | 621 | DISEASE |
| Apple | `Apple___Cedar_apple_rust` | 220 | 55 | 275 | DISEASE |
| Apple | `Apple___healthy` | 1,316 | 329 | 1,645 | HEALTHY |
| Blueberry | `Blueberry___healthy` | 1,202 | 300 | 1,502 | HEALTHY |
| Cherry_(including_sour) | `Cherry_(including_sour)___Powdery_mildew` | 842 | 210 | 1,052 | DISEASE |
| Cherry_(including_sour) | `Cherry_(including_sour)___healthy` | 684 | 170 | 854 | HEALTHY |
| Corn_(maize) | `Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot` | 410 | 103 | 513 | DISEASE |
| Corn_(maize) | `Corn_(maize)___Common_rust_` | 953 | 239 | 1,192 | DISEASE |
| Corn_(maize) | `Corn_(maize)___Northern_Leaf_Blight` | 788 | 197 | 985 | DISEASE |
| Corn_(maize) | `Corn_(maize)___healthy` | 929 | 233 | 1,162 | HEALTHY |
| Grape | `Grape___Black_rot` | 944 | 236 | 1,180 | DISEASE |
| Grape | `Grape___Esca_(Black_Measles)` | 1,107 | 276 | 1,383 | DISEASE |
| Grape | `Grape___Leaf_blight_(Isariopsis_Leaf_Spot)` | 861 | 215 | 1,076 | DISEASE |
| Grape | `Grape___healthy` | 339 | 84 | 423 | HEALTHY |
| Orange | `Orange___Haunglongbing_(Citrus_greening)` | 4,405 | 1,102 | 5,507 | DISEASE |
| Peach | `Peach___Bacterial_spot` | 1,838 | 459 | 2,297 | DISEASE |
| Peach | `Peach___healthy` | 288 | 72 | 360 | HEALTHY |
| Pepper,_bell | `Pepper,_bell___Bacterial_spot` | 797 | 200 | 997 | DISEASE |
| Pepper,_bell | `Pepper,_bell___healthy` | 1,183 | 295 | 1,478 | HEALTHY |
| Potato | `Potato___Early_blight` | 800 | 200 | 1,000 | DISEASE |
| Potato | `Potato___Late_blight` | 800 | 200 | 1,000 | DISEASE |
| Potato | `Potato___healthy` | 121 | 31 | 152 | HEALTHY |
| Raspberry | `Raspberry___healthy` | 297 | 74 | 371 | HEALTHY |
| Soybean | `Soybean___healthy` | 4,072 | 1,018 | 5,090 | HEALTHY |
| Squash | `Squash___Powdery_mildew` | 1,468 | 367 | 1,835 | DISEASE |
| Strawberry | `Strawberry___Leaf_scorch` | 887 | 222 | 1,109 | DISEASE |
| Strawberry | `Strawberry___healthy` | 364 | 92 | 456 | HEALTHY |
| Tomato | `Tomato___Bacterial_spot` | 1,702 | 425 | 2,127 | DISEASE |
| Tomato | `Tomato___Early_blight` | 800 | 200 | 1,000 | DISEASE |
| Tomato | `Tomato___Late_blight` | 1,527 | 382 | 1,909 | DISEASE |
| Tomato | `Tomato___Leaf_Mold` | 761 | 191 | 952 | DISEASE |
| Tomato | `Tomato___Septoria_leaf_spot` | 1,417 | 354 | 1,771 | DISEASE |
| Tomato | `Tomato___Spider_mites Two-spotted_spider_mite` | 1,341 | 335 | 1,676 | PEST |
| Tomato | `Tomato___Target_Spot` | 1,123 | 281 | 1,404 | DISEASE |
| Tomato | `Tomato___Tomato_Yellow_Leaf_Curl_Virus` | 4,286 | 1,071 | 5,357 | DISEASE |
| Tomato | `Tomato___Tomato_mosaic_virus` | 299 | 74 | 373 | DISEASE |
| Tomato | `Tomato___healthy` | 1,273 | 318 | 1,591 | HEALTHY |

### 1.4 PlantVillage Technical Quality & Artifacts
- **Resolution:** 100% (54,305 of 54,305 images) are exactly `256 x 256` square RGB pixels.
- **Formats:** 54,303 `.jpg`, 1 `.png` (`val/Tomato___Target_Spot/0bb09d4d-7301-499f-96a9-85fb9ecf1ec1___Com.G_TgS_FL 9726.png`), 1 `.jpeg`.
- **Corrupt Images:** 0 corrupt or truncated files. All images load valid header markers.
- **Class Imbalance:** Extreme class disparity. The largest class (`Orange___Haunglongbing`) has 5,507 images, while `Potato___healthy` has only 152 images (a **36.2x imbalance ratio**). Within Tomato, `Tomato_Yellow_Leaf_Curl_Virus` has 5,357 images while `Tomato_mosaic_virus` has only 373 images (a **14.4x imbalance ratio**).
- **Train/Val Leakage Audit:** Exact MD5 hash comparison detected **10 exact duplicate images present in both `train` and `val` folders** with differing UUID file prefixes. These leaked pairs must be pruned prior to model training.

---

## 2. Paddy Doctor Audit

### 2.1 Dataset Structure & Competition Files
Located at: `C:\Users\shaik\Downloads\paddy-disease-classification`
- `train_images/`: 10,407 labeled images across 10 disease/normal subdirectories
- `test_images/`: 3,469 unlabeled competition test images
- `train.csv`: Full metadata for 10,407 training records (`image_id`, `label`, `variety`, `age`)
- `sample_submission.csv`: Competition submission format template for 3,469 test images

### 2.2 Paddy Doctor Class Distribution

| Class Name | Train Images | Share (%) | Biological Agent / Cause | Condition Type |
| :--- | :---: | :---: | :--- | :--- |
| `normal` | 1,764 | 16.95% | Healthy rice tiller/foliage | HEALTHY |
| `blast` | 1,738 | 16.70% | *Magnaporthe oryzae* (Fungus) | DISEASE |
| `hispa` | 1,594 | 15.32% | *Dicladispa armigera* (Leaf-scraping beetle) | PEST |
| `dead_heart` | 1,442 | 13.86% | *Scirpophaga incertulas* (Stem borer larva) | PEST |
| `tungro` | 1,088 | 10.45% | RTBV + RTSV (Leafhopper-transmitted virus) | DISEASE |
| `brown_spot` | 965 | 9.27% | *Bipolaris oryzae* (Fungus) | DISEASE |
| `downy_mildew` | 620 | 5.96% | *Sclerophthora macrospora* (Oomycete) | DISEASE |
| `bacterial_leaf_blight` | 479 | 4.60% | *Xanthomonas oryzae pv. oryzae* (Bacterium) | DISEASE |
| `bacterial_leaf_streak` | 380 | 3.65% | *Xanthomonas oryzae pv. oryzicola* (Bacterium) | DISEASE |
| `bacterial_panicle_blight` | 337 | 3.24% | *Burkholderia glumae* (Bacterium) | DISEASE |
| **Total** | **10,407** | **100.00%** | | |

### 2.3 Paddy Doctor Metadata Analysis

#### A. Rice Varieties (10 Cultivars)
The dataset exhibits heavy geographical and varietal skew toward Tamil Nadu cultivars:
1. **ADT45**: 6,992 images (**67.19%** of entire training dataset) — High-yielding short-duration variety popular in South India.
2. **KarnatakaPonni**: 988 images (9.49%)
3. **Ponni**: 657 images (6.31%)
4. **AtchayaPonni**: 461 images (4.43%)
5. **Zonal**: 399 images (3.83%)
6. **AndraPonni**: 377 images (3.62%)
7. **Onthanel**: 351 images (3.37%)
8. **IR20**: 114 images (1.10%)
9. **RR**: 36 images (0.35%)
10. **Surya**: 32 images (0.31%)

*Agronomic Bias Note:* A model evaluated randomly without variety grouping risks overfitting to ADT45 canopy characteristics and under-generalizing to northern or central Indian basmati/non-basmati cultivars.

#### B. Crop Age Distribution (18 Stages)
Plant age is documented across 18 intervals (45 days to 82 days after transplanting):
- 45–50 days (Active Tillering): 1,571 images
- 55–65 days (Panicle Initiation / Stem Elongation): 3,212 images
- 66–75 days (Heading / Flowering): 5,181 images (**49.8% of dataset**)
- 77–82 days (Grain Filling / Ripening): 443 images

### 2.4 Paddy Doctor Technical Quality & Artifacts
- **Resolution:** 10,403 images are `480 x 640` (portrait 3:4 ratio), 4 images are `640 x 480` (landscape). Test images are 100% `480 x 640`.
- **Formats:** 100% JPEG (`.jpg`).
- **Corrupt Files:** 0 corrupt files.
- **Exact Duplicate Hashes:** 74 duplicate files across 72 hash groups in `train_images`.
- **Test Set Leakage:** **51 test images are exact MD5 duplicates of training images**. If the competition test set is used for offline evaluation without deduping, it yields 51 leaked scores.

---

## 3. Comparative Data Quality & Visual Artifact Analysis

| Dimension | PlantVillage | Paddy Doctor | Real Farmer Smartphone Reality |
| :--- | :--- | :--- | :--- |
| **Imaging Environment** | Laboratory / Studio | Real paddy fields in Tamil Nadu | Uncontrolled open fields across India |
| **Background** | Clean uniform grey/black card | Real paddy canopy, muddy water, soil, human fingers | Soil, weed patches, fertilizer bags, farmer boots, shadow |
| **Leaf Specimen** | Excised detached leaves laid flat | Intact tillers and leaves attached to living plant | Whole plant, upper/lower canopy, multiple tangled leaves |
| **Lighting** | Homogeneous diffuse indoor light | Direct bright sunlight, overcast sky, harsh shadows | Harsh midday sun, glare, deep shadow under canopy, sunset |
| **Camera Sensor** | Fixed scientific camera | Handheld smartphone cameras (480x640) | Varied low-end to mid-range Android smartphone cameras |
| **Motion Blur & Focus** | Zero blur; pin-sharp focus | Slight motion blur on windy days, hand tremor | Moderate to severe blur, dirty camera lens, misfocused soil |
| **Symptom Staging** | Mostly clear, well-developed lesions | Wide spectrum from early pinpoint flecks to total necrosis | Complex mixed symptoms (deficiency + pest + fungal spots) |

---

## 4. KisanAI Priority Crops Coverage Summary

```
KisanAI 6 Priority Crops:
[1] Tomato       --> 10 Classes, 18,160 Images  (PlantVillage)  --> [SUPPORTED]
[2] Rice/Paddy   --> 10 Classes, 10,407 Images  (Paddy Doctor)  --> [SUPPORTED]
[3] Maize        -->  4 Classes,  3,852 Images  (PlantVillage)  --> [SUPPORTED]
[4] Chilli       -->  2 Classes,  2,475 Images  (Bell Pepper)   --> [PARTIAL / PROXY]
[5] Cotton       -->  0 Classes,      0 Images  (Missing)       --> [UNSUPPORTED - GAP]
[6] Groundnut    -->  0 Classes,      0 Images  (Missing)       --> [UNSUPPORTED - GAP]
```

### Action Items for Dataset Preparation:
1. **Deduplication:** Remove the 10 cross-split duplicates from PlantVillage and 74 intra-train duplicates from Paddy Doctor.
2. **Leakage Isolation:** Exclude the 51 test-overlapping images when building validation sets.
3. **Chilli Qualification:** Explicitly document that PlantVillage Bell Pepper represents `Capsicum annuum` grossum group and serves as a morphological proxy until genuine Indian pungent chilli photos are acquired.
4. **Cotton & Groundnut Roadmap:** Prioritize external sourcing (e.g. ICRISAT / CottonLeaves) before attempting 6-crop coverage.
