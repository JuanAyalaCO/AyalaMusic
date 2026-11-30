
const BASE_URL = 'https://api.audius.co/v1';

async function audiusRequest(endpoint) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Audius respondió con error: ${response.status}`);
  }

  const result = await response.json();
  return result.data ?? [];
}

// Obtener canciones en tendencia
export async function getTrendingTracks(limit = 20) {
  return audiusRequest(`/tracks/trending?limit=${limit}`);
}

// Buscar canciones
export async function searchTracks(query, limit = 30) {
  if (!query.trim()) return [];

  return audiusRequest(
    `/tracks/search?query=${encodeURIComponent(query.trim())}&limit=${limit}`
  );
}

// Obtener dirección de reproducción
export function getStreamUrl(trackId) {
  return `${BASE_URL}/tracks/${encodeURIComponent(trackId)}/stream`;
}

// Obtener portada
export function getArtwork(track) {
  return (
    track.artwork?.['480x480'] ||
    track.artwork?.['150x150'] ||
    track.artwork?.['1000x1000'] ||
    null
  );
}

// Obtener nombre del artista
export function getArtistName(track) {
  return track.user?.name || 'Artista desconocido';
}
