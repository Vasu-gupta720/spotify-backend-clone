import AuthModal from './components/AuthModal';
import PlayerBar from './components/PlayerBar';
import QueueDrawer from './components/QueueDrawer';
import Sidebar from './components/Sidebar';
import Toasts from './components/Toasts';
import Topbar from './components/Topbar';
import { AppProvider, useApp } from './context/AppContext';
import AlbumView from './views/AlbumView';
import HomeView from './views/HomeView';
import LibraryView from './views/LibraryView';
import LikedView from './views/LikedView';
import SearchView from './views/SearchView';
import StudioView from './views/StudioView';

function Shell() {
  const { activeView } = useApp();

  const ambientTone =
    activeView === 'liked'
      ? 'purple'
      : activeView === 'studio'
      ? 'blue'
      : activeView === 'album'
      ? 'pink'
      : '';

  const renderView = () => {
    switch (activeView) {
      case 'search':
        return <SearchView />;
      case 'library':
        return <LibraryView />;
      case 'liked':
        return <LikedView />;
      case 'studio':
        return <StudioView />;
      case 'album':
        return <AlbumView />;
      case 'home':
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-panel">
        <div className={`ambient-backdrop ${ambientTone}`} />
        <Topbar />
        <div className="view-scroll">{renderView()}</div>
      </main>

      <PlayerBar />
      <QueueDrawer />
      <AuthModal />
      <Toasts />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
