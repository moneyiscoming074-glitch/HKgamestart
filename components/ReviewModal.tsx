
import * as React from 'react';
import { useState, useEffect, useMemo } from 'react';
import { X, Star, CheckCircle, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { LevelFeedback, Review, SportType } from '../types';
import { addReview } from '../services/storage';
import { BADMINTON_LEVELS, GENERAL_LEVELS, TENNIS_LEVELS, VOLLEYBALL_LEVELS, PICKLEBALL_LEVELS } from '../constants';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameId: string;
  reviewerId: string;
  targetUserId: string;
  role: 'host_rating_participant' | 'participant_rating_host';
  targetName: string;
  sport?: SportType; // To know which levels to show
  gameLevel?: string; // To calculate if it matches
}

export const ReviewModal: React.FC<ReviewModalProps> = ({ 
  isOpen, onClose, gameId, reviewerId, targetUserId, role, targetName, sport, gameLevel 
}) => {
  const { t } = useLanguage();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  
  // New UI State: Is the level a match?
  const [isLevelMatch, setIsLevelMatch] = useState<boolean | null>(null);
  const [assessedLevel, setAssessedLevel] = useState<string>(''); 

  useEffect(() => {
      if (gameLevel && isOpen) {
          setAssessedLevel(gameLevel);
          setIsLevelMatch(null); // Reset selection
      }
  }, [gameLevel, isOpen]);
  
  const levelOptions = useMemo(() => {
      if (sport === SportType.BADMINTON) return BADMINTON_LEVELS;
      if (sport === SportType.TENNIS) return TENNIS_LEVELS;
      if (sport === SportType.VOLLEYBALL) return VOLLEYBALL_LEVELS;
      if (sport === SportType.PICKLEBALL) return PICKLEBALL_LEVELS;
      return GENERAL_LEVELS;
  }, [sport]);

  // Calculate feedback automatically
  const levelFeedback: LevelFeedback = useMemo(() => {
      if (isLevelMatch === true) return 'match';
      if (!gameLevel || !assessedLevel || !levelOptions.includes(gameLevel)) return 'match';
      
      const gameIdx = levelOptions.indexOf(gameLevel);
      const assessedIdx = levelOptions.indexOf(assessedLevel);

      if (assessedIdx < gameIdx) return 'too_weak';
      if (assessedIdx > gameIdx) return 'too_strong';
      return 'match';
  }, [isLevelMatch, assessedLevel, gameLevel, levelOptions]);
  
  if (!isOpen) return null;

  const handleSubmit = () => {
    // If matched, force assessedLevel to equal gameLevel
    const finalAssessedLevel = isLevelMatch ? gameLevel : assessedLevel;

    const newReview: Review = {
      id: `r_${Date.now()}`,
      gameId,
      reviewerId,
      targetUserId,
      role,
      rating,
      assessedLevel: finalAssessedLevel,
      levelFeedback,
      comment,
      createdAt: new Date().toISOString()
    };
    
    addReview(newReview);
    alert(t('rate_success'));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 p-1 text-gray-400 hover:bg-gray-100 rounded-full">
          <X size={20} />
        </button>

        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-2">
             {role === 'host_rating_participant' ? t('rate_title') : t('rate_host_title')}
          </h3>
          <p className="text-sm text-gray-500 mb-6">Target: <span className="font-bold text-gray-800">{targetName}</span></p>

          {/* Level Confirmation UI */}
          <div className="mb-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
             <label className="block text-sm font-bold text-gray-700 mb-3">{t('rate_assessed_level')}</label>
             <div className="text-xs text-gray-500 mb-3 bg-white p-2 rounded border border-gray-200">
                 Expected: <span className="font-bold text-primary">{t(gameLevel || '')}</span>
             </div>

             <div className="flex flex-col gap-2">
                 <button 
                   onClick={() => setIsLevelMatch(true)}
                   className={`p-3 rounded-lg border text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                       isLevelMatch === true 
                       ? 'bg-green-500 text-white border-green-600 shadow-md' 
                       : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                   }`}
                 >
                     <CheckCircle size={16} /> {t('rate_level_confirm')}
                 </button>
                 
                 <button 
                   onClick={() => setIsLevelMatch(false)}
                   className={`p-3 rounded-lg border text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                       isLevelMatch === false 
                       ? 'bg-orange-500 text-white border-orange-600 shadow-md' 
                       : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                   }`}
                 >
                     <AlertTriangle size={16} /> {t('rate_level_diff')}
                 </button>
             </div>

             {/* Show Dropdown ONLY if "Mismatch" is selected */}
             {isLevelMatch === false && (
                 <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                     <label className="block text-xs font-bold text-gray-500 mb-1">Select Actual Level:</label>
                     <select 
                       value={assessedLevel}
                       onChange={(e) => setAssessedLevel(e.target.value)}
                       className="w-full p-2.5 rounded-lg border border-gray-300 text-sm bg-white focus:ring-2 focus:ring-orange-200 outline-none"
                     >
                         {levelOptions.map(lvl => (
                             <option key={lvl} value={lvl}>{t(lvl)}</option>
                         ))}
                     </select>
                     
                     <div className="mt-2 text-center text-xs font-bold">
                         {t('rate_level_q')} 
                         {levelFeedback === 'too_weak' && <span className="text-orange-500 ml-1">{t('rate_too_weak')}</span>}
                         {levelFeedback === 'too_strong' && <span className="text-red-500 ml-1">{t('rate_too_strong')}</span>}
                         {levelFeedback === 'match' && <span className="text-green-500 ml-1">{t('rate_match')}</span>}
                     </div>
                 </div>
             )}
          </div>

          {/* Star Rating */}
          <div className="mb-6 text-center">
             <label className="block text-sm font-bold text-gray-700 mb-2">{t('rate_behavior_q')}</label>
             <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                   <button key={star} onClick={() => setRating(star)} className="focus:outline-none transition-transform active:scale-125">
                      <Star size={32} fill={star <= rating ? "#FACC15" : "none"} className={star <= rating ? "text-yellow-400" : "text-gray-300"} />
                   </button>
                ))}
             </div>
          </div>

          <textarea 
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder={t('rate_comment_ph')}
            className="w-full p-3 rounded-xl border border-gray-200 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-primary"
            rows={3}
          />

          <button 
            onClick={handleSubmit}
            disabled={isLevelMatch === null}
            className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-green-600 shadow-lg shadow-green-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t('rate_submit')}
          </button>
        </div>
      </div>
    </div>
  );
};
