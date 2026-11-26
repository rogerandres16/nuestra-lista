import { router } from 'expo-router';
import { Gift, Lock } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { WishImage } from '@/components/WishImage';
import { useSession } from '@/features/auth/AuthProvider';
import { useMyReservations } from '@/features/wishes/queries';
import { firstName, formatCOP } from '@/lib/format';
import { colors, radius } from '@/theme/tokens';

/** Lo que TÚ reservaste para regalar. La otra persona nunca ve esta pantalla con tus datos. */
export default function Regalos() {
  const { userId, partner } = useSession();
  const { data, isPending } = useMyReservations(userId);
  const partnerName = firstName(partner?.display_name) || 'tu pareja';

  return (
    <Screen width="list">
      <View style={{ gap: 2 }}>
        <AppText variant="display">Regalos</AppText>
        <AppText color={colors.textSecondary}>Lo que vas a regalar. Solo tú lo ves.</AppText>
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          backgroundColor: colors.brand50,
          borderRadius: radius.md,
          padding: 14,
        }}>
        <Lock size={18} color={colors.brand900} strokeWidth={1.6} />
        <AppText variant="caption" color={colors.textSecondary} style={{ flex: 1 }}>
          {partnerName} no puede ver que reservaste estos deseos ni recibe avisos de ellos.
        </AppText>
      </View>

      {!isPending && !data?.length ? (
        <EmptyState
          icon={Gift}
          title="Aún no reservas nada"
          message={`Abre un deseo de ${partnerName} y toca "Lo regalo yo".`}
        />
      ) : null}

      <View style={{ gap: 12 }}>
        {(data ?? []).map((r) => {
          const w = r.wishes;
          if (!w) return null;
          const bought = r.status === 'comprado';
          return (
            <Pressable
              key={r.wish_id}
              onPress={() => router.push({ pathname: '/deseo/[id]', params: { id: w.id } })}
              style={{
                flexDirection: 'row',
                gap: 14,
                alignItems: 'center',
                backgroundColor: colors.bgSurface,
                borderRadius: radius.md,
                padding: 10,
              }}>
              <WishImage path={w.image_path} radius={radius.sm} style={{ width: 72, height: 72 }} />
              <View style={{ flex: 1, gap: 4 }}>
                <AppText variant="bodyMedium" numberOfLines={1}>
                  {w.title}
                </AppText>
                <AppText variant="caption" color={colors.textSecondary}>
                  Para {partnerName}
                  {w.price_estimate != null ? ` · ${formatCOP(w.price_estimate)}` : ''}
                </AppText>
                {w.received_at ? (
                  <AppText variant="caption" color={colors.danger}>
                    Marcó que ya lo tiene
                  </AppText>
                ) : null}
              </View>
              <View
                style={{
                  backgroundColor: bought ? colors.brand900 : colors.brand100,
                  borderRadius: radius.full,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                }}>
                <AppText variant="label" color={bought ? colors.textOnBrand : colors.brand900}>
                  {bought ? 'Comprado' : 'Reservado'}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
