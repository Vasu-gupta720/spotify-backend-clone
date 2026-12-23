import { ListMusic, Music, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getArtworkGradient } from '../utils/format';

export default function QueueDrawer() {
  const { queueOpen, setQueueOpen, queue, tracks, currentTrack, isPlaying, playTrack } = useApp();

  if (!queueOpen) return null;

  const list = queue.length > 0 ? queue : tracks;

  return (
    <aside className="queue-drawer">
      <div className="queue-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
          <ListMusic size={18} color="var(--spotify-green)" />
          Queue
        </div>
        <button className="icon-btn" onClick={() => setQueueOpen(false)} aria-label="Close queue">
          <X size={17} />
        </button>
      </div>

      <div className="queue-body">
        {currentTrack && (
          <div style={{ marginBottom: 18 }}>
            <div
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--text-secondary)',
                padding: '0 8px 6px',
              }}
            >
              Now Playing
            </div>
            <div className="library-item active">
              <div
                className="library-thumb"
                style={{ background: getArtworkGradient(currentTrack.title || currentTrack.id) }}
              >
                {isPlaying ? (
                  <div className="eq-bars">
                    <span style={{ background: '#fff' }} />
                    <span style={{ background: '#fff' }} />
                    <span style={{ background: '#fff' }} />
                  </div>
                ) : (
                  <Music size={16} />
                )}
              </div>
              <div className="library-meta">
                <div className="library-meta-title playing">{currentTrack.title}</div>
                <div className="library-meta-sub">{currentTrack.artistName || 'Artist'}</div>
              </div>
            </div>
          </div>
        )}

        <div
          style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--text-secondary)',
            padding: '0 8px 6px',
          }}
        >
          Up Next ({list.length})
        </div>

        {list.length === 0 ? (
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', padding: 8 }}>
            No tracks in queue yet. Upload a track in Artist Studio to start streaming.
          </p>
        ) : (
          list.map((track) => {
            const active = currentTrack?.id === track.id;
            return (
              <button
                key={track.id}
                className={`library-item ${active ? 'active' : ''}`}
                onClick={() => playTrack(track, list)}
              >
                <div
                  className="library-thumb"
                  style={{ background: getArtworkGradient(track.title || track.id) }}
                >
                  <Music size={15} />
                </div>
                <div className="library-meta">
                  <div className={`library-meta-title ${active ? 'playing' : ''}`}>
                    {track.title}
                  </div>
                  <div className="library-meta-sub">{track.artistName || 'Artist'}</div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
