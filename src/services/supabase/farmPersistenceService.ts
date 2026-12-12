import { FarmProfile, FarmerInfo, CropInfo, OptionalConditions } from '../../types';
import { FarmWorkItem } from '../../types/cropIntelligence';
import { supabase, isSupabaseConfigured } from './supabaseClient';

const LOCAL_PROFILE_PREFIX = 'kisanai_farm_profile';

export function getLocalProfileStorageKey(userId?: string | null): string {
  return userId ? `${LOCAL_PROFILE_PREFIX}_${userId}` : LOCAL_PROFILE_PREFIX;
}

export function loadLocalFarmProfile(userId?: string | null): FarmProfile | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = localStorage.getItem(getLocalProfileStorageKey(userId));
      if (raw) return JSON.parse(raw) as FarmProfile;
    }
  } catch {}
  return null;
}

export function saveLocalFarmProfile(profile: FarmProfile, userId?: string | null): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(getLocalProfileStorageKey(userId), JSON.stringify(profile));
    }
  } catch {}
}

/**
 * Validated partial update for village/location fields ONLY.
 * Preserves crop, farm area, onboarding completion, and Farm Memory untouched.
 */
export function applyPartialLocationUpdate(
  current: FarmProfile,
  locationPatch: Partial<Pick<FarmerInfo, 'village' | 'mandal' | 'district' | 'state' | 'pincode' | 'gramPanchayat' | 'farmLocation' | 'coordinates' | 'locationLabel'>>
): FarmProfile {
  return {
    ...current,
    farmer: {
      ...current.farmer,
      ...locationPatch,
    },
  };
}

/**
 * Validated partial update for crop fields ONLY.
 * Preserves farmer identity, village coordinates, and Farm Memory untouched.
 */
export function applyPartialCropUpdate(
  current: FarmProfile,
  cropPatch: Partial<CropInfo>
): FarmProfile {
  return {
    ...current,
    crop: {
      ...current.crop,
      ...cropPatch,
    },
  };
}

/**
 * Validated partial update for optional soil/irrigation conditions ONLY.
 */
export function applyPartialConditionsUpdate(
  current: FarmProfile,
  condPatch: Partial<OptionalConditions>
): FarmProfile {
  return {
    ...current,
    conditions: {
      ...current.conditions,
      ...condPatch,
    },
  };
}

export async function loadCloudFarmProfile(userId: string): Promise<{
  profile: FarmProfile | null;
  onboardingCompleted: boolean;
  farmId?: string;
}> {
  if (!isSupabaseConfigured() || !supabase || !userId) {
    return { profile: null, onboardingCompleted: false };
  }

  try {
    const [{ data: prof }, { data: farm }] = await Promise.all([
      supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('farms').select('*').eq('user_id', userId).order('created_at', { ascending: true }).limit(1).maybeSingle(),
    ]);

    if (!prof && !farm) {
      return { profile: null, onboardingCompleted: false };
    }

    const loaded: FarmProfile = {
      farmer: {
        name: prof?.full_name || 'Farmer',
        village: prof?.village || '',
        mandal: prof?.mandal || undefined,
        district: prof?.district || '',
        state: prof?.state || 'Andhra Pradesh',
        pincode: prof?.pincode || undefined,
        gramPanchayat: prof?.gram_panchayat || undefined,
        farmLocation: prof?.farm_location || undefined,
        coordinates:
          typeof prof?.latitude === 'number' && typeof prof?.longitude === 'number'
            ? { lat: prof.latitude, lng: prof.longitude }
            : undefined,
        language: (prof?.language as any) || 'te',
      },
      farm: {
        area: farm?.acreage ? String(farm.acreage) : '2.5',
        areaUnit: (farm?.area_unit as any) || 'Acre',
        irrigationSource: farm?.irrigation_source || 'Borewell',
        landType: farm?.land_type || 'Plain',
      },
      crop: {
        name: farm?.crop_name || 'Tomato',
        variety: farm?.crop_variety || '',
        sowingDate: farm?.sowing_date || new Date().toISOString().slice(0, 10),
        stage: farm?.stage || 'Active Growth',
        irrigationFrequency: farm?.irrigation_frequency || 'Every 3-5 days',
      },
      conditions: {
        soilType: farm?.soil_type || 'Loamy',
        soilMoisture: farm?.soil_moisture || 'Adequate',
        lastIrrigation: 'Recently',
      },
    };

    saveLocalFarmProfile(loaded, userId);
    return {
      profile: loaded,
      onboardingCompleted: Boolean(prof?.onboarding_completed),
      farmId: farm?.id,
    };
  } catch (err) {
    console.warn('Could not load cloud farm profile:', err);
    return { profile: null, onboardingCompleted: false };
  }
}

export async function persistCloudFarmProfile(
  userId: string,
  profile: FarmProfile,
  onboardingCompleted = true
): Promise<{ ok: boolean; farmId?: string; error?: string }> {
  saveLocalFarmProfile(profile, userId);
  if (!isSupabaseConfigured() || !supabase || !userId) {
    return { ok: false, error: 'Supabase not connected; saved locally only.' };
  }

  try {
    const { error: profErr } = await supabase.from('profiles').upsert(
      {
        user_id: userId,
        full_name: profile.farmer.name || 'Farmer',
        language: profile.farmer.language || 'te',
        state: profile.farmer.state,
        district: profile.farmer.district,
        mandal: profile.farmer.mandal || null,
        village: profile.farmer.village,
        pincode: profile.farmer.pincode || null,
        gram_panchayat: profile.farmer.gramPanchayat || null,
        farm_location: profile.farmer.farmLocation || null,
        latitude: profile.farmer.coordinates?.lat ?? null,
        longitude: profile.farmer.coordinates?.lng ?? null,
        onboarding_completed: onboardingCompleted,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );
    if (profErr) return { ok: false, error: profErr.message };

    const { data: existingFarm } = await supabase
      .from('farms')
      .select('id')
      .eq('user_id', userId)
      .limit(1)
      .maybeSingle();

    if (existingFarm?.id) {
      const { error: farmErr } = await supabase
        .from('farms')
        .update({
          crop_name: profile.crop.name,
          crop_variety: profile.crop.variety,
          acreage: parseFloat(profile.farm.area) || 1,
          area_unit: profile.farm.areaUnit,
          stage: profile.crop.stage,
          soil_type: profile.conditions.soilType,
          soil_moisture: profile.conditions.soilMoisture,
          irrigation_source: profile.farm.irrigationSource,
          land_type: profile.farm.landType,
          sowing_date: profile.crop.sowingDate || null,
          irrigation_frequency: profile.crop.irrigationFrequency,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existingFarm.id)
        .eq('user_id', userId);
      if (farmErr) return { ok: false, error: farmErr.message };
      return { ok: true, farmId: existingFarm.id };
    }

    const { data: insertedFarm, error: insErr } = await supabase
      .from('farms')
      .insert({
        user_id: userId,
        crop_name: profile.crop.name,
        crop_variety: profile.crop.variety,
        acreage: parseFloat(profile.farm.area) || 1,
        area_unit: profile.farm.areaUnit,
        stage: profile.crop.stage,
        soil_type: profile.conditions.soilType,
        soil_moisture: profile.conditions.soilMoisture,
        irrigation_source: profile.farm.irrigationSource,
        land_type: profile.farm.landType,
        sowing_date: profile.crop.sowingDate || null,
        irrigation_frequency: profile.crop.irrigationFrequency,
      })
      .select('id')
      .single();

    if (insErr) return { ok: false, error: insErr.message };
    return { ok: true, farmId: insertedFarm?.id };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Cloud save failed' };
  }
}

export async function persistPartialVillageCloud(
  userId: string,
  locationPatch: Partial<FarmerInfo>
): Promise<boolean> {
  if (!isSupabaseConfigured() || !supabase || !userId) return false;
  const { error } = await supabase
    .from('profiles')
    .update({
      village: locationPatch.village,
      mandal: locationPatch.mandal,
      district: locationPatch.district,
      state: locationPatch.state,
      pincode: locationPatch.pincode,
      latitude: locationPatch.coordinates?.lat,
      longitude: locationPatch.coordinates?.lng,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId);
  return !error;
}

export async function persistPartialCropCloud(
  userId: string,
  cropPatch: Partial<CropInfo>
): Promise<boolean> {
  if (!isSupabaseConfigured() || !supabase || !userId) return false;
  const updateObj: Record<string, any> = { updated_at: new Date().toISOString() };
  if (cropPatch.name !== undefined) updateObj.crop_name = cropPatch.name;
  if (cropPatch.variety !== undefined) updateObj.crop_variety = cropPatch.variety;
  if (cropPatch.stage !== undefined) updateObj.stage = cropPatch.stage;
  if (cropPatch.sowingDate !== undefined) updateObj.sowing_date = cropPatch.sowingDate;
  if (cropPatch.irrigationFrequency !== undefined) updateObj.irrigation_frequency = cropPatch.irrigationFrequency;

  const { error } = await supabase.from('farms').update(updateObj).eq('user_id', userId);
  return !error;
}

export async function persistFarmActivityCloud(
  userId: string,
  item: FarmWorkItem,
  farmId?: string
): Promise<boolean> {
  if (!isSupabaseConfigured() || !supabase || !userId || !item.confirmedByFarmer) return false;
  const { error } = await supabase.from('farm_activities').insert({
    user_id: userId,
    farm_id: farmId || null,
    crop: item.crop,
    activity_type: item.activity,
    title: item.title,
    activity_date: item.date,
    activity_time: item.time || null,
    field_area: item.fieldArea || null,
    quantity_or_duration: item.quantityOrDuration || null,
    farmer_notes: item.farmerNote || null,
    confirmation_source: item.source,
    confirmed_by_farmer: item.confirmedByFarmer,
  });
  return !error;
}

export async function fetchCloudFarmActivities(userId: string): Promise<FarmWorkItem[]> {
  if (!isSupabaseConfigured() || !supabase || !userId) return [];
  const { data, error } = await supabase
    .from('farm_activities')
    .select('*')
    .eq('user_id', userId)
    .order('activity_date', { ascending: false })
    .limit(100);
  if (error || !data) return [];
  return data.map((row: any) => ({
    id: row.id,
    crop: row.crop,
    activity: row.activity_type,
    activityLabel: row.activity_type,
    title: row.title,
    date: row.activity_date,
    dateLabel: row.activity_date,
    time: row.activity_time || undefined,
    fieldArea: row.field_area || undefined,
    quantityOrDuration: row.quantity_or_duration || undefined,
    farmerNote: row.farmer_notes || undefined,
    source: row.confirmation_source || 'Farmer Input',
    confirmedByFarmer: Boolean(row.confirmed_by_farmer),
  }));
}

export async function uploadCropImageToStorage(
  userId: string,
  fileOrDataUrl: Blob | string,
  filenameHint = 'leaf.jpg'
): Promise<string | null> {
  if (!isSupabaseConfigured() || !supabase || !userId) return null;
  try {
    let blob: Blob;
    if (typeof fileOrDataUrl === 'string') {
      const resp = await fetch(fileOrDataUrl);
      blob = await resp.blob();
    } else {
      blob = fileOrDataUrl;
    }
    const cleanName = filenameHint.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${userId}/${Date.now()}_${cleanName}`;
    const { error } = await supabase.storage.from('crop-images').upload(path, blob, {
      contentType: blob.type || 'image/jpeg',
      upsert: false,
    });
    if (error) return null;
    return path;
  } catch {
    return null;
  }
}

export async function persistPlantIdentificationCloud(params: {
  userId: string;
  farmId?: string;
  selectedCrop: string;
  identifiedSpecies?: string | null;
  commonName?: string | null;
  family?: string | null;
  confidenceScore?: number;
  organ?: string | null;
  matchStatus: string;
  apiVersion?: string | null;
  storagePath?: string | null;
  rawSummary?: Record<string, any>;
}): Promise<string | null> {
  if (!isSupabaseConfigured() || !supabase || !params.userId) return null;
  const { data, error } = await supabase
    .from('plant_identifications')
    .insert({
      user_id: params.userId,
      farm_id: params.farmId || null,
      selected_crop: params.selectedCrop,
      identified_species: params.identifiedSpecies || null,
      identified_common_name: params.commonName || null,
      plant_family: params.family || null,
      confidence_score: params.confidenceScore ?? null,
      predicted_organ: params.organ || null,
      match_status: params.matchStatus,
      api_version: params.apiVersion || null,
      storage_path: params.storagePath || null,
      raw_summary: params.rawSummary || {},
    })
    .select('id')
    .single();
  if (error) return null;
  return data?.id || null;
}

export async function persistCropObservationCloud(params: {
  userId: string;
  farmId?: string;
  plantIdentificationId?: string | null;
  cropName: string;
  predictedClass: string;
  conditionLabel: string;
  confidenceScore: number;
  confidenceBand: string;
  reasoningSource?: string;
  storagePath?: string | null;
  payload: Record<string, any>;
}): Promise<string | null> {
  if (!isSupabaseConfigured() || !supabase || !params.userId) return null;
  const { data, error } = await supabase
    .from('crop_observations')
    .insert({
      user_id: params.userId,
      farm_id: params.farmId || null,
      plant_identification_id: params.plantIdentificationId || null,
      crop_name: params.cropName,
      predicted_class: params.predictedClass,
      condition_label: params.conditionLabel,
      confidence_score: params.confidenceScore,
      confidence_band: params.confidenceBand,
      reasoning_source: params.reasoningSource || null,
      storage_path: params.storagePath || null,
      observation_payload: params.payload,
    })
    .select('id')
    .single();
  if (error) return null;
  return data?.id || null;
}

export async function persistWeatherSnapshotCloud(params: {
  userId: string;
  farmId?: string;
  lat: number;
  lon: number;
  locationName: string;
  payload: Record<string, any>;
}): Promise<boolean> {
  if (!isSupabaseConfigured() || !supabase || !params.userId) return false;
  const { error } = await supabase.from('weather_snapshots').insert({
    user_id: params.userId,
    farm_id: params.farmId || null,
    latitude: params.lat,
    longitude: params.lon,
    location_name: params.locationName,
    provider: 'OpenWeather',
    payload: params.payload,
  });
  return !error;
}

export async function persistSoilProfileCloud(params: {
  userId: string;
  farmId?: string;
  lat?: number;
  lon?: number;
  source: string;
  spatialResolution?: string;
  isLabMeasured: boolean;
  soilType?: string;
  soilTexture?: string;
  sandPct?: number;
  siltPct?: number;
  clayPct?: number;
  soilPh?: number;
  organicCarbon?: number;
  nitrogenKgHa?: number;
  phosphorusKgHa?: number;
  potassiumKgHa?: number;
  moistureEstimate?: number;
  confidenceLabel?: string;
  limitations?: string;
  rawPayload?: Record<string, any>;
}): Promise<boolean> {
  if (!isSupabaseConfigured() || !supabase || !params.userId) return false;
  const { error } = await supabase.from('soil_profiles').insert({
    user_id: params.userId,
    farm_id: params.farmId || null,
    latitude: params.lat ?? null,
    longitude: params.lon ?? null,
    source: params.source,
    spatial_resolution: params.spatialResolution || null,
    is_lab_measured: params.isLabMeasured,
    soil_type: params.soilType || null,
    soil_texture: params.soilTexture || null,
    sand_pct: params.sandPct ?? null,
    silt_pct: params.siltPct ?? null,
    clay_pct: params.clayPct ?? null,
    soil_ph: params.soilPh ?? null,
    organic_carbon: params.organicCarbon ?? null,
    nitrogen_kg_ha: params.nitrogenKgHa ?? null,
    phosphorus_kg_ha: params.phosphorusKgHa ?? null,
    potassium_kg_ha: params.potassiumKgHa ?? null,
    moisture_estimate: params.moistureEstimate ?? null,
    confidence_label: params.confidenceLabel || null,
    limitations: params.limitations || null,
    raw_payload: params.rawPayload || {},
  });
  return !error;
}

export async function persistSatelliteObservationCloud(params: {
  userId: string;
  farmId?: string;
  lat: number;
  lon: number;
  provider: string;
  satelliteName?: string;
  productName?: string;
  acquisitionDate?: string;
  processingDate?: string;
  resolutionM?: number;
  cloudCoverPct?: number;
  imageQuality?: string;
  payload: Record<string, any>;
}): Promise<boolean> {
  if (!isSupabaseConfigured() || !supabase || !params.userId) return false;
  const { error } = await supabase.from('satellite_observations').insert({
    user_id: params.userId,
    farm_id: params.farmId || null,
    latitude: params.lat,
    longitude: params.lon,
    provider: params.provider,
    satellite_name: params.satelliteName || null,
    product_name: params.productName || null,
    acquisition_date: params.acquisitionDate || null,
    processing_date: params.processingDate || null,
    spatial_resolution_m: params.resolutionM ?? null,
    cloud_cover_pct: params.cloudCoverPct ?? null,
    image_quality: params.imageQuality || null,
    payload: params.payload,
  });
  return !error;
}
