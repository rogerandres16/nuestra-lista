import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Check, ChevronRight, ExternalLink, Gift, Lock, Pencil, Trash2, TriangleAlert } from 'lucide-react-native';
import { ActivityIndicator, Linking, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { CategoryTag } from '@/components/CategoryTag';
import { IconButton } from '@/components/IconButton';
import { WishImage } from '@/components/WishImage';
import { useSession } from '@/features/auth/AuthProvider';
import {
  useCancelReservation,
  useDeleteWish,
  useReservation,
  useReserve,
  useSetReservationStatus,
  useUpdateWish,
  useWish,
} from '@/features/wishes/queries';
import { confirm, errorMessage, notify } from '@/lib/dialog';
import { firstName, formatCOP } from '@/lib/format';
import { CONTENT_WIDTH, useLayout } from '@/theme/layout';
import { colors, radius } from '@/theme/tokens';

export default function DetalleDeseo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { isDesktop, mainWidth } = useLayout();
  const { userId, profile, partner } = useSession();

  const { data: wish, isPending } = useWish(id);
  const mine = wish?.author_id === userId;
  // Si el deseo es tuyo ni siquiera se consulta: la base de datos te devolvería null igual.
  const { data: reservation } = useReservation(wish && !mine ? wish.id : undefined);

  const update = useUpdateWish();
  const remove = useDeleteWish();
  const reserve = useReserve();
  const setStatus = useSetReservationStatus();
  const cancel = useCancelReservation();

  const partnerName = firstName(partner?.display_name) || 'tu pareja';
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (isPending || !wish) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bgSurface }}>
        {isPending ? <ActivityIndicator color={colors.brand900} /> : <AppText>Este deseo ya no existe.</AppText>}
      </View>
    );
  }

  const run = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
    } catch (e) {
      notify('No se pudo completar', errorMessage(e));
    }
  };

  const toggleReceived = () =>
    run(() => update.mutateAsync({ id: wish.id, changes: { received_at: wish.received_at ? null : new Date().toISOString() } }));

  const deleteWish = async () => {
    if (!(await confirm('Borrar deseo', `¿Borrar "${wish.title}"? No se puede deshacer.`, 'Borrar'))) return;
    await run(async () => {
      await remove.mutateAsync({ id: wish.id, imagePath: wish.image_path });
      back();
    });
  };

  const heroHeight = Math.min(mainWidth, 600) * 0.95;
  const authorName = mine ? profile.display_name : partner?.display_name;

  const details = (
    <>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <CategoryTag category={wish.category} />
      <View style={{ flex: 1 }} />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          backgroundColor: colors.bgCanvas,
          borderRadius: radius.full,
          paddingLeft: 4,
          paddingRight: 12,
          paddingVertical: 4,
        }}>
        <Avatar name={authorName} tone={mine ? 'me' : 'partner'} size={24} />
        <AppText variant="label">{mine ? 'Tu deseo' : `Deseo de ${partnerName}`}</AppText>
      </View>
    </View>

    <View style={{ gap: 6 }}>
      <AppText variant="display">{wish.title}</AppText>
      {wish.price_estimate != null ? (
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
          <AppText variant="price" color={colors.brand900}>
            {formatCOP(wish.price_estimate)}
          </AppText>
          <AppText variant="caption" color={colors.textTertiary}>
            aprox.
          </AppText>
        </View>
      ) : null}
    </View>

    {wish.received_at ? (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Check size={16} color={colors.brand700} strokeWidth={2} />
        <AppText variant="bodyMedium" color={colors.brand700}>
          {mine ? 'Ya lo tienes' : `${partnerName} ya lo tiene`}
        </AppText>
      </View>
    ) : null}

    {wish.description ? (
      <View style={{ gap: 6 }}>
        <AppText variant="label" color={colors.textTertiary}>
          {mine ? 'PARA QUÉ LO QUIERES' : 'PARA QUÉ LO QUIERE'}
        </AppText>
        <AppText color={colors.textSecondary}>{wish.description}</AppText>
      </View>
    ) : null}

    {wish.url ? (
      <Pressable
        onPress={() => Linking.openURL(wish.url!)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          backgroundColor: colors.bgCanvas,
          borderRadius: radius.md,
          paddingHorizontal: 16,
          paddingVertical: 14,
        }}>
        <ExternalLink size={20} color={colors.textPrimary} strokeWidth={1.6} />
        <AppText variant="bodyMedium" style={{ flex: 1 }}>
          Ver en la tienda
        </AppText>
        <ChevronRight size={18} color={colors.textTertiary} strokeWidth={1.6} />
      </Pressable>
    ) : null}

    {mine ? (
      /* ---------- Vista del autor: nada sobre reservas ---------- */
      <>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pencil size={16} color={colors.textTertiary} strokeWidth={1.6} />
          <AppText variant="caption" color={colors.textTertiary}>
            Solo tú puedes editar este deseo.
          </AppText>
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Button
            label="Editar"
            variant="secondary"
            style={{ flex: 1 }}
            onPress={() => router.push({ pathname: '/deseo/nuevo', params: { id: wish.id } })}
          />
          <Button
            label={wish.received_at ? 'Aún no lo tengo' : 'Ya lo tengo'}
            style={{ flex: 1 }}
            loading={update.isPending}
            onPress={toggleReceived}
          />
        </View>
      </>
    ) : reservation ? (
      /* ---------- Quien regala, con el deseo ya reservado ---------- */
      <>
        {wish.received_at ? (
          <View
            style={{
              flexDirection: 'row',
              gap: 12,
              backgroundColor: '#FBEAEA',
              borderRadius: radius.md,
              padding: 14,
            }}>
            <TriangleAlert size={18} color={colors.danger} strokeWidth={1.6} />
            <AppText variant="caption" color={colors.danger} style={{ flex: 1 }}>
              {partnerName} marcó que ya lo tiene. Si todavía puedes, cambia el regalo.
            </AppText>
          </View>
        ) : null}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            backgroundColor: colors.brand50,
            borderRadius: radius.md,
            padding: 14,
          }}>
          <Gift size={20} color={colors.brand900} strokeWidth={1.6} />
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="label" color={colors.brand900}>
              {reservation.status === 'comprado' ? 'Ya lo compraste' : 'Lo reservaste tú'}
            </AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              {partnerName} no ve esto. Sigue siendo sorpresa.
            </AppText>
          </View>
        </View>
        {reservation.status === 'reservado' ? (
          <Button
            label="Ya lo compré"
            loading={setStatus.isPending}
            onPress={() => run(() => setStatus.mutateAsync({ wishId: wish.id, status: 'comprado' }))}
          />
        ) : null}
        <Button
          label="Cancelar reserva"
          variant="ghost"
          loading={cancel.isPending}
          onPress={async () => {
            if (await confirm('Cancelar reserva', '¿Ya no lo vas a regalar?', 'Cancelar reserva'))
              run(() => cancel.mutateAsync(wish.id));
          }}
        />
      </>
    ) : wish.received_at ? null : (
      /* ---------- Quien regala, deseo libre ---------- */
      <>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            backgroundColor: colors.brand50,
            borderRadius: radius.md,
            padding: 14,
          }}>
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: colors.brand100,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Lock size={18} color={colors.brand900} strokeWidth={1.6} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="label" color={colors.brand900}>
              Modo sorpresa
            </AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              {partnerName} no verá que lo reservaste ni quién lo va a regalar.
            </AppText>
          </View>
        </View>
        <Button
          label="Lo regalo yo"
          loading={reserve.isPending}
          onPress={() => run(() => reserve.mutateAsync({ wishId: wish.id, userId }))}
        />
      </>
    )}
    </>
  );

  const deleteButton = mine ? <IconButton icon={Trash2} onPress={deleteWish} accessibilityLabel="Borrar deseo" /> : null;

  /* ---------- PC: foto a la izquierda, información a la derecha ---------- */
  if (isDesktop) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.bgCanvas }}
        contentContainerStyle={{ padding: 32, paddingTop: insets.top + 32, alignItems: 'center' }}>
        <View style={{ width: '100%', maxWidth: CONTENT_WIDTH.wide - 120, gap: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <IconButton icon={ArrowLeft} onPress={back} accessibilityLabel="Volver" />
            {deleteButton}
          </View>
          <View
            style={{
              flexDirection: 'row',
              gap: 40,
              alignItems: 'flex-start',
              backgroundColor: colors.bgSurface,
              borderRadius: radius.lg,
              padding: 24,
            }}>
            <WishImage path={wish.image_path} radius={radius.md} style={{ flex: 1, aspectRatio: 1, maxWidth: 520 }} />
            <View style={{ flex: 1, gap: 16, paddingVertical: 8 }}>{details}</View>
          </View>
        </View>
      </ScrollView>
    );
  }

  /* ---------- Celular: foto arriba y hoja blanca encima (como en Figma) ---------- */
  return (
    <View style={{ flex: 1, backgroundColor: colors.bgSurface }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 24, width: '100%', maxWidth: 600, alignSelf: 'center' }}
        showsVerticalScrollIndicator={false}>
        <WishImage path={wish.image_path} style={{ width: '100%', height: heroHeight }} />

        {/* Hoja blanca que se monta sobre la foto */}
        <View
          style={{
            marginTop: -28,
            backgroundColor: colors.bgSurface,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            padding: 24,
            gap: 16,
          }}>
          {details}
        </View>
      </ScrollView>

      {/* Botones flotantes sobre la foto */}
      <View
        style={{
          position: 'absolute',
          top: insets.top + 8,
          left: 0,
          right: 0,
          maxWidth: 600,
          alignSelf: 'center',
          paddingHorizontal: 20,
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}>
        <IconButton icon={ArrowLeft} onPress={back} accessibilityLabel="Volver" />
        {deleteButton}
      </View>
    </View>
  );
}
