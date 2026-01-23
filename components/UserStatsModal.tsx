
import * as React from 'react';
import { useMemo, useState, useEffect } from 'react';
import { X, User as UserIcon, Award, Activity, BarChart2, UserPlus, UserCheck, Bell, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { User, SportType } from '../types';
import { getReviewsForUser, getUserById, toggleHostSubscription, createNotification } from '../services/storage';

interface UserStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
}

export const UserStatsModal: React.FC<UserStatsModalProps> = ({ isOpen, onClose, user }) => {
  const { t, language } = useLanguage();
  const { user: currentUser } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);
  const [showToast, setShowToast] = useState(false);
  
  const [updateCount, setUpdateCount] = useState(0);
  
  // Important: Always use the latest user data including levels
  const freshUser = useMemo(() => getUserById(user.id) || user, [user.id]);
  const reviews = useMemo(() => getReviewsForUser(user.id), [user.id, isOpen]);
  
  useEffect(() => {
     if (isOpen) {
         if (currentUser) {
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

      const wasFollowing = isFollowing;
      toggleHostSubscription(currentUser.id, user.id);
      
      const newStatus = !wasFollowing;
      setIsFollowing(newStatus);
      setUpdateCount(c => c + 1); 

      if (newStatus) {
          setShowToast(true);
          createNotification(
              currentUser.id, 
              'system', 
              language === 'zh' ? '追蹤成功' : 'Follow Success', 
              language === 'zh' ? `你已成功追蹤 ${user.name}！當他發布新活動時你會收到通知。` : `You followed ${user.name}! You'll be notified of new games.`
          );
          createNotification(
              user.id, 
              'system', 
              language === 'zh' ? '新粉絲提示' : 'New Follower', 
              language === 'zh' ? `${currentUser.name} 開始追蹤你了！` : `${currentUser.name} started following you!`
          );
          setTimeout(() => setShowToast(false), 3000);
      }
  };
  
  const levelAccuracy = useMemo(() => {
    if (reviews.length === 0) return 100;
    const matches = reviews.filter(r => r.levelFeedback === 'match').length;
    return Math.round((matches / reviews.length) * 100);
  }, [freshUser.id, reviews]);

  if (!isOpen) return null;

  const isMe = currentUser?.id === user.id;

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
      <div className="bg-white w-full max-w-lg h-[90vh] sm:h-auto sm:max-h-[85vh] sm:rounded-[2.5rem] rounded-t-[2.5rem] flex flex-col shadow-2xl relative">
        
        <button onClick={onClose} className="absolute top-6 right-6 p-2 bg-gray-100 rounded-full z-10 hover:bg-gray-200 transition-colors">
          <X size={20} />
        </button>

        {showToast && (
             <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
                 <div className="bg-green-50 rounded-full p-1"><UserCheck size={16} className="text-white"/></div>
                 <div className="text-xs font-bold uppercase tracking-widest">
                    Subscribed!
                 </div>
             </div>
        )}

        <div className="p-10 text-center border-b border-gray-100 bg-gray-50 rounded-t-[2.5rem] relative">
           <div className="w-28 h-28 rounded-full bg-white mx-auto mb-4 border-4 border-white shadow-lg overflow-hidden relative">
              <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover"/>
           </div>
           
           <h2 className="text-2xl font-black text-gray-900 mb-1">{user.name}</h2>
           <div className="flex items-center justify-center gap-1 mb-6">
               <Award size={14} className="text-primary"/> 
               <span className="text-xs font-black text-gray-600 uppercase tracking-widest">{user.rating} Rating</span>
               <span className="mx-2 text-gray-300">|</span>
               {user.isHostVerified && <span className="flex items-center gap-1 text-[10px] font-black text-blue-500 uppercase tracking-tighter"><ShieldCheck size={12}/> Verified Host</span>}
           </div>
           
           {!isMe && (
               <button 
                 onClick={handleToggleFollow}
                 className={`w-full max-w-xs mx-auto py-4 rounded-2xl text-sm font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md ${
                     isFollowing 
                     ? 'bg-white border-2 border-gray-200 text-gray-500 hover:bg-gray-50' 
                     : 'bg-primary text-white shadow-green-100 hover:bg-green-600'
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
               <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-white/50 py-2 rounded-xl inline-block px-6">
                   Your Public Profile
               </div>
           )}
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
           {/* Section 1: Stats */}
           <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-5 rounded-[2rem] border border-blue-100 text-center shadow-sm">
                 <div className="flex justify-center mb-2 text-blue-600"><Activity size={24}/></div>
                 <div className="text-3xl font-black text-blue-800">{levelAccuracy}%</div>
                 <div className="text-[10px] text-blue-600 font-black uppercase tracking-widest">{t('stats_level_accuracy')}</div>
              </div>
              <div className="bg-purple-50 p-5 rounded-[2rem] border border-purple-100 text-center shadow-sm">
                 <div className="flex justify-center mb-2 text-purple-600"><BarChart2 size={24}/></div>
                 <div className="text-3xl font-black text-purple-800">{user.gamesPlayed}</div>
                 <div className="text-[10px] text-purple-600 font-black uppercase tracking-widest">Games Played</div>
              </div>
           </div>

           {/* Section 2: Self-Defined Levels (Always visible to registered users) */}
           <div>
              <h3 className="font-black text-gray-900 mb-4 flex items-center gap-2 text-lg">
                  <BarChart2 size={20} className="text-primary"/> {t('stats_self_assess')}
              </h3>
              <div className="grid grid-cols-1 gap-3">
                 {freshUser.selfAssessedLevels && Object.entries(freshUser.selfAssessedLevels).length > 0 ? (
                     Object.entries(freshUser.selfAssessedLevels).map(([sport, lvl]) => (
                         <div key={sport} className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl border border-gray-100 shadow-sm transition-transform hover:scale-[1.02]">
                             <span className="text-sm font-black text-gray-700">{sport}</span>
                             <span className="text-xs bg-primary/10 border border-primary/20 px-4 py-1.5 rounded-full text-primary font-black shadow-sm uppercase tracking-tighter">{t(lvl as string)}</span>
                         </div>
                     ))
                 ) : (
                     <div className="text-sm text-gray-400 font-bold italic bg-gray-50 p-6 rounded-2xl text-center border border-dashed border-gray-200">
                        No levels self-assessed yet.
                     </div>
                 )}
              </div>
           </div>

           {/* Section 3: Reviews */}
           <div>
              <h3 className="font-black text-gray-900 mb-4 text-lg">{t('stats_reviews')}</h3>
              <div className="space-y-4">
                 {reviews.length > 0 ? (
                    reviews.map(review => (
                        <div key={review.id} className="bg-white border border-gray-100 p-5 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <span className={`text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-widest ${review.role === 'host_rating_participant' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                                        {review.role === 'host_rating_participant' ? 'Host' : 'Player'}
                                    </span>
                                    <span className="text-[10px] text-gray-400 font-bold tracking-widest">• {new Date(review.createdAt).toLocaleDateString()}</span>
                                </div>
                                <div className="flex items-center text-[10px] font-black uppercase tracking-widest">
                                    {review.levelFeedback === 'match' ? (
                                        <span className="text-green-600 flex items-center gap-1"><UserCheck size={12}/> {t('rate_match')}</span>
                                    ) : (
                                        <span className="text-orange-500 flex items-center gap-1"><Activity size={12}/> {t('stats_mismatch')}</span>
                                    )}
                                </div>
                            </div>
                            {review.comment && <p className="text-sm text-gray-600 italic leading-relaxed font-medium">"{review.comment}"</p>}
                        </div>
                    ))
                 ) : (
                    <div className="text-center text-gray-400 py-10 bg-gray-50 rounded-[2rem] border border-dashed border-gray-200">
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
