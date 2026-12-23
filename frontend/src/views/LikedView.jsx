import { Heart, Pause, Play } from 'lucide-react';
import TrackTable from '../components/TrackTable';
import { useApp } from '../context/AppContext';

export default function LikedView() {
  const { likedTracks, currentTrack, isPlaying, playTrack, navigate } = useApp();

  const isPlayingLiked =
    likedTracks.length > 0 && isPlaying && likedTracks.some((t) => t.id === currentTrack?.id);

  return (
    <div>
      <div className="detail-hero">
        <div
          className="detail-cover"
          style={{
            background: 'linear-gradient(135deg, #450af5 0%, #8e8ee5 55%, #c4efd9 100%)',
          }}
        >
          <Heart size={76} fill="#fff" color="#fff" />
        </div>
        <div>
          <div className="detail-type">Playlist</div>
          <h1 className="detail-title">Liked Songs</h1>
          <div className="detail-meta">
            <strong>{likedTracks.length}</strong>{' '}
            {likedTracks.length === 1 ? 'song' : 'songs'} • Saved locally in this browser
          </div>
        </div>
      </div>

      {likedTracks.length > 0 && (
        <div className="detail-actions">
          <button
            className="play-fab"
            style={{ width: 56, height: 56 }}
            onClick={() => playTrack(likedTracks[0], likedTracks)}
            aria-label="Play Liked Songs"
          >
            {isPlayingLiked ? (
              <Pause size={24} fill="currentColor" />
            ) : (
              <Play size={24} fill="currentColor" style={{ marginLeft: 3 }} />
            )}
          </button>
        </div>
      )}

      {likedTracks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Heart size={26} />
          </div>
          <h3>Songs you like will appear here</h3>
          <p>Tap the heart icon on any uploaded track or in the bottom player bar.</p>
          <button className="btn btn-white" onClick={() => navigate('library')}>
            Find songs
          </button>
        </div>
      ) : (
        <TrackTable tracks={likedTracks} queueContext={likedTracks} />
      )}
    </div>
  );
}
