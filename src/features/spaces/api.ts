import { supabase } from '@/lib/supabase';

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
