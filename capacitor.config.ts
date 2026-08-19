import type { CapacitorConfig } from '@capacitor/cli';

// Aucune "server.url": les assets buildés (npm run build:android) sont
// embarqués dans l'APK/AAB et servis localement par la WebView — l'app doit
// fonctionner hors ligne (mode kiosque) sans dépendre du site live Vercel.
// androidScheme "https" (plutôt que "http") pour que les API web qui exigent
// un contexte sécurisé (clipboard, crypto.getRandomValues utilisé par
// generateNfcToken, etc.) fonctionnent normalement dans la WebView.
const config: CapacitorConfig = {
  appId: 'com.purinstinct.games',
  appName: 'PurInstinct Games',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
