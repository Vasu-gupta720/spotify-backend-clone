import { Disc3, Flame, Headphones, Mic2, Music, Play, Radio, Sparkles, Upload } from 'lucide-react';
import TrackTable from '../components/TrackTable';
import { useApp } from '../context/AppContext';
import { getArtworkGradient } from '../utils/format';

const BROWSE_MOODS = [
  { title: 'Artist Uploads', sub: 'Stream real tracks', color: '#1db954', icon: Upload },
  { title: 'Albums', sub: 'Curated collections', color: '#e1118c', icon: Disc3 },
  { title: 'Late Night', sub: 'Ambient & chill', color: '#1e3264', icon: Headphones },
  { title: 'High Energy', sub: 'Beats & cinema', color: '#e8115b', icon: Flame },
  { title: 'Live Studio', sub: 'Fresh masters', color: '#8d67ab', icon: Mic2 },
  { title: 'Discover', sub: 'Your library', color: '#ff6437', icon: Radio },
  { title: 'Favorites', sub: 'Liked songs', color: '#450af5', icon: Sparkles },
  { title: 'Originals', sub: 'Direct from ImageKit', color: '#006450', icon: Music },
];

export default function SearchView() {
  const { searchQuery, setSearchQuery, tracks, albums, navigate, playTrack } = useApp();

  const q = searchQuery.trim().toLowerCase();
  const matchedTracks = q
    ? tracks.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.artistName || '').toLowerCase().includes(q)
      )
    : [];
  const matchedAlbums = q
    ? albums.filter((a) => a.title.toLowerCase().includes(q))
    : [];

  return (
    <div>
      {q ? (
        <>
          <h1 className="hero-greeting">Results for “{searchQuery}”</h1>

          {matchedTracks.length === 0 && matchedAlbums.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Music size={26} />
              </div>
              <h3>No matches found</h3>
              <p>Try a different track or album title, or upload a new song in Artist Studio.</p>
              <button className="btn btn-outline" onClick={() => setSearchQuery('')}>
                Clear search
              </button>
            </div>
          ) : (
            <>
              {matchedTracks.length > 0 && (
                <section className="section">
                  <div className="section-header">
                    <h2 className="section-title">Songs</h2>
                  </div>
                  <TrackTable tracks={matchedTracks} queueContext={matchedTracks} />
                </section>
              )}

              {matchedAlbums.length > 0 && (
                <section className="section">
                  <div className="section-header">
                    <h2 className="section-title">Albums</h2>
                  </div>
                  <div className="card-grid">
                    {matchedAlbums.map((album) => (
                      <div
                        key={album.id}
                        className="media-card"
                        onClick={() => navigate('album', album.id)}
                      >
                        <div
                          className="media-card-art"
                          style={{ background: getArtworkGradient(album.title || album.id) }}
                        >
                          <Disc3 size={54} color="#fff" strokeWidth={1.4} />
                          <button
                            className="play-fab"
                            onClick={(e) => {
                              e.stopPropagation();
                              const list = tracks.filter((t) => album.musics?.includes(t.id));
                              if (list.length > 0) playTrack(list[0], list);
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
                </section>
              )}
            </>
          )}
        </>
      ) : (
        <>
          <h1 className="hero-greeting">Browse all</h1>
          <div className="mood-grid">
            {BROWSE_MOODS.map((mood) => {
              const Icon = mood.icon;
              return (
                <button
                  key={mood.title}
                  className="mood-card"
                  style={{ background: mood.color }}
                  onClick={() => {
                    if (mood.title === 'Favorites') navigate('liked');
                    else if (mood.title === 'Albums') navigate('library');
                    else if (mood.title === 'Artist Uploads' || mood.title === 'Live Studio')
                      navigate('studio');
                    else navigate('library');
                  }}
                >
                  <div className="mood-card-title">{mood.title}</div>
                  <div className="mood-card-sub">{mood.sub}</div>
                  <Icon size={66} className="mood-card-icon" color="#fff" />
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
