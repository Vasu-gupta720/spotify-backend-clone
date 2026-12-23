import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Disc3,
  Loader2,
  Mic2,
  Music,
  Play,
  UploadCloud,
} from 'lucide-react';
import { createAlbum, uploadMusic } from '../api/client';
import { useApp } from '../context/AppContext';
import {
  formatFileSize,
  getArtworkGradient,
  MAX_FILE_SIZE_BYTES,
} from '../utils/format';

export default function StudioView() {
  const {
    user,
    token,
    isArtist,
    tracks,
    openAuthModal,
    addUploadedTrack,
    addCreatedAlbum,
    playTrack,
    navigate,
    pushToast,
  } = useApp();

  // Upload track form
  const fileInputRef = useRef(null);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [lastUploaded, setLastUploaded] = useState(null);

  // Create album form
  const [albumTitle, setAlbumTitle] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [creatingAlbum, setCreatingAlbum] = useState(false);
  const [albumError, setAlbumError] = useState('');
  const [lastAlbum, setLastAlbum] = useState(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFilePick = (picked) => {
    setUploadError('');
    setLastUploaded(null);
    if (!picked) return;

    if (picked.size > MAX_FILE_SIZE_BYTES) {
      setFile(null);
      setUploadError(
        `File is ${formatFileSize(picked.size)}. Backend Multer limit is 5.00 MB.`
      );
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));

    if (!title.trim()) {
      const cleanName = picked.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
      setTitle(cleanName);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setUploadError('');
    setLastUploaded(null);

    if (!user) return openAuthModal('login');
    if (!isArtist) {
      return setUploadError('Only artist accounts can upload music. Please sign in as an artist.');
    }
    if (!title.trim()) return setUploadError('Track title is required.');
    if (!file) return setUploadError('Select an audio file (MP3, WAV, M4A, etc.).');

    setUploading(true);
    try {
      const res = await uploadMusic({ title, file, token });
      const newTrack = {
        ...res.music,
        artistName: user.username,
        createdAt: new Date().toISOString(),
      };
      addUploadedTrack(newTrack);
      setLastUploaded(newTrack);
      setSelectedIds((prev) => (prev.includes(newTrack.id) ? prev : [...prev, newTrack.id]));
      setTitle('');
      setFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl('');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
      pushToast(`Uploaded "${newTrack.title}" to ImageKit!`, 'success');
    } catch (err) {
      setUploadError(err.message || 'Upload failed.');
      pushToast(err.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const toggleTrackSelection = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAlbumSubmit = async (e) => {
    e.preventDefault();
    setAlbumError('');
    setLastAlbum(null);

    if (!user) return openAuthModal('login');
    if (!isArtist) {
      return setAlbumError('Only artist accounts can create albums.');
    }
    if (!albumTitle.trim()) return setAlbumError('Album title is required.');

    setCreatingAlbum(true);
    try {
      const res = await createAlbum({ title: albumTitle, musics: selectedIds });
      const newAlbum = {
        ...res.album,
        artistName: user.username,
        createdAt: new Date().toISOString(),
      };
      addCreatedAlbum(newAlbum);
      setLastAlbum(newAlbum);
      setAlbumTitle('');
      setSelectedIds([]);
      pushToast(`Created album "${newAlbum.title}"!`, 'success');
    } catch (err) {
      setAlbumError(
        err.status === 401
          ? `${err.message}. Tip: /api/music/albums reads the session cookie only—try logging in again if the cookie expired.`
          : err.message || 'Failed to create album.'
      );
      pushToast(err.message || 'Album creation failed', 'error');
    } finally {
      setCreatingAlbum(false);
    }
  };

  return (
    <div>
      <div className="section-header" style={{ alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 className="hero-greeting" style={{ marginBottom: 4 }}>
            Artist Studio
          </h1>
          <p className="section-subtitle">
            Publish audio directly to ImageKit and create real MongoDB albums
          </p>
        </div>
        {user && (
          <span className={`role-badge ${user.role}`} style={{ fontSize: '0.74rem', padding: '5px 12px' }}>
            <Mic2 size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            {user.role} account
          </span>
        )}
      </div>

      {!user && (
        <div className="alert alert-warning">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>Sign in required.</strong> Upload and album routes are protected with JWT
            authentication and require an <code>artist</code> account.{' '}
            <button
              style={{ color: '#fff', textDecoration: 'underline', fontWeight: 700 }}
              onClick={() => openAuthModal('register')}
            >
              Create an artist account
            </button>{' '}
            or{' '}
            <button
              style={{ color: '#fff', textDecoration: 'underline', fontWeight: 700 }}
              onClick={() => openAuthModal('login')}
            >
              log in
            </button>
            .
          </div>
        </div>
      )}

      {user && !isArtist && (
        <div className="alert alert-warning">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            You are signed in as <strong>{user.username}</strong> with role{' '}
            <code>user</code>. Your backend restricts <code>POST /api/music/upload</code> and{' '}
            <code>POST /api/music/albums</code> to <code>artist</code> accounts.{' '}
            <button
              style={{ color: '#fff', textDecoration: 'underline', fontWeight: 700 }}
              onClick={() => openAuthModal('register')}
            >
              Register an artist account
            </button>
          </div>
        </div>
      )}

      <div className="studio-grid">
        {/* Upload Music Card */}
        <section className="panel-card">
          <h3>Upload Track</h3>
          <p className="panel-desc">
            Sends <code>multipart/form-data</code> (field: <code>music</code>, max 5 MB) to{' '}
            <code>POST /api/music/upload</code>.
          </p>

          {uploadError && (
            <div className="alert alert-error">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{uploadError}</span>
            </div>
          )}

          {lastUploaded && (
            <div className="alert alert-success" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle2 size={18} />
                <div>
                  <strong>{lastUploaded.title}</strong> uploaded to ImageKit!
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => playTrack(lastUploaded, tracks)}
              >
                <Play size={13} fill="currentColor" />
                Play
              </button>
            </div>
          )}

          <form onSubmit={handleUploadSubmit}>
            <div className="form-field">
              <label className="form-label" htmlFor="track-title">
                Track title
              </label>
              <input
                id="track-title"
                className="input"
                type="text"
                placeholder="e.g. Midnight Horizon"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">
                Audio file
                <span className="form-hint">Max 5.00 MB (Multer limit)</span>
              </label>

              <div
                className={`dropzone ${dragOver ? 'dragover' : ''} ${
                  uploadError.includes('5.00 MB') ? 'error' : ''
                }`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  const dropped = e.dataTransfer.files?.[0];
                  if (dropped) handleFilePick(dropped);
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  hidden
                  onChange={(e) => handleFilePick(e.target.files?.[0])}
                />
                <div className="dropzone-icon">
                  <UploadCloud size={22} />
                </div>
                {file ? (
                  <>
                    <div className="dropzone-title">{file.name}</div>
                    <div className="dropzone-sub">
                      {formatFileSize(file.size)} • Click to replace
                    </div>
                  </>
                ) : (
                  <>
                    <div className="dropzone-title">Drag &amp; drop an audio file</div>
                    <div className="dropzone-sub">MP3, WAV, M4A, OGG — up to 5 MB</div>
                  </>
                )}
              </div>

              {previewUrl && (
                <audio
                  controls
                  src={previewUrl}
                  style={{ width: '100%', marginTop: 12, height: 36 }}
                />
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={uploading || !user || !isArtist}
            >
              {uploading ? (
                <>
                  <Loader2 size={17} className="spin" />
                  Uploading to ImageKit...
                </>
              ) : (
                <>
                  <UploadCloud size={17} />
                  Publish Track
                </>
              )}
            </button>
          </form>
        </section>

        {/* Create Album Card */}
        <section className="panel-card">
          <h3>Create Album</h3>
          <p className="panel-desc">
            Bundles uploaded tracks into a MongoDB album via{' '}
            <code>POST /api/music/albums</code> (cookie auth).
          </p>

          {albumError && (
            <div className="alert alert-error">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{albumError}</span>
            </div>
          )}

          {lastAlbum && (
            <div className="alert alert-success" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle2 size={18} />
                <div>
                  Album <strong>{lastAlbum.title}</strong> created!
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => navigate('album', lastAlbum.id)}
              >
                Open
              </button>
            </div>
          )}

          <form onSubmit={handleAlbumSubmit}>
            <div className="form-field">
              <label className="form-label" htmlFor="album-title">
                Album title
              </label>
              <input
                id="album-title"
                className="input"
                type="text"
                placeholder="e.g. Electric Dusk EP"
                value={albumTitle}
                onChange={(e) => setAlbumTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">
                Select tracks
                <span className="form-hint">{selectedIds.length} selected</span>
              </label>

              {tracks.length === 0 ? (
                <div
                  style={{
                    border: '1px dashed var(--border-strong)',
                    borderRadius: 'var(--radius-md)',
                    padding: '24px 14px',
                    textAlign: 'center',
                    color: 'var(--text-secondary)',
                    fontSize: '0.84rem',
                  }}
                >
                  <Music size={22} style={{ marginBottom: 6, opacity: 0.6 }} />
                  <div>Upload tracks first to include them in this album.</div>
                </div>
              ) : (
                <div className="track-picker">
                  {tracks.map((track) => {
                    const selected = selectedIds.includes(track.id);
                    return (
                      <div
                        key={track.id}
                        className={`track-picker-item ${selected ? 'selected' : ''}`}
                        onClick={() => toggleTrackSelection(track.id)}
                      >
                        <div className="track-picker-check">
                          {selected && <Check size={13} strokeWidth={3} />}
                        </div>
                        <div
                          className="track-thumb"
                          style={{
                            width: 34,
                            height: 34,
                            background: getArtworkGradient(track.title || track.id),
                          }}
                        >
                          <Music size={14} color="#fff" />
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div className="library-meta-title">{track.title}</div>
                          <div
                            className="library-meta-sub"
                            style={{ fontFamily: 'ui-monospace, monospace', fontSize: '0.7rem' }}
                          >
                            {track.id}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-white btn-lg"
              style={{ width: '100%' }}
              disabled={creatingAlbum || !user || !isArtist}
            >
              {creatingAlbum ? (
                <>
                  <Loader2 size={17} className="spin" />
                  Creating album...
                </>
              ) : (
                <>
                  <Disc3 size={17} />
                  Create Album
                </>
              )}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
