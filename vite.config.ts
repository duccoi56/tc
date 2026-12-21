import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';

const buildStamp = new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 12);
const appVersion = `2.0.0-${buildStamp}`;

function pwaVersionStampPlugin(version: string): Plugin {
  return {
    name: 'vung-pwa-version-stamp',
    apply: 'build',
    writeBundle(options) {
      const outDir = options.dir ? resolve(options.dir) : resolve('dist');
      const swPath = resolve(outDir, 'sw.js');
      if (existsSync(swPath)) {
        const content = readFileSync(swPath, 'utf8');
        const stamped = content.replaceAll('__VUNG_SW_VERSION__', version);
        writeFileSync(swPath, stamped, 'utf8');
      }
      const versionPath = resolve(outDir, 'version.json');
      writeFileSync(
        versionPath,
        JSON.stringify({ version, builtAt: new Date().toISOString() }, null, 2),
        'utf8'
      );
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), pwaVersionStampPlugin(appVersion)],
  define: {
    __APP_VERSION__: JSON.stringify(appVersion),
  },
});
