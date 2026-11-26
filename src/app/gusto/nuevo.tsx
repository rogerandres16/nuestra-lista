import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { Pill } from '@/components/Pill';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { useSession } from '@/features/auth/AuthProvider';
import { useCreatePreference } from '@/features/preferences/queries';
import { errorMessage, notify } from '@/lib/dialog';
import { firstName } from '@/lib/format';
import { colors } from '@/theme/tokens';

const SUGERENCIAS = ['Tallas', 'Colores', 'Comida', 'Flores', 'Perfume', 'Marcas', 'No le gusta'];

export default function NuevoGusto() {
  const { about } = useLocalSearchParams<{ about: string }>();
  const { userId, partner, space } = useSession();
  const create = useCreatePreference();
  const [topic, setTopic] = useState('');
  const [note, setNote] = useState('');

  const aboutMe = about === userId;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/gustos'));

  const save = async () => {
    if (!topic.trim() || !note.trim()) return notify('Faltan datos', 'Escribe el tema y la pista.');
    try {
      await create.mutateAsync({
        space_id: space.id,
        about_user_id: about,
        author_id: userId,
        topic: topic.trim(),
        note: note.trim(),
      });
      close();
    } catch (e) {
      notify('No se pudo guardar', errorMessage(e));
    }
  };

  return (
    <Screen width="form" contentStyle={{ gap: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <IconButton icon={ArrowLeft} onPress={close} accessibilityLabel="Volver" />
        <AppText variant="title" align="center" style={{ flex: 1 }}>
          Nueva pista
        </AppText>
        <View style={{ width: 40 }} />
      </View>
      <AppText color={colors.textSecondary}>
        {aboutMe ? 'Algo que te gusta, para que acierten contigo.' : `Algo que le gusta a ${firstName(partner?.display_name)}.`}
      </AppText>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {SUGERENCIAS.map((s) => (
          <Pill key={s} small label={s} active={topic === s} onPress={() => setTopic(s)} />
        ))}
      </View>
      <TextField label="Tema" value={topic} onChangeText={setTopic} placeholder="Ej. Tallas" maxLength={40} />
      <TextField
        label="La pista"
        value={note}
        onChangeText={setNote}
        placeholder="Ej. S en blusas, 37 en zapatos"
        multiline
        maxLength={300}
      />
      <Button label="Guardar pista" onPress={save} loading={create.isPending} />
    </Screen>
  );
}
