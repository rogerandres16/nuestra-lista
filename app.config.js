// Configuración dinámica encima de app.json.
// EXPO_BASE_URL se usa al publicar en GitHub Pages, donde la app vive en una subcarpeta
// (https://usuario.github.io/nuestra-lista). En desarrollo queda vacío.
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});
