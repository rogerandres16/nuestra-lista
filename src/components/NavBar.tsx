import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Gift, Heart, House, Plus, Sparkles, User, type LucideIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { useAuth } from '@/features/auth/AuthProvider';
import { SIDEBAR_WIDTH, useLayout } from '@/theme/layout';
import { colors, radius } from '@/theme/tokens';

import { AppText } from './AppText';
import { Avatar } from './Avatar';

const ITEMS: Record<string, { label: string; icon: LucideIcon }> = {
  index: { label: 'Inicio', icon: House },
  regalos: { label: 'Regalos', icon: Gift },
  gustos: { label: 'Gustos', icon: Sparkles },
  perfil: { label: 'Perfil', icon: User },
};

const goToNewWish = () => router.push('/deseo/nuevo');

/** Celular: barra inferior de Figma. PC: barra lateral con el mismo lenguaje visual. */
export function NavBar(props: BottomTabBarProps) {
  const { isDesktop } = useLayout();
  return isDesktop ? <SideBar {...props} /> : <BottomBar {...props} />;
}

function useNavItems({ state }: BottomTabBarProps) {
  const routes = state.routes.filter((r) => r.name in ITEMS);
  const activeName = state.routes[state.index]?.name;
  return { routes, activeName };
}

function IconCircle({ icon: Icon, active, size = 40 }: { icon: LucideIcon; active: boolean; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radius.full,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: active ? colors.brand900 : 'transparent',
      }}>
      <Icon size={20} color={active ? colors.textOnBrand : colors.textSecondary} strokeWidth={1.6} />
    </View>
  );
}

function BottomBar(props: BottomTabBarProps) {
  const { routes, activeName } = useNavItems(props);
  const { navigateToTab, insets } = props;

  const renderItem = (route: (typeof routes)[number]) => {
    const item = ITEMS[route.name];
    const active = route.name === activeName;
    return (
      <Pressable
        key={route.key}
        onPress={() => navigateToTab(route.key)}
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        style={{ alignItems: 'center', gap: 4, minWidth: 56 }}>
        <IconCircle icon={item.icon} active={active} />
        <AppText variant={active ? 'label' : 'caption'} color={active ? colors.brand900 : colors.textTertiary}>
          {item.label}
        </AppText>
      </Pressable>
    );
  };

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: colors.bgSurface,
        borderTopLeftRadius: radius.lg,
        borderTopRightRadius: radius.lg,
        paddingHorizontal: 24,
        paddingTop: 8,
        paddingBottom: Math.max(insets.bottom, 12) + 4,
      }}>
      {routes.slice(0, 2).map(renderItem)}
      <Pressable
        onPress={goToNewWish}
        accessibilityRole="button"
        accessibilityLabel="Agregar deseo"
        style={({ pressed }) => ({
          width: 48,
          height: 48,
          borderRadius: radius.md,
          backgroundColor: colors.brand100,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.8 : 1,
        })}>
        <Plus size={24} color={colors.brand900} strokeWidth={1.6} />
      </Pressable>
      {routes.slice(2).map(renderItem)}
    </View>
  );
}

function SideBar(props: BottomTabBarProps) {
  const { routes, activeName } = useNavItems(props);
  const { navigateToTab } = props;
  const { profile, partner } = useAuth();

  return (
    <View
      style={{
        width: SIDEBAR_WIDTH,
        height: '100%',
        backgroundColor: colors.bgSurface,
        paddingHorizontal: 20,
        paddingTop: 28,
        paddingBottom: 24,
        gap: 28,
      }}>
      {/* Marca */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 4 }}>
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: radius.sm,
            backgroundColor: colors.brand900,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Heart size={18} color={colors.textOnBrand} strokeWidth={1.8} />
        </View>
        <AppText variant="headline">Nuestra lista</AppText>
      </View>

      {/* Acción principal */}
      <Pressable
        onPress={goToNewWish}
        accessibilityRole="button"
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          height: 48,
          borderRadius: radius.md,
          backgroundColor: colors.brand900,
          opacity: pressed ? 0.88 : 1,
        })}>
        <Plus size={20} color={colors.textOnBrand} strokeWidth={1.8} />
        <AppText variant="bodyMedium" color={colors.textOnBrand}>
          Nuevo deseo
        </AppText>
      </Pressable>

      {/* Navegación */}
      <View style={{ gap: 4 }}>
        {routes.map((route) => {
          const item = ITEMS[route.name];
          const active = route.name === activeName;
          return (
            <Pressable
              key={route.key}
              onPress={() => navigateToTab(route.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              // `hovered` solo existe en la web (react-native-web); en celular es undefined.
              style={(state) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                padding: 6,
                borderRadius: radius.md,
                backgroundColor: active
                  ? colors.brand50
                  : (state as { hovered?: boolean }).hovered
                    ? colors.bgCanvas
                    : 'transparent',
              })}>
              <IconCircle icon={item.icon} active={active} size={36} />
              <AppText variant={active ? 'headline' : 'bodyMedium'} color={active ? colors.brand900 : colors.textSecondary}>
                {item.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <View style={{ flex: 1 }} />

      {/* Pareja */}
      {profile ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 4 }}>
          <View style={{ flexDirection: 'row' }}>
            <Avatar name={profile.display_name} tone="me" size={32} />
            {partner ? (
              <View style={{ marginLeft: -8 }}>
                <Avatar name={partner.display_name} tone="partner" size={32} />
              </View>
            ) : null}
          </View>
          <AppText variant="caption" color={colors.textSecondary} numberOfLines={2} style={{ flex: 1 }}>
            {partner ? `${profile.display_name} y ${partner.display_name}` : profile.display_name}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}
