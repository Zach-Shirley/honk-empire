import { defineConfig } from 'vite';
// BASE_PATH lets the Foundry Arcade hub self-host at /play/<slug>/ (default: relative, works anywhere).
export default defineConfig({ base: process.env.BASE_PATH || './' });
