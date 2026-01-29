
import * as React from 'react';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, MapPin, Calendar, DollarSign, Share2, CheckCircle, ShieldCheck, XCircle, Star, MessageCircle, X, CreditCard, Loader2, Users, AlertTriangle } from 'lucide-react';
import { SPORT_ICONS, HK_DISTRICTS_ZH } from '../constants';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { AuthModal } from '../components/AuthModal';
import { ReviewModal } from '../components/ReviewModal';
import { UserStatsModal } from '../components/UserStatsModal';
import { PaymentMethod, Participant, User, Game } from '../types';
import { getGameById, getGameParticipants, saveGameParticipants, deleteGame, removeParticipant } from '../services/storage';

export const GameDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  
  const [game, setGame] = useState<Game | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [participants, setParticipants] = useState<Participant[]>([]);

  const [showConfirmJoinModal, setShowConfirmJoinModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  // Custom Success Modals
  const [showCancelActivitySuccess, setShowCancelActivitySuccess] = useState(false);
  const [showCancelJoinSuccess, setShowCancelJoinSuccess] = useState(false);

  // Stripe Payment State
  const [isPaying, setIsPaying] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const [reviewModalState, setReviewModalState] = useState<{isOpen: boolean, targetId: string, role: 'host_rating_participant'|'participant_rating_host', targetName: string}>({
      isOpen: false, targetId: '', role: 'host_rating_participant', targetName: ''
  });
  const [statsModalState, setStatsModalState] = useState<{isOpen: boolean, targetUser: User | null}>({
      isOpen: false, targetUser: null
  });

  useEffect(() => {
    if (id) {
        const foundGame = getGameById(id);
        setGame(foundGame);
        if (foundGame) {
             const parts = getGameParticipants(id);
             setParticipants(parts);
        }
        setLoading(false);
    }
  }, [id]);

  if (loading) return <div className="p-8 text-center">{t('loading')}</div>;
  if (!game) return <div className="p-8 text-center">Game not found</div>;

  const isHost = user?.id === game.hostId;
  const myParticipantRecord = user ? participants.find(p => p.userId === user.id) : null;
  const hasJoined = !!myParticipantRecord;
  const isPaid = myParticipantRecord?.isPaid || myParticipantRecord?.paymentStatus === 'verified';
  const spotsLeft = game.maxPlayers - participants.length;
  const isFull = spotsLeft <= 0;

  const saveParticipants = (newParticipants: Participant[]) => {
      setParticipants(newParticipants);
      if (game) {
          saveGameParticipants(game.id, newParticipants);
      }
  };

  const handleJoinClick = () => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
    } else {
      setShowConfirmJoinModal(true);
    }
  };

  const handleConfirmJoin = () => {
      if (!user) return;
      const newParticipant: Participant = {
          id: `p_${Date.now()}`,
          gameId: game.id,
          userId: user.id,
          user: user,
          status: 'confirmed',
          paymentStatus: 'pending',
          isPaid: false,
          joinedAt: new Date().toISOString()
      };
      saveParticipants([...participants, newParticipant]);
      setShowConfirmJoinModal(false);
  };

  const handleStripePayment = async () => {
      if (!user || !myParticipantRecord) return;
      setIsPaying(true);
      await new Promise(resolve => setTimeout(resolve, 2000));
      const updatedParticipants = participants.map(p => {
          if (p.userId === user.id) {
              return { ...p, paymentStatus: 'verified' as const, isPaid: true };
          }
          return p;
      });
      saveParticipants(updatedParticipants);
      setIsPaying(false);
      setPaymentSuccess(true);
      setTimeout(() => setPaymentSuccess(false), 3000);
  };

  const handleCancelActivity = () => {
      if (window.confirm(language === 'zh' ? "確定取消活動？如有玩家報名，已收取款項需退回，平台手續將在場主扣除。" : "Confirm cancel activity? Any collected funds will be refunded, and platform fees will be deducted from host.")) {
          deleteGame(game.id);
          setShowCancelActivitySuccess(true);
          setTimeout(() => {
              navigate('/');
          }, 1500);
      }
  };

  const handleCancelRegistration = () => {
      if (!user) return;
      if (window.confirm(language === 'zh' ? "確定取消報名？如已付款，已收付款項需退回，而平台手續則在扣除用家。" : "Confirm cancel registration? If paid, funds will be refunded, and platform fees will be deducted from you.")) {
          removeParticipant(game.id, user.id);
          setShowCancelJoinSuccess(true);
          setTimeout(() => {
              setShowCancelJoinSuccess(false);
              window.location.reload();
          }, 1500);
      }
  };

  const openUserStats = (u: User) => {
      if (isHost || isPaid || u.id === user?.id) {
          setStatsModalState({ isOpen: true, targetUser: u });
      } else {
          alert("只有已付款的參加者可以看到其他參加者的資料。");
      }
  };

  const openRateModal = (targetId: string, name: string, role: 'host_rating_participant'|'participant_rating_host') => {
      setReviewModalState({ isOpen: true, targetId, targetName: name, role });
  };

  const handleChat = (targetId: string) => {
      if (user) {
          navigate(`/messenger?chatWith=${targetId}`);
      } else {
          setShowAuthModal(true);
      }
  };

  const renderStatusBadge = (p: Participant) => {
      if (p.attendance === 'present') return <span className="bg-green-500 text-white px-2 py-1 rounded text-[10px] font-black uppercase tracking-tighter shadow-sm">{t('qr_status_attended')}</span>;
      if (p.attendance === 'no_show') return <span className="bg-red-500 text-white px-2 py-1 rounded text-[10px] font-black uppercase tracking-tighter shadow-sm">NO SHOW</span>;
      if (p.isPaid || p.paymentStatus === 'verified') return <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded text-xs font-bold">{t('status_verified')}</span>;
      if (p.paymentStatus === 'pending') return <span className="bg-red-100 text-red-600 px-2 py-1 rounded text-xs font-bold">{t('status_pending')}</span>;
      return null;
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white shadow-2xl border-x border-gray-200 relative font-sans overflow-x-hidden">
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      
      {/* Cancellation Success Popups (Host) */}
      {showCancelActivitySuccess && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center animate-in zoom-in-95 max-w-xs w-full">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600 border-4 border-red-50">
                      <CheckCircle size={36} strokeWidth={3} />
                  </div>
                  <h3 className="text-xl font-black text-gray-800 text-center">
                    {language === 'zh' ? '場地已取消' : 'Venue Cancelled'}
                  </h3>
              </div>
          </div>
      )}

      {/* Cancellation Success Popups (Participant) */}
      {showCancelJoinSuccess && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center animate-in zoom-in-95 max-w-xs w-full">
                  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4 text-orange-600 border-4 border-orange-50">
                      <CheckCircle size={36} strokeWidth={3} />
                  </div>
                  <h3 className="text-xl font-black text-gray-800 text-center">
                    {language === 'zh' ? '已取消報名' : 'Registration Cancelled'}
                  </h3>
              </div>
          </div>
      )}

      {user && (
          <ReviewModal 
            isOpen={reviewModalState.isOpen}
            onClose={() => setReviewModalState({ ...reviewModalState, isOpen: false })}
            gameId={game.id}
            reviewerId={user.id}
            targetUserId={reviewModalState.targetId}
            targetName={reviewModalState.targetName}
            role={reviewModalState.role}
            sport={game.sport}
            gameLevel={game.level}
          />
      )}

      {statsModalState.targetUser && (
          <UserStatsModal 
             isOpen={statsModalState.isOpen}
             onClose={() => setStatsModalState({ ...statsModalState, isOpen: false })}
             user={statsModalState.targetUser}
          />
      )}

      <div className="sticky top-0 bg-white/80 backdrop-blur-md z-20 p-4 flex justify-between items-center border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ChevronLeft size={24} />
        </button>
        <h1 className="font-bold text-sm text-gray-500 uppercase tracking-widest">{isHost ? t('host_panel') : 'Event Details'}</h1>
        <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <Share2 size={20} />
        </button>
      </div>

      <div className="p-4">
        <div className="flex gap-4 mb-6">
            <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center text-3xl border border-green-100 shrink-0">
                {SPORT_ICONS[game.sport]}
            </div>
            <div>
                <h1 className="text-xl font-bold text-gray-900 leading-tight mb-2">{game.title}</h1>
                <div className="flex items-center gap-2">
                    <span className="px-2 py-1 bg-secondary text-white text-xs rounded font-medium">
                        {t(game.level)}
                    </span>
                    <button onClick={() => openUserStats(game.host)} className="text-xs text-primary font-bold hover:underline flex items-center gap-1">
                        • {game.host.name}
                    </button>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
             <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                 <div className="text-gray-400 text-xs mb-1 flex items-center gap-1"><Calendar size={12}/> {t('detail_time')}</div>
                 <div className="font-bold text-sm">{game.date}</div>
                 <div className="text-xs text-primary font-semibold">{game.time}</div>
             </div>
             <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                 <div className="text-gray-400 text-xs mb-1 flex items-center gap-1"><DollarSign size={12}/> {t('detail_fee')}</div>
                 <div className="font-bold text-lg text-gray-900">{game.price === 0 ? t('free') : `$${game.price}`}</div>
             </div>
        </div>

        <div className="mb-6">
            <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                <MapPin size={18} className="text-primary"/> {t('detail_location')}
            </h3>
            <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-100">
                {HK_DISTRICTS_ZH[game.district]} - {game.location}
            </p>
        </div>

        {/* --- PARTICIPANTS LIST --- */}
        <div className="mb-6">
            <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                <Users size={18} className="text-primary"/> {language === 'zh' ? '參加者名單' : 'Participants'}
            </h3>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex flex-wrap gap-2">
                {participants.length > 0 ? (
                    participants.map(p => (
                        <button 
                            key={p.id} 
                            onClick={() => openUserStats(p.user)}
                            className="px-3 py-1.5 bg-white border border-gray-100 rounded-full text-xs font-bold text-gray-700 shadow-sm active:scale-95 transition-transform"
                        >
                            {p.user.name}
                        </button>
                    ))
                ) : (
                    <span className="text-xs text-gray-400 italic">No participants yet.</span>
                )}
            </div>
            {(isHost || isPaid) && (
                <p className="text-[10px] text-gray-400 mt-2 italic">* 點擊名字查看玩家大數據</p>
            )}
        </div>

        {/* --- HOST VIEW: Cancel Activity --- */}
        {isHost && (
            <div className="mb-6">
                <button 
                    type="button"
                    onClick={(e) => { e.preventDefault(); handleCancelActivity(); }}
                    className="w-full py-3 bg-red-50 text-red-600 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border border-red-100 active:scale-95 transition-transform"
                >
                    <AlertTriangle size={16} /> {t('detail_cancel_host')}
                </button>
            </div>
        )}

        {/* --- USER VIEW: My Status --- */}
        {!isHost && hasJoined && myParticipantRecord && (
            <div className="bg-white border-2 border-primary/20 rounded-2xl p-5 shadow-sm mb-8">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="font-bold text-gray-800">My Status</h2>
                    {renderStatusBadge(myParticipantRecord)}
                </div>

                <div className="grid grid-cols-2 gap-2 mb-4">
                    <button 
                        onClick={() => handleChat(game.hostId)}
                        className="py-2 bg-blue-50 text-blue-600 rounded-lg font-bold text-sm hover:bg-blue-100 flex items-center justify-center gap-2"
                    >
                        <MessageCircle size={16} /> {t('detail_chat')}
                    </button>
                    <button 
                        type="button"
                        onClick={(e) => { e.preventDefault(); handleCancelRegistration(); }}
                        className="py-2 bg-red-50 text-red-500 rounded-lg font-bold text-sm hover:bg-red-100 flex items-center justify-center gap-2 active:scale-95 transition-transform"
                    >
                        <XCircle size={16} /> {t('detail_cancel_participant')}
                    </button>
                </div>

                {!myParticipantRecord.isPaid ? (
                    <div className="space-y-4">
                        {paymentSuccess ? (
                            <div className="bg-green-50 text-green-600 p-4 rounded-xl flex items-center justify-center gap-2 animate-in zoom-in-95">
                                <CheckCircle size={20} />
                                <span className="font-bold">支付成功！</span>
                            </div>
                        ) : (
                            <button 
                              onClick={handleStripePayment}
                              disabled={isPaying}
                              className={`w-full py-4 rounded-xl font-black shadow-lg flex items-center justify-center gap-3 transition-all active:scale-95 ${
                                  isPaying ? 'bg-gray-200 text-gray-400' : 'bg-indigo-600 text-white shadow-indigo-200'
                              }`}
                            >
                                {isPaying ? <><Loader2 size={20} className="animate-spin" />支付處理中...</> : <><CreditCard size={20} />Stripe 安全支付 (${game.price})</>}
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="space-y-3">
                        {myParticipantRecord.attendance !== 'present' && (
                            <div className="bg-blue-50 text-secondary text-sm p-4 rounded-2xl flex gap-3 border border-blue-100">
                                <ShieldCheck size={24} className="shrink-0 mt-1" />
                                <div>
                                    <p className="font-bold mb-1">{language === 'zh' ? '已完成支付' : 'Payment Completed'}</p>
                                    <p className="text-xs opacity-80">
                                        {language === 'zh' 
                                            ? '您的名額已確認。請到達場地後按「確認出席」及歡迎評價' 
                                            : 'Your spot is confirmed. Please click "Confirm Attendance" at the venue and feel free to rate.'}
                                    </p>
                                </div>
                            </div>
                        )}
                        <button 
                            onClick={() => openRateModal(game.hostId, game.host.name, 'participant_rating_host')}
                            className="w-full py-2 border border-yellow-400 text-yellow-600 rounded-lg font-bold text-sm hover:bg-yellow-50 flex items-center justify-center gap-2"
                        >
                            <Star size={16} /> Rate Host / Game
                        </button>
                    </div>
                )}
            </div>
        )}

        <div className="mb-24">
             <h3 className="font-bold text-gray-900 mb-2">{t('detail_desc')}</h3>
             <p className="text-gray-600 text-sm leading-relaxed">
                 {game.description || `${game.title} hosted by ${game.host.name}.`}
             </p>
        </div>
      </div>
      
      {!isHost && !hasJoined && (
          <div className="sticky bottom-0 w-full bg-white border-t border-gray-200 p-4 pb-8 z-30 shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
              <div className="flex justify-between items-center mb-3">
                  <span className="text-sm text-gray-500">
                      <b className={isFull ? "text-red-500" : "text-primary"}>{spotsLeft}</b> {t('card_spots_left')}
                  </span>
                  <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-500">
                     {participants.length}/{game.maxPlayers} Total
                  </span>
              </div>
              <button
                onClick={handleJoinClick}
                disabled={isFull}
                className={`w-full py-3.5 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 ${
                    isFull ? 'bg-gray-300' : 'bg-primary shadow-green-200'
                }`}
              >
                {isFull ? t('card_full') : t('detail_join_btn')}
              </button>
          </div>
      )}

      {showConfirmJoinModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10 duration-300">
                  <h3 className="text-xl font-black mb-2 text-center text-gray-800">{t('detail_confirm_title')}</h3>
                  <p className="text-sm text-gray-400 text-center mb-6">確認報名後即可進入 Stripe 支付頁面。</p>
                  <div className="bg-gray-50 p-5 rounded-3xl mb-8 border border-gray-100 flex justify-between items-center font-black text-xl text-gray-900">
                      <span>{t('court_fee')}</span>
                      <span className="text-primary">HK${game.price}</span>
                  </div>
                  <div className="flex gap-4">
                      <button onClick={() => setShowConfirmJoinModal(false)} className="flex-1 py-4 rounded-2xl font-black text-gray-500 bg-gray-100">
                        {t('back')}
                      </button>
                      <button onClick={handleConfirmJoin} className="flex-1 py-4 rounded-2xl font-black text-white bg-primary">
                        {t('confirm')}
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
