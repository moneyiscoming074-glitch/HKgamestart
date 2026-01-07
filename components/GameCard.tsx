
import * as React from 'react';
import { HK_DISTRICTS_ZH, SPORT_ICONS } from '../constants';
import { Game } from '../types';
import { MapPin, Clock, Users } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface GameCardProps {
  game: Game;
}

export const GameCard: React.FC<GameCardProps> = ({ game }) => {
  const { t } = useLanguage();
  const spotsLeft = game.maxPlayers - game.currentPlayers;
  const isFull = spotsLeft <= 0;

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-3 hover:shadow-md transition-shadow active:scale-[0.99] transition-transform">
      {/* Header: Sport Icon + Title */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex gap-3">
          <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-2xl border border-green-100 shrink-0">
            {SPORT_ICONS[game.sport]}
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-gray-800 line-clamp-1 text-base">{game.title}</h3>
            <div className="flex flex-wrap items-center text-xs text-gray-500 mt-1 gap-1.5">
              <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600 font-medium whitespace-nowrap">
                {t(game.level)}
              </span>
              {game.mode && (
                <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded font-medium whitespace-nowrap border border-blue-100">
                  {t(game.mode)}
                </span>
              )}
              <span>•</span>
              <span className="truncate max-w-[80px]">{game.host.name}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end shrink-0 ml-2">
           <span className="font-bold text-lg text-primary">
             {game.price === 0 ? t('free') : `$${game.price}`}
           </span>
           {game.paymentMethods.length > 0 && (
               <div className="flex gap-1 mt-1">
                   {game.paymentMethods.includes('PayMe' as any) && <img src="https://upload.wikimedia.org/wikipedia/commons/1/10/PayMe_Logo.jpg" alt="PayMe" className="w-4 h-4 rounded-sm object-cover"/>}
                   {game.paymentMethods.includes('FPS' as any) && <span className="text-[10px] bg-purple-100 text-purple-700 px-1 rounded font-bold">FPS</span>}
               </div>
           )}
        </div>
      </div>

      {/* Details */}
      <div className="space-y-2 text-sm text-gray-600 mb-3">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-gray-400" />
          <span>{game.date} @ {game.time}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin size={16} className="text-gray-400" />
          <span className="truncate">{HK_DISTRICTS_ZH[game.district]} - {game.location}</span>
        </div>
      </div>

      {/* Footer: Spots & Action */}
      <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
        <div className="flex items-center gap-1.5">
          <Users size={16} className={isFull ? 'text-red-500' : 'text-green-500'} />
          <span className={`font-medium text-sm ${isFull ? 'text-red-600' : 'text-green-600'}`}>
            {isFull ? t('card_full') : `${spotsLeft} ${t('card_spots_left')}`}
          </span>
        </div>
        <button 
          disabled={isFull}
          className={`px-5 py-1.5 rounded-full text-sm font-semibold transition-colors ${
            isFull 
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
              : 'bg-secondary text-white hover:bg-gray-800'
          }`}
        >
          {isFull ? t('card_waitlist') : t('card_join')}
        </button>
      </div>
    </div>
  );
};
