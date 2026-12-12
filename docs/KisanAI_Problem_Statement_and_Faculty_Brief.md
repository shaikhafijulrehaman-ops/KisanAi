# KisanAI — Problem Statement & Faculty Presentation Brief

## 1. Highlighted Two-Line Problem Statement

> As traditional farming knowledge and practical field experience become harder to pass down between generations, young and new-generation farmers often lack easy access to reliable guidance when making critical agricultural decisions.
> Faced with daily uncertainty across irrigation, crop health, pests, nutrients, weather, harvesting, and selling, generic advice fails to fit each farmer’s specific crop, growth stage, and local field conditions.

---

## 2. Short Problem-to-Solution Explanation (For Faculty & Hackathon Presentation)

In India, practical farming wisdom has traditionally been passed down orally from experienced elders to younger cultivators. As generational knowledge transfer weakens, Gen-Z and new-generation farmers entering agriculture often struggle to make confident, time-sensitive field decisions—especially when facing unfamiliar leaf symptoms, shifting rainfall, nutrient timing, or market choices. Relying on generic online tips or guesswork creates real operational risks, such as over-irrigation, poorly timed sprays, or unnecessary chemical expenses.

To solve this problem, we developed **KisanAI — Your Farm’s AI Decision Copilot**, built around one central question: **“WHAT SHOULD I DO NOW?”**. Following a continuous six-stage loop (**OBSERVE → UNDERSTAND → SIMULATE → DECIDE → ACT → LEARN**), KisanAI combines:
- **Multilingual Voice & Text Copilot** (Web Speech API in Telugu, Hindi, English, Tamil, Kannada, and Marathi),
- **Crop Image Observation** (a lightweight **MobileNetV3-Small** model trained on PlantVillage and Paddy Doctor with 87.12% holdout test accuracy across 26 classes, acting strictly as an observation layer behind image-quality and confidence checks),
- **Deterministic Agronomic Knowledge Engine** (20 domains, 14 question types, and a 5-gate fertilizer engine grounded in **ICAR, KVK, State Agricultural Universities, CIBRC, IMD, and FAO** references alongside traditional IPM practices like neem oil),
- **Live Weather Awareness** (Open-Meteo forecast integration), **What-If Decision Simulation**, **Farm Memory**, and a **Farmer-Approved Farm Store** where produce is never listed without explicit farmer consent.

KisanAI does not replace the farmer’s judgment; it delivers explainable, source-backed next actions—stating *why*, *why not*, *what to check*, and *what remains uncertain*—while keeping full authority with the farmer.
