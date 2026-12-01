import { defineConfig } from 'vite';

export default defineConfig({
  // 相对路径：本地、GitHub Pages 项目页（/repo/）都能直接跑
  base: './',
  build: {
    // 场景按包懒加载后，单块超过 500KB 的只剩共享的 three 与数据
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
          return undefined;
        },
      },
    },
  },
});
