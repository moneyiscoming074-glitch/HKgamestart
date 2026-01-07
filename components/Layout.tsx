
import * as React from 'react';
import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Trophy, User, MessageCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { AuthModal } from './AuthModal';

const BadmintonRacketIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <ellipse cx="14" cy="10" rx="7" ry="8" />
    <path d="M10 10h8" opacity="0.4" />
    <path d="M14 6v8" opacity="0.4" />
    <path d="M7.5 16.5L3 21" />
    <path d="M2.5 20.5l1 1" />
    <path d="M18 16l3 4" />
    <circle cx="18" cy="16" r="1.5" fill="currentColor" />
  </svg>
);

// Improved Stadium Icon for "放場"
const StadiumIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <line x1="12" y1="5" x2="12" y2="19" />
    <circle cx="12" cy="12" r="3" />
    <path d="M3 9h2v6H3" />
    <path d="M21 9h-2v6h2" />
  </svg>
);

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

      <nav className="fixed bottom-0 w-full max-w-md bg-white border-t border-gray-200 flex justify-around py-3 px-2 text-xs font-medium text-gray-400 z-40 shadow-[0_-5px_10px_rgba(0,0,0,0.05)]">
        <button 
          onClick={() => navigate('/')}
          className={`flex flex-col items-center gap-1 transition-colors ${isActive('/') ? 'text-primary' : 'hover:text-gray-600'}`}
        >
          <BadmintonRacketIcon size={24} className={isActive('/') ? 'text-primary' : ''} />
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
          <StadiumIcon size={24} className={isActive('/court-release') ? 'text-primary' : ''} />
          <span>{t('nav_host')}</span>
        </button>

        <button 
          onClick={handleMessengerClick}
          className={`flex flex-col items-center gap-1 transition-colors ${isActive('/messenger') ? 'text-primary' : 'hover:text-gray-600'}`}
        >
          <MessageCircle size={24} strokeWidth={isActive('/messenger') ? 2.5 : 2} />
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
