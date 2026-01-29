
import * as React from 'react';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, MapPin, Calendar, Clock, DollarSign, MessageCircle, Share2, Info, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { getCourtReleaseById, updateCourtRelease, deleteCourtRelease } from '../services/storage';
import { CourtRelease, SportType } from '../types';
import { HK_DISTRICTS_ZH, SPORT_ICONS } from '../constants';
import { AuthModal } from '../components/AuthModal';

export const CourtReleaseDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  
  const [release, setRelease] = useState<CourtRelease | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Custom Success Modals
  const [showCancelActivitySuccess, setShowCancelActivitySuccess] = useState(false);
  const [showCancelJoinSuccess, setShowCancelJoinSuccess] = useState(false);

  useEffect(() => {
    if (id) {
        const found = getCourtReleaseById(id);
        setRelease(found);
        setLoading(false);
    }
  }, [id]);

  if (loading) return <div className="p-8 text-center">{t('loading')}</div>;
  if (!release) return <div className="p-8 text-center">Court release not found</div>;

  const handleContactHost = () => {
      if (!user) {
          setShowAuthModal(true);
      } else {
          navigate(`/messenger?chatWith=${release.hostId}`);
      }
  };

  const handleConfirmClick = () => {
      if (!user) {
          setShowAuthModal(true);
      } else {
          setShowPaymentModal(true);
      }
  };

  const handleCancelActivity = () => {
    if (window.confirm(language === 'zh' ? "確定取消活動？如有玩家報名，已收取款項需退回，平台手續將在場主扣除。" : "Confirm cancel activity? Any collected funds will be refunded, and platform fees will be deducted from host.")) {
        deleteCourtRelease(release.id);
        setShowCancelActivitySuccess(true);
        setTimeout(() => {
            navigate('/court-release');
        }, 1500);
    }
  };

  const handleCancelRegistration = () => {
    if (window.confirm(language === 'zh' ? "確定取消報名？如已付款，已收付款項需退回，而平台手續則在扣除用家。" : "Confirm cancel registration? If paid, funds will be refunded, and platform fees will be deducted from you.")) {
        // Reset status to available
        const updated = { ...release, status: 'available' as const };
        updateCourtRelease(updated);
        setRelease(updated);
        setShowCancelJoinSuccess(true);
        setTimeout(() => {
            setShowCancelJoinSuccess(false);
        }, 1500);
    }
  };

  const processPayment = () => {
      setIsProcessing(true);
      setTimeout(() => {
          if (release) {
              const updated = { ...release, status: 'sold' as const };
              updateCourtRelease(updated);
              setRelease(updated);
              setIsProcessing(false);
              setShowPaymentModal(false);
          }
      }, 1500);
  };

  const isHost = user?.id === release.hostId;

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

      {/* Header */}
      <div className="sticky top-0 bg-white/80 backdrop-blur-md z-20 p-4 flex justify-between items-center border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ChevronLeft size={24} />
        </button>
        <h1 className="font-bold text-sm text-gray-500 uppercase tracking-widest">{t('court_release_title')}</h1>
        <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <Share2 size={20} />
        </button>
      </div>

      <div className="p-4">
        {/* Title Section */}
        <div className="flex gap-4 mb-6">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-3xl border border-blue-100 shrink-0">
                {SPORT_ICONS[release.sport || SportType.OTHER]}
            </div>
            <div>
                <h1 className="text-xl font-bold text-gray-900 leading-tight mb-2">{release.courtInfo}</h1>
                <div className="flex items-center gap-2">
                    <span className="bg-gray-100 px-2 py-1 rounded text-xs font-bold text-gray-600">
                        {HK_DISTRICTS_ZH[release.district]}
                    </span>
                    <span className="text-xs text-gray-500">
                        Hosted by <b>{release.host.name}</b>
                    </span>
                </div>
            </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
             <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                 <div className="text-gray-400 text-xs mb-1 flex items-center gap-1"><Calendar size={12}/> Date</div>
                 <div className="font-bold text-sm">{release.date}</div>
             </div>
             <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                 <div className="text-gray-400 text-xs mb-1 flex items-center gap-1"><Clock size={12}/> Time</div>
                 <div className="font-bold text-sm text-secondary">{release.time}</div>
             </div>
        </div>

        <div className="mb-6">
            <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                <DollarSign size={18} className="text-secondary"/> {t('court_fee')}
            </h3>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex justify-between items-center">
                <span className="font-bold text-2xl text-gray-900">${release.price}</span>
                <div className="flex gap-1">
                    {release.paymentMethods.map(pm => (
                        <span key={pm} className="text-[10px] bg-white border border-gray-200 px-2 py-1 rounded shadow-sm">{pm}</span>
                    ))}
                </div>
            </div>
        </div>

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

        {!isHost && release.status === 'sold' && (
            <div className="mb-6">
                 <button 
                    type="button"
                    onClick={(e) => { e.preventDefault(); handleCancelRegistration(); }}
                    className="w-full py-3 bg-red-50 text-red-500 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border border-red-100 active:scale-95 transition-transform"
                >
                    <XCircle size={16} /> {t('detail_cancel_participant')}
                </button>
            </div>
        )}

        {release.remark && (
            <div className="mb-24">
                 <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                    <Info size={18} className="text-gray-400" />
                    {t('detail_desc')}
                 </h3>
                 <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">
                     {release.remark}
                 </p>
            </div>
        )}
      </div>

      {/* Footer Action */}
      <div className="fixed bottom-0 w-full max-w-md bg-white border-t border-gray-200 p-4 pb-8 z-30 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] flex gap-3">
          <button
            onClick={handleContactHost}
            className="flex-1 py-3.5 rounded-xl font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-transform active:scale-95 flex items-center justify-center gap-2"
          >
            <MessageCircle size={20} />
            {t('detail_chat')}
          </button>
          {!isHost && (
              <button
                onClick={handleConfirmClick}
                disabled={release.status === 'sold'}
                className={`flex-[2] py-3.5 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 ${
                    release.status === 'sold' 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-primary hover:bg-green-600 shadow-green-200'
                }`}
              >
                <CheckCircle size={20} />
                {release.status === 'sold' ? 'Sold Out' : t('confirm')}
              </button>
          )}
      </div>

      {/* Payment Confirmation Modal */}
      {showPaymentModal && (
          <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
              <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-in slide-in-from-bottom-10">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-bold">Confirm Booking</h3>
                      <button onClick={() => setShowPaymentModal(false)}><XCircle className="text-gray-400"/></button>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-xl mb-6 border border-gray-100">
                      <div className="flex justify-between items-center mb-2">
                          <span className="text-gray-600">Total Fee</span>
                          <span className="font-bold text-lg text-primary">${release.price}</span>
                      </div>
                      <div className="text-xs text-gray-400 leading-tight">
                          Please settle payment with the host directly after confirmation.
                      </div>
                  </div>

                  <div className="mb-6">
                      <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Accepted Payment</label>
                      <div className="flex flex-wrap gap-2">
                          {release.paymentMethods.map(pm => (
                              <span key={pm} className="bg-white border border-gray-200 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1">
                                  {pm}
                              </span>
                          ))}
                      </div>
                  </div>

                  <button 
                    onClick={processPayment}
                    disabled={isProcessing}
                    className="w-full py-3 rounded-xl font-bold text-white bg-primary shadow-lg shadow-green-200 flex items-center justify-center gap-2 hover:bg-green-600 transition-colors"
                  >
                      {isProcessing ? 'Processing...' : 'Confirm & Pay'}
                  </button>
                  <button 
                    onClick={() => setShowPaymentModal(false)}
                    className="w-full mt-3 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-50"
                  >
                      Cancel
                  </button>
              </div>
          </div>
      )}
    </div>
  );
};
