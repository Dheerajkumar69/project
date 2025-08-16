import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { songStoragePlugin } from './src/plugins/songStoragePlugin';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    songStoragePlugin({
      songsDir: 'public/songs',
      metadataFile: 'public/songs/songs.json'
    }),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'Meow-Play - Music Streaming',
        short_name: 'Meow-Play',
        description: 'Your purr-fect music streaming experience',
        theme_color: '#a855f7',
        background_color: '#121212',
        display: 'standalone',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,mp3,wav,ogg,m4a,flac}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/images\.pexels\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'pexels-images',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30 // 30 days
              }
            }
          },
          {
            urlPattern: /\.(mp3|wav|ogg|m4a|flac)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'audio-files',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 7 // 7 days
              },
              plugins: [
                {
                  cacheDidUpdate: async ({ cacheName, request, oldResponse, newResponse }) => {
                    // Clean up old audio files if storage is getting full
                    if (oldResponse) {
                      const storage = await navigator.storage.estimate();
                      if (storage.usage && storage.quota && (storage.usage / storage.quota > 0.9)) {
                        const cache = await caches.open(cacheName);
                        const keys = await cache.keys();
                        if (keys.length > 40) { // Keep last 40 files
                          await Promise.all(keys.slice(0, keys.length - 40).map(key => cache.delete(key)));
                        }
                      }
                    }
                  }
                }
              ]
            }
          },
          {
            urlPattern: /^https:\/\/api\./i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: {
                maxEntries: 200,
                maxAgeSeconds: 60 * 5 // 5 minutes
              },
              networkTimeoutSeconds: 10
            }
          }
        ]
      }
    })
  ],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
});
