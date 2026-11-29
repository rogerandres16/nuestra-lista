import { LogOut, Share2, Trash2, UserPlus } from 'lucide-react-native';
import { useState } from 'react';
import { Share, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { useSession } from '@/features/auth/AuthProvider';
import { deleteSpace } from '@/features/spaces/api';
import { confirm, errorMessage, notify } from '@/lib/dialog';
import { colors, radius } from '@/theme/tokens';

export default function Perfil() {
  const { profile, partner, space, session, signOut, refresh } = useSession();
  const [deleting, setDeleting] = useState(false);

  const shareCode = () =>
    Share.share({ message: `Únete a nuestra lista de deseos con este código: ${space.invite_code}` });

  const logout = async () => {
    if (await confirm('Cerrar sesión', '¿Seguro que quieres salir?', 'Salir')) await signOut();
  };

  // Si los dos crearon una lista por error: uno borra la suya y se une con el código del otro.
  const leaveList = async () => {
    const ok = await confirm(
      'Borrar esta lista',
      'Se borran esta lista y todo lo que tenga (deseos, fotos y gustos). Tu cuenta no se borra: ' +
        'después puedes escribir el código de tu pareja para unirte a la suya.',
      'Borrar lista',
    );
    if (!ok) return;
    setDeleting(true);
    try {
      await deleteSpace(space.id);
      await refresh(); // sin lista, la app te lleva sola a "Tengo un código"
    } catch (e) {
      notify('No se pudo borrar la lista', errorMessage(e));
      setDeleting(false);
    }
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
            <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: 8 }}>
              ¿Tu pareja ya había creado su propia lista? Borra esta y únete a la suya con su código.
            </AppText>
            <Button
              label="Borrar esta lista y unirme a otra"
              variant="ghost"
              loading={deleting}
              onPress={leaveList}
              icon={<Trash2 size={18} color={colors.brand900} strokeWidth={1.6} />}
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
