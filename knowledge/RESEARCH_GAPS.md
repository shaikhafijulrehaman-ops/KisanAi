# KisanAI Agricultural Knowledge Research Gaps & Risk Register

This document catalogs the current scientific uncertainties, missing regional thresholds, live integration dependencies, and agricultural verification boundaries identified during the KisanAI Knowledge Foundation phase.

---

## 1. Information Still Unavailable / Pending Authoritative Sourcing

| Gap ID | Topic / Entity | Missing Detail | Agronomic Risk | Recommended Action |
| :--- | :--- | :--- | :--- | :--- |
| **GAP-01** | **Minor Pest Chemical Labels** | CIBRC label claims for minor secondary pests (e.g. Mite species on local brinjal varieties, Mirid bugs in cotton). | Recommending off-label chemical formulations violates CIBRC regulations. | Default to non-chemical IPM (yellow/blue sticky traps, neem oil 10,000 ppm) until verified. |
| **GAP-02** | **Tank Mixing Compatibility** | Scientific laboratory verification of mixing specific systemic fungicides (e.g. Azoxystrobin) with foliar micronutrients (Zinc/Boron). | High salinity or flocculation in spray tank causing leaf scorch or nozzle clogging. | Strict warning policy: *"Never mix without a preliminary jar test; apply fertilizer and pesticide separately."* |
| **GAP-03** | **Micro-climate Soil Moisture Depletion Rates** | Real-time evapotranspiration curves across local red soils with high gravel fraction (Rayalaseema red chalka). | Drip irrigation calculations may underestimate daily water loss on windy days. | Use FAO-56 Penman-Monteith standard with local maximum temperatures until IoT soil probes connect. |

---

## 2. Topics Needing Regional / District Validation

| Topic | Region / State | Why Regional Validation is Essential |
| :--- | :--- | :--- |
| **Borewell Water Quality & Salinity** | Rayalaseema (Chittoor, Anantapur) & Vidarbha | High electrical conductivity (EC) and carbonates in deep borewells interact with phosphorus fertilizers, precipitating drip emitters. |
| **Chilli Virus Complex (Thrips + Mites + Begomovirus)** | Guntur, Warangal, Khammam, Byadgi | The recent invasive South Western Thrips (*Thrips parvispinus*) requires specific state-university advisory protocols distinct from classic *Scirtothrips dorsalis*. |
| **Soil Zinc & Iron Deficiency** | Indo-Gangetic Plains & Black Soil belts | Zinc deficiency mimics viral chlorosis in paddy; regional soil testing maps from State Departments must calibrate default advice. |

---

## 3. Topics Needing Live External APIs

To avoid presenting stale or simulated information to farmers, the following topics **MUST** bind to real-time external data providers:

1. **Agmarknet Daily Mandi Rates & Arrivals**:
   - *Topic*: `MARKET_SELLING`
   - *Risk*: Farmers making sell/wait decisions based on outdated prices can incur financial loss.
   - *Requirement*: Daily scraping / OGD API integration for specific APMC market yards (e.g. Madanapalle, Kolar, Guntur).
2. **Block-Level Agro-Meteorological Weather Forecasts (IMD GKMS)**:
   - *Topic*: `WEATHER_BASED_DECISIONS`, `WATER`
   - *Risk*: Advising irrigation when 25mm rain falls 6 hours later triggers root suffocation.
   - *Requirement*: 3-hourly probability of precipitation, wind velocity at canopy level, and minimum/maximum temperatures.
3. **Satellite / Remote Sensing Vegetation Index (NDVI / Soil Moisture)**:
   - *Topic*: `CROP_HEALTH`, `WATER`
   - *Requirement*: Copernicus Sentinel-2 or Bhuvan (ISRO) high-resolution canopy stress mapping.

---

## 4. Topics Needing Human Expert / KVK Agronomist Verification

The system enforces an **`EXPERT_CONFIRMATION_REQUIRED`** flag for the following conditions:

1. **Definitive Bacterial Wilt vs Fungal Root Rot Diagnosis**:
   - Symptoms of bacterial wilt (*Ralstonia solanacearum*) and Fusarium wilt appear virtually identical (rapid wilting of green leaves).
   - Only a field stem ooze test (suspending cut stem in clean water to observe bacterial streaming) can confirm bacterial wilt.
   - *KisanAI Rule*: Instruct farmer to perform the water glass ooze test; never declare a definitive diagnosis without visual ooze confirmation.
2. **Herbicide Injury vs Viral Infection**:
   - Drift from 2,4-D or glyphosate from neighboring fields causes severe epinasty and strap-like leaves identical to viral leaf curl.
   - *KisanAI Rule*: Prompt farmer: *"Was any weed killer sprayed nearby in the last 7 days?"* before vector spray advice.
3. **Severe Pest Infestation Exceeding Economic Threshold (ETL)**:
   - When more than 10-15% of crop is damaged, field visit by a local agricultural extension officer or KVK scientist is required.
