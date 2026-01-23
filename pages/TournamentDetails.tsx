
import * as React from 'react';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, MapPin, Calendar, Users, Trophy, DollarSign, Share2, CheckCircle, XCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { HK_DISTRICTS_ZH, SPORT_ICONS } from '../constants';
import { getTournamentById } from '../services/storage';
import { Tournament, PaymentMethod } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { AuthModal } from '../components/AuthModal';

export const TournamentDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();
  
  const [tournament, setTournament] = useState<Tournament | undefined>(undefined);
  const [isRegistered, setIsRegistered] = useState(false);
  
  // Payment Flow States
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);

  // Default payment methods for tournaments
  const tournamentPaymentMethods = [PaymentMethod.PAYME, PaymentMethod.FPS];

  useEffect(() => {
    if (id) {
        setTournament(getTournamentById(id));
    }
  }, [id]);

  if (!tournament) return <div className="p-8 text-center">Loading...</div>;

  const handleRegisterClick = () => {
      if (!isAuthenticated) {
          setShowAuthModal(true);
      } else {
          setShowPaymentModal(true);
      }
  };

  const processPayment = () => {
      setIsProcessing(true);
      // Simulate API/Storage call
      setTimeout(() => {
          setIsProcessing(false);
          setShowPaymentModal(false);
          setIsRegistered(true);
      }, 1500);
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white shadow-2xl border-x border-gray-200 pb-32 relative overflow-x-hidden font-sans">
       <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />

       {/* Hero Image */}
       <div className="relative h-48 sm:h-64">
           {tournament.imageUrl && <img src={tournament.imageUrl} alt={tournament.title} className="w-full h-full object-cover" />}
           <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
           <button 
             onClick={() => navigate(-1)}
             className="absolute top-4 left-4 p-2 bg-white/20 backdrop-blur rounded-full text-white hover:bg-white/30"
           >
             <ChevronLeft size={24} />
           </button>
       </div>

       <div className="px-4 py-6 -mt-6 rounded-t-3xl bg-white relative">
           <div className="flex justify-between items-start mb-4">
               <div>
                   <span className="text-xs font-bold text-primary uppercase tracking-widest mb-1 block">{tournament.sport}</span>
                   <h1 className="text-2xl font-bold text-gray-900 leading-tight">{tournament.title}</h1>
               </div>
               <div className="bg-gray-100 p-2 rounded-full">
                   <Share2 size={20} className="text-gray-600" />
               </div>
           </div>

           <div className="flex items-center gap-2 mb-6">
                <span className="bg-secondary text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                    <Trophy size={12} /> {t(tournament.level)}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${tournament.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {tournament.status === 'open' ? t('tournament_status_open') : t('tournament_status_full')}
                </span>
           </div>

           {/* Info Grid */}
           <div className="grid grid-cols-2 gap-4 mb-6">
               <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                   <div className="text-gray-400 text-xs font-bold uppercase mb-1 flex items-center gap-1"><Calendar size={12}/> Date</div>
                   <div className="font-bold text-gray-800">{tournament.date}</div>
                   <div className="text-xs text-gray-500">{tournament.time}</div>
               </div>
               <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                   <div className="text-gray-400 text-xs font-bold uppercase mb-1 flex items-center gap-1"><DollarSign size={12}/> {t('tournament_fee_team')}</div>
                   <div className="font-bold text-xl text-primary">${tournament.fee}</div>
               </div>
           </div>

           <div className="space-y-4 mb-8">
               <div className="flex items-start gap-3">
                   <MapPin className="text-gray-400 mt-1" size={20} />
                   <div>
                       <div className="font-bold text-gray-900">{tournament.location}</div>
                       <div className="text-sm text-gray-500">{HK_DISTRICTS_ZH[tournament.district]}</div>
                   </div>
               </div>
               <div className="flex items-start gap-3">
                   <Users className="text-gray-400 mt-1" size={20} />
                   <div>
                       <div className="font-bold text-gray-900">{t('tournament_teams')}</div>
                       <div className="text-sm text-gray-500">{tournament.currentTeams} / {tournament.maxTeams} Registered</div>
                       <div className="w-full bg-gray-200 h-1.5 rounded-full mt-2 max-w-[200px]">
                           <div className="bg-primary h-1.5 rounded-full" style={{ width: `${(tournament.currentTeams/tournament.maxTeams)*100}%` }}></div>
                       </div>
                   </div>
               </div>
           </div>

           <div className="mb-8">
               <h3 className="font-bold text-lg mb-2">About the Tournament</h3>
               <p className="text-gray-600 text-sm leading-relaxed">
                   Join us for the {tournament.title}! Organized by {tournament.organizer}, this event brings together the best {tournament.sport} players from around the region. 
                   Prizes, glory, and fun await. Registration closes 3 days before the event.
               </p>
           </div>

       </div>

       {/* Bottom Action */}
       <div className="fixed bottom-0 w-full max-w-md bg-white border-t border-gray-200 p-4 pb-8 z-30 shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
           <button 
             onClick={handleRegisterClick}
             disabled={isRegistered || tournament.status !== 'open'}
             className={`w-full py-3.5 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 ${
                 isRegistered ? 'bg-green-600' : 
                 tournament.status !== 'open' ? 'bg-gray-300 cursor-not-allowed' : 'bg-primary hover:bg-green-600 shadow-green-200'
             }`}
           >
             {isRegistered ? (
                 <><CheckCircle size={20} /> {t('tournament_registered')}</>
             ) : (
                 <>{tournament.status !== 'open' ? t('tournament_status_full') : t('tournament_register')}</>
             )}
           </button>
       </div>

       {/* Payment Confirmation Modal */}
      {showPaymentModal && (
          <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
              <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-in slide-in-from-bottom-10">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-bold">{t('detail_confirm_title')}</h3>
                      <button onClick={() => setShowPaymentModal(false)}><XCircle className="text-gray-400"/></button>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-xl mb-6 border border-gray-100">
                      <div className="flex justify-between items-center mb-2">
                          <span className="text-gray-600">{t('tournament_fee_team')}</span>
                          <span className="font-bold text-lg text-primary">${tournament.fee}</span>
                      </div>
                      <div className="text-xs text-gray-400 leading-tight">
                          This fee covers team registration. Please complete payment to secure your spot.
                      </div>
                  </div>

                  <div className="mb-6">
                      <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">{t('detail_select_payment')}</label>
                      <div className="space-y-2">
                          {tournamentPaymentMethods.map(pm => (
                              <button 
                                key={pm}
                                onClick={() => setSelectedMethod(pm)}
                                className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all ${
                                    selectedMethod === pm 
                                    ? 'border-primary bg-green-50 text-primary' 
                                    : 'border-gray-200 hover:border-gray-300'
                                }`}
                              >
                                  <div className="flex items-center gap-2">
                                      <span className="font-medium text-sm">{pm}</span>
                                  </div>
                                  {selectedMethod === pm && <CheckCircle size={16} />}
                              </button>
                          ))}
                      </div>
                  </div>

                  <button 
                    onClick={processPayment}
                    disabled={isProcessing || !selectedMethod}
                    className="w-full py-3 rounded-xl font-bold text-white bg-primary shadow-lg shadow-green-200 flex items-center justify-center gap-2 hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                      {isProcessing ? t('loading') : t('pay_btn')}
                  </button>
              </div>
          </div>
      )}
    </div>
  );
};
