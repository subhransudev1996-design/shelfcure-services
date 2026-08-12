import { supabase } from '@/lib/supabase/client';

export interface KnowledgeRow {
  id: string;
  category: string;
  question: string;
  answer: string;
  source: string | null;
  timesUsed: number;
  isActive: boolean;
  /**
   * Whether this row has an embedding.
   *
   * The single most important field on the page. Retrieval is vector search —
   * a row without an embedding is INVISIBLE to the AI regardless of how good
   * the answer is. Someone adding knowledge and seeing it listed would
   * otherwise reasonably assume the AI now knows it.
   */
  isSearchable: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function fetchKnowledge(): Promise<KnowledgeRow[]> {
  const { data, error } = await supabase
    .from('v_knowledge')
    .select('*')
    .order('isActive', { ascending: false })
    .order('category')
    .order('question');
  if (error) throw new Error(error.message);
  return (data ?? []) as KnowledgeRow[];
}

/** Knowledge rows live in `public`; the panel client defaults to `app`. */
const kb = () => supabase.schema('public').from('knowledge_base');

export async function createKnowledge(input: {
  category: string; question: string; answer: string;
}): Promise<void> {
  const { error } = await kb().insert({
    category: input.category.trim() || 'general',
    question: input.question.trim(),
    answer: input.answer.trim(),
    source: 'panel',
    is_active: true,
    // embedding deliberately left null — embedAll() fills it in.
  });
  if (error) throw new Error(error.message);
}

export async function updateKnowledge(id: string, input: {
  category?: string; question?: string; answer?: string; is_active?: boolean;
}): Promise<void> {
  const patch: Record<string, unknown> = { ...input, updated_at: new Date().toISOString() };

  // If the TEXT changed, the old embedding is now wrong and must be discarded.
  //
  // embed-knowledge only processes rows where embedding IS NULL, so without
  // this an edited answer keeps its original vector — the AI would go on
  // matching the wording you just replaced, while the panel showed the new
  // text. A silent, near-undebuggable drift between what you see and what the
  // AI retrieves.
  if (input.question !== undefined || input.answer !== undefined) {
    patch.embedding = null;
  }

  const { error } = await kb().update(patch).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteKnowledge(id: string): Promise<void> {
  const { error } = await kb().delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export interface EmbedResult { ok: boolean; embedded: number; failed: number; error?: string }

/**
 * Embed every row that has no vector yet.
 *
 * Calls the deployed `embed-knowledge` function, which asks Gemini for a
 * 768-dimension vector per row. Takes a second or two per row, so this is an
 * explicit action rather than something fired on every keystroke.
 */
export async function embedAll(): Promise<EmbedResult> {
  try {
    const { data, error } = await supabase.functions.invoke('embed-knowledge', { body: {} });
    if (error) return { ok: false, embedded: 0, failed: 0, error: error.message };
    const d = (data ?? {}) as { ok?: boolean; embedded?: number; failed?: number };
    return { ok: !!d.ok, embedded: d.embedded ?? 0, failed: d.failed ?? 0 };
  } catch (e) {
    return { ok: false, embedded: 0, failed: 0, error: (e as Error).message };
  }
}
