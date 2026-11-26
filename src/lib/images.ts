import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { IMAGES_BUCKET, supabase } from './supabase';

/** Abre la galería y devuelve la URI local de la foto elegida (o null si se canceló). */
export async function pickImage(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  });
  if (result.canceled || !result.assets?.length) return null;
  return result.assets[0].uri;
}

/**
 * Comprime a 1080 px de ancho en JPEG (~150–300 KB) antes de subir.
 * El plan gratis de Supabase trae 1 GB de almacenamiento: así caben miles de fotos.
 */
async function compress(uri: string): Promise<string> {
  const ref = await ImageManipulator.manipulate(uri).resize({ width: 1080 }).renderAsync();
  const saved = await ref.saveAsync({ compress: 0.72, format: SaveFormat.JPEG });
  return saved.uri;
}

function randomId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Comprime y sube la imagen. La ruta DEBE empezar por el id del espacio:
 * las políticas de Storage usan esa primera carpeta para decidir quién puede verla.
 */
export async function uploadImage(localUri: string, spaceId: string): Promise<string> {
  const compressed = await compress(localUri);
  const body = await (await fetch(compressed)).arrayBuffer();
  const path = `${spaceId}/${randomId()}.jpg`;
  const { error } = await supabase.storage
    .from(IMAGES_BUCKET)
    .upload(path, body, { contentType: 'image/jpeg', upsert: false });
  if (error) throw error;
  return path;
}

export async function deleteImage(path: string | null | undefined): Promise<void> {
  if (!path) return;
  await supabase.storage.from(IMAGES_BUCKET).remove([path]);
}
