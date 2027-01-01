// Relative base lets the exact same dist/ bundle run in Tauri v2 and at mohaffez.com/app/
export default {
  base: './',
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsInlineLimit: 4096,
  },
};
