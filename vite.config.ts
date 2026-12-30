import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Runs the /api functions during `npm run dev`
const devApi: Plugin = {
  name: 'dev-api',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const url = new URL(req.url ?? '/', 'http://localhost')
      const name = url.pathname.match(/^\/api\/(page|robots)$/)?.[1]
      if (!name) return next()
      try {
        const mod = await server.ssrLoadModule(`/api/${name}.ts`)
        const out: Response = await mod.GET(new Request(url))
        res.writeHead(out.status, { 'content-type': 'application/json' })
        res.end(await out.text())
      } catch (e) { next(e) }
    })
  },
}

export default defineConfig({ plugins: [react(), tailwindcss(), devApi] })
