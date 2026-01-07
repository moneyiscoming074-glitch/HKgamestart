
import * as React from 'react';
import { useMemo, useState, useEffect } from 'react';
import { X, User as UserIcon, Award, Activity, BarChart2, UserPlus, UserCheck, Bell } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { User, SportType } from '../types';
import { getReviewsForUser, getUserById, toggleHostSubscription } from '../services/storage';

interface UserStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
}

export const UserStatsModal: React.FC<UserStatsModalProps> = ({ isOpen, onClose, user }) => {
  const { t } = useLanguage();
  const { user: currentUser } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);
  const [showToast, setShowToast] = useState(false);
  
  // Force re-render state
  const [updateCount, setUpdateCount] = useState(0);
  
  const reviews = useMemo(() => getReviewsForUser(user.id), [user.id, isOpen]);
  
  useEffect(() => {
     if (isOpen) {
         if (currentUser) {
             // Fetch freshest data from storage to check subscription
             const latestCurrentUser = getUserById(currentUser.id);
             const subs = latestCurrentUser?.subscriptions?.hosts || [];
             setIsFollowing(subs.includes(user.id));
         } else {
             setIsFollowing(false);
         }
     }
  }, [currentUser, user.id, isOpen, updateCount]);

  const handleToggleFollow = () => {
      if (!currentUser) {
          alert("Please login to follow hosts and receive notifications.");
          return;
      }

      // Perform Toggle
      toggleHostSubscription(currentUser.id, user.id);
      
      // Update Local State immediately for UI feedback
      const newStatus = !isFollowing;
      setIsFollowing(newStatus);
      setUpdateCount(c => c + 1); // Trigger effect to double check

      if (newStatus) {
          setShowToast(true);
          setTimeout(() => setShowToast(false), 3000);
      }
  };
  
  const levelAccuracy = useMemo(() => {
    if (reviews.length === 0) return 100;
    const matches = reviews.filter(r => r.levelFeedback === 'match').length;
    return Math.round((matches / reviews.length) * 100);
  }, [reviews]);

  if (!isOpen) return null;

  const isMe = currentUser?.id === user.id;

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
      <div className="bg-white w-full max-w-lg h-[90vh] sm:h-auto sm:max-h-[85vh] sm:rounded-2xl rounded-t-3xl flex flex-col shadow-2xl relative">
        
        <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full z-10 hover:bg-gray-200 transition-colors">
          <X size={20} />
        </button>

        {/* Success Toast */}
        {showToast && (
             <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
                 <div className="bg-green-500 rounded-full p-1"><UserCheck size={16} className="text-white"/></div>
                 <div className="text-sm">
                    <span className="font-bold block">Subscribed!</span>
                    <span className="opacity-90 text-xs">You will be notified when {user.name} hosts a game.</span>
                 </div>
             </div>
        )}

        {/* Profile Header */}
        <div className="p-8 text-center border-b border-gray-100 bg-gray-50 rounded-t-3xl relative">
           <div className="w-24 h-24 rounded-full bg-white mx-auto mb-4 border-4 border-white shadow-lg overflow-hidden relative">
              <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover"/>
           </div>
           
           <h2 className="text-2xl font-bold text-gray-900 mb-1">{user.name}</h2>
           <p className="text-sm text-gray-500 mb-6 flex items-center justify-center gap-2">
               <span>Joined 2023</span>
               <span>•</span>
               <span className="flex items-center gap-1"><Award size={14} className="text-primary"/> {user.rating} Rating</span>
           </p>
           
           {!isMe && (
               <button 
                 onClick={handleToggleFollow}
                 className={`w-full max-w-xs mx-auto py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md ${
                     isFollowing 
                     ? 'bg-white border-2 border-gray-200 text-gray-600 hover:bg-gray-50' 
                     : 'bg-primary text-white shadow-green-200 hover:bg-green-600'
                 }`}
               >
                   {isFollowing ? (
                       <><UserCheck size={20} /> {t('sub_unfollow_btn')}</>
                   ) : (
                       <><UserPlus size={20} /> {t('sub_follow_btn')}</>
                   )}
               </button>
           )}
           {isMe && (
               <div className="text-sm text-gray-400 italic bg-white/50 py-2 rounded-lg inline-block px-4">
                   This is your public profile view
               </div>
           )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
           {/* Section 1: Stats */}
           <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-center">
                 <div className="flex justify-center mb-2 text-blue-600"><Activity size={24}/></div>
                 <div className="text-3xl font-bold text-blue-800">{levelAccuracy}%</div>
                 <div className="text-xs text-blue-600 font-bold uppercase tracking-wide">{t('stats_level_accuracy')}</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 text-center">
                 <div className="flex justify-center mb-2 text-purple-600"><BarChart2 size={24}/></div>
                 <div className="text-3xl font-bold text-purple-800">{user.gamesPlayed}</div>
                 <div className="text-xs text-purple-600 font-bold uppercase tracking-wide">Games Played</div>
              </div>
           </div>

           {/* Section 2: Self-Defined Levels */}
           <div>
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2 text-lg">
                  <BarChart2 size={20} className="text-primary"/> {t('stats_self_assess')}
              </h3>
              <div className="space-y-2">
                 {user.selfAssessedLevels && Object.entries(user.selfAssessedLevels).length > 0 ? (
                     Object.entries(user.selfAssessedLevels).map(([sport, lvl]) => (
                         <div key={sport} className="flex justify-between items-center bg-gray-50 p-3 rounded-xl border border-gray-100">
                             <span className="text-sm font-bold text-gray-700">{sport}</span>
                             <span className="text-xs bg-white border border-primary/20 px-3 py-1 rounded-full text-primary font-bold shadow-sm">{t(lvl as string)}</span>
                         </div>
                     ))
                 ) : (
                     <div className="text-sm text-gray-400 italic bg-gray-50 p-4 rounded-xl text-center border border-dashed border-gray-200">
                        User hasn't defined levels yet.
                     </div>
                 )}
              </div>
           </div>

           {/* Section 3: Reviews */}
           <div>
              <h3 className="font-bold text-gray-800 mb-3 text-lg">{t('stats_reviews')}</h3>
              <div className="space-y-3">
                 {reviews.length > 0 ? (
                    reviews.map(review => (
                        <div key={review.id} className="bg-white border border-gray-100 p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${review.role === 'host_rating_participant' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                                        {review.role === 'host_rating_participant' ? 'Host' : 'Player'}
                                    </span>
                                    <span className="text-xs text-gray-400">• {new Date(review.createdAt).toLocaleDateString()}</span>
                                </div>
                                <div className="flex items-center text-xs font-bold">
                                    {review.levelFeedback === 'match' ? (
                                        <span className="text-green-600 flex items-center gap-1"><UserCheck size={12}/> {t('rate_match')}</span>
                                    ) : (
                                        <span className="text-orange-500 flex items-center gap-1"><Activity size={12}/> {t('stats_mismatch')}</span>
                                    )}
                                </div>
                            </div>
                            {review.comment && <p className="text-sm text-gray-600 italic leading-relaxed">"{review.comment}"</p>}
                        </div>
                    ))
                 ) : (
                    <div className="text-center text-gray-400 py-6 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                        {t('stats_no_reviews')}
                    </div>
                 )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
