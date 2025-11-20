import { useState } from 'react';
import { Heart, Store, Shield, User, LogOut, MessageCircle, Users, Package, Book, Sparkles, Newspaper, Menu, X, Baby } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export function Navigation({ currentPage, onNavigate }: NavigationProps) {
  const { user, profile, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'magazine', label: 'Magazine', icon: Newspaper },
    { id: 'advice', label: 'Consigli', icon: Heart },
    { id: 'gossip', label: 'Gossip', icon: Sparkles },
    { id: 'library', label: 'Libreria PDF', icon: Book },
    { id: 'boutique-women', label: 'FAZWOMAN', icon: Store },
    { id: 'boutique-men', label: 'FAZMAN', icon: Store },
    { id: 'fazteens', label: 'FAZTEENS', icon: Baby },
    { id: 'myshop', label: 'Il Mio Negozio', icon: Package },
    { id: 'chat', label: 'Chat', icon: MessageCircle },
    { id: 'groups', label: 'Gruppi', icon: Users },
    { id: 'emergency', label: 'Sicurezza', icon: Shield },
  ];

  const handleNavigate = (page: string) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <button
              onClick={() => handleNavigate('magazine')}
              className="text-xl md:text-2xl font-bold bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent"
            >
              FAZWOMAN
            </button>

            <div className="hidden lg:flex gap-1">
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-sm ${
                      isActive
                        ? 'bg-rose-50 text-rose-700 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user && profile && (
              <>
                <div className="text-right hidden md:block">
                  <p className="text-sm font-medium text-gray-900">
                    {profile.full_name}
                  </p>
                  <p className="text-xs text-gray-500">{profile.email}</p>
                </div>
                <button className="w-10 h-10 bg-gradient-to-br from-rose-400 to-pink-500 rounded-full flex items-center justify-center text-white">
                  <User className="w-5 h-5" />
                </button>
                <button
                  onClick={signOut}
                  className="hidden md:flex p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-gray-200 absolute w-full shadow-lg max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="px-4 py-2 space-y-1">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-rose-50 text-rose-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-base">{item.label}</span>
                </button>
              );
            })}

            {user && (
              <>
                <div className="border-t border-gray-200 my-2 pt-2">
                  <div className="px-4 py-2">
                    <p className="text-sm font-medium text-gray-900">
                      {profile?.full_name}
                    </p>
                    <p className="text-xs text-gray-500">{profile?.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    signOut();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="text-base">Esci</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
