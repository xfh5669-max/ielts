/// <reference types="vitest" />

import path from 'node:path'
import Vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import VueMacros from 'unplugin-vue-macros/vite'
import { defineConfig } from 'vite'
import Pages from 'vite-plugin-pages'

const tauriDevHost = process.env.TAURI_DEV_HOST

export default defineConfig({
  // Keep the GitHub Pages base for web, but use relative assets in Tauri.
  base: process.env.TAURI_ENV_PLATFORM ? './' : '/ielts/',
  clearScreen: false,
  server: {
    host: tauriDevHost || '0.0.0.0',
    port: 3333,
    strictPort: true,
    hmr: tauriDevHost ? { protocol: 'ws', host: tauriDevHost, port: 3334 } : undefined,
  },
  resolve: { alias: { '~/': `${path.resolve(__dirname, 'src')}/` } },
  plugins: [
    VueMacros({
      defineOptions: false,
      defineModels: false,
      plugins: { vue: Vue({ script: { propsDestructure: true, defineModel: true } }) },
    }),
    Pages({ syncIndex: true }),
    AutoImport({ imports: ['vue', 'vue-router', '@vueuse/core'], dts: true, dirs: ['./src/composables'], vueTemplate: true, cache: true }),
    Components({ dts: true, cache: true }),
    UnoCSS(),
  ],
  build: {
    rollupOptions: {
      external: [],
      output: { manualChunks: { vendor: ['vue', 'vue-router'], utils: ['@vueuse/core'] } },
    },
    cssCodeSplit: true,
    minify: 'esbuild',
    esbuildOptions: { drop: ['console', 'debugger'] },
  },
  test: { environment: 'jsdom' },
})
