import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getInitials } from '../utils/format';

export default function Topbar() {
  const {
    activeView,
    searchQuery,
    setSearchQuery,
    navigate,
    goBack,
    goForward,
    canGoBack,
    canGoForward,
    user,
    isArtist,
    logout,
    openAuthModal,
  } = useApp();

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    if (activeView !== 'search' && e.target.value.trim().length > 0) {
      navigate('search');
    }
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="history-btn"
          onClick={goBack}
          disabled={!canGoBack}
          title="Go back"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          className="history-btn"
          onClick={goForward}
          disabled={!canGoForward}
          title="Go forward"
        >
          <ChevronRight size={18} />
        </button>

        <div className="search-input-wrap">
          <Search size={17} />
          <input
            type="text"
            className="search-input"
            placeholder="Search uploaded tracks or albums..."
            value={searchQuery}
            onChange={handleSearchChange}
            onFocus={() => {
              if (activeView !== 'search') navigate('search');
            }}
          />
          {searchQuery && (
            <button
              className="search-clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      <div className="topbar-right">
        {user ? (
          <>
            {isArtist && (
              <button
                className="btn btn-outline btn-sm"
                onClick={() => navigate('studio')}
              >
                <Upload size={14} />
                Upload
              </button>
            )}
            <div className="user-pill" title={`${user.username} (${user.email || user.role})`}>
              <div className="user-avatar">{getInitials(user.username)}</div>
              <span className="user-pill-name">{user.username}</span>
              <span className={`role-badge ${user.role}`}>{user.role}</span>
            </div>
            <button
              className="icon-btn"
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={17} />
            </button>
          </>
        ) : (
          <>
            <button
              className="btn btn-ghost"
              onClick={() => openAuthModal('register')}
            >
              Sign up
            </button>
            <button
              className="btn btn-white"
              onClick={() => openAuthModal('login')}
            >
              Log in
            </button>
          </>
        )}
      </div>
    </header>
  );
}
