import {
  Heart,
  ListMusic,
  Music,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatTime, getArtworkGradient } from '../utils/format';

export default function PlayerBar() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeat,
    likedIds,
    queueOpen,
    setQueueOpen,
    togglePlayPause,
    handleNext,
    handlePrev,
    seekTo,
    changeVolume,
    toggleMute,
    setShuffle,
    cycleRepeat,
    toggleLike,
  } = useApp();

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const effectiveVolume = isMuted ? 0 : volume;
  const isLiked = currentTrack ? likedIds.includes(currentTrack.id) : false;

  return (
    <footer className="player-bar">
      {/* Left: Now Playing */}
      <div className="player-now">
        <div
          className="player-art"
          style={
            currentTrack
              ? { background: getArtworkGradient(currentTrack.title || currentTrack.id), color: '#fff' }
              : undefined
          }
        >
          {currentTrack && isPlaying ? (
            <div className="eq-bars">
              <span style={{ background: '#fff' }} />
              <span style={{ background: '#fff' }} />
              <span style={{ background: '#fff' }} />
            </div>
          ) : (
            <Music size={22} />
          )}
        </div>

        <div className="player-track-info">
          <div className="player-track-title">
            {currentTrack ? currentTrack.title : 'Nothing playing'}
          </div>
          <div className="player-track-artist">
            {currentTrack
              ? currentTrack.artistName || 'Uploaded Artist'
              : 'Upload or pick a track to play'}
          </div>
        </div>

        {currentTrack && (
          <button
            className={`like-btn ${isLiked ? 'liked' : ''}`}
            onClick={() => toggleLike(currentTrack.id)}
            aria-label={isLiked ? 'Unlike track' : 'Like track'}
            title={isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
          >
            <Heart size={17} fill={isLiked ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      {/* Center: Playback controls + Scrub bar */}
      <div className="player-center">
        <div className="player-controls">
          <button
            className={`ctrl-btn ${shuffle ? 'active' : ''}`}
            onClick={() => setShuffle((s) => !s)}
            title="Toggle shuffle"
          >
            <Shuffle size={16} />
          </button>
          <button
            className="ctrl-btn"
            onClick={handlePrev}
            disabled={!currentTrack}
            title="Previous track"
          >
            <SkipBack size={18} fill="currentColor" />
          </button>
          <button
            className="ctrl-play"
            onClick={togglePlayPause}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause size={18} fill="currentColor" />
            ) : (
              <Play size={18} fill="currentColor" style={{ marginLeft: 2 }} />
            )}
          </button>
          <button
            className="ctrl-btn"
            onClick={handleNext}
            disabled={!currentTrack}
            title="Next track"
          >
            <SkipForward size={18} fill="currentColor" />
          </button>
          <button
            className={`ctrl-btn ${repeat !== 'off' ? 'active' : ''}`}
            onClick={cycleRepeat}
            title={`Repeat: ${repeat}`}
          >
            {repeat === 'one' ? <Repeat1 size={16} /> : <Repeat size={16} />}
          </button>
        </div>

        <div className="player-progress">
          <span className="player-time">{formatTime(currentTime)}</span>
          <div className="slider-wrap">
            <div className="slider-track">
              <div className="slider-fill" style={{ width: `${progressPct}%` }} />
            </div>
            <input
              type="range"
              className="slider-input"
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(currentTime, duration || 0)}
              onChange={(e) => seekTo(Number(e.target.value))}
              disabled={!currentTrack || duration === 0}
              aria-label="Seek track position"
            />
          </div>
          <span className="player-time">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right: Queue & Volume */}
      <div className="player-right">
        <button
          className={`ctrl-btn ${queueOpen ? 'active' : ''}`}
          onClick={() => setQueueOpen((q) => !q)}
          title="Play queue"
        >
          <ListMusic size={18} />
        </button>

        <button
          className="ctrl-btn"
          onClick={toggleMute}
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>

        <div className="slider-wrap volume-wrap">
          <div className="slider-track">
            <div className="slider-fill" style={{ width: `${effectiveVolume * 100}%` }} />
          </div>
          <input
            type="range"
            className="slider-input"
            min={0}
            max={1}
            step={0.01}
            value={effectiveVolume}
            onChange={(e) => changeVolume(Number(e.target.value))}
            aria-label="Volume"
          />
        </div>
      </div>
    </footer>
  );
}
