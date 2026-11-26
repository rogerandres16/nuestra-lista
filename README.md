# Nuestra lista 💚

App para compartir una lista de deseos en pareja: deseos por categoría (necesario, importante, capricho),
modo sorpresa para reservar regalos sin que la otra persona se entere, y pistas de gustos.

**Stack:** Expo SDK 58 (React Native + TypeScript) · Expo Router · Supabase (Postgres + RLS, Auth, Storage, Realtime) · TanStack Query.
**Diseño:** archivo de Figma "Lista de deseos — UI". Los tokens viven en `src/theme/tokens.ts` con los mismos nombres.

## Correr el proyecto

```bash
npm install
npx expo start            # escanea el QR con Expo Go (Android) o la cámara (iPhone)
npx expo start --web      # versión web
```

Después de cambiar el `.env`, reinicia con `npx expo start -c` (limpia la caché).

## Supabase (una sola vez)

Ya está hecho en el proyecto `lista-deseos` (organización Rogerino). Si algún día lo recreas:

1. SQL Editor → ejecutar en orden `001_esquema_inicial.sql`, `002_realtime_miembros.sql` y `003_permisos_api.sql`.
2. Authentication → Sign In / Providers → **Confirm email apagado** (el login es correo + contraseña;
   el correo gratis de Supabase no permite editar plantillas y tiene un límite muy bajo de envíos).
3. Project Settings → API Keys → copiar la *publishable key* al `.env`.

## Estructura

```
src/
  app/                 rutas (cada archivo es una pantalla)
    (tabs)/            Inicio · Regalos · Gustos · Perfil
    deseo/[id].tsx     detalle (vista autor vs. vista de quien regala)
    deseo/nuevo.tsx    crear / editar (?id=)
    gusto/nuevo.tsx    nueva pista
    login.tsx          código por correo
    espacio.tsx        crear lista o unirse con código
  components/          equivalentes a los componentes de Figma
  features/            consultas a Supabase por tema (auth, wishes, preferences, spaces, realtime)
  lib/                 cliente Supabase, tipos de la BD, imágenes, formato
  theme/               tokens y tipografía (copiados de Figma)
supabase/migrations/   SQL del esquema
```

## Cambiar el color de la app

En `src/theme/tokens.ts`, cambia `THEME` a `'salvia'`, `'ciruela'` o `'rosa'`.

## Comandos útiles

```bash
npm run typecheck          # revisa tipos
npx expo export -p web     # build web (carpeta dist/) para publicarla como PWA
```
