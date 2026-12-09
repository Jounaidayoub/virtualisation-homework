// Normalized song shape returned by every provider
export interface Song {
  rank: number
  title: string
  artist: string
  cover: string
  provider: string
}

// Contract every music provider must implement
export interface MusicProvider {
  id: string
  name: string
  getTopSongs(limit?: number): Promise<Song[]>
}

// --- Concrete provider implementations ---

const itunesProvider: MusicProvider = {
  id: 'itunes',
  name: 'iTunes',
  async getTopSongs(limit = 10) {
    const res = await fetch(`https://itunes.apple.com/WebObjects/MZStoreServices.woa/ws/RSS/topsongs/limit=${limit}/json`)
    if (!res.ok) throw new Error(`iTunes error: ${res.status}`)
    const data = await res.json() as {
      feed?: { entry?: Array<Record<string, any>> }
    }
    return (data.feed?.entry ?? []).map((e, i) => ({
      rank: i + 1,
      title: e['im:name'].label,
      artist: e['im:artist'].label,
      cover: e['im:image'].at(-1).label,
      provider: 'iTunes',
    }))
  },
}

const deezerProvider: MusicProvider = {
  id: 'deezer',
  name: 'Deezer',
  async getTopSongs(limit = 10) {
    const res = await fetch(`https://api.deezer.com/chart/0/tracks?limit=${limit}`)
    if (!res.ok) throw new Error(`Deezer error: ${res.status}`)
    const data = await res.json() as {
      data?: Array<{ title: string; artist: { name: string }; album: { cover_big?: string; cover_medium?: string } }>
    }
    return (data.data ?? []).map((t, i) => ({
      rank: i + 1,
      title: t.title,
      artist: t.artist.name,
      cover: t.album.cover_big || t.album.cover_medium || '',
      provider: 'Deezer',
    }))
  },
}

const audiusProvider: MusicProvider = {
  id: 'audius',
  name: 'Audius',
  async getTopSongs(limit = 10) {
    const res = await fetch(`https://discoveryprovider.audius.co/v1/tracks/trending?limit=${limit}`)
    if (!res.ok) throw new Error(`Audius error: ${res.status}`)
    const data = await res.json() as {
      data?: Array<{ title: string; user: { name: string }; artwork?: Record<string, string> }>
    }
    return (data.data ?? []).map((t, i) => ({
      rank: i + 1,
      title: t.title,
      artist: t.user.name,
      cover: t.artwork?.['480x480'] || t.artwork?.['150x150'] || '',
      provider: 'Audius',
    }))
  },
}

// Registry + Factory: maps provider IDs to their implementations
const PROVIDERS: Record<string, () => MusicProvider> = {
  itunes: () => itunesProvider,
  deezer: () => deezerProvider,
  audius: () => audiusProvider,
}

export const listProviders = () =>
  Object.values(PROVIDERS).map((create) => {
    const { id, name } = create()
    return { id, name }
  })

export const createProvider = (id: string): MusicProvider => {
  const create = PROVIDERS[id]
  if (!create) throw new Error(`Unknown provider: ${id}`)
  return create()
}
