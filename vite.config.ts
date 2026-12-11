import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { visualizer } from 'rollup-plugin-visualizer';
import { createServer, defineConfig } from 'vite';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export default defineConfig(() => {
  const rootDir = import.meta.dirname;
  return {
    plugins: [
      react(),
      tailwindcss(),
      ...(process.env.ANALYZE === 'true'
        ? [
            visualizer({
              filename: '.aistudio/bundle-stats.json',
              template: 'raw-data',
              gzipSize: true,
              brotliSize: false,
            }),
          ]
        : []),
      {
        name: 'inline-css',
        apply: 'build',
        enforce: 'post',
        generateBundle(_, bundle) {
          let cssContent = '';
          const cssFiles: string[] = [];
          let threeChunkFile = '';

          for (const [filename, chunk] of Object.entries(bundle)) {
            if (filename.endsWith('.css')) {
              cssContent += chunk.type === 'asset' ? chunk.source : '';
              cssFiles.push(filename);
            } else if (chunk.type === 'chunk' && /^assets\/vendor-three-.*\.js$/.test(filename)) {
              threeChunkFile = `/${filename}`;
            }
          }

          if (cssContent) {
            cssFiles.forEach((f) => delete bundle[f]);
          }

          const htmlChunk = bundle['index.html'];
          if (htmlChunk && htmlChunk.type === 'asset') {
            let updatedHtml = htmlChunk.source.toString();
            if (cssContent) {
              updatedHtml = updatedHtml
                .replace(/<link rel="stylesheet"[^>]*>/g, '')
                .replace('</head>', `  <style>${cssContent}</style>\n</head>`);
            }
            if (threeChunkFile && !updatedHtml.includes(threeChunkFile)) {
              updatedHtml = updatedHtml.replace(
                '</head>',
                `  <link rel="modulepreload" crossorigin href="${threeChunkFile}" />\n</head>`
              );
            }
            htmlChunk.source = updatedHtml;
          }
        },
      },
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
      {
        name: 'prerender-routes',
        apply: 'build',
        async closeBundle(error?: Error) {
          if (error) return;
          const distDir = path.resolve(rootDir, 'dist');
          const templatePath = path.join(distDir, 'index.html');
          if (!fs.existsSync(templatePath)) return;

          const templateHtml = fs.readFileSync(templatePath, 'utf8');
          const ssrServer = await createServer({
            root: rootDir,
            configFile: false,
            plugins: [react()],
            resolve: { alias: { '@': path.resolve(rootDir, '.') } },
            server: { middlewareMode: true, hmr: false, ws: false },
            appType: 'custom',
            logLevel: 'silent',
          });

          try {
            const { prerenderRoute } = (await ssrServer.ssrLoadModule('/src/entry-prerender.tsx')) as {
              prerenderRoute: (route: string) => Promise<string>;
            };
            const {
              VALID_ROUTES,
              ROUTE_SEO,
              SITE_ORIGIN,
              buildStructuredDataGraph,
            } = (await ssrServer.ssrLoadModule('/src/data/seoMetadata.ts')) as {
              VALID_ROUTES: string[];
              ROUTE_SEO: Record<string, { title: string; description: string; keywords: string }>;
              SITE_ORIGIN: string;
              buildStructuredDataGraph: (path: string, origin: string) => unknown;
            };

            const imageUrl = new URL('/assets/synoracle-banner.webp', SITE_ORIGIN).href;

            for (const route of VALID_ROUTES) {
              const seo = ROUTE_SEO[route];
              const canonicalUrl = new URL(route, SITE_ORIGIN).href;
              const ldJson = JSON.stringify(buildStructuredDataGraph(route, SITE_ORIGIN)).replace(
                /</g,
                '\\u003c'
              );

              const headMeta = [
                `<title>${escapeHtmlText(seo.title)}</title>`,
                `<meta name="description" content="${escapeHtmlAttr(seo.description)}" />`,
                `<meta name="keywords" content="${escapeHtmlAttr(seo.keywords)}" />`,
                `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1" />`,
                `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
                `<meta property="og:type" content="website" />`,
                `<meta property="og:site_name" content="Synoracle" />`,
                `<meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />`,
                `<meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />`,
                `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
                `<meta property="og:image" content="${escapeHtmlAttr(imageUrl)}" />`,
                `<meta property="og:image:alt" content="Synoracle retail software" />`,
                `<meta name="twitter:card" content="summary_large_image" />`,
                `<meta name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />`,
                `<meta name="twitter:description" content="${escapeHtmlAttr(seo.description)}" />`,
                `<meta name="twitter:image" content="${escapeHtmlAttr(imageUrl)}" />`,
                `<script id="synoracle-structured-data" type="application/ld+json">${ldJson}</script>`,
              ].join('\n    ');

              const appHtml = await prerenderRoute(route);
              const renderedHtml = templateHtml
                .replace(/<title>[\s\S]*?<\/title>\s*<meta\s+name="description"[\s\S]*?\/>/, headMeta)
                .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

              const outPath =
                route === '/'
                  ? path.join(distDir, 'index.html')
                  : path.join(distDir, route.slice(1), 'index.html');
              fs.mkdirSync(path.dirname(outPath), { recursive: true });
              fs.writeFileSync(outPath, renderedHtml, 'utf8');
            }
          } finally {
            await ssrServer.close();
          }
        },
      },
    ],
    resolve: {
      alias: { '@': path.resolve(rootDir, '.') },
    },
    build: {
      target: 'es2020',
      cssCodeSplit: false,
      treeshake: true,
      chunkSizeWarningLimit: 600,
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