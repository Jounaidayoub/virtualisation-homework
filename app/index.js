import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { readFileSync } from 'node:fs'

const app = new Hono()

// Hardcoded single provider (iTunes RSS feed)
const FEED = 'https://itunes.apple.com/WebObjects/MZStoreServices.woa/ws/RSS/topsongs/limit=10/json'

app.get('/api/songs', async (c) => {
  const res = await fetch(FEED)
  if (!res.ok) return c.json({ error: 'Feed failed', status: res.status }, 502)

  const data = await res.json()
  return c.json(data.feed.entry.map((entry, i) => ({
    rank: i + 1,
    title: entry['im:name'].label,
    artist: entry['im:artist'].label,
    cover: entry['im:image'].at(-1).label,
  })))
})

app.get('/', (c) => c.html(readFileSync('index.html', 'utf8')))

const port = Number(process.env.PORT) || 3000
serve({ fetch: app.fetch, port })
console.log(`Listening on http://localhost:${port}`)
