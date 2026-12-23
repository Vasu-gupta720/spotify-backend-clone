import {
  Disc3,
  Heart,
  Music,
  Pause,
  Play,
  Radio,
  Server,
  Sparkles,
  Upload,
} from 'lucide-react';
import TrackTable from '../components/TrackTable';
import { useApp } from '../context/AppContext';
import { getArtworkGradient, getGreeting } from '../utils/format';

const API_ENDPOINTS = [
  {
    method: 'POST',
    path: '/api/auth/register',
    desc: 'Create a listener or artist account and issue JWT cookie + token.',
  },
  {
    method: 'POST',
    path: '/api/auth/login',
    desc: 'Sign in with email or username and start a session.',
  },
  {
    method: 'POST',
    path: '/api/music/upload',
    desc: 'Artist-only multipart upload (field: music, max 5MB) to ImageKit.',
  },
  {
    method: 'POST',
    path: '/api/music/albums',
    desc: 'Artist-only album creator linking uploaded track ObjectIds.',
  },
];

export default function HomeView() {
  const {
    user,
    isArtist,
    tracks,
    albums,
    likedTracks,
    currentTrack,
    isPlaying,
    playTrack,
    navigate,
    openAuthModal,
    backendOnline,
  } = useApp();

  const quickItems = [
    {
      id: 'liked-shortcut',
      title: 'Liked Songs',
      gradient: 'linear-gradient(135deg, #450af5 0%, #8e8ee5 100%)',
      icon: <Heart size={22} fill="#fff" color="#fff" />,
      onClick: () => navigate('liked'),
      onPlay: () => {
        if (likedTracks.length > 0) playTrack(likedTracks[0], likedTracks);
        else navigate('liked');
      },
      isPlaying: false,
    },
    ...tracks.slice(0, 5).map((t) => ({
      id: t.id,
      title: t.title,
      gradient: getArtworkGradient(t.title || t.id),
      icon: <Music size={22} color="#fff" />,
      onClick: () => playTrack(t, tracks),
      onPlay: () => playTrack(t, tracks),
      isPlaying: currentTrack?.id === t.id && isPlaying,
    })),
  ];

  return (
    <div>
      <h1 className="hero-greeting">
        {getGreeting()}
        {user ? `, ${user.username}` : ''}
      </h1>

      {/* Quick Access Grid */}
      <div className="quick-grid">
        {quickItems.map((item) => (
          <div
            key={item.id}
            className={`quick-tile ${item.isPlaying ? 'playing' : ''}`}
            onClick={item.onClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && item.onClick()}
          >
            <div className="quick-tile-art" style={{ background: item.gradient }}>
              {item.icon}
            </div>
            <span className="quick-tile-title">{item.title}</span>
            <button
              className="play-fab sm"
              onClick={(e) => {
                e.stopPropagation();
                item.onPlay();
              }}
              aria-label={`Play ${item.title}`}
            >
              {item.isPlaying ? (
                <Pause size={16} fill="currentColor" />
              ) : (
                <Play size={16} fill="currentColor" style={{ marginLeft: 2 }} />
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Hero Banner */}
      <section className="hero-banner">
        <div className="hero-banner-content">
          <div className="hero-eyebrow">
            <Sparkles size={13} />
            Connected to ImageKit &amp; MongoDB Backend
          </div>
          <h2>
            {isArtist
              ? 'Your music studio is ready to publish.'
              : user
              ? 'Stream uploaded tracks in high fidelity.'
              : 'Upload, organize, and stream your own music.'}
          </h2>
          <p>
            {isArtist
              ? 'Drop audio files up to 5 MB to upload directly to ImageKit via POST /api/music/upload, then bundle them into real MongoDB albums.'
              : user
              ? 'You are signed in as a listener. To upload audio files or create albums, sign in with an artist account.'
              : 'Create an artist account to upload real audio tracks, build albums, and play them in the full Spotify-style audio player.'}
          </p>
          <div className="hero-cta-row">
            {user ? (
              <>
                <button className="btn btn-primary btn-lg" onClick={() => navigate('studio')}>
                  <Upload size={17} />
                  {isArtist ? 'Upload a Track' : 'Open Artist Studio'}
                </button>
                {tracks.length > 0 && (
                  <button
                    className="btn btn-outline btn-lg"
                    onClick={() => playTrack(tracks[0], tracks)}
                  >
                    <Play size={17} fill="currentColor" />
                    Play Library
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  className="btn btn-primary btn-lg"
                  onClick={() => openAuthModal('register')}
                >
                  Create Artist Account
                </button>
                <button
                  className="btn btn-outline btn-lg"
                  onClick={() => openAuthModal('login')}
                >
                  Log in
                </button>
              </>
            )}
          </div>
        </div>

        <div className="hero-visual">
          <Radio size={62} color="#fff" strokeWidth={1.6} />
        </div>
      </section>

      {/* Recently Uploaded Tracks */}
      <section className="section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Your Uploaded Tracks</h2>
            <p className="section-subtitle">
              Real tracks uploaded via POST /api/music/upload and streamed from ImageKit
            </p>
          </div>
          {tracks.length > 0 && (
            <button className="section-link" onClick={() => navigate('library')}>
              Show all
            </button>
          )}
        </div>

        {tracks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Music size={26} />
            </div>
            <h3>No uploaded tracks yet</h3>
            <p>
              Your backend currently has no list endpoint (GET /api/music), so tracks you upload
              here are saved locally with their real MongoDB IDs and ImageKit streaming URLs.
            </p>
            <button
              className="btn btn-white"
              onClick={() => (user ? navigate('studio') : openAuthModal('register'))}
            >
              <Upload size={16} />
              {user ? 'Upload your first track' : 'Sign up as Artist'}
            </button>
          </div>
        ) : (
          <TrackTable tracks={tracks.slice(0, 6)} queueContext={tracks} />
        )}
      </section>

      {/* Albums Grid */}
      {albums.length > 0 && (
        <section className="section">
          <div className="section-header">
            <div>
              <h2 className="section-title">Your Albums</h2>
              <p className="section-subtitle">Created via POST /api/music/albums</p>
            </div>
            <button className="section-link" onClick={() => navigate('library')}>
              Show all
            </button>
          </div>

          <div className="card-grid">
            {albums.map((album) => (
              <div
                key={album.id}
                className="media-card"
                onClick={() => navigate('album', album.id)}
              >
                <div
                  className="media-card-art"
                  style={{ background: getArtworkGradient(album.title || album.id) }}
                >
                  <Disc3 size={56} color="rgba(255,255,255,0.9)" strokeWidth={1.4} />
                  <button
                    className="play-fab"
                    onClick={(e) => {
                      e.stopPropagation();
                      const albumTracks = tracks.filter((t) => album.musics?.includes(t.id));
                      if (albumTracks.length > 0) playTrack(albumTracks[0], albumTracks);
                      else navigate('album', album.id);
                    }}
                    aria-label={`Play ${album.title}`}
                  >
                    <Play size={20} fill="currentColor" style={{ marginLeft: 2 }} />
                  </button>
                </div>
                <div className="media-card-title">{album.title}</div>
                <div className="media-card-sub">
                  Album • {album.musics?.length || 0}{' '}
                  {album.musics?.length === 1 ? 'track' : 'tracks'}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Backend Integration Overview */}
      <section className="section">
        <div className="section-header">
          <div>
            <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Server size={20} color="var(--spotify-green)" />
              Connected Backend Endpoints
            </h2>
            <p className="section-subtitle">
              Proxied via Vite (/api → localhost:3000) • Status:{' '}
              <strong style={{ color: backendOnline ? 'var(--spotify-green)' : 'var(--danger)' }}>
                {backendOnline === true
                  ? 'Online'
                  : backendOnline === false
                  ? 'Offline (start backend on port 3000)'
                  : 'Checking...'}
              </strong>
            </p>
          </div>
        </div>

        <div className="api-grid">
          {API_ENDPOINTS.map((ep) => (
            <div key={ep.path} className="api-card">
              <div>
                <span className="api-method">{ep.method}</span>
                <span className="api-path">{ep.path}</span>
              </div>
              <p className="api-desc">{ep.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
