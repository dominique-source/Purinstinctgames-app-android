import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base "/app/": sert le proxy Vercel du site web (purinstinctgames.com/app/ ->
// purinstinct-app.vercel.app), voir vercel.json pour le rewrite qui fait
// correspondre /app/assets/* aux fichiers reels sous /assets/*.
// base "./" (mode "android", voir "build:android" dans package.json): les
// assets doivent se charger via des chemins relatifs pour fonctionner hors
// ligne depuis le stockage local de la WebView Capacitor.
export default defineConfig(({ mode }) => ({
  base: mode === "android" ? "./" : "/app/",
  plugins: [react()],
}))
