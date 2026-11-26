import { router } from 'expo-router';
import { Plus, Sparkles, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { EmptyState } from '@/components/EmptyState';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { useSession } from '@/features/auth/AuthProvider';
import { useDeletePreference, usePreferences } from '@/features/preferences/queries';
import { confirm, errorMessage, notify } from '@/lib/dialog';
import { firstName } from '@/lib/format';
import { categoryColors, colors, radius } from '@/theme/tokens';

const TINTS = [categoryColors.necesario, categoryColors.capricho, categoryColors.importante];

export default function Gustos() {
  const { userId, profile, partner, space } = useSession();
  const [about, setAbout] = useState<'pareja' | 'yo'>(partner ? 'pareja' : 'yo');
  const { data, isPending } = usePreferences(space.id);
  const del = useDeletePreference();

  const partnerName = firstName(partner?.display_name) || 'tu pareja';
  const aboutId = about === 'pareja' ? partner?.id : userId;
  const items = (data ?? []).filter((p) => p.about_user_id === aboutId);

  const remove = async (id: string, topic: string) => {
    if (!(await confirm('Borrar pista', `¿Borrar "${topic}"?`, 'Borrar'))) return;
    try {
      await del.mutateAsync(id);
    } catch (e) {
      notify('No se pudo borrar', errorMessage(e));
    }
  };

  const segment = (key: 'pareja' | 'yo', label: string, name: string, tone: 'me' | 'partner') => {
    const active = about === key;
    return (
      <Pressable
        onPress={() => setAbout(key)}
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          paddingVertical: 8,
          borderRadius: radius.full,
          backgroundColor: active ? colors.brand900 : 'transparent',
        }}>
        <Avatar name={name} tone={tone} size={22} />
        <AppText variant="bodyMedium" color={active ? colors.textOnBrand : colors.textSecondary}>
          {label}
        </AppText>
      </Pressable>
    );
  };

  return (
    <Screen width="list">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="display">Gustos</AppText>
          <AppText color={colors.textSecondary}>Pistas para acertar siempre</AppText>
        </View>
        {aboutId ? (
          <IconButton
            icon={Plus}
            size={44}
            background={colors.brand100}
            color={colors.brand900}
            accessibilityLabel="Agregar pista"
            onPress={() => router.push({ pathname: '/gusto/nuevo', params: { about: aboutId } })}
          />
        ) : null}
      </View>

      <View
        style={{
          flexDirection: 'row',
          gap: 4,
          padding: 4,
          backgroundColor: colors.bgSurface,
          borderRadius: radius.full,
        }}>
        {partner ? segment('pareja', `De ${partnerName}`, partner.display_name, 'partner') : null}
        {segment('yo', 'Tuyos', profile.display_name, 'me')}
      </View>

      {!isPending && items.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="Sin pistas todavía"
          message={
            about === 'pareja'
              ? `Anota tallas, colores o comidas que le gustan a ${partnerName}.`
              : 'Anota lo que te gusta para que tu pareja acierte.'
          }
        />
      ) : null}

      <View style={{ gap: 12 }}>
        {items.map((p, i) => {
          const tint = TINTS[i % TINTS.length];
          const mine = p.author_id === userId;
          return (
            <View
              key={p.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 14,
                backgroundColor: colors.bgSurface,
                borderRadius: radius.md,
                padding: 14,
              }}>
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: radius.sm,
                  backgroundColor: tint.bg,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Sparkles size={20} color={tint.fg} strokeWidth={1.6} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="label" color={colors.textTertiary}>
                  {p.topic.toUpperCase()}
                </AppText>
                <AppText variant="bodyMedium">{p.note}</AppText>
                <AppText variant="caption" color={colors.textTertiary}>
                  Anotado por {mine ? 'ti' : partnerName}
                </AppText>
              </View>
              {mine ? (
                <IconButton
                  icon={Trash2}
                  size={34}
                  background={colors.bgCanvas}
                  color={colors.textSecondary}
                  accessibilityLabel={`Borrar ${p.topic}`}
                  onPress={() => remove(p.id, p.topic)}
                />
              ) : null}
            </View>
          );
        })}
      </View>
    </Screen>
  );
}
