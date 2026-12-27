import { execSync } from 'node:child_process';
import { defineConfig } from 'vitest/config';

let commit = 'dev';
try { commit = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { /* not a git checkout */ }
const built = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';

export default defineConfig({
  base: './', // the build must run from any folder, including a hosted artifact
  define: { __WORKBENCH__:process.env.VITE_WORKBENCH!=='0', __BUILD__: JSON.stringify(`${commit} (${built})`) },
  build: {
    chunkSizeWarningLimit: 2000,
    // Fixed file names, so republishing the play link replaces files instead of piling up old ones.
    rollupOptions: { output: { codeSplitting:false, entryFileNames: 'assets/game.js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]' } },
  },
  test: { include: ['tests/**/*.test.ts', 'src/sim/*.test.ts'] },
});
