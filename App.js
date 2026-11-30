
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

import {
  useAudioPlayer,
  useAudioPlayerStatus,
  setAudioModeAsync,
} from 'expo-audio';

import {
  getTrendingTracks,
  searchTracks,
  getArtwork,
  getArtistName,
  getStreamUrl,
} from './src/services/audius';

export default function App() {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentTrack, setCurrentTrack] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const duration = status.duration || 0;
const currentTime = status.currentTime || 0;

const progressPercent =
  duration > 0 ? (currentTime / duration) * 100 : 0;

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'doNotMix',
    }).catch(console.error);
  }, []);

  useEffect(() => {
    async function loadMusic() {
      try {
        setLoading(true);
        setError('');

        const data = await getTrendingTracks(20);
        setTracks(data);
      } catch (err) {
        console.error(err);
        setError('No se pudo cargar la música.');
      } finally {
        setLoading(false);
      }
    }

    loadMusic();
  }, []);
async function handleSearch() {
  if (!searchQuery.trim()) {
    setTracks(await getTrendingTracks(20));
    return;
  }

  try {
    setSearching(true);
    setError('');

    const results = await searchTracks(searchQuery, 30);

const uniqueTracks = results.filter((track, index, self) => {
  const currentName = `${track.title?.trim().toLowerCase()}-${getArtistName(track).trim().toLowerCase()}`;

  return index === self.findIndex((item) => {
    const itemName = `${item.title?.trim().toLowerCase()}-${getArtistName(item).trim().toLowerCase()}`;

    return currentName === itemName;
  });
});

setTracks(uniqueTracks);
  } catch (err) {
    console.error('Error buscando:', err);
    setError('No se pudieron buscar canciones.');
  } finally {
    setSearching(false);
  }
}
  function playTrack(track) {
    try {
      if (currentTrack?.id === track.id) {
        if (status.playing) {
          player.pause();
        } else {
          player.play();
        }
        return;
      }

      setCurrentTrack(track);
      player.replace(getStreamUrl(track.id));
      player.play();
    } catch (err) {
      console.error('Error al reproducir:', err);
      setError('No se pudo reproducir esta canción.');
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>
              Ayala<Text style={styles.green}>Music</Text>
            </Text>
            <Text style={styles.subtitle}>Tu música, tu espacio.</Text>
          </View>

          <View style={styles.avatar}>
            <Text style={styles.avatarText}>A</Text>
          </View>
        </View>
<View style={styles.searchBox}>
  <Text style={styles.searchIcon}>⌕</Text>

  <TextInput
    style={styles.searchInput}
    placeholder="¿Qué quieres escuchar?"
    placeholderTextColor="#777"
    value={searchQuery}
    onChangeText={setSearchQuery}
  />
  <TouchableOpacity onPress={handleSearch}>
  <Text style={styles.searchIcon}>⌕</Text>
</TouchableOpacity>
</View>
        <Text style={styles.sectionTitle}>Tendencias</Text>
        <Text style={styles.description}>
          Música popular en Audius
        </Text>

        {loading && (
          <ActivityIndicator
            size="large"
            color="#1ED760"
            style={{ marginTop: 40 }}
          />
        )}

        {!!error && (
          <Text style={styles.error}>{error}</Text>
        )}

        {!loading && tracks.map((track) => {
          const artwork = getArtwork(track);
          const isCurrent = currentTrack?.id === track.id;

          return (
            <View key={track.id} style={styles.track}>
              {artwork ? (
                <Image
                  source={{ uri: artwork }}
                  style={styles.cover}
                />
              ) : (
                <View style={styles.coverPlaceholder}>
                  <Text style={styles.musicIcon}>♫</Text>
                </View>
              )}

              <View style={styles.trackInfo}>
                <Text
                  style={[
                    styles.trackTitle,
                    isCurrent && styles.green,
                  ]}
                  numberOfLines={1}
                >
                  {track.title || 'Canción sin título'}
                </Text>

                <Text style={styles.artist} numberOfLines={1}>
                  {getArtistName(track)}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.playButton}
                onPress={() => playTrack(track)}
              >
                <Text style={styles.playIcon}>
                  {isCurrent && status.playing ? 'Ⅱ' : '▶'}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </ScrollView>

      {currentTrack && (
        <View style={styles.miniPlayer}>
          {getArtwork(currentTrack) ? (
            <Image
              source={{ uri: getArtwork(currentTrack) }}
              style={styles.miniCover}
            />
          ) : (
            <View style={styles.miniCover} />
          )}

          <View style={styles.miniInfo}>
  <Text style={styles.miniTitle} numberOfLines={1}>
    {currentTrack.title}
  </Text>

  <Text style={styles.miniArtist} numberOfLines={1}>
    {getArtistName(currentTrack)}
  </Text>

  <View style={styles.progressBackground}>
    <View
      style={[
        styles.progressFill,
        { width: `${progressPercent}%` },
      ]}
    />
  </View>

  <View style={styles.timeRow}>
    <Text style={styles.timeText}>
      {formatTime(currentTime)}
    </Text>

    <Text style={styles.timeText}>
      {formatTime(duration)}
    </Text>
  </View>
</View>

          <TouchableOpacity
            onPress={() => {
              if (status.playing) {
                player.pause();
              } else {
                player.play();
              }
            }}
            style={styles.miniButton}
          >
            <Text style={styles.playIcon}>
              {status.playing ? 'Ⅱ' : '▶'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.bottomBar}>
        <Text style={styles.activeTab}>⌂ Inicio</Text>
        <Text style={styles.tab}>⌕ Buscar</Text>
        <Text style={styles.tab}>♫ Biblioteca</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  searchIcon: {
  color: '#1ED760',
  fontSize: 26,
  paddingLeft: 10,
},
    searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#252525',
    marginHorizontal: 20,
    marginBottom: 25,
    paddingHorizontal: 15,
    borderRadius: 12,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
    paddingVertical: 12,
  },
  container: {
    flex: 1,
    backgroundColor: '#101010',
    paddingTop: 55,
  },
  header: {
    paddingHorizontal: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  logo: {
    color: '#fff',
    fontSize: 27,
    fontWeight: 'bold',
  },
  green: {
    color: '#1ED760',
  },
  subtitle: {
    color: '#999',
    marginTop: 4,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: '#1ED760',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#101010',
    fontSize: 20,
    fontWeight: 'bold',
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 23,
    fontWeight: 'bold',
    marginHorizontal: 22,
  },
  description: {
    color: '#999',
    marginHorizontal: 22,
    marginTop: 7,
    marginBottom: 20,
  },
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 15,
  },
  cover: {
    width: 58,
    height: 58,
    borderRadius: 9,
    backgroundColor: '#252525',
  },
  coverPlaceholder: {
    width: 58,
    height: 58,
    borderRadius: 9,
    backgroundColor: '#252525',
    justifyContent: 'center',
    alignItems: 'center',
  },
  musicIcon: {
    color: '#1ED760',
    fontSize: 30,
  },
  trackInfo: {
    flex: 1,
    marginLeft: 13,
  },
  trackTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  artist: {
    color: '#999',
    fontSize: 13,
    marginTop: 5,
  },
  playButton: {
    width: 38,
    height: 38,
    borderRadius: 20,
    backgroundColor: '#1ED760',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playIcon: {
    color: '#101010',
    fontSize: 17,
    fontWeight: 'bold',
  },
  error: {
    color: '#ff7777',
    textAlign: 'center',
    margin: 25,
  },
  miniPlayer: {
    backgroundColor: '#252525',
    marginHorizontal: 10,
    marginBottom: 8,
    borderRadius: 12,
    padding: 9,
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniCover: {
    width: 43,
    height: 43,
    borderRadius: 7,
    backgroundColor: '#444',
  },
  miniInfo: {
    flex: 1,
    marginLeft: 12,
  },
  miniTitle: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  miniArtist: {
  color: '#aaa',
  fontSize: 11,
  marginTop: 4,
},

progressBackground: {
  height: 4,
  width: '100%',
  backgroundColor: '#555555',
  borderRadius: 5,
  marginTop: 9,
  overflow: 'hidden',
},

progressFill: {
  height: 4,
  backgroundColor: '#1ED760',
  borderRadius: 5,
  minWidth: 2,
},

timeRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginTop: 5,
},

timeText: {
  color: '#FFFFFF',
  fontSize: 11,
},

miniButton: {
  padding: 12,
},
  bottomBar: {
    backgroundColor: '#181818',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 17,
  },
  activeTab: {
    color: '#1ED760',
    fontWeight: 'bold',
  },
  tab: {
    color: '#999',
  },
});
