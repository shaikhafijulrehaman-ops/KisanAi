import { supabase, isSupabaseConfigured } from './supabaseClient';
import { VoiceDecision, AppIntent } from '../../types';

export interface SavedVoiceInteraction {
  id?: string;
  query_text: string;
  detected_intent: AppIntent;
  decision_payload: VoiceDecision;
  spoken_response: string;
  language: string;
  confidence?: string;
  is_helpful?: boolean | null;
  created_at?: string;
}

/**
 * Persists a voice interaction to Supabase PostgreSQL table
 */
export async function logVoiceInteractionToSupabase(
  interaction: SavedVoiceInteraction
): Promise<boolean> {
  if (!isSupabaseConfigured() || !supabase) {
    return false;
  }

  try {
    const { error } = await supabase.from('voice_interactions').insert([
      {
        query_text: interaction.query_text,
        detected_intent: interaction.detected_intent,
        decision_payload: interaction.decision_payload,
        spoken_response: interaction.spoken_response,
        language: interaction.language,
        confidence: interaction.confidence || '85%',
      },
    ]);

    if (error) {
      console.warn('Could not save voice interaction to Supabase:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('Error connecting to Supabase voice_interactions:', err);
    return false;
  }
}

/**
 * Fetches recent voice interactions for the farmer
 */
export async function fetchRecentVoiceHistory(limit = 10): Promise<SavedVoiceInteraction[]> {
  if (!isSupabaseConfigured() || !supabase) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('voice_interactions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data) {
      return [];
    }

    return data as SavedVoiceInteraction[];
  } catch (err) {
    console.warn('Failed to fetch voice interactions:', err);
    return [];
  }
}
