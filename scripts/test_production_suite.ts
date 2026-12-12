import assert from 'assert';
import fs from 'fs';
import path from 'path';
import {
  evaluatePlantNetAgainstSelectedCrop,
} from '../src/services/vision/cropIdentityRegistry';
import {
  identifyPlantWithPlantNet,
  fetchOpenWeatherData,
  geocodeLocationCandidates,
  fetchSoilIntelligenceData,
  fetchSatelliteIntelligenceData,
} from '../server/kisanaiServerApi';
import {
  applyPartialCropUpdate,
  applyPartialLocationUpdate,
} from '../src/services/supabase/farmPersistenceService';
import {
  addFarmWorkItem,
  getLatestWorkForCrop,
  getWorkCountForCrop,
  resolveFarmWorkQuestion,
} from '../src/services/memory/farmWorkService';
import { isSupabaseConfigured } from '../src/services/supabase/supabaseClient';
import { FarmProfile } from '../src/types';

let passed = 0;
let failed = 0;

async function runTest(name: string, fn: () => Promise<void> | void) {
  try {
    await fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (err: any) {
    failed++;
    console.error(`FAIL: ${name} -> ${err?.message || err}`);
  }
}

async function main() {
  console.log('=== KisanAI Production Verification Suite ===');

  // ---------------- PLANT IDENTIFICATION & MISMATCH TESTS ----------------
  await runTest('Plant 1: Maize selected + Maize recognized -> CONFIRMED_MATCH', () => {
    const res = evaluatePlantNetAgainstSelectedCrop(
      {
        ok: true,
        version: '2026-01',
        remainingIdentificationRequests: 490,
        predictedOrgans: [{ organ: 'leaf', score: 0.91 }],
        results: [
          {
            score: 0.78,
            species: {
              scientificNameWithoutAuthor: 'Zea mays',
              commonNames: ['Maize', 'Corn'],
              family: { scientificNameWithoutAuthor: 'Poaceae' },
              genus: { scientificNameWithoutAuthor: 'Zea' },
            },
          },
        ],
      },
      'Maize'
    );
    assert.strictEqual(res.status, 'CONFIRMED_MATCH');
    assert.strictEqual(res.proceedToDiseaseModel, true);
    assert.ok(res.message.includes('Proceeding with Maize Crop Health Analysis'));
  });

  await runTest('Plant 2: Maize selected + Tomato image -> HIGH_CONFIDENCE_MISMATCH', () => {
    const res = evaluatePlantNetAgainstSelectedCrop(
      {
        ok: true,
        results: [
          {
            score: 0.84,
            species: {
              scientificNameWithoutAuthor: 'Solanum lycopersicum',
              commonNames: ['Tomato'],
              family: { scientificNameWithoutAuthor: 'Solanaceae' },
              genus: { scientificNameWithoutAuthor: 'Solanum' },
            },
          },
        ],
      },
      'Maize'
    );
    assert.strictEqual(res.status, 'HIGH_CONFIDENCE_MISMATCH');
    assert.strictEqual(res.proceedToDiseaseModel, false);
    assert.strictEqual(res.headline, 'CROP MISMATCH DETECTED');
    assert.ok(res.message.includes('selected Maize') && res.message.includes('Tomato'));
  });

  await runTest('Plant 3: Tomato selected + Maize image -> HIGH_CONFIDENCE_MISMATCH', () => {
    const res = evaluatePlantNetAgainstSelectedCrop(
      {
        ok: true,
        results: [
          {
            score: 0.72,
            species: {
              scientificNameWithoutAuthor: 'Zea mays',
              commonNames: ['Maize'],
              family: { scientificNameWithoutAuthor: 'Poaceae' },
              genus: { scientificNameWithoutAuthor: 'Zea' },
            },
          },
        ],
      },
      'Tomato'
    );
    assert.strictEqual(res.status, 'HIGH_CONFIDENCE_MISMATCH');
    assert.strictEqual(res.proceedToDiseaseModel, false);
  });

  await runTest('Plant 4: Cotton selected + Cotton image -> UNSUPPORTED_CROP (no fake disease)', () => {
    const res = evaluatePlantNetAgainstSelectedCrop(
      {
        ok: true,
        results: [
          {
            score: 0.65,
            species: {
              scientificNameWithoutAuthor: 'Gossypium hirsutum',
              commonNames: ['Upland cotton', 'Cotton'],
              family: { scientificNameWithoutAuthor: 'Malvaceae' },
              genus: { scientificNameWithoutAuthor: 'Gossypium' },
            },
          },
        ],
      },
      'Cotton'
    );
    assert.strictEqual(res.status, 'UNSUPPORTED_CROP');
    assert.strictEqual(res.proceedToDiseaseModel, false);
    assert.strictEqual(res.diseaseModelSupported, false);
    assert.ok(res.message.includes('not yet supported'));
  });

  await runTest('Plant 5: Chilli selected -> Bell Pepper proxy never exposed as disease model', () => {
    const res = evaluatePlantNetAgainstSelectedCrop(
      {
        ok: true,
        results: [
          {
            score: 0.71,
            species: {
              scientificNameWithoutAuthor: 'Capsicum annuum',
              commonNames: ['Chilli', 'Pepper'],
              family: { scientificNameWithoutAuthor: 'Solanaceae' },
              genus: { scientificNameWithoutAuthor: 'Capsicum' },
            },
          },
        ],
      },
      'Chilli'
    );
    assert.strictEqual(res.status, 'UNSUPPORTED_CROP');
    assert.strictEqual(res.proceedToDiseaseModel, false);
  });

  await runTest('Plant 6: Unknown plant (empty results) -> UNKNOWN_PLANT', () => {
    const res = evaluatePlantNetAgainstSelectedCrop({ ok: true, results: [], predictedOrgans: [{ organ: 'leaf', score: 0.4 }] }, 'Tomato');
    assert.strictEqual(res.status, 'UNKNOWN_PLANT');
    assert.strictEqual(res.proceedToDiseaseModel, false);
  });

  await runTest('Plant 7: Non-plant object (extremely low organ & species score) -> NON_PLANT_IMAGE', () => {
    const res = evaluatePlantNetAgainstSelectedCrop(
      { ok: true, results: [{ score: 0.01, species: { scientificNameWithoutAuthor: 'Quercus robur' } }] },
      'Tomato'
    );
    assert.strictEqual(res.status, 'NON_PLANT_IMAGE');
    assert.strictEqual(res.proceedToDiseaseModel, false);
  });

  await runTest('Plant 8: Multiple overlapping plants -> MULTIPLE_PLANTS', () => {
    const res = evaluatePlantNetAgainstSelectedCrop(
      {
        ok: true,
        results: [
          { score: 0.28, species: { scientificNameWithoutAuthor: 'Zea mays', genus: { scientificNameWithoutAuthor: 'Zea' }, commonNames: ['Maize'] } },
          { score: 0.23, species: { scientificNameWithoutAuthor: 'Solanum lycopersicum', genus: { scientificNameWithoutAuthor: 'Solanum' }, commonNames: ['Tomato'] } },
        ],
      },
      'Maize'
    );
    assert.strictEqual(res.status, 'MULTIPLE_PLANTS');
    assert.strictEqual(res.proceedToDiseaseModel, false);
  });

  await runTest('Plant 9: Low-confidence prediction never triggers confirmed mismatch', () => {
    const res = evaluatePlantNetAgainstSelectedCrop(
      {
        ok: true,
        results: [
          { score: 0.14, species: { scientificNameWithoutAuthor: 'Solanum lycopersicum', genus: { scientificNameWithoutAuthor: 'Solanum' }, commonNames: ['Tomato'] } },
        ],
      },
      'Maize'
    );
    assert.strictEqual(res.status, 'LOW_CONFIDENCE');
    assert.strictEqual(res.proceedToDiseaseModel, false);
  });

  await runTest('Plant 10: PlantNet API unavailable -> API_UNAVAILABLE', () => {
    const res = evaluatePlantNetAgainstSelectedCrop({ ok: false, errorCode: 'API_UNAVAILABLE', error: 'Unreachable' }, 'Tomato');
    assert.strictEqual(res.status, 'API_UNAVAILABLE');
    assert.strictEqual(res.proceedToDiseaseModel, false);
  });

  await runTest('Plant 11: PlantNet invalid API key (live HTTP 401/403)', async () => {
    const imgPath = path.join(process.cwd(), 'ppt', 'assets', 'crop_leaf_before.jpg');
    const buf = fs.readFileSync(imgPath);
    const out = await identifyPlantWithPlantNet({
      imageBuffer: buf,
      filename: 'test.jpg',
      mimeType: 'image/jpeg',
      apiKeyOverride: 'INVALID_TEST_KEY_000',
      forceRefresh: true,
    });
    assert.strictEqual(out.body.ok, false);
    assert.ok(out.status === 401 || out.status === 403);
  });

  await runTest('Plant 12: PlantNet live real image identification', async () => {
    const imgPath = path.join(process.cwd(), 'ppt', 'assets', 'crop_leaf_before.jpg');
    const buf = fs.readFileSync(imgPath);
    const out = await identifyPlantWithPlantNet({
      imageBuffer: buf,
      filename: 'crop_leaf_before.jpg',
      mimeType: 'image/jpeg',
      organ: 'leaf',
      project: 'all',
      forceRefresh: true,
    });
    assert.strictEqual(out.status, 200);
    assert.strictEqual(out.body.ok, true);
    assert.ok(Array.isArray(out.body.predictedOrgans));
    console.log('   -> Live PlantNet bestMatch:', out.body.bestMatch || 'No species match', '| Remaining quota:', out.body.remainingIdentificationRequests);
  });

  // ---------------- OPENWEATHER & LOCATION TESTS ----------------
  await runTest('Weather 1: Valid Indian village search (Madanapalle, Andhra Pradesh)', async () => {
    const res = await geocodeLocationCandidates({ query: 'Madanapalle, Andhra Pradesh, India' });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.ok, true);
    assert.ok(res.body.candidates.length >= 1);
  });

  await runTest('Weather 2: Disambiguate similar village names (Rampur, India)', async () => {
    const res = await geocodeLocationCandidates({ query: 'Rampur, India' });
    assert.strictEqual(res.status, 200);
    assert.ok(res.body.candidates.length >= 2, `Expected multiple candidates, got ${res.body.candidates.length}`);
  });

  await runTest('Weather 3: Invalid village returns 0 candidates (never silent nearby city)', async () => {
    const res = await geocodeLocationCandidates({ query: 'ZzzNonExistentVillage99999, India' });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.candidates.length, 0);
  });

  await runTest('Weather 4-6: Live OpenWeather current + daily forecast for coordinates', async () => {
    const res = await fetchOpenWeatherData({ lat: 13.556, lon: 78.501, forceRefresh: true });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.ok, true);
    assert.strictEqual(typeof res.body.current.main.temp, 'number');
    assert.ok(Array.isArray(res.body.forecast.list) && res.body.forecast.list.length > 0);
    console.log(`   -> Live OpenWeather: ${res.body.current.name}, ${res.body.current.main.temp}°C, ${res.body.forecast.list.length} forecast slots`);
  });

  await runTest('Weather 7: Invalid OpenWeather API key -> 401 INVALID_API_KEY', async () => {
    const res = await fetchOpenWeatherData({ lat: 13.556, lon: 78.501, apiKeyOverride: 'BAD_KEY_123', forceRefresh: true });
    assert.strictEqual(res.status, 401);
    assert.strictEqual(res.body.errorCode, 'INVALID_API_KEY');
  });

  await runTest('Weather 8: OpenWeather timeout handling (1ms timeout -> 504 TIMEOUT)', async () => {
    const res = await fetchOpenWeatherData({ lat: 13.556, lon: 78.501, timeoutMs: 1, forceRefresh: true });
    assert.strictEqual(res.status, 504);
    assert.strictEqual(res.body.errorCode, 'TIMEOUT');
  });

  // ---------------- SOIL & SATELLITE LIVE TESTS ----------------
  await runTest('Soil: Live Open-Meteo moisture + honest SoilGrids status', async () => {
    const res = await fetchSoilIntelligenceData(13.556, 78.501);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.openMeteoSoil.available, true);
    console.log('   -> SoilGrids live available:', res.body.soilGrids.available);
  });

  await runTest('Satellite: Live Sentinel-2 L2A STAC + NASA POWER point observation', async () => {
    const res = await fetchSatelliteIntelligenceData(13.556, 78.501);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.sentinelStac.available, true);
    assert.strictEqual(res.body.nasaPower.available, true);
    console.log('   -> Sentinel-2 scenes returned:', res.body.sentinelStac.data?.features?.length || 0);
  });

  // ---------------- FARM CONTEXT, PARTIAL EDIT & MEMORY TESTS ----------------
  await runTest('Farm Memory 1-3: Confirmed irrigation log, latest retrieval, count & weekly summary', () => {
    const beforeCount = getWorkCountForCrop('Maize', 'IRRIGATION');
    addFarmWorkItem({
      crop: 'Maize',
      activity: 'IRRIGATION',
      activityLabel: 'Irrigation',
      title: 'Morning Borewell Irrigation',
      date: new Date().toISOString().slice(0, 10),
      dateLabel: 'Today',
      time: '7:00 AM',
      fieldArea: '2 Acres',
      quantityOrDuration: '2 hours',
      source: 'Farmer Input',
      confirmedByFarmer: true,
    });
    const afterCount = getWorkCountForCrop('Maize', 'IRRIGATION');
    assert.strictEqual(afterCount, beforeCount + 1);
    const latest = getLatestWorkForCrop('Maize', 'IRRIGATION');
    assert.strictEqual(latest?.title, 'Morning Borewell Irrigation');
    const weekly = resolveFarmWorkQuestion('What work did I perform this week?', 'Maize', 'en');
    assert.strictEqual(weekly.isFarmWorkQuery, true);
    assert.ok(weekly.answerText.includes('Morning Borewell Irrigation'));
  });

  await runTest('Farm Memory 4: Rejects unconfirmed AI suggestion from becoming completed activity', () => {
    assert.throws(() =>
      addFarmWorkItem({
        crop: 'Maize',
        activity: 'SPRAY',
        activityLabel: 'Spray',
        title: 'AI Suggested Spray',
        date: '2026-12-11',
        dateLabel: 'Today',
        source: 'System',
        confirmedByFarmer: false,
      })
    );
  });

  await runTest('Partial Profile Edit: Editing village preserves crop; editing crop preserves village', () => {
    const base: FarmProfile = {
      farmer: { name: 'Ravi', village: 'OldVillage', district: 'Annamayya', state: 'Andhra Pradesh', coordinates: { lat: 13.5, lng: 78.5 }, language: 'te' },
      farm: { area: '4', areaUnit: 'Acre', irrigationSource: 'Borewell', landType: 'Plain' },
      crop: { name: 'Groundnut', variety: 'Kadiri-6', sowingDate: '2026-08-01', stage: 'Pod Development', irrigationFrequency: '7 days' },
      conditions: { soilType: 'Red Loamy', soilMoisture: 'Adequate', lastIrrigation: 'Yesterday' },
    };
    const villageEdited = applyPartialLocationUpdate(base, { village: 'NewVillage', coordinates: { lat: 13.6, lng: 78.6 } });
    assert.strictEqual(villageEdited.farmer.village, 'NewVillage');
    assert.strictEqual(villageEdited.crop.name, 'Groundnut');
    assert.strictEqual(villageEdited.farm.area, '4');

    const cropEdited = applyPartialCropUpdate(villageEdited, { name: 'Tomato' });
    assert.strictEqual(cropEdited.crop.name, 'Tomato');
    assert.strictEqual(cropEdited.crop.variety, 'Kadiri-6');
    assert.strictEqual(cropEdited.farmer.village, 'NewVillage');
  });

  // ---------------- SUPABASE & SECURITY AUDIT ----------------
  await runTest('Security: Disconnected Supabase never fabricates auth connection', () => {
    assert.strictEqual(isSupabaseConfigured(), false);
  });

  await runTest('Security: Migration enforces RLS auth.uid() = user_id on user-owned tables', () => {
    const sql = fs.readFileSync(path.join(process.cwd(), 'supabase', 'migrations', '20261211000001_production_schema.sql'), 'utf-8');
    assert.ok(sql.includes('ENABLE ROW LEVEL SECURITY'));
    assert.ok(sql.includes('auth.uid() = user_id'));
    assert.ok(sql.includes("bucket_id = 'crop-images'"));
  });

  console.log(`\nSUMMARY: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

main();
