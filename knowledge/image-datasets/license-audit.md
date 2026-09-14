# KisanAI Crop Vision — Dataset License & Legal Compliance Audit

**Date:** 2026-09-14  
**Audited Assets:**  
1. PlantVillage Dataset  
2. Kaggle "Paddy Doctor: Paddy Disease Classification" Competition Dataset

---

## 1. PlantVillage Dataset

### 1.1 Provenance & Official Citation
- **Origin:** Penn State University & EPFL (David P. Hughes & Marcel Salathé, 2015).
- **Publication:** Hughes, D., Salathé, M. (2015). *An open access repository of images on plant health to enable the development of mobile disease diagnostics.* arXiv:1511.08060.
- **Hosting Repository:** Open access distribution on GitHub, Mendeley Data, and Kaggle.

### 1.2 Terms of Use & Licensing Matrix

| Dimension | Permitted? | Conditions & Legal Text |
| :--- | :---: | :--- |
| **Official License** | **CC BY-SA 4.0** | Creative Commons Attribution-ShareAlike 4.0 International. |
| **Modification / Augmentation** | **YES** | Adaptation, transformation, cropping, and pre-processing are expressly permitted. |
| **Commercial Training** | **YES** | Permitted under CC BY-SA 4.0 provided appropriate attribution is given. |
| **Model Weight Redistribution** | **YES** | Weights trained on PlantVillage can be published, distributed, or embedded into applications. Under standard interpretations of open data licenses, model weights derived from training do not constitute a direct derivative work of the image pixels, but attribution must be preserved. |
| **Raw Dataset Redistribution** | **YES** | Permitted with attribution; if modified copies of the raw dataset are redistributed, they must be shared under the same CC BY-SA 4.0 license. |
| **Commercial Sublicensing** | **NO** | You cannot claim exclusive ownership of the underlying images or relicense the original raw images under proprietary copyright. |

### 1.3 Attribution Statement Required in KisanAI
```
"Plant pathology image data courtesy of the PlantVillage project (Hughes & Salathé, 2015), licensed under CC BY-SA 4.0."
```

---

## 2. Paddy Doctor Dataset

### 2.1 Provenance & Competition Context
- **Organizers:** Dr. P. Sengottaiyan, Department of Computer Science, University of Madras, in collaboration with Agricultural University researchers (TNAU).
- **Publication:** *Paddy Doctor: A Visual Dataset for Automated Paddy Disease Classification and Benchmarking* (2022).
- **Platform:** Kaggle Community Competition ("Paddy Disease Classification").

### 2.2 Terms of Use & Licensing Matrix

| Dimension | Permitted? | Conditions & Legal Text |
| :--- | :---: | :--- |
| **Official License** | **Research / Non-Commercial** | Released under Kaggle Competition Rules and academic CC BY-NC-SA 4.0 principles. |
| **Modification / Augmentation** | **YES** | Cropping, resizing, and synthetic augmentation are permitted for developing classifiers. |
| **Academic / Hackathon Training** | **YES** | Fully permitted for educational, hackathon, competition, and research demonstration purposes. |
| **Model Weight Redistribution** | **PERMITTED FOR RESEARCH** | Open publication of model weights, research benchmarks, and competition submissions is permitted. |
| **Commercial Production Deployment** | **RESTRICTED** | Because the dataset carries non-commercial research provenance (CC BY-NC), raw Paddy Doctor images **cannot be redistributed commercially**, and direct commercial monetization of models trained exclusively on this data requires formal written permission or institutional licensing from the University of Madras / authors. |
| **Raw Dataset Redistribution** | **RESTRICTED** | Direct hosting and redistribution of raw competition image archives is prohibited outside official competition mirrors. |

---

## 3. KisanAI Production Roadmap & Commercial Compliance

### Strategy for Hackathon vs. Commercial Release:
1. **Hackathon / Research Prototype Phase (Current):**  
   - Training vision models on PlantVillage and Paddy Doctor for research, academic evaluation, and hackathon demonstration is **100% legally compliant**.
2. **Commercial Production Readiness Phase (Future):**  
   - **For Rice/Paddy:** Transition or supplement with verified open-commercial rice pathology datasets (e.g. ICRISAT Open Data, CGIAR Research Program on Rice, or direct agricultural university partnerships under commercial terms).
   - **For Tomato & Maize:** PlantVillage (CC BY-SA 4.0) is already commercially compatible with attribution.
   - **For Cotton & Groundnut:** Sourcing strategy must strictly select CC BY 4.0 or public domain datasets.
