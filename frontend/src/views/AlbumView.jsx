import { Disc3, Music, Pause, Play } from 'lucide-react';
import TrackTable from '../components/TrackTable';
import { useApp } from '../context/AppContext';
import { formatRelativeDate, getArtworkGradient } from '../utils/format';

export default function AlbumView() {
  const { selectedAlbum, tracks, currentTrack, isPlaying, playTrack, navigate } = useApp();

  if (!selectedAlbum) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <Disc3 size={26} />
        </div>
        <h3>Album not found</h3>
        <p>Select an album from your sidebar or create a new one in Artist Studio.</p>
        <button className="btn btn-white" onClick={() => navigate('home')}>
          Back to Home
        </button>
      </div>
    );
  }

  const albumTracks = tracks.filter((t) => selectedAlbum.musics?.includes(t.id));
  const isPlayingAlbum =
    albumTracks.length > 0 && isPlaying && albumTracks.some((t) => t.id === currentTrack?.id);

  return (
    <div>
      <div className="detail-hero">
        <div
          className="detail-cover"
          style={{ background: getArtworkGradient(selectedAlbum.title || selectedAlbum.id) }}
        >
          <Disc3 size={84} color="#fff" strokeWidth={1.3} />
        </div>
        <div>
          <div className="detail-type">Album</div>
          <h1 className="detail-title">{selectedAlbum.title}</h1>
          <div className="detail-meta">
            <strong>{selectedAlbum.artistName || 'Artist'}</strong>
            <span>•</span>
            <span>
              {albumTracks.length} {albumTracks.length === 1 ? 'track' : 'tracks'}
            </span>
            <span>•</span>
            <span>{formatRelativeDate(selectedAlbum.createdAt)}</span>
          </div>
          <div
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: '0.72rem',
              color: 'var(--text-subdued)',
              marginTop: 8,
            }}
          >
            MongoDB ID: {selectedAlbum.id}
          </div>
        </div>
      </div>

      {albumTracks.length > 0 && (
        <div className="detail-actions">
          <button
            className="play-fab"
            style={{ width: 56, height: 56 }}
            onClick={() => playTrack(albumTracks[0], albumTracks)}
          >
            {isPlayingAlbum ? (
              <Pause size={24} fill="currentColor" />
            ) : (
              <Play size={24} fill="currentColor" style={{ marginLeft: 3 }} />
            )}
          </button>
        </div>
      )}

      {albumTracks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Music size={26} />
          </div>
          <h3>No tracks linked locally</h3>
          <p>
            This album references {selectedAlbum.musics?.length || 0} track ID(s) on the backend.
          </p>
        </div>
      ) : (
        <TrackTable tracks={albumTracks} queueContext={albumTracks} />
      )}
    </div>
  );
}
