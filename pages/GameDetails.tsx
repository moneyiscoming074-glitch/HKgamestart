
import * as React from 'react';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, MapPin, Calendar, DollarSign, Share2, CheckCircle, Upload, ShieldCheck, XCircle, Star, AlertCircle, MessageCircle } from 'lucide-react';
import { SPORT_ICONS, HK_DISTRICTS_ZH } from '../constants';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { AuthModal } from '../components/AuthModal';
import { ReviewModal } from '../components/ReviewModal';
import { UserStatsModal } from '../components/UserStatsModal';
import { ComplaintModal } from '../components/ComplaintModal';
import { PaymentMethod, Participant, User, Game } from '../types';
import { getUserById, getGameById, getGameParticipants, saveGameParticipants } from '../services/storage';

export const GameDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  
  const [game, setGame] = useState<Game | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  
  const [participants, setParticipants] = useState<Participant[]>([]);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showUploadProofModal, setShowUploadProofModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  
  const [reviewModalState, setReviewModalState] = useState<{isOpen: boolean, targetId: string, role: 'host_rating_participant'|'participant_rating_host', targetName: string}>({
      isOpen: false, targetId: '', role: 'host_rating_participant', targetName: ''
  });
  const [statsModalState, setStatsModalState] = useState<{isOpen: boolean, targetUser: User | null}>({
      isOpen: false, targetUser: null
  });

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [proofText, setProofText] = useState('');
  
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
      setShowPaymentModal(true);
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
          joinedAt: new Date().toISOString()
      };
      saveParticipants([...participants, newParticipant]);
      setShowPaymentModal(false);
  };

  const handleSubmitProof = () => {
      if (!user) return;
      saveParticipants(participants.map(p => 
          p.userId === user.id 
          ? { ...p, paymentStatus: 'paid', paymentProof: proofText } 
          : p
      ));
      setShowUploadProofModal(false);
  };

  const handleHostVerify = (pId: string) => {
      saveParticipants(participants.map(p => {
          if (p.id === pId) {
              const commission = game.price * 0.05;
              const net = game.price * 0.95;
              return { ...p, paymentStatus: 'verified', commissionFee: commission, netHostAmount: net };
          }
          return p;
      }));
  };

  const handleHostReject = (pId: string) => {
      saveParticipants(participants.map(p => 
          p.id === pId ? { ...p, paymentStatus: 'pending' } : p
      ));
  };

  const openUserStats = (u: User) => {
      setStatsModalState({ isOpen: true, targetUser: u });
  };

  const openRateModal = (targetId: string, name: string, role: 'host_rating_participant'|'participant_rating_host') => {
      setReviewModalState({
          isOpen: true,
          targetId,
          targetName: name,
          role
      });
  };

  const handleChat = (targetId: string) => {
      if (user) {
          navigate(`/messenger?chatWith=${targetId}`);
      } else {
          setShowAuthModal(true);
      }
  };

  const renderStatusBadge = (status: string) => {
      switch(status) {
          case 'pending': return <span className="bg-red-100 text-red-600 px-2 py-1 rounded text-xs font-bold">{t('status_pending')}</span>;
          case 'paid': return <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-bold">{t('status_paid')}</span>;
          case 'verified': return <span className="bg-green-100 text-green-600 px-2 py-1 rounded text-xs font-bold">{t('status_verified')}</span>;
          default: return null;
      }
  };

  return (
    <div className="bg-white min-h-screen pb-32 relative">
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      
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

      {user && (
          <ComplaintModal 
            isOpen={showComplaintModal}
            onClose={() => setShowComplaintModal(false)}
            gameId={game.id}
            reporterId={user.id}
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
                    <button 
                        onClick={() => openUserStats(game.host)}
                        className="text-xs text-primary font-bold hover:underline flex items-center gap-1"
                    >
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
                 <div className="font-bold text-lg text-gray-900">
                    {game.price === 0 ? t('free') : `$${game.price}`}
                 </div>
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

        {/* --- HOST VIEW: Management Panel --- */}
        {isHost && (
            <div className="bg-gray-900 text-white rounded-2xl p-5 shadow-xl mb-8 border border-gray-800">
                <div className="flex items-center justify-between mb-4 border-b border-gray-700 pb-4">
                    <h2 className="font-bold text-lg flex items-center gap-2">
                        <ShieldCheck className="text-green-400" />
                        {t('host_panel')}
                    </h2>
                    <div className="text-right">
                        <div className="text-xs text-gray-400">{t('host_income')}</div>
                        <div className="font-mono font-bold text-xl text-green-400">
                            ${participants.reduce((acc, p) => acc + (p.netHostAmount || 0), 0).toFixed(1)}
                        </div>
                    </div>
                </div>

                <div className="space-y-3">
                    {participants.length === 0 && <p className="text-gray-500 text-sm text-center py-4">{t('host_no_participants')}</p>}
                    
                    {participants.map(p => (
                        <div key={p.id} className="bg-gray-800 p-3 rounded-xl flex flex-col gap-3">
                            <div className="flex justify-between items-start">
                                <div className="flex items-center gap-3 text-left">
                                    <button onClick={() => openUserStats(p.user)}>
                                        <img src={p.user.avatarUrl} className="w-8 h-8 rounded-full border border-gray-600" alt="" />
                                    </button>
                                    <div>
                                        <div className="font-bold text-sm text-white">{p.user.name}</div>
                                        <div className="text-xs text-gray-400">{new Date(p.joinedAt).toLocaleDateString()}</div>
                                    </div>
                                </div>
                                {renderStatusBadge(p.paymentStatus)}
                            </div>

                            <div className="flex gap-2">
                                {p.paymentStatus === 'paid' && (
                                    <>
                                    <button 
                                      onClick={() => handleHostVerify(p.id)}
                                      className="flex-1 bg-green-600 hover:bg-green-500 text-white text-xs py-2 rounded-lg font-bold"
                                    >
                                        {t('host_verify')}
                                    </button>
                                    <button 
                                      onClick={() => handleHostReject(p.id)}
                                      className="flex-1 bg-red-600/80 hover:bg-red-500 text-white text-xs py-2 rounded-lg font-bold"
                                    >
                                        {t('host_reject')}
                                    </button>
                                    </>
                                )}
                                <button 
                                   onClick={() => openRateModal(p.userId, p.user.name, 'host_rating_participant')}
                                   className="px-3 bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30 text-xs py-2 rounded-lg font-bold flex items-center justify-center"
                                >
                                    <Star size={14} />
                                </button>
                                {/* Host Chat Button */}
                                <button 
                                   onClick={() => handleChat(p.userId)}
                                   className="px-3 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 text-xs py-2 rounded-lg font-bold flex items-center justify-center"
                                >
                                    <MessageCircle size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {/* --- USER VIEW: My Status --- */}
        {!isHost && hasJoined && myParticipantRecord && (
            <div className="bg-white border-2 border-primary/20 rounded-2xl p-5 shadow-sm mb-8">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="font-bold text-gray-800">My Status</h2>
                    {renderStatusBadge(myParticipantRecord.paymentStatus)}
                </div>

                {/* Participant Chat with Host */}
                <button 
                    onClick={() => handleChat(game.hostId)}
                    className="w-full mb-3 py-2 bg-blue-50 text-blue-600 rounded-lg font-bold text-sm hover:bg-blue-100 flex items-center justify-center gap-2"
                >
                    <MessageCircle size={16} /> {t('detail_chat_host')}
                </button>

                {myParticipantRecord.paymentStatus === 'pending' && (
                    <div className="space-y-3">
                        <div className="text-sm text-gray-600 mb-2">
                            Please settle payment to confirm your spot.
                        </div>
                        <button 
                          onClick={() => setShowUploadProofModal(true)}
                          className="w-full bg-primary text-white py-3 rounded-xl font-bold shadow-lg shadow-green-200 hover:bg-green-600 flex items-center justify-center gap-2"
                        >
                            <DollarSign size={18} />
                            {t('pay_btn')} (${game.price})
                        </button>
                    </div>
                )}

                {myParticipantRecord.paymentStatus === 'verified' && (
                     <div className="space-y-3">
                        <div className="bg-green-50 text-green-700 text-sm p-3 rounded-lg flex gap-2">
                            <CheckCircle size={18} className="shrink-0 mt-0.5" />
                            <div>You are all set! See you at the court.</div>
                        </div>
                        <button 
                            onClick={() => openRateModal(game.hostId, game.host.name, 'participant_rating_host')}
                            className="w-full py-2 border border-yellow-400 text-yellow-600 rounded-lg font-bold text-sm hover:bg-yellow-50 flex items-center justify-center gap-2"
                        >
                            <Star size={16} /> Rate Host / Game
                        </button>
                     </div>
                )}

                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
                    <button 
                        onClick={() => setShowComplaintModal(true)}
                        className="text-xs text-red-500 font-bold hover:underline flex items-center gap-1"
                    >
                        <AlertCircle size={12} /> {t('complaint_btn')}
                    </button>
                </div>
            </div>
        )}

        <div className="mb-24">
             <h3 className="font-bold text-gray-900 mb-2">{t('detail_desc')}</h3>
             <p className="text-gray-600 text-sm leading-relaxed">
                 {game.title} hosted by {game.host.name}.
             </p>
        </div>
      </div>
      
      {!isHost && !hasJoined && (
          <div className="fixed bottom-0 w-full max-w-md bg-white border-t border-gray-200 p-4 pb-8 z-30 shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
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
                    isFull 
                    ? 'bg-gray-300 cursor-not-allowed shadow-none' 
                    : 'bg-primary hover:bg-green-600 shadow-green-200'
                }`}
              >
                {isFull ? t('card_full') : t('detail_join_btn')}
              </button>
          </div>
      )}

      {showPaymentModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-in slide-in-from-bottom-10 duration-300">
                  <h3 className="text-lg font-bold mb-4">{t('detail_confirm_title')}</h3>
                  <div className="bg-gray-50 p-4 rounded-xl mb-4 border border-gray-100">
                      <div className="flex justify-between font-bold text-lg">
                          <span>Total</span>
                          <span>HK${game.price}</span>
                      </div>
                  </div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">{t('detail_select_payment')}</label>
                  <div className="space-y-2 mb-6">
                      {game.paymentMethods.map(pm => (
                          <button 
                            key={pm}
                            onClick={() => setSelectedMethod(pm)}
                            className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all ${
                                selectedMethod === pm 
                                ? 'border-primary bg-green-50 text-primary' 
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                              <span className="font-medium">{pm}</span>
                              {selectedMethod === pm && <CheckCircle size={16} />}
                          </button>
                      ))}
                  </div>
                  <div className="flex gap-3">
                      <button onClick={() => setShowPaymentModal(false)} className="flex-1 py-3 rounded-xl font-bold text-gray-600 bg-gray-100">{t('back')}</button>
                      <button onClick={handleConfirmJoin} disabled={!selectedMethod} className="flex-1 py-3 rounded-xl font-bold text-white bg-primary">{t('detail_confirm_btn')}</button>
                  </div>
              </div>
          </div>
      )}
      
      {showUploadProofModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
             <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
                 <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold">{t('pay_title')}</h3>
                    <button onClick={() => setShowUploadProofModal(false)}><XCircle className="text-gray-400"/></button>
                 </div>
                 <div className="relative mb-6">
                     <input type="text" placeholder="Transaction ID" value={proofText} onChange={(e) => setProofText(e.target.value)} className="w-full p-3 rounded-xl border border-gray-300" />
                 </div>
                 <button onClick={handleSubmitProof} disabled={!proofText} className="w-full py-3 rounded-xl font-bold text-white bg-primary">{t('pay_submit')}</button>
             </div>
          </div>
      )}
    </div>
  );
};
