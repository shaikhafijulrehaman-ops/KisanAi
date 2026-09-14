# KisanAI Crop Vision — Baseline Model Card

## 1. Model Details
- **Model Name**: KisanAI Crop Vision MobileNetV3-Small Baseline
- **Version**: `1.0.0-baseline`
- **Architecture**: `MobileNetV3-Small` (pretrained on ImageNet-1k, fine-tuned linear classification head)
- **Input Dimensions**: `3 x 224 x 224` (RGB)
- **Normalization**: ImageNet standard (`mean=[0.485, 0.456, 0.406]`, `std=[0.229, 0.224, 0.225]`)
- **Parameters**: 1.54M parameters
- **Weights File**: [`model/mobilenet/model.pth`](file:///c:/Users/shaik/Documents/mic-hackx/model/mobilenet/model.pth) (6.01 MB)
- **ONNX Export**: [`model/mobilenet/model.onnx`](file:///c:/Users/shaik/Documents/mic-hackx/model/mobilenet/model.onnx) (0.30 MB graph + 5.87 MB tensor data)
- **Metadata**: [`model/metadata/class-map.json`](file:///c:/Users/shaik/Documents/mic-hackx/model/metadata/class-map.json)

---

## 2. Intended Use & Scope
- **Primary Function**: Visual symptom classification and feature extraction for farmer-submitted plant foliage photos.
- **Role in KisanAI Pipeline**: The model serves strictly as a **Visual Observation Layer**. It emits structured detection JSON (crop, condition, confidence, visual evidence, differential candidates). It **DOES NOT** prescribe chemical treatments or dosages directly. Diagnosis and management are mediated by the KisanAI Deterministic Knowledge Engine integrating plot stage, weather forecast, and CIBRC safety guidelines.
- **Supported Crops (3 Priority Crops)**:
  1. **Tomato** (10 classes: 9 diseases/pests + 1 healthy baseline)
  2. **Rice/Paddy** (10 classes: 9 diseases/pests + 1 healthy baseline)
  3. **Maize** (4 classes: 3 diseases + 1 healthy baseline)
- **Internal Proxy Class**:
  - `Pepper,_bell` (2 classes: `chilli_bacterial_spot`, `chilli_healthy`) is retained internally for feature transfer. **Strictly NOT exposed as Indian green chilli in the user-facing product.**
- **Explicit Gaps (Unsupported Priority Crops)**:
  - **Cotton** (0 training samples available locally)
  - **Groundnut** (0 training samples available locally)
  - The runtime router immediately identifies queries on Cotton/Groundnut as out-of-scope for vision and triggers agronomic question-answering rather than visual diagnosis.

---

## 3. Training & Validation Protocol
- **Source Datasets**:
  - PlantVillage (lab/bench conditions, uniform grey background)
  - Paddy Doctor (natural Tamil Nadu paddy field conditions, varied lighting and angles)
- **Data Cleaning & Deduplication**:
  - Removed 14 exact duplicates and cross-split leaks from PlantVillage.
  - Removed 69 intra-train duplicates and 54 train-to-test leakage images from Paddy Doctor.
- **Splits Protocol**:
  - **Stratified 70% Train / 15% Validation / 15% Test** partition without cross-split overlap.
  - Stratification on Paddy Doctor includes pathogen class, rice variety (`ADT45` vs others), and tiller growth stage.
- **Active Baseline Training**:
  - 3,120 stratified training images across 26 classes.
  - Holdout Test Set: 1,040 images (40 per class).
  - Optimizer: `AdamW` (`lr=1e-3`, `weight_decay=1e-4`), Cosine Annealing scheduler, 3 epochs.
  - Augmentations: Random horizontal flip (p=0.5), random rotation (±15°), color jitter (brightness, contrast, saturation).

---

## 4. Performance Summary (Holdout Test Set)
- **Overall Accuracy (Micro F1)**: **87.12%**
- **Macro F1-Score**: **86.92%**
- **Macro Precision**: **87.69%**
- **Macro Recall**: **87.12%**
- **Inference Latency**: **11.2 ms – 21.2 ms** on standard CPU.

### Per-Crop Performance Breakdown:
1. **Maize** (PlantVillage):
   - `maize_healthy`: F1 = 1.000 (100% precision, 100% recall)
   - `maize_common_rust`: F1 = 0.987 (100% precision, 97.5% recall)
   - `maize_northern_leaf_blight`: F1 = 0.974 (100% precision, 95.0% recall)
   - `maize_gray_leaf_spot`: F1 = 0.964 (93.0% precision, 100% recall)
   - *Maize Crop Macro F1*: **98.13%**

2. **Tomato** (PlantVillage):
   - `tomato_healthy`: F1 = 0.988 (97.6% precision, 100% recall)
   - `tomato_mosaic_virus`: F1 = 0.964
   - `tomato_late_blight`: F1 = 0.963
   - `tomato_leaf_mold`: F1 = 0.962
   - `tomato_yellow_leaf_curl_virus`: F1 = 0.949
   - `tomato_bacterial_spot`: F1 = 0.940
   - `tomato_spider_mites`: F1 = 0.927
   - `tomato_target_spot`: F1 = 0.911
   - `tomato_septoria_leaf_spot`: F1 = 0.878
   - `tomato_early_blight`: F1 = 0.861
   - *Tomato Crop Macro F1*: **93.43%**

3. **Rice/Paddy** (Paddy Doctor):
   - `rice_bacterial_panicle_blight`: F1 = 0.947 (100% precision, 90.0% recall)
   - `rice_dead_heart` (Stem borer): F1 = 0.938 (92.7% precision, 95.0% recall)
   - `rice_bacterial_leaf_streak`: F1 = 0.929 (88.6% precision, 97.5% recall)
   - `rice_healthy`: F1 = 0.828 (76.6% precision, 90.0% recall)
   - `rice_downy_mildew`: F1 = 0.698 (65.2% precision, 75.0% recall)
   - `rice_bacterial_leaf_blight`: F1 = 0.646 (54.2% precision, 80.0% recall)
   - `rice_brown_spot`: F1 = 0.635 (87.0% precision, 50.0% recall)
   - `rice_tungro`: F1 = 0.610 (59.5% precision, 62.5% recall)
   - `rice_blast`: F1 = 0.592 (67.7% precision, 52.5% recall)
   - `rice_hispa`: F1 = 0.535 (61.3% precision, 47.5% recall)
   - *Rice Crop Macro F1*: **73.58%**

---

## 5. Failure Modes & Known Limitations
1. **Lab vs Field Domain Shift**:
   - PlantVillage images were photographed on rigid grey/black paper backings with uniform lighting. In real farmer fields, multi-leaf overlap, sun glare, mud splatters, and weeds degrade accuracy unless background segmentation or aggressive augmentation is applied.
2. **Foliar Confusion Pairs in Rice**:
   - `rice_blast` vs `rice_brown_spot`: Both exhibit necrotic brown lesions on narrow paddy leaf blades; early-stage blast lesions are frequently confused with brown spot under variable lighting.
   - `rice_hispa` vs `rice_bacterial_leaf_blight`: Epidermal feeding streaks from Hispa beetles can visually mimic early longitudinal bacterial blight lesions.
3. **Paddy Variety Overfitting Risk**:
   - 67.2% of Paddy Doctor images belong to a single cultivar (`ADT45`). While our stratified split mitigated leakage, performance on Northern or Eastern Indian rice cultivars (`IR64`, `Swarna`, `Basmati`) remains unverified.
4. **Missing Crops**:
   - Completely unable to process Cotton (pink bollworm, curl virus) and Groundnut (tikka disease) due to total absence in downloaded local datasets.
