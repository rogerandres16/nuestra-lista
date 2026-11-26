import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { colors, radius } from '@/theme/tokens';

/** Traduce los errores de Supabase Auth a algo entendible. */
function authError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Correo o contraseña incorrectos.';
  if (m.includes('already registered') || m.includes('already been registered'))
    return 'Ese correo ya tiene cuenta. Entra con "Ya tengo cuenta".';
  if (m.includes('password should be at least') || m.includes('weak')) return 'La contraseña es muy corta o muy débil.';
  if (m.includes('rate limit')) return 'Demasiados intentos. Espera un momento.';
  if (m.includes('invalid') && m.includes('email')) return 'Ese correo no parece válido.';
  return message;
}

export default function Login() {
  const [mode, setMode] = useState<'entrar' | 'crear'>('entrar');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const creating = mode === 'crear';
  const canSubmit = email.includes('@') && password.length >= 6 && (!creating || name.trim().length > 0);

  const submit = async () => {
    setError(null);
    setLoading(true);
    const credentials = { email: email.trim().toLowerCase(), password };
    const { error: e } = creating
      ? await supabase.auth.signUp({
          ...credentials,
          // display_name lo lee el trigger handle_new_user para crear tu perfil
          options: { data: { display_name: name.trim() } },
        })
      : await supabase.auth.signInWithPassword(credentials);
    setLoading(false);
    if (e) setError(authError(e.message));
    // Si sale bien, el layout raíz te lleva solo a la siguiente pantalla.
  };

  const tab = (key: 'entrar' | 'crear', label: string) => {
    const active = mode === key;
    return (
      <Pressable
        onPress={() => {
          setMode(key);
          setError(null);
        }}
        style={{
          flex: 1,
          alignItems: 'center',
          paddingVertical: 10,
          borderRadius: radius.full,
          backgroundColor: active ? colors.brand900 : 'transparent',
        }}>
        <AppText variant="bodyMedium" color={active ? colors.textOnBrand : colors.textSecondary}>
          {label}
        </AppText>
      </Pressable>
    );
  };

  return (
    <Screen width="form" contentStyle={{ gap: 24, flexGrow: 1, justifyContent: 'center' }}>
      <View style={{ gap: 6 }}>
        <AppText variant="display">Nuestra lista</AppText>
        <AppText color={colors.textSecondary}>Deseos, caprichos y pistas para acertar siempre.</AppText>
      </View>

      {!isSupabaseConfigured ? (
        <AppText color={colors.danger}>
          Falta configurar Supabase: revisa el archivo .env y reinicia con npx expo start -c.
        </AppText>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 4, padding: 4, backgroundColor: colors.bgSurface, borderRadius: radius.full }}>
        {tab('entrar', 'Ya tengo cuenta')}
        {tab('crear', 'Crear cuenta')}
      </View>

      <View style={{ gap: 16 }}>
        {creating ? (
          <TextField
            label="¿Cómo te llamas?"
            value={name}
            onChangeText={setName}
            placeholder="Tu nombre"
            autoCapitalize="words"
            maxLength={40}
          />
        ) : null}
        <TextField
          label="Correo"
          value={email}
          onChangeText={setEmail}
          placeholder="tu@correo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <TextField
          label="Contraseña"
          value={password}
          onChangeText={setPassword}
          placeholder={creating ? 'Mínimo 6 caracteres' : 'Tu contraseña'}
          secureTextEntry
          autoCapitalize="none"
          autoComplete={creating ? 'new-password' : 'current-password'}
        />
        <Button label={creating ? 'Crear cuenta' : 'Entrar'} onPress={submit} loading={loading} disabled={!canSubmit} />
      </View>

      {error ? <AppText color={colors.danger}>{error}</AppText> : null}
    </Screen>
  );
}
