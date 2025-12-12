
import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Home, Trophy, User, MessageCircle, RectangleHorizontal } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { AuthModal } from './AuthModal';

export const Layout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const [showAuth, setShowAuth] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  const handleProfileClick = () => {
    if (isAuthenticated) {
      navigate('/profile');
    } else {
      setShowAuth(true);
    }
  };

  const handleMessengerClick = () => {
    if (isAuthenticated) {
      navigate('/messenger');
    } else {
      setShowAuth(true);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans max-w-md mx-auto shadow-2xl border-x border-gray-200 relative flex flex-col">
      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} />
      
      <div className="flex-1 overflow-y-auto pb-20 no-scrollbar">
        <Outlet />
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 w-full max-w-md bg-white border-t border-gray-200 flex justify-around py-3 px-2 text-xs font-medium text-gray-400 z-40 shadow-[0_-5px_10px_rgba(0,0,0,0.05)]">
        <button 
          onClick={() => navigate('/')}
          className={`flex flex-col items-center gap-1 transition-colors ${isActive('/') ? 'text-primary' : 'hover:text-gray-600'}`}
        >
          <Home size={24} strokeWidth={isActive('/') ? 2.5 : 2} />
          <span>{t('nav_play')}</span>
        </button>
        
        <button 
          onClick={() => navigate('/tournament')}
          className={`flex flex-col items-center gap-1 transition-colors ${isActive('/tournament') ? 'text-primary' : 'hover:text-gray-600'}`}
        >
          <Trophy size={24} strokeWidth={isActive('/tournament') ? 2.5 : 2} />
          <span>{t('nav_tournament')}</span>
        </button>

        <button 
          onClick={() => navigate('/court-release')}
          className={`flex flex-col items-center gap-1 transition-colors ${isActive('/court-release') ? 'text-primary' : 'hover:text-gray-600'}`}
        >
          <RectangleHorizontal size={24} strokeWidth={isActive('/court-release') ? 2.5 : 2} />
          <span>{t('nav_host')}</span>
        </button>

        <button 
          onClick={handleMessengerClick}
          className={`flex flex-col items-center gap-1 transition-colors ${isActive('/messenger') ? 'text-primary' : 'hover:text-gray-600'}`}
        >
          <div className="relative">
             <MessageCircle size={24} strokeWidth={isActive('/messenger') ? 2.5 : 2} />
          </div>
          <span>{t('nav_messenger')}</span>
        </button>

        <button 
           onClick={handleProfileClick}
           className={`flex flex-col items-center gap-1 transition-colors ${isActive('/profile') ? 'text-primary' : 'hover:text-gray-600'}`}
        >
          {isAuthenticated && user ? (
             <img src={user.avatarUrl} alt="Me" className={`w-6 h-6 rounded-full border ${isActive('/profile') ? 'border-primary' : 'border-gray-300'}`} />
          ) : (
             <User size={24} strokeWidth={isActive('/profile') ? 2.5 : 2} />
          )}
          <span>{isAuthenticated ? t('nav_profile') : 'Login'}</span>
        </button>
      </nav>
    </div>
  );
};
