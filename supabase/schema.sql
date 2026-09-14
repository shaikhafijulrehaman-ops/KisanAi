-- ==============================================================================
-- KisanAI Supabase Database Schema (PostgreSQL + pgvector)
-- Run this in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ==============================================================================

-- 1. Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- 2. Farmer Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone VARCHAR(20) UNIQUE,
  full_name VARCHAR(100) NOT NULL DEFAULT 'Farmer',
  language VARCHAR(10) NOT NULL DEFAULT 'te', -- 'te', 'hi', 'en', 'ta', 'kn', 'mr'
  state VARCHAR(50) DEFAULT 'Andhra Pradesh',
  district VARCHAR(50) DEFAULT 'Chittoor',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Farms / Plots Table
CREATE TABLE IF NOT EXISTS public.farms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  crop_name VARCHAR(50) NOT NULL DEFAULT 'Tomato',
  crop_variety VARCHAR(50) DEFAULT 'Arka Rakshak',
  acreage NUMERIC(5,2) DEFAULT 2.5,
  area_unit VARCHAR(20) DEFAULT 'Acres',
  stage VARCHAR(50) DEFAULT 'Flowering',
  soil_type VARCHAR(50) DEFAULT 'Red Sandy Loam',
  soil_moisture VARCHAR(50) DEFAULT 'Adequate',
  irrigation_source VARCHAR(50) DEFAULT 'Borewell Drip',
  available_stock_kg NUMERIC(10,2) DEFAULT 320.0,
  sold_stock_kg NUMERIC(10,2) DEFAULT 480.0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Voice Interactions & Decision History Table
CREATE TABLE IF NOT EXISTS public.voice_interactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  query_text TEXT NOT NULL,
  detected_intent VARCHAR(50),
  decision_payload JSONB NOT NULL,
  spoken_response TEXT NOT NULL,
  language VARCHAR(10) DEFAULT 'te',
  confidence VARCHAR(20),
  is_helpful BOOLEAN,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index on created_at for fast query history loading
CREATE INDEX IF NOT EXISTS idx_voice_interactions_created_at ON public.voice_interactions(created_at DESC);

-- 5. Agricultural Knowledge Base for RAG (Retrieval-Augmented Generation)
CREATE TABLE IF NOT EXISTS public.agri_knowledge (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  crop VARCHAR(50) NOT NULL,
  category VARCHAR(50) NOT NULL, -- 'disease', 'pest', 'fertilizer', 'irrigation', 'market'
  title TEXT NOT NULL,
  symptoms_or_problem TEXT,
  remedy_prescription TEXT NOT NULL,
  chemical_name TEXT,
  dosage_per_acre TEXT,
  safety_instructions TEXT,
  language VARCHAR(10) DEFAULT 'en',
  embedding vector(768), -- Multilingual embeddings vector (e.g. text-embedding-004)
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Vector Similarity Search Function (RPC)
CREATE OR REPLACE FUNCTION match_agri_knowledge (
  query_embedding vector(768),
  match_threshold float DEFAULT 0.5,
  match_count int DEFAULT 5
)
RETURNS TABLE (
  id UUID,
  crop VARCHAR(50),
  category VARCHAR(50),
  title TEXT,
  symptoms_or_problem TEXT,
  remedy_prescription TEXT,
  dosage_per_acre TEXT,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    k.id,
    k.crop,
    k.category,
    k.title,
    k.symptoms_or_problem,
    k.remedy_prescription,
    k.dosage_per_acre,
    1 - (k.embedding <=> query_embedding) AS similarity
  FROM public.agri_knowledge k
  WHERE k.embedding IS NOT NULL AND 1 - (k.embedding <=> query_embedding) > match_threshold
  ORDER BY similarity DESC
  LIMIT match_count;
END;
$$;

-- 7. Row Level Security (RLS) Setup
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voice_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agri_knowledge ENABLE ROW LEVEL SECURITY;

-- Allow public read/insert for anonymous client during hackathon/development
CREATE POLICY "Allow public read profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Allow public insert/update profiles" ON public.profiles FOR ALL USING (true);

CREATE POLICY "Allow public read farms" ON public.farms FOR SELECT USING (true);
CREATE POLICY "Allow public insert/update farms" ON public.farms FOR ALL USING (true);

CREATE POLICY "Allow public read voice_interactions" ON public.voice_interactions FOR SELECT USING (true);
CREATE POLICY "Allow public insert voice_interactions" ON public.voice_interactions FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read agri_knowledge" ON public.agri_knowledge FOR SELECT USING (true);

-- 8. Seed Verified Agricultural Best Practices (ICAR & KVK Package of Practices)
INSERT INTO public.agri_knowledge (crop, category, title, symptoms_or_problem, remedy_prescription, dosage_per_acre, safety_instructions)
VALUES
(
  'Tomato',
  'disease',
  'Early Blight (Alternaria solani) Control',
  'Dark concentric brown/black spots (target board pattern) on lower leaves, yellowing of surrounding leaf area, leaf drop.',
  'Spray Mancozeb 75% WP or Copper Oxychloride 50% WP immediately. Ensure spray reaches the lower canopy and undersides of leaves.',
  '600g Mancozeb in 200 liters of water per acre, or 500g Copper Oxychloride.',
  'Do not spray during intense afternoon sun. Wear protective mask and gloves.'
),
(
  'Tomato',
  'pest',
  'Tomato Leafminer (Tuta absoluta) & Fruit Borer',
  'Mines in leaves appearing as transparent blotches; bore holes in developing green and ripe fruits.',
  'Pheromone traps (6 traps/acre) + spray Emamectin Benzoate 5% SG or Chlorantraniliprole 18.5% SC.',
  '80g Emamectin Benzoate 5% SG in 200 liters water per acre.',
  'Observe a 3-day pre-harvest interval (PHI) before picking fruits for market.'
),
(
  'Chili',
  'disease',
  'Chili Leaf Curl Virus (Gemini Virus)',
  'Upward curling of leaves, puckering, stunted bushy plant growth, reduced flowering.',
  'Vector (Whitefly & Thrips) management is essential. Spray Diafenthiuron 50% WP or Fipronil 5% SC, remove severely infected plants.',
  '250g Diafenthiuron or 400ml Fipronil in 200 liters water per acre.',
  'Install yellow and blue sticky traps (15 per acre) for continuous monitoring.'
),
(
  'Tomato',
  'fertilizer',
  'Flowering & Fruit Setting Nutrition',
  'Flower dropping, poor fruit set, undersized fruit development.',
  'Foliar spray of 19:19:19 (NPK) @ 5g/liter along with Micronutrient mixture (Boron + Zinc) @ 2g/liter during 45-60 days crop stage.',
  '1 kg 19:19:19 + 400g Boron (20%) in 200 liters water per acre.',
  'Ensure adequate soil moisture before foliar spraying nutrients.'
),
(
  'Cotton',
  'pest',
  'Pink Bollworm Control',
  'Rosetted flowers, premature boll opening, staining of lint, larvae inside bolls.',
  'Install Pheromone traps @ 8 per acre for monitoring. If ETL exceeds 8 moths/night for 3 consecutive nights, spray Profenophos 50% EC.',
  '400ml Profenophos in 200 liters water per acre.',
  'Destroy crop residue after final harvest to prevent pupal overwintering.'
)
ON CONFLICT DO NOTHING;
