
import * as React from 'react';
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, MapPin, Users, Calendar, Filter, ChevronDown, Award, Plus, Search } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useLanguage } from '../contexts/LanguageContext';
import { HK_DISTRICTS_ZH, SPORT_ICONS } from '../constants';
import { Tournament as TournamentType, SportType } from '../types';
import { getTournaments } from '../services/storage';
import { CreateTournamentModal } from '../components/CreateTournamentModal';
import { LocationFilterModal } from '../components/LocationFilterModal';

export const Tournament: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState<TournamentType[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Filter States
  const [selectedSport, setSelectedSport] = useState<string>('All');
  const [selectedDistricts, setSelectedDistricts] = useState<string[]>([]);
  const [showLocationModal, setShowLocationModal] = useState(false);

  useEffect(() => {
    setTournaments(getTournaments());
  }, []);

  const refreshList = () => {
    setTournaments(getTournaments());
  };

  const filteredTournaments = useMemo(() => {
      return tournaments.filter(t => {
          const sportMatch = selectedSport === 'All' || t.sport === selectedSport;
          const districtMatch = selectedDistricts.length === 0 || selectedDistricts.includes(t.district);
          return sportMatch && districtMatch;
      });
  }, [tournaments, selectedSport, selectedDistricts]);

  return (
    <div className="pb-4 min-h-screen bg-gray-50 relative">
      <CreateTournamentModal 
         isOpen={showCreateModal} 
         onClose={() => setShowCreateModal(false)} 
         onSuccess={refreshList}
      />
      
      <LocationFilterModal 
          isOpen={showLocationModal} 
          onClose={() => setShowLocationModal(false)} 
          selectedDistricts={selectedDistricts}
          onApply={setSelectedDistricts}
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
      <div className="bg-secondary text-white p-6 rounded-b-[2.5rem] shadow-xl relative overflow-hidden mb-6">
          <div className="absolute right-[-20px] top-[-20px] opacity-10">
              <Award size={180} />
          </div>
          <div className="relative z-10">
            <h2 className="text-3xl font-black mb-2 italic">WIN GLORY</h2>
            <p className="text-blue-100 text-sm font-medium">Join the top leagues and tournaments in HK.</p>
          </div>
      </div>

      {/* Filters */}
      <div className="px-4 mb-6 space-y-3">
          <div className="flex gap-2">
              <div className="relative flex-[1.5]">
                  <select 
                      value={selectedSport}
                      onChange={(e) => setSelectedSport(e.target.value)}
                      className="w-full appearance-none bg-white border border-gray-200 py-2.5 pl-4 pr-10 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm"
                  >
                      <option value="All">{t('filter_sport')}: {t('filter_all')}</option>
                      {Object.values(SportType).map(s => (
                          <option key={s} value={s}>{s}</option>
                      ))}
                  </select>
                  <ChevronDown size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>

              <button
                  onClick={() => setShowLocationModal(true)}
                  className={`flex-1 bg-white border py-2.5 px-4 rounded-2xl text-sm font-bold shadow-sm flex items-center justify-between transition-all ${
                      selectedDistricts.length > 0 
                      ? 'border-primary text-primary' 
                      : 'border-gray-200 text-gray-700'
                  }`}
              >
                  <span className="truncate">
                      {selectedDistricts.length === 0 ? t('filter_location') : `${selectedDistricts.length}區`}
                  </span>
                  <MapPin size={16} className={selectedDistricts.length > 0 ? 'text-primary' : 'text-gray-400'} />
              </button>
          </div>
      </div>

      {/* Content */}
      <div className="px-4">
        <div className="flex justify-between items-center mb-4">
            <h3 className="font-black text-xl text-gray-800 flex items-center gap-2">
                <Award className="text-yellow-500" size={24} />
                熱門賽事
            </h3>
            {filteredTournaments.length > 0 && (
                <span className="text-xs font-bold text-gray-400">{filteredTournaments.length} 場比賽</span>
            )}
        </div>

        <div className="space-y-6">
            {filteredTournaments.length > 0 ? (
                filteredTournaments.map((tournament) => (
                    <div key={tournament.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl transition-all group animate-in zoom-in-95">
                        <div className="h-40 bg-gray-200 relative overflow-hidden">
                            <img src={tournament.imageUrl} alt={tournament.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                            <div className="absolute bottom-3 left-4 flex items-center gap-2">
                                <span className="text-2xl">{SPORT_ICONS[tournament.sport]}</span>
                                <span className="text-white font-bold text-sm tracking-wide uppercase">{tournament.sport}</span>
                            </div>
                            <div className="absolute top-3 right-3 bg-white px-3 py-1 rounded-full text-[10px] font-black shadow-lg">
                                {tournament.status === 'open' ? (
                                    <span className="text-green-600 uppercase tracking-tighter">{t('tournament_status_open')}</span>
                                ) : (
                                    <span className="text-red-500 uppercase tracking-tighter">{t('tournament_status_full')}</span>
                                )}
                            </div>
                        </div>
                        
                        <div className="p-5">
                            <h4 className="font-black text-gray-900 text-xl leading-tight mb-1 group-hover:text-primary transition-colors">{tournament.title}</h4>
                            <p className="text-xs text-gray-400 font-bold mb-4">{t('tournament_organizer')}: {tournament.organizer}</p>
                            
                            <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-5">
                                <div className="flex items-center gap-2 text-xs font-bold text-gray-600">
                                    <div className="w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                                        <Calendar size={14} />
                                    </div>
                                    <span>{tournament.date}</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs font-bold text-gray-600">
                                    <div className="w-6 h-6 rounded-full bg-green-50 flex items-center justify-center text-green-500">
                                        <MapPin size={14} />
                                    </div>
                                    <span className="truncate">{HK_DISTRICTS_ZH[tournament.district]}</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs font-bold text-gray-600">
                                    <div className="w-6 h-6 rounded-full bg-orange-50 flex items-center justify-center text-orange-500">
                                        <Users size={14} />
                                    </div>
                                    <span>{tournament.currentTeams}/{tournament.maxTeams} Teams</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs font-bold text-gray-600">
                                    <span className="bg-gray-100 px-2 py-0.5 rounded text-[10px] font-black text-gray-500">{t(tournament.level)}</span>
                                </div>
                            </div>
                            
                            <div className="border-t border-gray-50 pt-4 flex justify-between items-center">
                                <div className="flex flex-col">
                                    <span className="text-[10px] text-gray-400 font-bold uppercase">{t('tournament_fee_team')}</span>
                                    <span className="font-black text-2xl text-secondary">${tournament.fee}</span>
                                </div>
                                <button 
                                    onClick={() => navigate(`/tournament/${tournament.id}`)}
                                    className="bg-primary text-white px-8 py-3 rounded-2xl font-black text-sm shadow-lg shadow-green-100 hover:bg-green-600 transition-all active:scale-95"
                                >
                                    {t('tournament_view_details')}
                                </button>
                            </div>
                        </div>
                    </div>
                ))
            ) : (
                <div className="text-center py-24 bg-white rounded-[2rem] border border-dashed border-gray-300">
                    <Search size={64} className="mx-auto text-gray-100 mb-6" />
                    <h3 className="text-gray-400 font-black text-lg">找不到相關比賽</h3>
                    <p className="text-gray-400 text-sm mt-1">試試更改過濾條件或追蹤更多場主</p>
                    <button 
                        onClick={() => {
                            setSelectedSport('All');
                            setSelectedDistricts([]);
                        }}
                        className="mt-6 text-primary font-black text-sm hover:underline"
                    >
                        清除所有過濾
                    </button>
                </div>
            )}
        </div>

        <div className="mt-12 text-center text-gray-400 text-xs font-bold uppercase tracking-widest pb-12">
            Stay tuned for more events
        </div>
      </div>
    </div>
  );
};
