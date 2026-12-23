import { useState } from 'react';
import {
  Disc3,
  Heart,
  Home,
  Library,
  Plus,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getArtworkGradient } from '../utils/format';

export default function Sidebar() {
  const {
    activeView,
    selectedAlbum,
    navigate,
    tracks,
    albums,
    likedTracks,
    currentTrack,
    isPlaying,
    playTrack,
    isArtist,
    user,
    openAuthModal,
    backendOnline,
  } = useApp();

  const [filter, setFilter] = useState('all'); // all | tracks | albums

  const handleStudioClick = () => {
    if (!user) {
      openAuthModal('login');
      return;
    }
    navigate('studio');
  };

  return (
    <aside className="sidebar">
      {/* Brand + Main Nav */}
      <div className="sidebar-card">
        <div className="brand" onClick={() => navigate('home')}>
          <div className="brand-mark">
            <Disc3 size={20} strokeWidth={2.4} />
          </div>
          <span className="brand-name">Soundify</span>
          <span className="brand-tag">Clone</span>
        </div>

        <nav className="nav-list">
          <button
            className={`nav-btn ${activeView === 'home' ? 'active' : ''}`}
            onClick={() => navigate('home')}
          >
            <Home size={20} />
            Home
          </button>
          <button
            className={`nav-btn ${activeView === 'search' ? 'active' : ''}`}
            onClick={() => navigate('search')}
          >
            <Search size={20} />
            Search
          </button>
          <button
            className={`nav-btn ${activeView === 'studio' ? 'active' : ''}`}
            onClick={handleStudioClick}
          >
            <Upload size={20} />
            Artist Studio
          </button>
        </nav>
      </div>

      {/* Library Card */}
      <div className="sidebar-card library-card">
        <div className="library-header">
          <button
            className="library-title"
            onClick={() => navigate('library')}
            title="Open Your Library"
          >
            <Library size={20} />
            Your Library
          </button>
          <div className="library-actions">
            <button
              className="icon-btn"
              onClick={handleStudioClick}
              title={isArtist ? 'Upload music or create album' : 'Sign in as artist to upload'}
            >
              <Plus size={18} />
            </button>
          </div>
        </div>

        <div className="library-chips">
          <button
            className={`chip ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={`chip ${filter === 'tracks' ? 'active' : ''}`}
            onClick={() => setFilter('tracks')}
          >
            Tracks ({tracks.length})
          </button>
          <button
            className={`chip ${filter === 'albums' ? 'active' : ''}`}
            onClick={() => setFilter('albums')}
          >
            Albums ({albums.length})
          </button>
        </div>

        <div className="library-scroll">
          {/* Liked Songs pinned item */}
          <button
            className={`library-item ${activeView === 'liked' ? 'active' : ''}`}
            onClick={() => navigate('liked')}
          >
            <div
              className="library-thumb"
              style={{
                background: 'linear-gradient(135deg, #450af5 0%, #8e8ee5 55%, #c4efd9 100%)',
              }}
            >
              <Heart size={18} fill="#fff" color="#fff" />
            </div>
            <div className="library-meta">
              <div className="library-meta-title">Liked Songs</div>
              <div className="library-meta-sub">
                Playlist • {likedTracks.length} {likedTracks.length === 1 ? 'song' : 'songs'}
              </div>
            </div>
          </button>

          {/* Albums */}
          {(filter === 'all' || filter === 'albums') &&
            albums.map((album) => {
              const isSelected = activeView === 'album' && selectedAlbum?.id === album.id;
              return (
                <button
                  key={album.id}
                  className={`library-item ${isSelected ? 'active' : ''}`}
                  onClick={() => navigate('album', album.id)}
                >
                  <div
                    className="library-thumb"
                    style={{ background: getArtworkGradient(album.title || album.id) }}
                  >
                    <Disc3 size={20} />
                  </div>
                  <div className="library-meta">
                    <div className="library-meta-title">{album.title}</div>
                    <div className="library-meta-sub">
                      Album • {album.musics?.length || 0} tracks
                    </div>
                  </div>
                </button>
              );
            })}

          {/* Uploaded Tracks */}
          {(filter === 'all' || filter === 'tracks') &&
            tracks.map((track) => {
              const active = currentTrack?.id === track.id;
              return (
                <button
                  key={track.id}
                  className={`library-item ${active ? 'active' : ''}`}
                  onClick={() => playTrack(track, tracks)}
                >
                  <div
                    className="library-thumb"
                    style={{ background: getArtworkGradient(track.title || track.id) }}
                  >
                    {active && isPlaying ? (
                      <div className="eq-bars">
                        <span />
                        <span />
                        <span />
                      </div>
                    ) : (
                      <Sparkles size={16} />
                    )}
                  </div>
                  <div className="library-meta">
                    <div className={`library-meta-title ${active ? 'playing' : ''}`}>
                      {track.title}
                    </div>
                    <div className="library-meta-sub">
                      {track.artistName || 'Artist'} • Track
                    </div>
                  </div>
                </button>
              );
            })}

          {tracks.length === 0 && albums.length === 0 && (
            <div className="library-promo">
              <h4>Start your catalog</h4>
              <p>
                {user
                  ? isArtist
                    ? 'Upload audio tracks to ImageKit and organize them into albums.'
                    : 'Register an artist account to upload tracks and create albums.'
                  : 'Sign in as an artist to upload your first track.'}
              </p>
              <button
                className="btn btn-white btn-sm"
                onClick={() => (user ? navigate('studio') : openAuthModal('register'))}
              >
                {user ? 'Open Studio' : 'Get started'}
              </button>
            </div>
          )}
        </div>

        {/* Live Backend Status Footer */}
        <div className="sidebar-status">
          <span className="status-pill">
            <span
              className={`status-dot ${
                backendOnline === true ? 'online' : backendOnline === false ? 'offline' : ''
              }`}
            />
            {backendOnline === true
              ? 'API Connected'
              : backendOnline === false
              ? 'API Offline'
              : 'Checking API...'}
          </span>
          <span style={{ color: 'var(--text-subdued)' }}>:3000</span>
        </div>
      </div>
    </aside>
  );
}
