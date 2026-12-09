import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { readFileSync } from 'node:fs'
import { createProvider, listProviders } from './providers.ts'

const app = new Hono()

// Expose available providers so the UI can build filter options dynamically
app.get('/api/providers', (c) => c.json(listProviders()))

// Fetch songs in parallel from all selected providers
app.get('/api/songs', async (c) => {
  const param = c.req.query('providers')
  const ids = param ? param.split(',').filter(Boolean) : listProviders().map((p) => p.id)

  const results = await Promise.allSettled(
    ids.map((id) => createProvider(id).getTopSongs(10))
  )

  const songs = results.flatMap((r) => (r.status === 'fulfilled' ? r.value : []))
  return c.json(songs)
})

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
app.get('/', (c) => c.html(html))

const port = Number(process.env.PORT) || 3000
serve({ fetch: app.fetch, port })
console.log(`Listening on http://localhost:${port}`)
