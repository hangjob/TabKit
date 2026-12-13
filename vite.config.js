import { defineConfig } from 'vite'
import { verifyFiles } from './scripts/check-release.mjs'

export default defineConfig(({ command }) => ({
  base: './',
  esbuild: command === 'build' ? { drop: ['debugger'] } : {},
  build: {
    outDir: 'dist/web',
    target: 'es2022',
    sourcemap: false,
    minify: 'esbuild',
    cssMinify: 'esbuild',
  },
  plugins: [{
    name: 'tabkit-release',
    apply: 'build',
    configResolved({ build, publicDir }) {
      if (build.sourcemap || !build.minify || !build.cssMinify) {
        throw Error('Release builds require minification and disabled source maps')
      }
      verifyFiles(publicDir, 'public')
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        // Keep whitespace in raw text blocks, attributes and inline text.
        return html.replace(
          /<(pre|textarea|script|style)\b[^>]*>[\s\S]*?<\/\1\s*>|<!--[\s\S]*?-->|>\s*\n\s*(?=<)/gi,
          part => part.startsWith('>') ? '> ' : part.startsWith('<!--') ? '' : part,
        ).trim()
      },
    },
    writeBundle({ dir }) {
      verifyFiles(dir, 'web')
    },
  }],
}))
