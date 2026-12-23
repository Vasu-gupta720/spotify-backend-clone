import { Clock, Copy, ExternalLink, Heart, Music, Pause, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatRelativeDate, getArtworkGradient } from '../utils/format';

export default function TrackTable({ tracks, queueContext }) {
  const { currentTrack, isPlaying, playTrack, likedIds, toggleLike, pushToast } = useApp();

  const handleCopy = (e, url) => {
    e.stopPropagation();
    navigator.clipboard
      ?.writeText(url)
      .then(() => pushToast('ImageKit audio URL copied!', 'success'))
      .catch(() => pushToast('Could not copy URL', 'error'));
  };

  return (
    <table className="track-table">
      <thead>
        <tr>
          <th style={{ textAlign: 'center' }}>#</th>
          <th>Title</th>
          <th className="hide-mobile">Added</th>
          <th style={{ textAlign: 'right' }}>
            <Clock size={14} style={{ verticalAlign: 'middle' }} />
          </th>
        </tr>
      </thead>
      <tbody>
        {tracks.map((track, idx) => {
          const active = currentTrack?.id === track.id;
          const liked = likedIds.includes(track.id);
          return (
            <tr
              key={track.id}
              className={`track-row ${active ? 'playing' : ''}`}
              onClick={() => playTrack(track, queueContext || tracks)}
              style={{ cursor: 'pointer' }}
            >
              <td>
                <div className="track-index-wrap">
                  {active && isPlaying ? (
                    <div className="eq-bars track-eq">
                      <span />
                      <span />
                      <span />
                    </div>
                  ) : (
                    <span className="track-num" style={{ color: active ? 'var(--spotify-green)' : undefined }}>
                      {idx + 1}
                    </span>
                  )}
                  <span className="track-play-inline">
                    {active && isPlaying ? (
                      <Pause size={15} fill="currentColor" />
                    ) : (
                      <Play size={15} fill="currentColor" />
                    )}
                  </span>
                </div>
              </td>
              <td>
                <div className="track-cell-main">
                  <div
                    className="track-thumb"
                    style={{ background: getArtworkGradient(track.title || track.id) }}
                  >
                    <Music size={17} color="#fff" />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className={`track-title ${active ? 'playing' : ''}`}>{track.title}</div>
                    <div className="track-sub">{track.artistName || 'Artist'}</div>
                  </div>
                </div>
              </td>
              <td className="hide-mobile" style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                {formatRelativeDate(track.createdAt)}
              </td>
              <td>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <button
                    className={`like-btn ${liked ? 'liked' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLike(track.id);
                    }}
                    title={liked ? 'Unlike' : 'Like'}
                  >
                    <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    className="like-btn"
                    onClick={(e) => handleCopy(e, track.uri)}
                    title="Copy ImageKit audio URL"
                  >
                    <Copy size={14} />
                  </button>
                  <a
                    href={track.uri}
                    target="_blank"
                    rel="noreferrer"
                    className="like-btn"
                    onClick={(e) => e.stopPropagation()}
                    title="Open audio stream in new tab"
                  >
                    <ExternalLink size={14} />
                  </a>
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
