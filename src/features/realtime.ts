import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { supabase } from '@/lib/supabase';

/**
 * Escucha cambios del espacio y refresca los datos: si ella agrega un deseo,
 * te aparece sin recargar. Realtime respeta RLS, así que nunca te llegan
 * eventos de reservas sobre tus propios deseos.
 */
export function useRealtimeSync(spaceId: string | undefined) {
  const qc = useQueryClient();
  useEffect(() => {
    if (!spaceId) return;
    const channel = supabase
      .channel(`space-${spaceId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'wishes', filter: `space_id=eq.${spaceId}` }, () => {
        qc.invalidateQueries({ queryKey: ['wishes'] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'wish_reservations' }, () => {
        qc.invalidateQueries({ queryKey: ['reservations'] });
      })
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'preferences', filter: `space_id=eq.${spaceId}` },
        () => {
          qc.invalidateQueries({ queryKey: ['preferences'] });
        },
      )
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'space_members' }, () => {
        qc.invalidateQueries({ queryKey: ['context'] });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [spaceId, qc]);
}
