// Última canción escuchada, desde la API pública de ListenBrainz (sin key). Se usa solo
// en el servidor: en el frontmatter de Astro (build) y en la función /api/now-playing
// (en cada visita). Las escuchas llegan importadas desde Last.fm. El preview de audio
// y la carátula de respaldo salen de iTunes (ver itunes.ts).

import { findPreview } from './itunes';

export interface RecentTrack {
  name: string;
  artist: string;
  url: string;
  image: string | null; // null → disco de respaldo
  nowPlaying: boolean;
  preview: string | null; // audio de ~30 s de iTunes; null → el botón solo anima
}

const API = 'https://api.listenbrainz.org/1/user';
const TIMEOUT_MS = 5000;
// El usuario es público (va en la URL del perfil); LISTENBRAINZ_USER permite cambiarlo.
const DEFAULT_USER = 'joanrojas';

interface Listen {
  track_metadata?: {
    track_name?: string;
    artist_name?: string;
    mbid_mapping?: { recording_mbid?: string; caa_id?: number; caa_release_mbid?: string };
  };
}

const fetchListens = async (url: string): Promise<Listen[]> => {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { payload?: { listens?: Listen[] } };
  return data.payload?.listens ?? [];
};

// Carátula del Cover Art Archive (250 px alcanza para el disco de 40 px en retina).
const coverOf = (m: NonNullable<Listen['track_metadata']>['mbid_mapping']) =>
  m?.caa_id && m.caa_release_mbid
    ? `https://coverartarchive.org/release/${m.caa_release_mbid}/${m.caa_id}-250.jpg`
    : null;

export async function getRecentTrack(): Promise<RecentTrack | null> {
  const user = encodeURIComponent(import.meta.env.LISTENBRAINZ_USER || DEFAULT_USER);
  try {
    // "Sonando ahora" solo existe si el reproductor envía escuchas en vivo; si no hay,
    // se muestra la última escucha registrada.
    const [playing, recent] = await Promise.all([
      fetchListens(`${API}/${user}/playing-now`),
      fetchListens(`${API}/${user}/listens?count=1`),
    ]);
    const nowPlaying = playing.length > 0;
    const meta = (nowPlaying ? playing[0] : recent[0])?.track_metadata;
    const name = meta?.track_name ?? '';
    const artist = meta?.artist_name ?? '';
    if (!name) return null;
    const mbid = meta?.mbid_mapping?.recording_mbid;
    const itunes = await findPreview(artist, name);
    return {
      name,
      artist,
      // Sin ficha mapeada en MusicBrainz, el enlace lleva al perfil de ListenBrainz.
      url: mbid ? `https://musicbrainz.org/recording/${mbid}` : `https://listenbrainz.org/user/${user}/`,
      image: coverOf(meta?.mbid_mapping) ?? itunes?.artwork ?? null,
      nowPlaying,
      preview: itunes?.preview ?? null,
    };
  } catch (err) {
    console.warn(`[listenbrainz] No se pudo leer la última canción: ${(err as Error).message}`);
    return null;
  }
}
