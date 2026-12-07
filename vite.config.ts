import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // LAN/dev-proxy: the browser always calls same-origin `/api/...`
    // (VITE_API_BASE_URL=/api), and Vite forwards those requests to the
    // backend running on this machine. The `/api` prefix is preserved
    // (no rewrite) so paths match the backend's route layout exactly.
    proxy: {
      '/api': {
        target: 'http://localhost:5085',
        changeOrigin: true,
      },
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // DS deferred item "bundle >500 kB / code splitting": keep every
        // emitted chunk under the 500 kB budget. Heavy vendor libraries go
        // into stable cache-friendly chunks (highest priority first) and
        // application code is split per feature folder (maxSize splits any
        // oversized feature). Pure build-graph chunking: all chunks stay
        // statically imported by the entry, so module execution order and
        // runtime behaviour are unchanged — nothing loads lazily.
        codeSplitting: {
          groups: [
            {
              name: 'vendor-xlsx',
              priority: 90,
              test: (id) => id.includes('node_modules') && id.includes('xlsx'),
            },
            {
              name: 'vendor-charts',
              priority: 85,
              test: (id) =>
                id.includes('node_modules') &&
                /(recharts|recharts-scale|victory-vendor|react-smooth|d3-)/.test(id),
            },
            {
              name: 'vendor-icons',
              priority: 80,
              test: (id) => id.includes('@mui/icons-material'),
            },
            {
              name: 'vendor-mui',
              priority: 75,
              test: (id) =>
                id.includes('node_modules') &&
                (id.includes('@mui') || id.includes('@emotion')),
            },
            {
              name: 'vendor-react',
              priority: 70,
              test: (id) =>
                /[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|react-hook-form|scheduler|@tanstack|@hookform)[\\/]/.test(
                  id,
                ),
            },
            {
              name: 'vendor',
              priority: 60,
              maxSize: 450_000,
              test: (id) => id.includes('node_modules'),
            },
            {
              name: (id) => {
                const feature = /[\\/]src[\\/]features[\\/]([^\\/]+)/.exec(id)
                return feature ? `feature-${feature[1]}` : null
              },
              priority: 10,
              maxSize: 450_000,
              test: /[\\/]src[\\/]features[\\/]/,
              includeDependenciesRecursively: false,
            },
          ],
        },
      },
    },
  },
})
