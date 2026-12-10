import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'preload-critical-fonts',
        transformIndexHtml(html: string) {
          return html.replace(
            '</head>',
            `  <link rel="preload" href="/fonts/outfit-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/plus-jakarta-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/jetbrains-mono-latin.woff2" as="font" type="font/woff2" crossorigin>
</head>`
          );
        },
      },
      {
        name: 'inline-css',
        apply: 'build',
        enforce: 'post',
        generateBundle(_, bundle) {
          let cssContent = '';
          const cssFiles: string[] = [];
          
          for (const [filename, chunk] of Object.entries(bundle)) {
            if (filename.endsWith('.css')) {
              cssContent += chunk.type === 'asset' ? chunk.source : '';
              cssFiles.push(filename);
            }
          }
          
          if (cssContent) {
            // Remove CSS chunks from the bundle
            cssFiles.forEach((f) => delete bundle[f]);
            
            // Inject CSS into HTML
            const htmlChunk = bundle['index.html'];
            if (htmlChunk && htmlChunk.type === 'asset') {
              const html = htmlChunk.source.toString();
              const updatedHtml = html
                .replace(/<link rel="stylesheet"[^>]*>/g, '')
                .replace('</head>', `  <style>${cssContent}</style>\n</head>`);
              htmlChunk.source = updatedHtml;
            }
          }
        }
      },
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    resolve: {
      alias: { '@': path.resolve(__dirname, '.') },
    },
    build: {
      target: 'es2020',
      cssCodeSplit: false,
      treeshake: true,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
              { name: 'vendor-three', test: /node_modules[\\/]three[\\/]/ },
              { name: 'vendor-ui', test: /node_modules[\\/](lucide-react|lenis)[\\/]/ },
            ],
          },
        },
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true,
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});