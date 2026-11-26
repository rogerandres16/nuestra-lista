import { Heart, KeyRound } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { useAuth } from '@/features/auth/AuthProvider';
import { createSpace, joinSpace } from '@/features/spaces/api';
import { errorMessage } from '@/lib/dialog';
import { colors, radius } from '@/theme/tokens';

/** Primera vez: uno crea la lista y el otro se une con el código. */
export default function Espacio() {
  const { profile, refresh, signOut } = useAuth();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState<'create' | 'join' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (kind: 'create' | 'join') => {
    setError(null);
    setLoading(kind);
    try {
      if (kind === 'create') await createSpace();
      else await joinSpace(code);
      await refresh(); // el layout raíz detecta el espacio y abre la app
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(null);
    }
  };

  const card = { backgroundColor: colors.bgSurface, borderRadius: radius.lg, padding: 20, gap: 14 } as const;

  return (
    <Screen width="form" contentStyle={{ gap: 20, flexGrow: 1, justifyContent: 'center' }}>
      <View style={{ gap: 6 }}>
        <AppText variant="display">Hola, {profile?.display_name ?? ''}</AppText>
        <AppText color={colors.textSecondary}>Uno de los dos crea la lista; el otro se une con el código.</AppText>
      </View>

      <View style={card}>
        <Heart size={24} color={colors.brand700} strokeWidth={1.6} />
        <AppText variant="headline">Crear nuestra lista</AppText>
        <AppText color={colors.textSecondary}>Te damos un código para que tu pareja se una.</AppText>
        <Button label="Crear lista" onPress={() => run('create')} loading={loading === 'create'} />
      </View>

      <View style={card}>
        <KeyRound size={24} color={colors.brand700} strokeWidth={1.6} />
        <AppText variant="headline">Tengo un código</AppText>
        <TextField
          label="Código de invitación"
          value={code}
          onChangeText={(t) => setCode(t.toUpperCase())}
          placeholder="Ej. 8F3A1C2D"
          autoCapitalize="characters"
          maxLength={8}
        />
        <Button
          label="Unirme"
          variant="secondary"
          onPress={() => run('join')}
          loading={loading === 'join'}
          disabled={code.trim().length < 8}
        />
      </View>

      {error ? <AppText color={colors.danger}>{error}</AppText> : null}
      <Button label="Cerrar sesión" variant="ghost" onPress={signOut} />
    </Screen>
  );
}
