import { Disc3, Music, Play, Upload } from 'lucide-react';
import { useState } from 'react';
import TrackTable from '../components/TrackTable';
import { useApp } from '../context/AppContext';
import { getArtworkGradient } from '../utils/format';

export default function LibraryView() {
  const { tracks, albums, navigate, playTrack, user, openAuthModal } = useApp();
  const [tab, setTab] = useState('tracks');

  return (
    <div>
      <div className="section-header" style={{ alignItems: 'center' }}>
        <div>
          <h1 className="hero-greeting" style={{ marginBottom: 4 }}>
            Your Library
          </h1>
          <p className="section-subtitle">
            {tracks.length} tracks • {albums.length} albums saved from backend responses
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => (user ? navigate('studio') : openAuthModal('register'))}
        >
          <Upload size={16} />
          Add music
        </button>
      </div>

      <div className="library-chips" style={{ padding: 0, marginBottom: 22 }}>
        <button
          className={`chip ${tab === 'tracks' ? 'active' : ''}`}
          onClick={() => setTab('tracks')}
        >
          Tracks ({tracks.length})
        </button>
        <button
          className={`chip ${tab === 'albums' ? 'active' : ''}`}
          onClick={() => setTab('albums')}
        >
          Albums ({albums.length})
        </button>
      </div>

      {tab === 'tracks' ? (
        tracks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Music size={26} />
            </div>
            <h3>No tracks in your library</h3>
            <p>Upload audio files via Artist Studio to build your playable catalog.</p>
            <button
              className="btn btn-white"
              onClick={() => (user ? navigate('studio') : openAuthModal('register'))}
            >
              Go to Artist Studio
            </button>
          </div>
        ) : (
          <TrackTable tracks={tracks} queueContext={tracks} />
        )
      ) : albums.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Disc3 size={26} />
          </div>
          <h3>No albums created yet</h3>
          <p>Upload at least one track, then bundle tracks into an album via POST /api/music/albums.</p>
          <button
            className="btn btn-white"
            onClick={() => (user ? navigate('studio') : openAuthModal('register'))}
          >
            Create an album
          </button>
        </div>
      ) : (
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
                <Disc3 size={56} color="#fff" strokeWidth={1.4} />
                <button
                  className="play-fab"
                  onClick={(e) => {
                    e.stopPropagation();
                    const albumTracks = tracks.filter((t) => album.musics?.includes(t.id));
                    if (albumTracks.length > 0) playTrack(albumTracks[0], albumTracks);
                    else navigate('album', album.id);
                  }}
                >
                  <Play size={20} fill="currentColor" style={{ marginLeft: 2 }} />
                </button>
              </div>
              <div className="media-card-title">{album.title}</div>
              <div className="media-card-sub">
                Album • {album.musics?.length || 0} tracks
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
