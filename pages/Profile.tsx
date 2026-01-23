
import * as React from 'react';
import { useState, useEffect, useMemo } from 'react';
import { BADMINTON_LEVELS, TENNIS_LEVELS, VOLLEYBALL_LEVELS, PICKLEBALL_LEVELS, GENERAL_LEVELS, SPORT_ICONS } from '../constants';
import { Settings, Globe, ChevronRight, Shield, LogOut, Lock, Edit2, Save, BarChart2, DollarSign, Bell, Star, Users, CheckCircle, X, AlertCircle, TrendingUp, History, Check, UserMinus, MapPin, UserPlus, Trophy, Layout } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { GameCard } from '../components/GameCard';
import { SportType, UserPaymentInfo, Game, User, Review, Participant, District, Tournament, CourtRelease } from '../types';
import { saveUser, getGames, getUserById, updateDistrictSubscriptions, getReviews, getGameParticipants, saveGameParticipants, updateUserPassword, getUserTournamentRegistrations, getCourtReleases } from '../services/storage';
import { LocationFilterModal } from '../components/LocationFilterModal';
import { ReviewModal } from '../components/ReviewModal';
import { ComplaintModal } from '../components/ComplaintModal';

export const Profile: React.FC = () => {
  const { t, language, setLanguage } = useLanguage();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'info' | 'history' | 'income'>('info');

  const [isEditingLevels, setIsEditingLevels] = useState(false);
  const [editedLevels, setEditedLevels] = useState<Record<string, string>>({});
  const [isEditingPayment, setIsEditingPayment] = useState(false);
  const [editedPayment, setEditedPayment] = useState<UserPaymentInfo>({});
  const [showDistrictModal, setShowDistrictModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  
  const [historySubTab, setHistorySubTab] = useState<'joined' | 'hosted'>('joined');
  const [followedHosts, setFollowedHosts] = useState<User[]>([]);
  const [userReviews, setUserReviews] = useState<Review[]>([]);

  // Consolidated Data
  const [hostedGames, setHostedGames] = useState<Game[]>([]);
  const [joinedGames, setJoinedGames] = useState<Game[]>([]);
  const [joinedTournaments, setJoinedTournaments] = useState<Tournament[]>([]);
  const [hostedReleases, setHostedReleases] = useState<CourtRelease[]>([]);

  const [complaintModalState, setComplaintModalState] = useState<{ isOpen: boolean, gameId: string }>({ isOpen: false, gameId: '' });
  const [payoutSuccess, setPayoutSuccess] = useState(false);

  const [hostRateListModal, setHostRateListModal] = useState<{ isOpen: boolean, game: Game | null, participants: Participant[] }>({
      isOpen: false, game: null, participants: []
  });

  const [reviewModalState, setReviewModalState] = useState<{
      isOpen: boolean, gameId: string, targetId: string, role: 'host_rating_participant'|'participant_rating_host', targetName: string, sport: SportType, gameLevel: string
  }>({
      isOpen: false, gameId: '', targetId: '', role: 'participant_rating_host', targetName: '', sport: SportType.BADMINTON, gameLevel: ''
  });

  useEffect(() => {
    if (!user) {
        navigate('/'); 
    } else {
        // ALWAYS fetch the latest data from storage to ensure followed hosts list is current
        const latestUser = getUserById(user.id);
        if (latestUser) {
            setEditedLevels(latestUser.selfAssessedLevels || {});
            setEditedPayment(latestUser.paymentInfo || { paymeLink: '', fpsId: '', bankInfo: '' });
            
            // Fix: Correctly mapping host IDs to user objects for the followed hosts list
            const subs = latestUser.subscriptions?.hosts || [];
            const hostObjects = subs.map(id => getUserById(id)).filter(u => u !== undefined) as User[];
            setFollowedHosts(hostObjects);
        }

        const allGames = getGames();
        const hosted = allGames.filter(g => g.hostId === user.id);
        hosted.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setHostedGames(hosted);

        const joined = allGames.filter(g => g.hostId !== user.id && g.participantIds && g.participantIds.includes(user.id));
        joined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setJoinedGames(joined);

        const myTourneys = getUserTournamentRegistrations(user.id);
        setJoinedTournaments(myTourneys);

        const myReleases = getCourtReleases().filter(r => r.hostId === user.id);
        setHostedReleases(myReleases);
        
        const reviews = getReviews();
        setUserReviews(reviews.filter(r => r.reviewerId === user.id));
    }
  }, [user, navigate, activeTab]);

  const incomeSummary = useMemo(() => {
      if (!user) return { total: 0, pending: 0, received: 0, list: [] };
      let totalRec = 0, pendingRec = 0, receivedRec = 0;
      
      const gameIncome = hostedGames.map(game => {
          const parts = getGameParticipants(game.id);
          const otherParticipantsCount = parts.filter(p => (p.attendance === 'present' || p.paymentStatus === 'verified') && p.userId !== game.hostId).length;
          const gameNet = otherParticipantsCount * (game.price * 0.95);
          totalRec += gameNet;
          const isPaidOut = (game as any).isPayoutDone === true;
          if (isPaidOut) receivedRec += gameNet; else pendingRec += gameNet;
          return { id: game.id, title: game.title, date: game.date, count: otherParticipantsCount, amount: gameNet, isPaidOut, type: 'game' };
      });

      const releaseIncome = hostedReleases.filter(r => r.status === 'sold').map(r => {
          const amount = r.price * 0.95; 
          totalRec += amount;
          pendingRec += amount;
          return { id: r.id, title: r.courtInfo, date: r.date, count: 1, amount: amount, isPaidOut: false, type: 'release' };
      });

      return { total: totalRec, pending: pendingRec, received: receivedRec, list: [...gameIncome, ...releaseIncome] };
  }, [hostedGames, hostedReleases, user]);

  if (!user) return null;

  const handleSaveLevels = () => {
    saveUser({ ...user, selfAssessedLevels: editedLevels });
    setIsEditingLevels(false);
  };

  const handleSavePayment = () => {
    saveUser({ ...user, paymentInfo: editedPayment });
    setIsEditingPayment(false);
  };

  const handleSelfConfirm = (gameId: string) => {
      const parts = getGameParticipants(gameId);
      const updated = parts.map(p => p.userId === user.id ? { ...p, attendance: 'present' as const } : p);
      saveGameParticipants(gameId, updated);
      window.location.reload();
  };

  const handleNoShow = (gameId: string, userId: string) => {
      const parts = getGameParticipants(gameId);
      const updated = parts.map(p => p.userId === userId ? { ...p, attendance: 'no_show' as const } : p);
      saveGameParticipants(gameId, updated);
      window.location.reload();
  };

  const isGamePast = (dateStr: string) => {
      const today = new Date();
      today.setHours(0,0,0,0);
      return new Date(dateStr) < today;
  };

  const hasRatedTarget = (gameId: string, targetUserId: string, role: string) => {
      return userReviews.some(r => r.gameId === gameId && r.targetUserId === targetUserId && r.role === role);
  };

  const renderHistory = () => (
      <div className="px-4 pb-4">
          <div className="flex gap-2 mb-4 mt-4">
              <button onClick={() => setHistorySubTab('joined')} className={`flex-1 px-4 py-2 rounded-xl text-sm font-bold transition-all ${historySubTab === 'joined' ? 'bg-green-500 text-white shadow-md' : 'bg-white text-gray-500 border border-gray-200'}`}>
                  {t('profile_games_played')} ({joinedGames.length + joinedTournaments.length})
              </button>
              <button onClick={() => setHistorySubTab('hosted')} className={`flex-1 px-4 py-2 rounded-xl text-sm font-bold transition-all ${historySubTab === 'hosted' ? 'bg-blue-500 text-white shadow-md' : 'bg-white text-gray-500 border border-gray-200'}`}>
                  {t('profile_games_hosted')} ({hostedGames.length + hostedReleases.length})
              </button>
          </div>

          <div className="space-y-4">
              {/* JOINED HISTORY */}
              {historySubTab === 'joined' && (
                  <>
                    {joinedGames.map(game => {
                        const isPast = isGamePast(game.date);
                        const parts = getGameParticipants(game.id);
                        const pRecord = parts.find(p => p.userId === user.id);
                        return (
                            <div key={game.id} className="relative">
                                <div onClick={() => navigate(`/game/${game.id}`)} className="cursor-pointer"><GameCard game={game} /></div>
                                <div className="mt-[-12px] mb-4 bg-white rounded-b-2xl border border-t-0 border-gray-100 p-3 flex justify-between shadow-sm items-center">
                                    <div className="flex flex-col">
                                        {pRecord?.attendance === 'present' && <span className="text-[10px] text-green-600 font-black uppercase tracking-widest"><Check size={10} className="inline" /> {t('qr_status_attended')}</span>}
                                        {pRecord?.attendance === 'no_show' && <span className="text-[10px] text-red-500 font-black uppercase tracking-widest">NO SHOW</span>}
                                        {pRecord?.paymentStatus === 'verified' && !pRecord.attendance && <span className="text-[10px] text-blue-600 font-black uppercase tracking-widest">{t('status_verified')}</span>}
                                    </div>
                                    <div className="flex gap-2">
                                        {pRecord?.paymentStatus === 'verified' && !pRecord.attendance && !isPast && (
                                            <button onClick={() => handleSelfConfirm(game.id)} className="text-xs bg-primary text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 shadow-md shadow-green-100"><Check size={16} /> 確認出席</button>
                                        )}
                                        {isPast && (
                                            hasRatedTarget(game.id, game.hostId, 'participant_rating_host') ? (
                                                <span className="text-xs text-gray-400 font-bold flex items-center gap-1"><CheckCircle size={14} /> {t('history_rated')}</span>
                                            ) : (
                                                <button onClick={() => setReviewModalState({ isOpen: true, gameId: game.id, targetId: game.hostId, targetName: game.host.name, role: 'participant_rating_host', sport: game.sport, gameLevel: game.level })} className="text-xs bg-yellow-400 text-white px-3 py-1.5 rounded-lg font-bold shadow-sm"><Star size={14} className="inline" /> {t('history_rate_btn')}</button>
                                            )
                                        )}
                                        <button 
                                          onClick={() => setComplaintModalState({ isOpen: true, gameId: game.id })} 
                                          className="text-xs border border-red-200 text-red-500 px-3 py-1.5 rounded-lg font-bold hover:bg-red-50"
                                        >
                                          <AlertCircle size={14} className="inline" /> {t('complaint_btn')}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                    {joinedTournaments.map(tData => (
                        <div key={tData.id} onClick={() => navigate(`/tournament/${tData.id}`)} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-4 cursor-pointer">
                            <div className="w-12 h-12 bg-yellow-50 rounded-xl flex items-center justify-center text-2xl border border-yellow-100">🏆</div>
                            <div className="flex-1">
                                <h4 className="font-bold text-sm text-gray-800 line-clamp-1">{tData.title}</h4>
                                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{tData.date} • 比賽</div>
                            </div>
                            <ChevronRight size={16} className="text-gray-300" />
                        </div>
                    ))}
                    {joinedGames.length === 0 && joinedTournaments.length === 0 && (
                        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-200"><p className="text-gray-400 text-sm font-medium">{t('history_no_games')}</p></div>
                    )}
                  </>
              )}

              {/* HOSTED HISTORY */}
              {historySubTab === 'hosted' && (
                  <>
                    {hostedGames.map(game => (
                        <div key={game.id} className="relative">
                            <div onClick={() => navigate(`/game/${game.id}`)} className="cursor-pointer"><GameCard game={game} /></div>
                            <div className="mt-[-12px] mb-4 bg-white rounded-b-2xl border border-t-0 border-gray-100 p-3 flex justify-between shadow-sm items-center gap-2">
                                <span className="text-[10px] text-gray-400 font-bold px-2 uppercase tracking-widest">{isGamePast(game.date) ? 'Ended' : 'Upcoming'}</span>
                                <div className="flex gap-2">
                                    {isGamePast(game.date) && (
                                        <button onClick={() => setHostRateListModal({ isOpen: true, game, participants: getGameParticipants(game.id).filter(p => p.userId !== user.id) })} className="text-xs bg-yellow-400 text-white px-4 py-2 rounded-xl font-bold shadow-sm"><Star size={14} className="inline" /> {t('history_rate_btn')}</button>
                                    )}
                                    <button onClick={() => navigate(`/game/${game.id}`)} className="text-xs bg-gray-100 text-gray-600 px-4 py-2 rounded-xl font-bold">Manage</button>
                                </div>
                            </div>
                        </div>
                    ))}
                    {hostedReleases.map(r => (
                        <div key={r.id} onClick={() => navigate(`/court-release/${r.id}`)} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-4 cursor-pointer">
                            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-2xl border border-blue-100">{SPORT_ICONS[r.sport || SportType.OTHER]}</div>
                            <div className="flex-1">
                                <h4 className="font-bold text-sm text-gray-800 line-clamp-1">{r.courtInfo}</h4>
                                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{r.date} • {r.status === 'sold' ? '已轉讓' : '放場中'}</div>
                            </div>
                            <div className="text-right">
                                <div className="text-xs font-black text-secondary">${r.price}</div>
                            </div>
                        </div>
                    ))}
                    {hostedGames.length === 0 && hostedReleases.length === 0 && (
                        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-200"><p className="text-gray-400 text-sm font-medium">{t('history_no_games')}</p></div>
                    )}
                  </>
              )}
          </div>
      </div>
  );

  function renderIncome() {
    return (
      <div className="p-4 space-y-4">
          {payoutSuccess && <div className="bg-green-500 text-white p-4 rounded-2xl shadow-lg flex items-center gap-3 animate-in slide-in-from-top-4"><CheckCircle size={24} /><div>{t('income_payout_success')}</div></div>}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 text-primary font-bold mb-4"><TrendingUp size={20} /><h3>{t('profile_income_records')}</h3></div>
              <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-end border-b border-gray-50 pb-2">
                      <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{t('income_total_receivable')}</span>
                      <span className="text-2xl font-black text-gray-900">${incomeSummary.total.toFixed(1)}</span>
                  </div>
                  <div className="flex justify-between items-end border-b border-gray-50 pb-2">
                      <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{t('income_already_payout')}</span>
                      <span className="text-xl font-black text-green-500">${incomeSummary.received.toFixed(1)}</span>
                  </div>
                  <div className="flex justify-between items-end border-b border-gray-100 pb-2">
                      <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{t('income_pending_payout')}</span>
                      <span className="text-xl font-black text-orange-500">${incomeSummary.pending.toFixed(1)}</span>
                  </div>
              </div>
              <button onClick={() => { if (incomeSummary.pending > 0) { setPayoutSuccess(true); setTimeout(() => { setPayoutSuccess(false); window.location.reload(); }, 2000); } }} className="w-full bg-primary text-white py-4 rounded-2xl font-black shadow-lg"><DollarSign size={20} className="inline" /> {t('income_payout_btn')}</button>
          </div>

          <div className="space-y-3">
              <h4 className="px-2 text-xs font-black text-gray-400 uppercase tracking-widest">Detail Records</h4>
              {incomeSummary.list.map((item, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
                      <div>
                          <div className="text-xs font-bold text-gray-800 line-clamp-1">{item.title}</div>
                          <div className="text-[10px] text-gray-400">{item.date} • {item.type === 'game' ? '活動' : '放場'}</div>
                      </div>
                      <div className="text-right">
                          <div className="text-sm font-black text-gray-900">${item.amount.toFixed(1)}</div>
                          <div className={`text-[9px] font-bold uppercase ${item.isPaidOut ? 'text-green-500' : 'text-orange-400'}`}>{item.isPaidOut ? 'Paid' : 'Pending'}</div>
                      </div>
                  </div>
              ))}
          </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pb-10 max-w-md mx-auto shadow-2xl border-x border-gray-200 relative overflow-x-hidden">
       <LocationFilterModal 
          isOpen={showDistrictModal} 
          onClose={() => setShowDistrictModal(false)} 
          selectedDistricts={user.subscriptions?.districts || []} 
          onApply={(d) => { updateDistrictSubscriptions(user.id, d as District[]); window.location.reload(); }} 
       />
       {complaintModalState.isOpen && <ComplaintModal isOpen={complaintModalState.isOpen} onClose={() => setComplaintModalState({ ...complaintModalState, isOpen: false })} gameId={complaintModalState.gameId} reporterId={user.id} />}
       
       <ChangePasswordModal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} email={user.email} />

       {hostRateListModal.isOpen && (
           <div className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
               <div className="bg-white w-full max-w-sm rounded-[2rem] overflow-hidden shadow-2xl flex flex-col max-h-[80vh]">
                   <div className="bg-yellow-400 p-6 flex justify-between items-center text-white">
                       <div><h3 className="font-black text-lg">{t('rate_title')}</h3><p className="text-[10px] font-bold uppercase">{hostRateListModal.game?.title}</p></div>
                       <button onClick={() => setHostRateListModal({...hostRateListModal, isOpen: false})}><X size={20} /></button>
                   </div>
                   <div className="flex-1 overflow-y-auto p-4 space-y-3">
                       {hostRateListModal.participants.map(p => (
                           <div key={p.id} className="bg-gray-50 border border-gray-100 p-3 rounded-2xl flex items-center justify-between">
                               <div className="flex items-center gap-3">
                                   <img src={p.user.avatarUrl} className="w-10 h-10 rounded-full" alt=""/>
                                   <div><p className="font-bold text-sm">{p.user.name}</p>{p.attendance === 'present' && <p className="text-[10px] text-green-600 font-bold">{t('qr_status_attended')}</p>}</div>
                               </div>
                               <div className="flex gap-2">
                                   {!p.attendance && (
                                       <button onClick={() => handleNoShow(hostRateListModal.game!.id, p.userId)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg" title="Mark No Show"><UserMinus size={18} /></button>
                                   )}
                                   {hasRatedTarget(hostRateListModal.game!.id, p.userId, 'host_rating_participant') ? (
                                       <span className="text-[10px] bg-green-100 text-green-600 px-3 py-1.5 rounded-full font-black"><Check size={10} /> {t('history_rated')}</span>
                                   ) : (
                                       <button onClick={() => setReviewModalState({ isOpen: true, gameId: hostRateListModal.game!.id, targetId: p.userId, targetName: p.user.name, role: 'host_rating_participant', sport: hostRateListModal.game!.sport, gameLevel: hostRateListModal.game!.level })} className="bg-white border border-yellow-400 text-yellow-600 px-4 py-1.5 rounded-xl text-xs font-black">{t('history_rate_btn')}</button>
                                   )}
                               </div>
                           </div>
                       ))}
                   </div>
               </div>
           </div>
       )}

       {reviewModalState.isOpen && (
           <ReviewModal isOpen={reviewModalState.isOpen} onClose={() => { setReviewModalState({...reviewModalState, isOpen: false}); window.location.reload(); }} gameId={reviewModalState.gameId} reviewerId={user.id} targetUserId={reviewModalState.targetId} targetName={reviewModalState.targetName} role={reviewModalState.role} sport={reviewModalState.sport} gameLevel={reviewModalState.gameLevel} />
       )}

       <div className="bg-white pb-6 pt-12 px-4 rounded-b-[2.5rem] shadow-sm border-b border-gray-100 text-center relative">
          <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4 border-4 border-white shadow-md overflow-hidden"><img src={user.avatarUrl} alt="User" className="w-full h-full object-cover" /></div>
          <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
          <div className="flex justify-center gap-4 w-full max-w-xs mx-auto mt-6">
              <div className="flex-1 bg-green-50 p-3 rounded-2xl"><div className="text-2xl font-black text-primary">{joinedGames.length + joinedTournaments.length}</div><div className="text-[10px] text-gray-500 font-bold uppercase">{t('profile_games_played')}</div></div>
              <div className="flex-1 bg-blue-50 p-3 rounded-2xl"><div className="text-2xl font-black text-secondary">{hostedGames.length + hostedReleases.length}</div><div className="text-[10px] text-gray-500 font-bold uppercase">{t('profile_games_hosted')}</div></div>
          </div>
       </div>

       <div className="flex p-2 bg-white mx-4 mt-4 rounded-2xl shadow-sm border border-gray-100">
           {['info', 'income', 'history'].map((tab) => (
               <button key={tab} onClick={() => setActiveTab(tab as any)} className={`flex-1 py-2 text-sm font-bold rounded-xl transition-all ${activeTab === tab ? 'bg-gray-100 text-gray-900 shadow-inner' : 'text-gray-400'}`}>{t(tab === 'info' ? 'profile_settings' : tab === 'income' ? 'profile_income_records' : 'profile_history')}</button>
           ))}
       </div>

       {activeTab === 'history' && renderHistory()}
       {activeTab === 'income' && renderIncome()}
       
       {activeTab === 'info' && (
           <div className="p-4 space-y-4">
               <div className="space-y-2">
                    <button onClick={() => setLanguage(language === 'en' ? 'zh' : 'en')} className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center group active:scale-[0.99] transition-transform">
                        <div className="flex items-center gap-3"><div className="bg-purple-50 p-2 rounded-lg text-purple-600"><Globe size={20} /></div><span className="font-bold text-gray-700">{t('profile_language')}</span></div>
                        <span className="text-sm text-gray-400 font-bold">{language === 'zh' ? '繁體中文' : 'English'}</span>
                    </button>
                    <button onClick={() => setShowPasswordModal(true)} className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center group active:scale-[0.99] transition-transform">
                        <div className="flex items-center gap-3"><div className="bg-red-50 p-2 rounded-lg text-red-500"><Lock size={20} /></div><span className="font-bold text-gray-700">{t('profile_change_pw')}</span></div>
                        <ChevronRight size={20} className="text-gray-300" />
                    </button>
                    <button onClick={() => navigate('/support')} className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center group active:scale-[0.99] transition-transform">
                        <div className="flex items-center gap-3"><div className="bg-blue-50 p-2 rounded-lg text-blue-600"><Shield size={20} /></div><span className="font-bold text-gray-700">{t('profile_support')}</span></div>
                        <ChevronRight size={20} className="text-gray-300" />
                    </button>
               </div>

               <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100">
                   <div className="flex justify-between items-center mb-4">
                       <h3 className="font-black text-gray-800 flex items-center gap-2"><Bell size={18} className="text-orange-500" /> {t('sub_title')}</h3>
                       <button onClick={() => setShowDistrictModal(true)} className="text-[10px] text-primary font-black uppercase tracking-widest hover:underline">{t('reset')}</button>
                   </div>
                   <div className="space-y-4">
                       <button onClick={() => setShowDistrictModal(true)} className="w-full py-4 bg-gray-50 rounded-2xl text-sm font-black text-gray-600 border border-gray-100 flex items-center justify-center gap-2">
                           <MapPin size={16} /> {t('sub_manage_districts')} ({user.subscriptions?.districts?.length || 0})
                       </button>
                       <div className="pt-2 border-t border-gray-50">
                           <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-3">{t('sub_following')}</span>
                           <div className="flex flex-wrap gap-2">
                               {followedHosts.length > 0 ? followedHosts.map(h => (
                                   <div key={h.id} onClick={() => navigate(`/messenger?chatWith=${h.id}`)} className="flex items-center gap-2 bg-white border border-gray-200 px-3 py-2 rounded-full shadow-sm cursor-pointer active:scale-95 transition-transform">
                                       <img src={h.avatarUrl} className="w-6 h-6 rounded-full" alt="" />
                                       <span className="text-xs font-black text-gray-700">{h.name}</span>
                                   </div>
                               )) : <p className="text-xs text-gray-400 font-bold italic py-2">No followed hosts yet.</p>}
                           </div>
                       </div>
                   </div>
               </div>

               <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100">
                   <div className="flex justify-between items-center mb-4">
                       <h3 className="font-black text-gray-800 flex items-center gap-2"><BarChart2 size={18} className="text-primary" /> {t('profile_edit_levels')}</h3>
                       <button onClick={() => isEditingLevels ? handleSaveLevels() : setIsEditingLevels(true)} className="text-[10px] text-primary font-black uppercase tracking-widest">
                           {isEditingLevels ? <span className="flex items-center gap-1 text-green-600"><Save size={14}/> {t('confirm')}</span> : <span className="flex items-center gap-1"><Edit2 size={14}/> {language === 'zh' ? '修改' : 'Edit'}</span>}
                       </button>
                   </div>
                   <div className="space-y-3">
                       {Object.values(SportType).filter(s => s !== SportType.OTHER).map(sport => (
                           <div key={sport} className="flex justify-between items-center bg-gray-50/50 p-2 rounded-xl">
                               <span className="text-sm font-bold text-gray-600">{SPORT_ICONS[sport]} {sport}</span>
                               {isEditingLevels ? (
                                   <select 
                                      value={editedLevels[sport] || ''} 
                                      onChange={(e) => setEditedLevels({...editedLevels, [sport]: e.target.value})}
                                      className="text-[10px] bg-white border border-gray-200 rounded-lg p-1.5 outline-none font-black text-primary"
                                   >
                                       <option value="">-</option>
                                       {(sport === SportType.BADMINTON ? BADMINTON_LEVELS : sport === SportType.TENNIS ? TENNIS_LEVELS : sport === SportType.VOLLEYBALL ? VOLLEYBALL_LEVELS : sport === SportType.PICKLEBALL ? PICKLEBALL_LEVELS : GENERAL_LEVELS).map(lvl => (
                                           <option key={lvl} value={lvl}>{t(lvl)}</option>
                                       ))}
                                   </select>
                               ) : (
                                   <span className="text-xs font-black text-primary bg-white px-3 py-1 rounded-full shadow-sm">{editedLevels[sport] ? t(editedLevels[sport]) : '-'}</span>
                               )}
                           </div>
                       ))}
                   </div>
               </div>

               <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100">
                   <div className="flex justify-between items-center mb-4">
                       <h3 className="font-black text-gray-800 flex items-center gap-2"><DollarSign size={18} className="text-green-600" /> {t('profile_payment_info')}</h3>
                       <button onClick={() => isEditingPayment ? handleSavePayment() : setIsEditingPayment(true)} className="text-[10px] text-primary font-black uppercase tracking-widest">
                           {isEditingPayment ? <span className="text-green-600">{t('confirm')}</span> : <span>{language === 'zh' ? '修改' : 'Edit'}</span>}
                       </button>
                   </div>
                   <div className="space-y-4">
                       <div className="flex flex-col gap-1">
                           <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{t('profile_payme')}</span>
                           {isEditingPayment ? (
                               <input type="text" value={editedPayment.paymeLink || ''} onChange={(e) => setEditedPayment({...editedPayment, paymeLink: e.target.value})} className="text-sm bg-gray-50 border border-gray-100 rounded-xl p-3 outline-none" placeholder="https://payme.hsbc/..." />
                           ) : (
                               <span className="text-sm font-bold text-gray-700 bg-gray-50 p-3 rounded-xl block truncate">{user.paymentInfo?.paymeLink || '-'}</span>
                           )}
                       </div>
                       <div className="flex flex-col gap-1">
                           <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{t('profile_fps')}</span>
                           {isEditingPayment ? (
                               <input type="text" value={editedPayment.fpsId || ''} onChange={(e) => setEditedPayment({...editedPayment, fpsId: e.target.value})} className="text-sm bg-gray-50 border border-gray-100 rounded-xl p-3 outline-none" placeholder="16888..." />
                           ) : (
                               <span className="text-sm font-bold text-gray-700 bg-gray-50 p-3 rounded-xl block">{user.paymentInfo?.fpsId || '-'}</span>
                           )}
                       </div>
                   </div>
               </div>

               <button onClick={async () => { await logout(); navigate('/'); }} className="w-full bg-white p-5 rounded-[2rem] shadow-sm border border-red-50 flex justify-between items-center mt-6 text-red-500 font-black tracking-widest active:scale-95 transition-transform">
                   <div className="flex items-center gap-3"><LogOut size={20} /><span>LOG OUT</span></div>
               </button>
           </div>
       )}
    </div>
  );
};

const ChangePasswordModal: React.FC<{ isOpen: boolean, onClose: () => void, email: string }> = ({ isOpen, onClose, email }) => {
    const [newPw, setNewPw] = useState('');
    const [confirmPw, setConfirmPw] = useState('');
    const [error, setError] = useState('');
    const { t } = useLanguage();

    if (!isOpen) return null;

    const handleUpdate = () => {
        if (newPw.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }
        if (newPw !== confirmPw) {
            setError('Passwords do not match');
            return;
        }
        updateUserPassword(email, newPw);
        alert('Password updated successfully!');
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl relative animate-in zoom-in-95">
                <button onClick={onClose} className="absolute top-6 right-6 text-gray-400"><X size={20}/></button>
                <h3 className="text-xl font-black mb-6 text-gray-800">{t('profile_change_pw')}</h3>
                
                {error && <div className="mb-4 text-[10px] font-black text-red-500 bg-red-50 p-3 rounded-xl uppercase tracking-widest">{error}</div>}

                <div className="space-y-5">
                    <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">New Password</label>
                        <input type="password" value={newPw} onChange={e => setNewPw(e.target.value)} className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 font-bold" />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Confirm Password</label>
                        <input type="password" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 font-bold" />
                    </div>
                    <button onClick={handleUpdate} className="w-full py-5 bg-secondary text-white font-black rounded-2xl shadow-xl active:scale-95 transition-transform tracking-widest uppercase text-sm mt-4">
                        Update Password
                    </button>
                </div>
            </div>
        </div>
    );
};
