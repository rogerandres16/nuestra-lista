import { IMAGES_BUCKET, supabase } from '@/lib/supabase';

export async function createSpace(name?: string) {
  const { data, error } = await supabase.rpc('create_space', name ? { p_name: name } : {});
  if (error) throw error;
  return data;
}

export async function joinSpace(code: string) {
  const { data, error } = await supabase.rpc('join_space', { p_invite_code: code.trim().toUpperCase() });
  if (error) throw error;
  return data;
}

/**
 * Borra una lista que tiene a una sola persona (p. ej. si los dos crearon una por error).
 * Primero borra sus fotos (después ya no habría permiso para verlas) y luego la lista;
 * la base de datos borra en cascada sus deseos, reservas y gustos.
 * Solo funciona para quien la creó (política RLS "spaces_delete").
 */
export async function deleteSpace(spaceId: string) {
  const bucket = supabase.storage.from(IMAGES_BUCKET);
  const { data: files } = await bucket.list(spaceId, { limit: 1000 });
  if (files?.length) await bucket.remove(files.map((f) => `${spaceId}/${f.name}`));

  const { data, error } = await supabase.from('spaces').delete().eq('id', spaceId).select('id');
  if (error) throw error;
  if (!data?.length) throw new Error('Solo quien creó la lista puede borrarla.');
}
