import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AuthPage } from './pages/AuthPage';
import { LandingPage } from './pages/LandingPage';
import { AdviceMarketplace } from './pages/AdviceMarketplace';
import { BoutiqueMarketplace } from './pages/BoutiqueMarketplace';
import { BoutiqueMarketplaceMen } from './pages/BoutiqueMarketplaceMen';
import { EmergencySettings } from './pages/EmergencySettings';
import { Chat } from './pages/Chat';
import { Groups } from './pages/Groups';
import { MyShop } from './pages/MyShop';
import { DigitalLibrary } from './pages/DigitalLibrary';
import { GossipFeed } from './pages/GossipFeed';
import { Magazine } from './pages/Magazine';
import { FazTeens } from './pages/FazTeens';
import { Navigation } from './components/Navigation';
import { EmergencyButton } from './components/EmergencyButton';

function AppContent() {
  const { user, loading, profile } = useAuth();
  const [currentPage, setCurrentPage] = useState('advice');
  const [showAuth, setShowAuth] = useState(false);

  const handleNavigate = (page: string) => {
    if (page === 'advice' && !user) {
      setShowAuth(true);
      return;
    }
    setCurrentPage(page);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-100 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-rose-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Caricamento...</p>
        </div>
      </div>
    );
  }

  if (!user && showAuth) {
    return <AuthPage />;
  }

  if (!user) {
    return <LandingPage onGetStarted={() => setShowAuth(true)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation currentPage={currentPage} onNavigate={handleNavigate} />

      {currentPage === 'magazine' && <Magazine />}
      {currentPage === 'advice' && <AdviceMarketplace />}
      {currentPage === 'gossip' && <GossipFeed />}
      {currentPage === 'library' && <DigitalLibrary />}
      {currentPage === 'boutique-women' && <BoutiqueMarketplace />}
      {currentPage === 'boutique-men' && <BoutiqueMarketplaceMen />}
      {currentPage === 'fazteens' && <FazTeens />}
      {currentPage === 'myshop' && <MyShop />}
      {currentPage === 'chat' && <Chat />}
      {currentPage === 'groups' && <Groups />}
      {currentPage === 'emergency' && <EmergencySettings />}

      <EmergencyButton />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
