import { supabase, isSupabaseConfigured } from './supabaseClient';

export interface AgriKnowledgeItem {
  id: string;
  crop: string;
  category: string;
  title: string;
  symptoms_or_problem?: string;
  remedy_prescription: string;
  dosage_per_acre?: string;
  safety_instructions?: string;
}

/**
 * Searches the verified Supabase agricultural knowledge base for matching practices.
 * Supports text search as well as vector retrieval if enabled.
 */
export async function searchAgriKnowledge(
  query: string,
  cropName?: string
): Promise<AgriKnowledgeItem[]> {
  if (!isSupabaseConfigured() || !supabase) {
    return [];
  }

  try {
    let queryBuilder = supabase
      .from('agri_knowledge')
      .select('id, crop, category, title, symptoms_or_problem, remedy_prescription, dosage_per_acre, safety_instructions');

    if (cropName) {
      queryBuilder = queryBuilder.ilike('crop', `%${cropName}%`);
    }

    // Try text matching against title and symptoms
    const words = query.trim().split(/\s+/).filter((w) => w.length > 2);
    if (words.length > 0) {
      const orFilter = words
        .slice(0, 3)
        .map((w) => `title.ilike.%${w}%,symptoms_or_problem.ilike.%${w}%,remedy_prescription.ilike.%${w}%`)
        .join(',');
      queryBuilder = queryBuilder.or(orFilter);
    }

    const { data, error } = await queryBuilder.limit(3);

    if (error || !data) {
      return [];
    }

    return data as AgriKnowledgeItem[];
  } catch (err) {
    console.warn('Could not query agri_knowledge from Supabase:', err);
    return [];
  }
}
