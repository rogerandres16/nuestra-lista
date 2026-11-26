import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { TablesInsert } from '@/lib/database.types';
import { supabase } from '@/lib/supabase';

const key = (spaceId: string) => ['preferences', spaceId] as const;

export function usePreferences(spaceId: string) {
  return useQuery({
    queryKey: key(spaceId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('preferences')
        .select('*')
        .eq('space_id', spaceId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreatePreference() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (p: TablesInsert<'preferences'>) => {
      const { error } = await supabase.from('preferences').insert(p);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['preferences'] }),
  });
}

export function useDeletePreference() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('preferences').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['preferences'] }),
  });
}
