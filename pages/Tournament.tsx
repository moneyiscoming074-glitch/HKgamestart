
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, MapPin, Users, Calendar, Filter, ChevronDown, Award, Plus } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useLanguage } from '../contexts/LanguageContext';
import { HK_DISTRICTS_ZH, SPORT_ICONS } from '../constants';
import { Tournament as TournamentType } from '../types';
import { getTournaments } from '../services/storage';
import { CreateTournamentModal } from '../components/CreateTournamentModal';

export const Tournament: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState<TournamentType[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    // Load from storage
    setTournaments(getTournaments());
  }, []);

  const refreshList = () => {
    setTournaments(getTournaments());
  };

  return (
    <div className="pb-4 min-h-screen bg-gray-50 relative">
      <CreateTournamentModal 
         isOpen={showCreateModal} 
         onClose={() => setShowCreateModal(false)} 
         onSuccess={refreshList}
      />

      {/* Header */}
      <header className="bg-white sticky top-0 z-40 px-4 py-3 shadow-sm flex justify-between items-center">
         <div className="flex items-center gap-3">
            <Logo className="w-12 h-12" />
            <h1 className="font-bold text-xl tracking-tight text-secondary">
                {t('tournament_title')}
            </h1>
         </div>
         <div className="flex gap-3 items-center">
            <button 
                onClick={() => setShowCreateModal(true)}
                className="bg-primary text-white p-1.5 rounded-full shadow-lg shadow-green-200 active:scale-90 transition-transform"
            >
                <Plus size={20} />
            </button>
            <div className="relative">
                <Bell size={24} className="text-gray-600" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full border-2 border-white"></span>
            </div>
         </div>
      </header>

      {/* Hero Banner */}
      <div className="bg-secondary text-white p-6 rounded-b-3xl shadow-lg relative overflow-hidden mb-6">
          <div className="absolute right-[-20px] top-[-20px] opacity-10">
              <Award size={150} />
          </div>
          <h2 className="text-2xl font-bold mb-2">Challenge Yourself</h2>
          <p className="text-blue-200 text-sm">Join the top leagues and tournaments in Hong Kong.</p>
      </div>

      {/* Content */}
      <div className="px-4">
        <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
            <Award className="text-primary" size={20} />
            Upcoming Tournaments
        </h3>

        <div className="space-y-4">
            {tournaments.map((tournament) => (
                <div key={tournament.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="h-32 bg-gray-200 relative">
                        <img src={tournament.imageUrl} alt={tournament.title} className="w-full h-full object-cover" />
                        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-xs font-bold shadow-sm">
                            {tournament.status === 'open' ? (
                                <span className="text-green-600">{t('tournament_status_open')}</span>
                            ) : (
                                <span className="text-red-500">{t('tournament_status_full')}</span>
                            )}
                        </div>
                    </div>
                    
                    <div className="p-4">
                        <div className="flex justify-between items-start mb-2">
                             <div>
                                 <div className="flex items-center gap-2 mb-1">
                                    <span className="text-lg">{SPORT_ICONS[tournament.sport]}</span>
                                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{tournament.sport}</span>
                                 </div>
                                 <h4 className="font-bold text-gray-900 text-lg leading-tight mb-1">{tournament.title}</h4>
                                 <p className="text-xs text-gray-500">{t('tournament_organizer')}: {tournament.organizer}</p>
                             </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3 mt-4 mb-4">
                             <div className="flex items-center gap-2 text-sm text-gray-600">
                                 <Calendar size={16} className="text-primary" />
                                 <span>{tournament.date}</span>
                             </div>
                             <div className="flex items-center gap-2 text-sm text-gray-600">
                                 <MapPin size={16} className="text-primary" />
                                 <span className="truncate">{HK_DISTRICTS_ZH[tournament.district]}</span>
                             </div>
                             <div className="flex items-center gap-2 text-sm text-gray-600">
                                 <Users size={16} className="text-primary" />
                                 <span>{tournament.currentTeams}/{tournament.maxTeams} Teams</span>
                             </div>
                             <div className="flex items-center gap-2 text-sm text-gray-600">
                                 <span className="bg-gray-100 px-2 py-0.5 rounded text-xs font-bold text-gray-500">{t(tournament.level)}</span>
                             </div>
                        </div>
                        
                        <div className="border-t pt-3 flex justify-between items-center">
                            <span className="font-bold text-xl text-gray-900">${tournament.fee} <span className="text-xs text-gray-400 font-normal">/ Team</span></span>
                            <button 
                                onClick={() => navigate(`/tournament/${tournament.id}`)}
                                className="bg-secondary text-white px-6 py-2 rounded-xl font-bold text-sm hover:bg-gray-800 transition-colors"
                            >
                                {t('tournament_view_details')}
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>

        <div className="mt-8 text-center text-gray-400 text-sm pb-8">
            More tournaments coming soon...
        </div>
      </div>
    </div>
  );
};
