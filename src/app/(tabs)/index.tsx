import { router } from 'expo-router';
import { ChevronRight, Gift, Search, Share2 } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Share, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { CATEGORIES, CATEGORY_LABEL } from '@/components/CategoryTag';
import { EmptyState } from '@/components/EmptyState';
import { Pill } from '@/components/Pill';
import { WishTile } from '@/components/WishTile';
import { useSession } from '@/features/auth/AuthProvider';
import { useMyReservations, useWishes } from '@/features/wishes/queries';
import type { WishCategory } from '@/lib/database.types';
import { firstName } from '@/lib/format';
import { useLayout } from '@/theme/layout';
import { colors, radius } from '@/theme/tokens';
import { typography } from '@/theme/typography';

const GAP = 13;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Buenos días,' : h < 19 ? 'Buenas tardes,' : 'Buenas noches,';
}

export default function Inicio() {
  const insets = useSafeAreaInsets();
  const { isDesktop, pagePadding, maxWidthFor } = useLayout();
  const { userId, profile, partner, space } = useSession();
  const wishes = useWishes(space.id);
  const reservations = useMyReservations(userId);

  const [category, setCategory] = useState<WishCategory | 'todos'>('todos');
  const [owner, setOwner] = useState<'todos' | 'mios' | 'pareja'>('todos');
  const [query, setQuery] = useState('');

  const partnerName = firstName(partner?.display_name) || 'tu pareja';
  const pending = (reservations.data ?? []).filter((r) => r.status === 'reservado').length;
  // Cuadrícula responsive: caben tantas columnas como permita el ancho (mínimo 2).
  const contentWidth = maxWidthFor('wide') - pagePadding * 2;
  const minTile = isDesktop ? 210 : 150;
  const columns = Math.max(2, Math.floor((contentWidth + GAP) / (minTile + GAP)));
  const tileWidth = Math.floor((contentWidth - GAP * (columns - 1)) / columns);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (wishes.data ?? [])
      .filter((w) => category === 'todos' || w.category === category)
      .filter((w) => owner === 'todos' || (owner === 'mios' ? w.author_id === userId : w.author_id !== userId))
      .filter((w) => !q || w.title.toLowerCase().includes(q))
      // los cumplidos van al final
      .sort((a, b) => Number(!!a.received_at) - Number(!!b.received_at));
  }, [wishes.data, category, owner, query, userId]);

  const searchField = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: colors.bgSurface,
        borderRadius: radius.md,
        paddingHorizontal: 16,
      }}>
      <Search size={20} color={colors.textTertiary} strokeWidth={1.6} />
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Busca un deseo…"
        placeholderTextColor={colors.textTertiary}
        style={[typography.body, { flex: 1, paddingVertical: 14, color: colors.textPrimary }]}
      />
    </View>
  );

  const shareCode = () =>
    Share.share({ message: `Únete a nuestra lista de deseos con este código: ${space.invite_code}` });

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bgCanvas }}
      contentContainerStyle={{
        paddingTop: insets.top + (isDesktop ? 32 : 8),
        paddingBottom: 32,
        gap: 20,
        width: '100%',
        maxWidth: maxWidthFor('wide'),
        alignSelf: 'center',
      }}
      refreshControl={
        <RefreshControl
          refreshing={wishes.isRefetching}
          onRefresh={() => {
            wishes.refetch();
            reservations.refetch();
          }}
        />
      }
      keyboardShouldPersistTaps="handled">
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: pagePadding, gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText color={colors.textSecondary}>{greeting()}</AppText>
          <AppText variant="display" numberOfLines={1}>
            {firstName(profile.display_name)}
          </AppText>
        </View>
        {isDesktop ? <View style={{ width: 340 }}>{searchField}</View> : null}
        {/* En PC los avatares ya están en la barra lateral */}
        {isDesktop ? null : (
        <Pressable onPress={() => router.push('/perfil')} style={{ flexDirection: 'row' }}>
            <Avatar name={profile.display_name} tone="me" size={36} />
            {partner ? (
              <View style={{ marginLeft: -10 }}>
                <Avatar name={partner.display_name} tone="partner" size={36} />
              </View>
            ) : null}
          </Pressable>
        )}
      </View>

      {/* Buscador (en PC va en el encabezado) */}
      {isDesktop ? null : <View style={{ paddingHorizontal: pagePadding }}>{searchField}</View>}

      {/* Banner */}
      <View style={{ paddingHorizontal: pagePadding }}>
        <Pressable
          onPress={partner ? () => router.push('/regalos') : shareCode}
          style={{
            backgroundColor: colors.brand900,
            borderRadius: radius.lg,
            padding: 20,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          }}>
          <View style={{ flex: 1, gap: 6 }}>
            <View
              style={{
                alignSelf: 'flex-start',
                backgroundColor: colors.brand700,
                borderRadius: radius.full,
                paddingHorizontal: 10,
                paddingVertical: 4,
              }}>
              <AppText variant="label" color={colors.textOnBrand}>
                {partner ? 'MODO SORPRESA' : 'FALTA TU PAREJA'}
              </AppText>
            </View>
            <AppText variant="title" color={colors.textOnBrand}>
              {partner
                ? pending > 0
                  ? `Tienes ${pending} ${pending === 1 ? 'regalo' : 'regalos'} en secreto`
                  : `Elige algo para ${partnerName}`
                : `Código: ${space.invite_code}`}
            </AppText>
            <AppText variant="caption" color={colors.brand100}>
              {partner
                ? `${partnerName} no puede ver lo que reservas.`
                : 'Compártelo para que se una a la lista.'}
            </AppText>
            <View
              style={{
                alignSelf: 'flex-start',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                backgroundColor: colors.bgSurface,
                borderRadius: radius.full,
                paddingLeft: 14,
                paddingRight: 10,
                paddingVertical: 8,
                marginTop: 4,
              }}>
              <AppText variant="label" color={colors.brand900}>
                {partner ? 'Ver regalos' : 'Compartir código'}
              </AppText>
              {partner ? (
                <ChevronRight size={16} color={colors.brand900} strokeWidth={1.6} />
              ) : (
                <Share2 size={14} color={colors.brand900} strokeWidth={1.6} />
              )}
            </View>
          </View>
        </Pressable>
      </View>

      {/* Filtros por categoría */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: pagePadding, gap: 8 }}>
        <Pill label="Todos" active={category === 'todos'} onPress={() => setCategory('todos')} />
        {CATEGORIES.map((c) => (
          <Pill key={c} label={CATEGORY_LABEL[c]} active={category === c} onPress={() => setCategory(c)} />
        ))}
      </ScrollView>

      {/* Filtro por autor */}
      <View style={{ paddingHorizontal: pagePadding, gap: 10 }}>
        <AppText variant="headline">
          {owner === 'todos' ? 'Deseos de los dos' : owner === 'mios' ? 'Tus deseos' : `Deseos de ${partnerName}`}
        </AppText>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pill small label="Los dos" active={owner === 'todos'} onPress={() => setOwner('todos')} />
          <Pill small label="Tuyos" active={owner === 'mios'} onPress={() => setOwner('mios')} />
          {partner ? (
            <Pill small label={partnerName} active={owner === 'pareja'} onPress={() => setOwner('pareja')} />
          ) : null}
        </View>
      </View>

      {/* Cuadrícula */}
      {visible.length === 0 && !wishes.isPending ? (
        <EmptyState
          icon={Gift}
          title={wishes.data?.length ? 'Nada por aquí' : 'Su lista está vacía'}
          message={
            wishes.data?.length
              ? 'Prueba con otro filtro.'
              : 'Toca el + de abajo y agrega lo primero que se te antoje.'
          }
        />
      ) : (
        <View style={{ paddingHorizontal: pagePadding, flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
          {visible.map((w) => {
            const mine = w.author_id === userId;
            return (
              <WishTile
                key={w.id}
                wish={w}
                isMine={mine}
                authorName={mine ? profile.display_name : partnerName}
                width={tileWidth}
                onPress={() => router.push({ pathname: '/deseo/[id]', params: { id: w.id } })}
              />
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}
