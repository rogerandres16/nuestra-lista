import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, ImagePlus } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { CATEGORIES, CATEGORY_LABEL } from '@/components/CategoryTag';
import { IconButton } from '@/components/IconButton';
import { Pill } from '@/components/Pill';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { WishImage } from '@/components/WishImage';
import { useSession } from '@/features/auth/AuthProvider';
import { useCreateWish, useUpdateWish, useWish } from '@/features/wishes/queries';
import type { Wish, WishCategory } from '@/lib/database.types';
import { errorMessage, notify } from '@/lib/dialog';
import { formatCOP, normalizeUrl, parseCOP } from '@/lib/format';
import { deleteImage, pickImage, uploadImage } from '@/lib/images';
import { colors, radius } from '@/theme/tokens';

/** Crear deseo, o editarlo si llega ?id=... */
export default function NuevoDeseo() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = useWish(id);

  // Al editar, el formulario espera a que cargue el deseo y arranca con sus valores.
  if (id && !existing.data) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bgCanvas }}>
        <ActivityIndicator color={colors.brand900} />
      </View>
    );
  }
  return <WishForm key={existing.data?.id ?? 'nuevo'} existing={existing.data ?? null} />;
}

function WishForm({ existing: w }: { existing: Wish | null }) {
  const editing = !!w;
  const { userId, space } = useSession();
  const create = useCreateWish();
  const update = useUpdateWish();

  const [title, setTitle] = useState(w?.title ?? '');
  const [description, setDescription] = useState(w?.description ?? '');
  const [category, setCategory] = useState<WishCategory>(w?.category ?? 'importante');
  const [price, setPrice] = useState(w?.price_estimate != null ? formatCOP(w.price_estimate) : '');
  const [url, setUrl] = useState(w?.url ?? '');
  const [localImage, setLocalImage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const choosePhoto = async () => {
    try {
      const uri = await pickImage();
      if (uri) setLocalImage(uri);
    } catch (e) {
      notify('No se pudo abrir la galería', errorMessage(e));
    }
  };

  const save = async () => {
    if (!title.trim()) return notify('Falta el nombre', '¿Qué es lo que quieres?');
    setSaving(true);
    try {
      const image_path = localImage ? await uploadImage(localImage, space.id) : undefined;
      const fields = {
        title: title.trim(),
        description: description.trim() || null,
        category,
        price_estimate: parseCOP(price),
        url: normalizeUrl(url),
        ...(image_path ? { image_path } : {}),
      };
      if (editing && w) {
        await update.mutateAsync({ id: w.id, changes: fields });
        if (image_path && w.image_path) await deleteImage(w.image_path); // borrar la foto vieja
      } else {
        await create.mutateAsync({ ...fields, space_id: space.id, author_id: userId });
      }
      close();
    } catch (e) {
      notify('No se pudo guardar', errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const hasImage = !!localImage || !!w?.image_path;

  return (
    <Screen width="form" contentStyle={{ gap: 16 }} bottomInset={34}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <IconButton icon={ArrowLeft} onPress={close} accessibilityLabel="Volver" />
        <AppText variant="title" align="center" style={{ flex: 1 }}>
          {editing ? 'Editar deseo' : 'Nuevo deseo'}
        </AppText>
        <View style={{ width: 40 }} />
      </View>

      <Pressable onPress={choosePhoto} accessibilityRole="button" accessibilityLabel="Elegir foto">
        {hasImage ? (
          <View>
            <WishImage
              path={w?.image_path}
              localUri={localImage}
              radius={radius.lg}
              style={{ width: '100%', aspectRatio: 1.6 }}
            />
            <View
              style={{
                position: 'absolute',
                bottom: 12,
                right: 12,
                backgroundColor: colors.bgSurface,
                borderRadius: radius.full,
                paddingHorizontal: 12,
                paddingVertical: 6,
              }}>
              <AppText variant="label" color={colors.brand900}>
                Cambiar foto
              </AppText>
            </View>
          </View>
        ) : (
          <View
            style={{
              height: 140,
              borderRadius: radius.lg,
              backgroundColor: colors.brand50,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}>
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                backgroundColor: colors.bgSurface,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <ImagePlus size={24} color={colors.brand700} strokeWidth={1.6} />
            </View>
            <AppText variant="headline" color={colors.brand900}>
              Agregar foto
            </AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              Desde tu galería
            </AppText>
          </View>
        )}
      </Pressable>

      <TextField label="Nombre" value={title} onChangeText={setTitle} placeholder="Ej. Tenis blancos" maxLength={80} />
      <TextField
        label="¿Para qué lo quieres?"
        value={description}
        onChangeText={setDescription}
        placeholder="Cuéntale para qué o por qué"
        multiline
        maxLength={500}
      />

      <View style={{ gap: 8 }}>
        <AppText variant="label" color={colors.textSecondary}>
          Categoría
        </AppText>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {CATEGORIES.map((c) => (
            <Pill key={c} label={CATEGORY_LABEL[c]} active={category === c} onPress={() => setCategory(c)} />
          ))}
        </View>
      </View>

      <TextField
        label="Precio aproximado"
        value={price}
        onChangeText={(t) => setPrice(t ? formatCOP(parseCOP(t)) : '')}
        placeholder="$0"
        keyboardType="number-pad"
      />
      <TextField
        label="Link de la tienda (opcional)"
        value={url}
        onChangeText={setUrl}
        placeholder="Pega el enlace aquí"
        autoCapitalize="none"
        keyboardType="url"
      />

      <Button label={editing ? 'Guardar cambios' : 'Guardar deseo'} onPress={save} loading={saving} />
    </Screen>
  );
}
