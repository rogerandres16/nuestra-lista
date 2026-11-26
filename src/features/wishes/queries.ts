import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { ReservationStatus, TablesInsert, TablesUpdate } from '@/lib/database.types';
import { deleteImage } from '@/lib/images';
import { IMAGES_BUCKET, supabase } from '@/lib/supabase';

export const wishKeys = {
  all: ['wishes'] as const,
  list: (spaceId: string) => ['wishes', 'list', spaceId] as const,
  detail: (id: string) => ['wishes', 'detail', id] as const,
  reservation: (wishId: string) => ['reservations', wishId] as const,
  mine: (userId: string) => ['reservations', 'mine', userId] as const,
};

export function useWishes(spaceId: string) {
  return useQuery({
    queryKey: wishKeys.list(spaceId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('wishes')
        .select('*')
        .eq('space_id', spaceId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useWish(id: string | undefined) {
  return useQuery({
    queryKey: wishKeys.detail(id ?? ''),
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase.from('wishes').select('*').eq('id', id!).single();
      if (error) throw error;
      return data;
    },
  });
}

function useInvalidateWishes() {
  const qc = useQueryClient();
  return () => Promise.all([qc.invalidateQueries({ queryKey: wishKeys.all }), qc.invalidateQueries({ queryKey: ['reservations'] })]);
}

export function useCreateWish() {
  const invalidate = useInvalidateWishes();
  return useMutation({
    mutationFn: async (wish: TablesInsert<'wishes'>) => {
      const { data, error } = await supabase.from('wishes').insert(wish).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: invalidate,
  });
}

export function useUpdateWish() {
  const invalidate = useInvalidateWishes();
  return useMutation({
    mutationFn: async ({ id, changes }: { id: string; changes: TablesUpdate<'wishes'> }) => {
      const { data, error } = await supabase.from('wishes').update(changes).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteWish() {
  const invalidate = useInvalidateWishes();
  return useMutation({
    mutationFn: async ({ id, imagePath }: { id: string; imagePath: string | null }) => {
      const { error } = await supabase.from('wishes').delete().eq('id', id);
      if (error) throw error;
      await deleteImage(imagePath);
    },
    onSuccess: invalidate,
  });
}

/**
 * Reserva de un deseo. Si el deseo es tuyo, la base de datos SIEMPRE devuelve null
 * (modo sorpresa: la política RLS no te deja ver esa fila).
 */
export function useReservation(wishId: string | undefined) {
  return useQuery({
    queryKey: wishKeys.reservation(wishId ?? ''),
    enabled: !!wishId,
    queryFn: async () => {
      const { data, error } = await supabase.from('wish_reservations').select('*').eq('wish_id', wishId!).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useMyReservations(userId: string) {
  return useQuery({
    queryKey: wishKeys.mine(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('wish_reservations')
        .select('*, wishes(*)')
        .eq('reserved_by', userId)
        .order('reserved_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useReserve() {
  const invalidate = useInvalidateWishes();
  return useMutation({
    mutationFn: async ({ wishId, userId }: { wishId: string; userId: string }) => {
      const { error } = await supabase.from('wish_reservations').insert({ wish_id: wishId, reserved_by: userId });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useSetReservationStatus() {
  const invalidate = useInvalidateWishes();
  return useMutation({
    mutationFn: async ({ wishId, status }: { wishId: string; status: ReservationStatus }) => {
      const { error } = await supabase.from('wish_reservations').update({ status }).eq('wish_id', wishId);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useCancelReservation() {
  const invalidate = useInvalidateWishes();
  return useMutation({
    mutationFn: async (wishId: string) => {
      const { error } = await supabase.from('wish_reservations').delete().eq('wish_id', wishId);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

/** URL firmada (el bucket es privado). Se cachea 50 min; la URL dura 60. */
export function useImageUrl(path: string | null | undefined) {
  return useQuery({
    queryKey: ['image-url', path],
    enabled: !!path,
    staleTime: 50 * 60 * 1000,
    gcTime: 55 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.storage.from(IMAGES_BUCKET).createSignedUrl(path!, 60 * 60);
      if (error) throw error;
      return data.signedUrl;
    },
  });
}
