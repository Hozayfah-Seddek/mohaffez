import { defineConfig } from 'astro/config';

// Linux ntfs3 treats ':' in 'astro:*' virtual IDs as an NTFS Alternate Data Stream on
// node_modules/astro, causing Vite/Rolldown to match node_modules/astro/dist/index.js
// before Astro's virtual plugins run. Pre-resolving them to '\0<id>' skips the FS probe
// while letting Astro's own load() hooks serve the real virtual modules.
const ASTRO_VIRTUAL_IDS = new Set([
  'astro:content',
  'astro:data-layer-content',
  'astro:collections-metadata',
  'astro:collection-storage',
  'astro:content-module-imports',
  'astro:asset-imports',
]);

const ntfsAstroVirtualFix = {
  name: 'ntfs-astro-virtual-fix',
  enforce: 'pre',
  resolveId(id) {
    if (id === 'astro:toolbar:internal') return '\0ntfs:toolbar-noop';
    if (ASTRO_VIRTUAL_IDS.has(id)) return `\0${id}`;
  },
  load(id) {
    if (id === '\0ntfs:toolbar-noop') return 'export const loadDevToolbarApps = () => [];';
  },
};

export default defineConfig({
  site: 'https://mohaffez.com',
  output: 'static',
  devToolbar: { enabled: false },
  vite: {
    plugins: [ntfsAstroVirtualFix],
    ssr: {
      noExternal: [/^astro:/],
    },
    environments: {
      ssr: { resolve: { noExternal: [/^astro:/] } },
      astro: { resolve: { noExternal: [/^astro:/] } },
    },
    optimizeDeps: {
      exclude: ['astro:toolbar:internal'],
    },
  },
  i18n: {
    defaultLocale: 'ar',
    locales: ['ar', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
});
