
import * as React from 'react';
import { useState, useEffect } from 'react';
import { BADMINTON_LEVELS, TENNIS_LEVELS, GENERAL_LEVELS } from '../constants';
import { Settings, Globe, ChevronRight, Shield, LogOut, Lock, Edit2, Save, BarChart2, DollarSign, Bell, Star, Users, CheckCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { GameCard } from '../components/GameCard';
import { SportType, UserPaymentInfo, Game, User, Review } from '../types';
import { saveUser, getGames, getUserById, updateDistrictSubscriptions, toggleHostSubscription, getReviews } from '../services/storage';
import { LocationFilterModal } from '../components/LocationFilterModal';
import { ReviewModal } from '../components/ReviewModal';

export const Profile: React.FC = () => {
  const { t, language, setLanguage } = useLanguage();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'info' | 'history'>('info');

  const [isEditingLevels, setIsEditingLevels] = useState(false);
  const [editedLevels, setEditedLevels] = useState<Record<string, string>>({});

  const [isEditingPayment, setIsEditingPayment] = useState(false);
  const [editedPayment, setEditedPayment] = useState<UserPaymentInfo>({});

  const [showDistrictModal, setShowDistrictModal] = useState(false);
  
  // History State
  const [hostedGames, setHostedGames] = useState<Game[]>([]);
  const [joinedGames, setJoinedGames] = useState<Game[]>([]);
  const [historySubTab, setHistorySubTab] = useState<'joined' | 'hosted'>('joined');

  const [followedHosts, setFollowedHosts] = useState<User[]>([]);
  const [userReviews, setUserReviews] = useState<Review[]>([]);

  // Review Modal State
  const [reviewModalState, setReviewModalState] = useState<{
      isOpen: boolean, 
      gameId: string, 
      targetId: string, 
      role: 'host_rating_participant'|'participant_rating_host', 
      targetName: string, 
      sport: SportType, 
      gameLevel: string
  }>({
      isOpen: false, gameId: '', targetId: '', role: 'participant_rating_host', targetName: '', sport: SportType.BADMINTON, gameLevel: ''
  });

  useEffect(() => {
    if (!user) {
        navigate('/'); 
    } else {
        setEditedLevels(user.selfAssessedLevels || {});
        setEditedPayment(user.paymentInfo || { paymeLink: '', fpsId: '', bankInfo: '' });
        
        const allGames = getGames();
        
        // Filter Hosted Games: Games where I am the host
        const hosted = allGames.filter(g => g.hostId === user.id);
        hosted.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setHostedGames(hosted);

        // Filter Joined Games: Games where I am in participantIds AND I am NOT the host
        const joined = allGames.filter(g => 
            g.hostId !== user.id && 
            g.participantIds && g.participantIds.includes(user.id)
        );
        joined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setJoinedGames(joined);

        const subs = user.subscriptions?.hosts || [];
        if (subs.length > 0) {
            const hosts = subs.map(id => getUserById(id)).filter(u => u !== undefined) as User[];
            setFollowedHosts(hosts);
        } else {
            setFollowedHosts([]);
        }

        // Fetch reviews to check rated status
        const reviews = getReviews();
        setUserReviews(reviews.filter(r => r.reviewerId === user.id));
    }
  }, [user, navigate]);

  if (!user) return null;

  const toggleLang = () => {
      setLanguage(language === 'en' ? 'zh' : 'en');
  };

  const handleSaveLevels = () => {
      const updatedUser = { ...user, selfAssessedLevels: editedLevels };
      saveUser(updatedUser);
      setIsEditingLevels(false);
      window.location.reload(); 
  };

  const handleSavePayment = () => {
      const updatedUser = { ...user, paymentInfo: editedPayment };
      saveUser(updatedUser);
      setIsEditingPayment(false);
      window.location.reload(); 
  };

  const handleUpdateDistricts = (districts: string[]) => {
      if (user) {
          updateDistrictSubscriptions(user.id, districts as any[]);
          window.location.reload();
      }
  };

  const handleUnfollow = (hostId: string) => {
      if (user) {
          toggleHostSubscription(user.id, hostId);
          setFollowedHosts(prev => prev.filter(h => h.id !== hostId));
      }
  };

  const getLevelsForSport = (sport: SportType) => {
      if (sport === SportType.BADMINTON) return BADMINTON_LEVELS;
      if (sport === SportType.TENNIS) return TENNIS_LEVELS;
      return GENERAL_LEVELS;
  };

  const isGamePast = (dateStr: string) => {
      const today = new Date();
      today.setHours(0,0,0,0);
      const gameDate = new Date(dateStr);
      gameDate.setHours(0,0,0,0);
      return gameDate < today;
  };

  const hasRatedHost = (gameId: string) => {
      return userReviews.some(r => r.gameId === gameId && r.role === 'participant_rating_host');
  };

  const openRateHost = (game: Game) => {
      setReviewModalState({
          isOpen: true,
          gameId: game.id,
          targetId: game.hostId,
          targetName: game.host.name,
          role: 'participant_rating_host',
          sport: game.sport,
          gameLevel: game.level
      });
  };

  const renderHistory = () => (
      <div className="px-4 pb-4">
          <div className="flex gap-2 mb-4 mt-4">
              <button 
                onClick={() => setHistorySubTab('joined')}
                className={`flex-1 px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-sm ${historySubTab === 'joined' ? 'bg-green-500 text-white border-green-500' : 'bg-white text-gray-500 border border-gray-200'}`}
              >
                  {t('profile_games_played')} <span className="opacity-80">({joinedGames.length})</span>
              </button>
              <button 
                onClick={() => setHistorySubTab('hosted')}
                className={`flex-1 px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-sm ${historySubTab === 'hosted' ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-500 border border-gray-200'}`}
              >
                  {t('profile_games_hosted')} <span className="opacity-80">({hostedGames.length})</span>
              </button>
          </div>

          <div className="space-y-4">
              {(historySubTab === 'joined' ? joinedGames : hostedGames).length > 0 ? (
                  (historySubTab === 'joined' ? joinedGames : hostedGames).map(game => {
                      const isPast = isGamePast(game.date);
                      const rated = hasRatedHost(game.id);

                      return (
                        <div key={game.id} className="relative">
                            <div className={isPast ? 'opacity-90' : ''}>
                                 <GameCard game={game} />
                            </div>
                            
                            {/* Joined Games Actions (Rate Host) */}
                            {historySubTab === 'joined' && isPast && (
                                <div className="mt-[-10px] mb-4 bg-gray-50 rounded-b-xl border border-t-0 border-gray-100 p-2 flex justify-end shadow-sm items-center gap-2">
                                    {rated ? (
                                        <span className="text-xs bg-gray-100 text-gray-400 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1">
                                            <CheckCircle size={14} />
                                            {t('history_rated')}
                                        </span>
                                    ) : (
                                        <button 
                                          onClick={() => openRateHost(game)}
                                          className="text-xs bg-yellow-400/10 text-yellow-600 px-3 py-1.5 rounded-lg font-bold hover:bg-yellow-400/20 flex items-center gap-1 transition-colors"
                                        >
                                            <Star size={14} />
                                            {t('history_rate_btn')}
                                        </button>
                                    )}
                                </div>
                            )}
                            
                            {/* Hosted Games Actions (Manage) */}
                            {historySubTab === 'hosted' && (
                                <div className="mt-[-10px] mb-4 bg-gray-50 rounded-b-xl border border-t-0 border-gray-100 p-2 flex justify-end shadow-sm items-center gap-2">
                                    {isPast ? (
                                        <button 
                                          onClick={() => navigate(`/game/${game.id}`)}
                                          className="text-xs bg-blue-100 text-blue-700 px-3 py-1.5 rounded-lg font-bold hover:bg-blue-200 flex items-center gap-1 transition-colors"
                                        >
                                            <Users size={14} />
                                            Manage / Rate Players
                                        </button>
                                    ) : (
                                        <span className="text-xs text-green-600 font-medium px-2 py-1 flex items-center gap-1">
                                            <Shield size={12} /> Upcoming
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                      );
                  })
              ) : (
                  <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-200">
                      <p className="text-gray-400 text-sm font-medium">{t('history_no_games')}</p>
                  </div>
              )}
          </div>
      </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen pb-10">
       <LocationFilterModal 
          isOpen={showDistrictModal}
          onClose={() => setShowDistrictModal(false)}
          selectedDistricts={user.subscriptions?.districts || []}
          onApply={handleUpdateDistricts}
       />

       {/* Review Modal Integration */}
       {reviewModalState.isOpen && (
           <ReviewModal 
             isOpen={reviewModalState.isOpen}
             onClose={() => setReviewModalState({...reviewModalState, isOpen: false})}
             gameId={reviewModalState.gameId}
             reviewerId={user.id}
             targetUserId={reviewModalState.targetId}
             targetName={reviewModalState.targetName}
             role={reviewModalState.role}
             sport={reviewModalState.sport}
             gameLevel={reviewModalState.gameLevel}
           />
       )}

       <div className="bg-white pb-6 pt-12 px-4 rounded-b-[2rem] shadow-sm border-b border-gray-100 text-center relative">
          <div className="absolute top-4 right-4">
              <button className="p-2 text-gray-400 hover:bg-gray-50 rounded-full">
                  <Settings size={24} />
              </button>
          </div>
          
          <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4 overflow-hidden border-4 border-white shadow-md">
              <img src={user.avatarUrl} alt="User" className="w-full h-full object-cover" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
          <p className="text-gray-500 text-sm mb-6">Hong Kong • ★ {user.rating}</p>
          
          <div className="flex justify-center gap-4 w-full max-w-xs mx-auto">
              <div className="flex-1 bg-green-50 p-3 rounded-xl">
                  <div className="text-2xl font-bold text-primary">{user.gamesPlayed}</div>
                  <div className="text-xs text-gray-600 font-medium">{t('profile_games_played')}</div>
              </div>
              <div className="flex-1 bg-blue-50 p-3 rounded-xl">
                  <div className="text-2xl font-bold text-secondary">{user.gamesHosted}</div>
                  <div className="text-xs text-gray-600 font-medium">{t('profile_games_hosted')}</div>
              </div>
          </div>
       </div>

       <div className="flex p-2 bg-white mx-4 mt-4 rounded-xl shadow-sm border border-gray-100">
           <button 
             onClick={() => setActiveTab('info')}
             className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'info' ? 'bg-gray-100 text-gray-900' : 'text-gray-400'}`}
           >
               {t('profile_settings')}
           </button>
           <button 
             onClick={() => setActiveTab('history')}
             className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'history' ? 'bg-gray-100 text-gray-900' : 'text-gray-400'}`}
           >
               {t('profile_history')}
           </button>
       </div>

       {activeTab === 'history' ? renderHistory() : (
           <div className="p-4 space-y-3">
               
               <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                   <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-3">
                       <Bell size={18} className="text-purple-600"/> {t('sub_title')}
                   </h3>
                   <p className="text-xs text-gray-500 mb-4">{t('sub_hint')}</p>
                   
                   <button 
                     onClick={() => setShowDistrictModal(true)}
                     className="w-full bg-gray-50 border border-gray-200 p-3 rounded-lg flex justify-between items-center mb-4"
                   >
                       <span className="text-sm font-bold text-gray-700">{t('sub_manage_districts')}</span>
                       <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full font-bold">
                           {user.subscriptions?.districts.length || 0} {t('sub_districts_count')}
                       </span>
                   </button>

                   <div className="border-t border-gray-100 pt-3">
                       <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">{t('sub_following')}</h4>
                       {followedHosts.length > 0 ? (
                           <div className="space-y-2">
                               {followedHosts.map(host => (
                                   <div key={host.id} className="flex items-center justify-between">
                                       <div className="flex items-center gap-2">
                                           <img src={host.avatarUrl} className="w-6 h-6 rounded-full" alt=""/>
                                           <span className="text-sm font-medium">{host.name}</span>
                                       </div>
                                       <button 
                                         onClick={() => handleUnfollow(host.id)}
                                         className="text-xs text-red-400 hover:text-red-600"
                                       >
                                           {t('sub_unfollow_btn')}
                                       </button>
                                   </div>
                               ))}
                           </div>
                       ) : (
                           <p className="text-xs text-gray-400 italic">Not following anyone.</p>
                       )}
                   </div>
               </div>

               <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                   <div className="flex justify-between items-center mb-3">
                       <h3 className="font-bold text-gray-800 flex items-center gap-2">
                           <BarChart2 size={18} className="text-primary"/> {t('stats_self_assess')}
                       </h3>
                       <button 
                         onClick={() => isEditingLevels ? handleSaveLevels() : setIsEditingLevels(true)}
                         className={`text-xs px-3 py-1.5 rounded-full font-bold transition-colors ${isEditingLevels ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}
                       >
                           {isEditingLevels ? <span className="flex items-center gap-1"><Save size={12}/> {t('confirm')}</span> : <span className="flex items-center gap-1"><Edit2 size={12}/> Edit</span>}
                       </button>
                   </div>
                   
                   {isEditingLevels ? (
                       <div className="space-y-3 animate-in fade-in">
                           <p className="text-xs text-gray-500 mb-2">{t('profile_level_hint')}</p>
                           {[SportType.BADMINTON, SportType.TENNIS, SportType.BASKETBALL, SportType.SOCCER].map(sport => (
                               <div key={sport}>
                                   <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">{sport}</label>
                                   <select 
                                     value={editedLevels[sport] || ''}
                                     onChange={(e) => setEditedLevels({...editedLevels, [sport]: e.target.value})}
                                     className="w-full p-2 rounded border border-gray-200 text-sm"
                                   >
                                       <option value="">- Select Level -</option>
                                       {getLevelsForSport(sport).map(lvl => (
                                           <option key={lvl} value={lvl}>{t(lvl)}</option>
                                       ))}
                                   </select>
                               </div>
                           ))}
                       </div>
                   ) : (
                       <div className="space-y-2">
                           {Object.entries(user.selfAssessedLevels || {}).length > 0 ? (
                               Object.entries(user.selfAssessedLevels || {}).map(([sport, lvl]) => (
                                   <div key={sport} className="flex justify-between text-sm">
                                       <span className="text-gray-600">{sport}</span>
                                       <span className="font-medium text-primary">{t(lvl as string)}</span>
                                   </div>
                               ))
                           ) : (
                               <p className="text-xs text-gray-400 italic">No levels defined. Tap Edit to set.</p>
                           )}
                       </div>
                   )}
               </div>

               <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                   <div className="flex justify-between items-center mb-3">
                       <h3 className="font-bold text-gray-800 flex items-center gap-2">
                           <DollarSign size={18} className="text-green-600"/> {t('profile_payment_info')}
                       </h3>
                       <button 
                         onClick={() => isEditingPayment ? handleSavePayment() : setIsEditingPayment(true)}
                         className={`text-xs px-3 py-1.5 rounded-full font-bold transition-colors ${isEditingPayment ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}
                       >
                           {isEditingPayment ? <span className="flex items-center gap-1"><Save size={12}/> {t('confirm')}</span> : <span className="flex items-center gap-1"><Edit2 size={12}/> Edit</span>}
                       </button>
                   </div>
                   
                   {isEditingPayment ? (
                       <div className="space-y-3 animate-in fade-in">
                           <p className="text-xs text-gray-500 mb-2">{t('profile_payment_hint')}</p>
                           <div>
                               <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">{t('profile_payme')}</label>
                               <input 
                                 type="text"
                                 placeholder="https://payme.hsbc/username"
                                 value={editedPayment.paymeLink || ''}
                                 onChange={(e) => setEditedPayment({...editedPayment, paymeLink: e.target.value})}
                                 className="w-full p-2 rounded border border-gray-200 text-sm"
                               />
                           </div>
                           <div>
                               <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">{t('profile_fps')}</label>
                               <input 
                                 type="text"
                                 placeholder="+852 9123 4567"
                                 value={editedPayment.fpsId || ''}
                                 onChange={(e) => setEditedPayment({...editedPayment, fpsId: e.target.value})}
                                 className="w-full p-2 rounded border border-gray-200 text-sm"
                               />
                           </div>
                       </div>
                   ) : (
                       <div className="space-y-2 text-sm">
                           {user.paymentInfo?.paymeLink || user.paymentInfo?.fpsId ? (
                               <>
                                {user.paymentInfo?.paymeLink && (
                                   <div className="flex justify-between">
                                       <span className="text-gray-600">PayMe</span>
                                       <span className="font-medium text-gray-900 truncate max-w-[150px]">{user.paymentInfo.paymeLink}</span>
                                   </div>
                                )}
                                {user.paymentInfo?.fpsId && (
                                   <div className="flex justify-between">
                                       <span className="text-gray-600">FPS</span>
                                       <span className="font-medium text-gray-900">{user.paymentInfo.fpsId}</span>
                                   </div>
                                )}
                               </>
                           ) : (
                               <p className="text-xs text-gray-400 italic">No payment info set.</p>
                           )}
                       </div>
                   )}
               </div>

               <button 
                  onClick={toggleLang}
                  className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center group active:scale-[0.99] transition-transform"
               >
                   <div className="flex items-center gap-3">
                       <div className="bg-purple-50 p-2 rounded-lg text-purple-600">
                           <Globe size={20} />
                       </div>
                       <span className="font-medium text-gray-700">{t('profile_language')}</span>
                   </div>
                   <div className="flex items-center gap-2">
                       <span className="text-sm text-gray-400 font-medium">
                           {language === 'zh' ? '繁體中文' : 'English'}
                       </span>
                   </div>
               </button>

               <button className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center group active:scale-[0.99] transition-transform"
>
                   <div className="flex items-center gap-3">
                       <div className="bg-orange-50 p-2 rounded-lg text-orange-600">
                           <Lock size={20} />
                       </div>
                       <span className="font-medium text-gray-700">{t('profile_change_pw')}</span>
                   </div>
                   <ChevronRight size={20} className="text-gray-300" />
               </button>

               <button 
                  onClick={() => navigate('/support')}
                  className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center group active:scale-[0.99] transition-transform"
               >
                   <div className="flex items-center gap-3">
                       <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                           <Shield size={20} />
                       </div>
                       <span className="font-medium text-gray-700">{t('profile_support')}</span>
                   </div>
                   <ChevronRight size={20} className="text-gray-300" />
               </button>
               
               <button 
                 onClick={async () => {
                    await logout();
                    navigate('/');
                 }}
                 className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center mt-6 text-red-500 font-medium"
               >
                   <div className="flex items-center gap-3">
                       <LogOut size={20} />
                       <span>Log Out</span>
                   </div>
               </button>
           </div>
       )}
    </div>
  );
};
