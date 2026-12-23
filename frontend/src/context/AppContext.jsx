import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { checkBackendHealth } from '../api/client';

const AppContext = createContext(null);

const STORAGE_KEYS = {
  user: 'soundify_user',
  token: 'soundify_token',
  tracks: 'soundify_tracks',
  albums: 'soundify_albums',
  likes: 'soundify_likes',
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => readJson(STORAGE_KEYS.user, null));
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.token);
    } catch {
      return null;
    }
  });
  const [tracks, setTracks] = useState(() => readJson(STORAGE_KEYS.tracks, []));
  const [albums, setAlbums] = useState(() => readJson(STORAGE_KEYS.albums, []));
  const [likedIds, setLikedIds] = useState(() => readJson(STORAGE_KEYS.likes, []));

  // Navigation
  const [activeView, setActiveView] = useState('home'); // home | search | library | liked | studio | album
  const [selectedAlbumId, setSelectedAlbumId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [history, setHistory] = useState([{ view: 'home', albumId: null }]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // UI Overlays
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login'); // login | register
  const [queueOpen, setQueueOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [backendOnline, setBackendOnline] = useState(null); // null | true | false

  // Player state
  const audioRef = useRef(null);
  const [queue, setQueue] = useState([]);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState('off'); // off | all | one

  // Persist session & real uploaded catalog cache
  useEffect(() => {
    try {
      if (user) localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
      else localStorage.removeItem(STORAGE_KEYS.user);
    } catch {
      // ignore storage errors
    }
  }, [user]);

  useEffect(() => {
    try {
      if (token) localStorage.setItem(STORAGE_KEYS.token, token);
      else localStorage.removeItem(STORAGE_KEYS.token);
    } catch {
      // ignore storage errors
    }
  }, [token]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.tracks, JSON.stringify(tracks));
    } catch {
      // ignore
    }
  }, [tracks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.albums, JSON.stringify(albums));
    } catch {
      // ignore
    }
  }, [albums]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.likes, JSON.stringify(likedIds));
    } catch {
      // ignore
    }
  }, [likedIds]);

  // Backend health probe
  const refreshBackendStatus = useCallback(async () => {
    const online = await checkBackendHealth();
    setBackendOnline(online);
    return online;
  }, []);

  useEffect(() => {
    refreshBackendStatus();
    const timer = setInterval(refreshBackendStatus, 25000);
    return () => clearInterval(timer);
  }, [refreshBackendStatus]);

  // Toasts
  const pushToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  // Navigation helpers
  const navigate = useCallback(
    (view, albumId = null) => {
      setActiveView(view);
      setSelectedAlbumId(albumId);
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        const last = sliced[sliced.length - 1];
        if (last && last.view === view && last.albumId === albumId) return sliced;
        const next = [...sliced, { view, albumId }];
        setHistoryIndex(next.length - 1);
        return next;
      });
    },
    [historyIndex]
  );

  const goBack = useCallback(() => {
    if (historyIndex <= 0) return;
    const nextIdx = historyIndex - 1;
    const entry = history[nextIdx];
    setHistoryIndex(nextIdx);
    setActiveView(entry.view);
    setSelectedAlbumId(entry.albumId);
  }, [history, historyIndex]);

  const goForward = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    const entry = history[nextIdx];
    setHistoryIndex(nextIdx);
    setActiveView(entry.view);
    setSelectedAlbumId(entry.albumId);
  }, [history, historyIndex]);

  // Auth helpers
  const openAuthModal = useCallback((mode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const setSession = useCallback((nextUser, nextToken) => {
    setUser(nextUser);
    setToken(nextToken || null);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    pushToast('Signed out locally. Re-login to refresh session cookie.', 'success');
  }, [pushToast]);

  // Catalog updates from real backend responses
  const addUploadedTrack = useCallback((track) => {
    setTracks((prev) => {
      const filtered = prev.filter((t) => t.id !== track.id);
      return [track, ...filtered];
    });
  }, []);

  const addCreatedAlbum = useCallback((album) => {
    setAlbums((prev) => {
      const filtered = prev.filter((a) => a.id !== album.id);
      return [album, ...filtered];
    });
  }, []);

  const toggleLike = useCallback(
    (trackId) => {
      setLikedIds((prev) => {
        const exists = prev.includes(trackId);
        pushToast(exists ? 'Removed from Liked Songs' : 'Added to Liked Songs', 'success');
        return exists ? prev.filter((id) => id !== trackId) : [...prev, trackId];
      });
    },
    [pushToast]
  );

  // Audio playback
  const playTrack = useCallback(
    (track, list = null) => {
      if (!track || !track.uri) return;
      if (list && Array.isArray(list) && list.length > 0) {
        setQueue(list);
      } else if (queue.length === 0) {
        setQueue([track]);
      }

      if (currentTrack?.id === track.id && audioRef.current) {
        if (isPlaying) {
          audioRef.current.pause();
          setIsPlaying(false);
        } else {
          audioRef.current.play().catch((err) => {
            pushToast(`Playback error: ${err.message}`, 'error');
          });
          setIsPlaying(true);
        }
        return;
      }

      setCurrentTrack(track);
      setCurrentTime(0);
      setDuration(0);
      setIsPlaying(true);
    },
    [currentTrack, isPlaying, pushToast, queue.length]
  );

  const togglePlayPause = useCallback(() => {
    if (!currentTrack || !audioRef.current) {
      if (tracks.length > 0) playTrack(tracks[0], tracks);
      return;
    }
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch((err) => {
        pushToast(`Playback error: ${err.message}`, 'error');
      });
      setIsPlaying(true);
    }
  }, [currentTrack, isPlaying, playTrack, pushToast, tracks]);

  const handleNext = useCallback(() => {
    const activeList = queue.length > 0 ? queue : tracks;
    if (activeList.length === 0) return;

    if (shuffle && activeList.length > 1) {
      const candidates = activeList.filter((t) => t.id !== currentTrack?.id);
      const next = candidates[Math.floor(Math.random() * candidates.length)];
      setCurrentTrack(next);
      setCurrentTime(0);
      setIsPlaying(true);
      return;
    }

    const idx = activeList.findIndex((t) => t.id === currentTrack?.id);
    const nextIdx = idx + 1;
    if (nextIdx < activeList.length) {
      setCurrentTrack(activeList[nextIdx]);
      setCurrentTime(0);
      setIsPlaying(true);
    } else if (repeat === 'all') {
      setCurrentTrack(activeList[0]);
      setCurrentTime(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  }, [currentTrack, queue, repeat, shuffle, tracks]);

  const handlePrev = useCallback(() => {
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    const activeList = queue.length > 0 ? queue : tracks;
    if (activeList.length === 0) return;
    const idx = activeList.findIndex((t) => t.id === currentTrack?.id);
    const prevIdx = idx <= 0 ? activeList.length - 1 : idx - 1;
    setCurrentTrack(activeList[prevIdx]);
    setCurrentTime(0);
    setIsPlaying(true);
  }, [currentTrack, queue, tracks]);

  const seekTo = useCallback((value) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = value;
    setCurrentTime(value);
  }, []);

  const changeVolume = useCallback((value) => {
    const clamped = Math.max(0, Math.min(1, value));
    setVolume(clamped);
    setIsMuted(clamped === 0);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeat((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  }, []);

  // Sync volume with audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Load & play new track
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack?.uri) return;
    audio.src = currentTrack.uri;
    audio.load();
    if (isPlaying) {
      audio.play().catch((err) => {
        setIsPlaying(false);
        pushToast(`Could not stream audio: ${err.message}`, 'error');
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack?.id]);

  const selectedAlbum = useMemo(
    () => albums.find((a) => a.id === selectedAlbumId) || null,
    [albums, selectedAlbumId]
  );

  const likedTracks = useMemo(
    () => tracks.filter((t) => likedIds.includes(t.id)),
    [tracks, likedIds]
  );

  const value = {
    // Auth
    user,
    token,
    isArtist: user?.role === 'artist',
    setSession,
    logout,
    authModalOpen,
    authModalMode,
    setAuthModalOpen,
    openAuthModal,
    // Backend status
    backendOnline,
    refreshBackendStatus,
    // Catalog
    tracks,
    albums,
    likedIds,
    likedTracks,
    addUploadedTrack,
    addCreatedAlbum,
    toggleLike,
    // Navigation
    activeView,
    selectedAlbum,
    searchQuery,
    setSearchQuery,
    navigate,
    goBack,
    goForward,
    canGoBack: historyIndex > 0,
    canGoForward: historyIndex < history.length - 1,
    // Player
    queue,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeat,
    queueOpen,
    setQueueOpen,
    playTrack,
    togglePlayPause,
    handleNext,
    handlePrev,
    seekTo,
    changeVolume,
    toggleMute,
    setShuffle,
    cycleRepeat,
    // Toasts
    toasts,
    pushToast,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={() => {
          if (repeat === 'one' && audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(() => {});
          } else {
            handleNext();
          }
        }}
        onError={() => {
          if (currentTrack?.uri) {
            setIsPlaying(false);
            pushToast('Failed to load audio stream from ImageKit URL.', 'error');
          }
        }}
      />
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
