-- ==============================================================================
-- KisanAI Production Additive Migration (Safe, Idempotent, RLS-Enforced)
-- Preserves existing schema.sql tables while adding production user-owned tables,
-- indexes, RLS policies, and private Storage policies.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- 1. Extend existing profiles table for Auth + Location Coordinates
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS email VARCHAR(255),
  ADD COLUMN IF NOT EXISTS mandal VARCHAR(100),
  ADD COLUMN IF NOT EXISTS village VARCHAR(100),
  ADD COLUMN IF NOT EXISTS pincode VARCHAR(12),
  ADD COLUMN IF NOT EXISTS gram_panchayat VARCHAR(100),
  ADD COLUMN IF NOT EXISTS farm_location VARCHAR(255),
  ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT false;

-- 2. Extend existing farms table
ALTER TABLE public.farms
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS farm_name VARCHAR(120) DEFAULT 'My Farm',
  ADD COLUMN IF NOT EXISTS land_type VARCHAR(60) DEFAULT 'Plain',
  ADD COLUMN IF NOT EXISTS sowing_date DATE,
  ADD COLUMN IF NOT EXISTS irrigation_frequency VARCHAR(60);

-- 3. Farm Fields / Sub-plots
CREATE TABLE IF NOT EXISTS public.farm_fields (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  field_name VARCHAR(120) NOT NULL DEFAULT 'Main Plot',
  area NUMERIC(6,2),
  area_unit VARCHAR(20) DEFAULT 'Acre',
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  soil_type VARCHAR(80),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Crop Seasons
CREATE TABLE IF NOT EXISTS public.crop_seasons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  crop_name VARCHAR(80) NOT NULL,
  variety VARCHAR(80),
  season_name VARCHAR(40) DEFAULT 'Kharif',
  sowing_date DATE,
  current_stage VARCHAR(80) DEFAULT 'Active Growth',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Plant Identification Records (PlantNet)
CREATE TABLE IF NOT EXISTS public.plant_identifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID REFERENCES public.farms(id) ON DELETE SET NULL,
  selected_crop VARCHAR(80) NOT NULL,
  identified_species VARCHAR(160),
  identified_common_name VARCHAR(160),
  plant_family VARCHAR(120),
  confidence_score NUMERIC(5,4),
  predicted_organ VARCHAR(60),
  match_status VARCHAR(40) NOT NULL,
  plantnet_project VARCHAR(60) DEFAULT 'all',
  api_version VARCHAR(40),
  storage_path TEXT,
  raw_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Crop Health Observations (MobileNetV3-Small + Stage-2 Reasoning)
CREATE TABLE IF NOT EXISTS public.crop_observations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID REFERENCES public.farms(id) ON DELETE SET NULL,
  plant_identification_id UUID REFERENCES public.plant_identifications(id) ON DELETE SET NULL,
  crop_name VARCHAR(80) NOT NULL,
  predicted_class VARCHAR(120),
  condition_label VARCHAR(160),
  confidence_score NUMERIC(5,4),
  confidence_band VARCHAR(20),
  model_name VARCHAR(80) DEFAULT 'mobilenet_v3_small',
  reasoning_source VARCHAR(40),
  storage_path TEXT,
  observation_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Weather Snapshots (OpenWeather)
CREATE TABLE IF NOT EXISTS public.weather_snapshots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID REFERENCES public.farms(id) ON DELETE SET NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  location_name VARCHAR(160),
  provider VARCHAR(60) NOT NULL DEFAULT 'OpenWeather',
  observed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  payload JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- 8. Soil Profiles & Soil Health Card Reports
CREATE TABLE IF NOT EXISTS public.soil_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID REFERENCES public.farms(id) ON DELETE SET NULL,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  source VARCHAR(120) NOT NULL,
  spatial_resolution VARCHAR(80),
  is_lab_measured BOOLEAN NOT NULL DEFAULT false,
  soil_type VARCHAR(80),
  soil_texture VARCHAR(80),
  sand_pct NUMERIC(5,2),
  silt_pct NUMERIC(5,2),
  clay_pct NUMERIC(5,2),
  soil_ph NUMERIC(4,2),
  organic_carbon NUMERIC(6,3),
  bulk_density NUMERIC(5,3),
  nitrogen_kg_ha NUMERIC(7,2),
  phosphorus_kg_ha NUMERIC(7,2),
  potassium_kg_ha NUMERIC(7,2),
  moisture_estimate NUMERIC(6,4),
  confidence_label VARCHAR(40),
  limitations TEXT,
  raw_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  retrieved_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Satellite Observations
CREATE TABLE IF NOT EXISTS public.satellite_observations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID REFERENCES public.farms(id) ON DELETE SET NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  provider VARCHAR(120) NOT NULL,
  satellite_name VARCHAR(80),
  product_name VARCHAR(120),
  acquisition_date TIMESTAMPTZ,
  processing_date TIMESTAMPTZ,
  spatial_resolution_m NUMERIC(8,2),
  cloud_cover_pct NUMERIC(5,2),
  image_quality VARCHAR(60),
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Farm Memory & Confirmed Activities
CREATE TABLE IF NOT EXISTS public.farm_activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID REFERENCES public.farms(id) ON DELETE SET NULL,
  crop VARCHAR(80) NOT NULL,
  activity_type VARCHAR(40) NOT NULL,
  title VARCHAR(200) NOT NULL,
  activity_date DATE NOT NULL,
  activity_time VARCHAR(40),
  field_area VARCHAR(80),
  quantity_or_duration VARCHAR(120),
  farmer_notes TEXT,
  confirmation_source VARCHAR(40) NOT NULL DEFAULT 'Farmer Input',
  confirmed_by_farmer BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. User Preferences
CREATE TABLE IF NOT EXISTS public.user_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  language VARCHAR(10) NOT NULL DEFAULT 'te',
  theme VARCHAR(12) NOT NULL DEFAULT 'light',
  voice_enabled BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. API Usage Logs (Server-side Edge Functions)
CREATE TABLE IF NOT EXISTS public.api_usage_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  service_name VARCHAR(60) NOT NULL,
  endpoint VARCHAR(160) NOT NULL,
  status_code INT,
  cached BOOLEAN NOT NULL DEFAULT false,
  latency_ms INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Indexes
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_farms_user_id ON public.farms(user_id);
CREATE INDEX IF NOT EXISTS idx_farm_activities_user_date ON public.farm_activities(user_id, activity_date DESC);
CREATE INDEX IF NOT EXISTS idx_plant_id_user ON public.plant_identifications(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_crop_obs_user ON public.crop_observations(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_weather_snap_user ON public.weather_snapshots(user_id, observed_at DESC);
CREATE INDEX IF NOT EXISTS idx_soil_profiles_user ON public.soil_profiles(user_id, retrieved_at DESC);
CREATE INDEX IF NOT EXISTS idx_sat_obs_user ON public.satellite_observations(user_id, created_at DESC);

-- 14. Enable RLS on all user-owned tables
ALTER TABLE public.farm_fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plant_identifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.soil_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.satellite_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farm_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_usage_logs ENABLE ROW LEVEL SECURITY;

-- Drop overly permissive legacy public policies on profiles & farms if present and replace with strict owner policies
DROP POLICY IF EXISTS "Allow public read profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow public insert/update profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow public read farms" ON public.farms;
DROP POLICY IF EXISTS "Allow public insert/update farms" ON public.farms;

DROP POLICY IF EXISTS "Owner read own profile" ON public.profiles;
DROP POLICY IF EXISTS "Owner insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Owner update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Owner manage own farms" ON public.farms;
DROP POLICY IF EXISTS "Owner manage own farm_fields" ON public.farm_fields;
DROP POLICY IF EXISTS "Owner manage own crop_seasons" ON public.crop_seasons;
DROP POLICY IF EXISTS "Owner manage own plant_identifications" ON public.plant_identifications;
DROP POLICY IF EXISTS "Owner manage own crop_observations" ON public.crop_observations;
DROP POLICY IF EXISTS "Owner manage own weather_snapshots" ON public.weather_snapshots;
DROP POLICY IF EXISTS "Owner manage own soil_profiles" ON public.soil_profiles;
DROP POLICY IF EXISTS "Owner manage own satellite_observations" ON public.satellite_observations;
DROP POLICY IF EXISTS "Owner manage own farm_activities" ON public.farm_activities;
DROP POLICY IF EXISTS "Owner manage own user_preferences" ON public.user_preferences;
DROP POLICY IF EXISTS "Owner read own api_usage_logs" ON public.api_usage_logs;

CREATE POLICY "Owner read own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Owner insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner manage own farms" ON public.farms FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner manage own farm_fields" ON public.farm_fields FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner manage own crop_seasons" ON public.crop_seasons FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner manage own plant_identifications" ON public.plant_identifications FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner manage own crop_observations" ON public.crop_observations FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner manage own weather_snapshots" ON public.weather_snapshots FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner manage own soil_profiles" ON public.soil_profiles FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner manage own satellite_observations" ON public.satellite_observations FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner manage own farm_activities" ON public.farm_activities FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner manage own user_preferences" ON public.user_preferences FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner read own api_usage_logs" ON public.api_usage_logs FOR SELECT USING (auth.uid() = user_id);

-- 15. Private Storage Bucket for Crop Images
INSERT INTO storage.buckets (id, name, public)
VALUES ('crop-images', 'crop-images', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Users upload own crop images" ON storage.objects;
DROP POLICY IF EXISTS "Users read own crop images" ON storage.objects;
DROP POLICY IF EXISTS "Users delete own crop images" ON storage.objects;

CREATE POLICY "Users upload own crop images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'crop-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users read own crop images"
ON storage.objects FOR SELECT
USING (bucket_id = 'crop-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users delete own crop images"
ON storage.objects FOR DELETE
USING (bucket_id = 'crop-images' AND auth.uid()::text = (storage.foldername(name))[1]);
