import { LogOut, Share2, UserPlus } from 'lucide-react-native';
import { Share, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { useSession } from '@/features/auth/AuthProvider';
import { confirm } from '@/lib/dialog';
import { colors, radius } from '@/theme/tokens';

export default function Perfil() {
  const { profile, partner, space, session, signOut } = useSession();

  const shareCode = () =>
    Share.share({ message: `Únete a nuestra lista de deseos con este código: ${space.invite_code}` });

  const logout = async () => {
    if (await confirm('Cerrar sesión', '¿Seguro que quieres salir?', 'Salir')) await signOut();
  };

  const card = { backgroundColor: colors.bgSurface, borderRadius: radius.md, padding: 16, gap: 12 } as const;

  return (
    <Screen width="list">
      <AppText variant="display">Perfil</AppText>

      <View style={[card, { flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
        <Avatar name={profile.display_name} tone="me" size={52} />
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="headline">{profile.display_name}</AppText>
          <AppText variant="caption" color={colors.textSecondary}>
            {session?.user.email}
          </AppText>
        </View>
      </View>

      <View style={card}>
        <AppText variant="label" color={colors.textTertiary}>
          {space.name.toUpperCase()}
        </AppText>
        {partner ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Avatar name={partner.display_name} tone="partner" size={40} />
            <AppText variant="bodyMedium">Compartes la lista con {partner.display_name}</AppText>
          </View>
        ) : (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <UserPlus size={20} color={colors.brand700} strokeWidth={1.6} />
              <AppText variant="bodyMedium">Tu pareja aún no se ha unido</AppText>
            </View>
            <AppText variant="caption" color={colors.textSecondary}>
              Pásale este código. Lo escribe al entrar por primera vez.
            </AppText>
            <AppText variant="display" color={colors.brand900} style={{ letterSpacing: 4 }}>
              {space.invite_code}
            </AppText>
            <Button
              label="Compartir código"
              variant="secondary"
              onPress={shareCode}
              icon={<Share2 size={18} color={colors.brand900} strokeWidth={1.6} />}
            />
          </>
        )}
      </View>

      <Button
        label="Cerrar sesión"
        variant="ghost"
        onPress={logout}
        icon={<LogOut size={18} color={colors.brand900} strokeWidth={1.6} />}
      />
    </Screen>
  );
}
