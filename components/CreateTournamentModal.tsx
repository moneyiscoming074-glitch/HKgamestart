
import * as React from 'react';
import { useState, useMemo, useEffect, useRef } from 'react';
import { X, Trophy, MapPin, Calendar, Users, DollarSign, ChevronDown, AlertCircle, Settings } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { District, Region, SportType, Tournament } from '../types';
import { HK_REGIONS, HK_DISTRICTS_ZH, SPORT_ICONS, BADMINTON_LEVELS, TENNIS_LEVELS, VOLLEYBALL_LEVELS, PICKLEBALL_LEVELS, GENERAL_LEVELS, LCSD_VENUES, SPORT_MODES } from '../constants';
import { addTournament } from '../services/storage';

interface CreateTournamentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateTournamentModal: React.FC<CreateTournamentModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { t } = useLanguage();
  const today = new Date().toISOString().split('T')[0];
  const dateInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    sport: SportType.BADMINTON,
    region: Region.KOWLOON,
    district: District.YAU_TSIM_MONG as string, 
    venue: '',
    date: '',
    time: '',
    fee: '500',
    maxTeams: '16',
    level: '',
    mode: '',
    organizer: ''
  });

  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const availableDistricts = useMemo(() => HK_REGIONS[formData.region] || [], [formData.region]);
  
  const availableLevels = useMemo(() => {
    if (formData.sport === SportType.BADMINTON) return BADMINTON_LEVELS;
    if (formData.sport === SportType.TENNIS) return TENNIS_LEVELS;
    if (formData.sport === SportType.VOLLEYBALL) return VOLLEYBALL_LEVELS;
    if (formData.sport === SportType.PICKLEBALL) return PICKLEBALL_LEVELS;
    return GENERAL_LEVELS;
  }, [formData.sport]);

  const availableModes = useMemo(() => {
    return SPORT_MODES[formData.sport] || [];
  }, [formData.sport]);

  useEffect(() => {
    setFormData(prev => ({ 
      ...prev, 
      level: availableLevels[0],
      mode: availableModes.length > 0 ? availableModes[0] : ''
    }));
  }, [formData.sport, availableLevels, availableModes]);

  const availableVenues = useMemo(() => {
      return formData.district ? (LCSD_VENUES[formData.district] || []) : [];
  }, [formData.district]);

  if (!isOpen) return null;

  const handleChange = (field: string, value: any) => {
      setFormData(prev => {
          const newData = { ...prev, [field]: value };
          if (field === 'region') {
              const districts = HK_REGIONS[value as Region];
              newData.district = districts[0];
          }
          return newData;
      });
      if (errors[field]) {
          setErrors(prev => ({...prev, [field]: false}));
      }
  };

  const handleSubmit = () => {
      const newErrors: Record<string, boolean> = {};
      if (!formData.title) newErrors.title = true;
      if (!formData.date) newErrors.date = true;
      if (!formData.organizer) newErrors.organizer = true;
      if (!formData.venue) newErrors.venue = true;

      if (Object.keys(newErrors).length > 0) {
          setErrors(newErrors);
          return;
      }

      const newTournament: Tournament = {
          id: `t_${Date.now()}`,
          title: formData.title,
          sport: formData.sport,
          date: formData.date,
          time: formData.time,
          district: formData.district as District,
          location: formData.venue,
          level: formData.level,
          mode: formData.mode,
          fee: Number(formData.fee),
          maxTeams: Number(formData.maxTeams),
          currentTeams: 0,
          status: 'open',
          organizer: formData.organizer,
          imageUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ad0?w=500&q=80' 
      };

      addTournament(newTournament);
      onSuccess();
      onClose();
  };

  const triggerDatePicker = () => {
    if (dateInputRef.current) {
        try {
            (dateInputRef.current as any).showPicker();
        } catch (e) {
            dateInputRef.current.focus();
        }
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl w-full max-w-lg overflow-y-auto max-h-[90vh] shadow-2xl relative">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 text-gray-400 hover:bg-gray-100 rounded-full z-10">
          <X size={20} />
        </button>

        <div className="p-8">
          <div className="flex items-center gap-3 mb-8">
             <div className="bg-yellow-100 p-3 rounded-2xl text-yellow-600">
                <Trophy size={28} />
             </div>
             <div>
                <h3 className="text-2xl font-black text-gray-800">{t('create_tournament_title')}</h3>
                <p className="text-sm text-gray-400 font-bold">填寫比賽詳細資訊</p>
             </div>
          </div>

          <div className="space-y-5">
              <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">比賽名稱 <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    placeholder="例如：2024 夏季匹克球公開賽" 
                    className={`w-full p-4 rounded-2xl border outline-none bg-gray-50 text-gray-800 font-bold transition-all focus:ring-2 focus:ring-primary/20 ${errors.title ? 'border-red-500' : 'border-gray-100'}`}
                    value={formData.title}
                    onChange={e => handleChange('title', e.target.value)}
                  />
              </div>

              <div className="grid grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">運動項目</label>
                      <div className="relative">
                        <select 
                            value={formData.sport} 
                            onChange={e => handleChange('sport', e.target.value)}
                            className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50 appearance-none font-bold text-sm outline-none"
                        >
                            {Object.values(SportType).map(s => <option key={s} value={s}>{s} {SPORT_ICONS[s]}</option>)}
                        </select>
                        <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      </div>
                  </div>
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">主辦單位 <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        placeholder="機構或俱樂部名稱"
                        className={`w-full p-4 rounded-2xl border outline-none bg-gray-50 text-gray-800 font-bold text-sm ${errors.organizer ? 'border-red-500' : 'border-gray-100'}`}
                        value={formData.organizer}
                        onChange={e => handleChange('organizer', e.target.value)}
                      />
                  </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">比賽等級</label>
                      <div className="relative">
                        <select 
                            value={formData.level}
                            onChange={e => handleChange('level', e.target.value)}
                            className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50 appearance-none font-bold text-sm outline-none"
                        >
                            {availableLevels.map(lvl => <option key={lvl} value={lvl}>{t(lvl)}</option>)}
                        </select>
                        <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      </div>
                  </div>
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">比賽賽制</label>
                      <div className="relative">
                        <select 
                            value={formData.mode}
                            onChange={e => handleChange('mode', e.target.value)}
                            disabled={availableModes.length === 0}
                            className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50 appearance-none font-bold text-sm outline-none disabled:opacity-50"
                        >
                            {availableModes.length > 0 ? (
                                availableModes.map(m => <option key={m} value={m}>{t(m)}</option>)
                            ) : (
                                <option value="">不限賽制</option>
                            )}
                        </select>
                        <Settings size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      </div>
                  </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">日期 <span className="text-red-500">*</span></label>
                      <div className="date-input-wrapper" onClick={triggerDatePicker}>
                          <input 
                            ref={dateInputRef}
                            type="date" 
                            min={today}
                            className={`w-full p-4 rounded-2xl border outline-none bg-gray-50 text-gray-800 font-bold text-sm cursor-pointer ${errors.date ? 'border-red-500' : 'border-gray-100'}`}
                            value={formData.date}
                            onChange={e => handleChange('date', e.target.value)}
                          />
                      </div>
                  </div>
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">時間</label>
                      <input 
                        type="text" 
                        placeholder="例如：09:00 - 18:00"
                        className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50 text-gray-800 font-bold text-sm outline-none" 
                        value={formData.time}
                        onChange={e => handleChange('time', e.target.value)}
                      />
                  </div>
              </div>

              <div className="bg-gray-50 p-5 rounded-3xl border border-gray-100 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">{t('create_region')}</label>
                        <select 
                            value={formData.region}
                            onChange={e => handleChange('region', e.target.value)}
                            className="w-full p-2.5 rounded-xl border border-gray-200 text-sm bg-white font-bold outline-none"
                        >
                            {Object.values(Region).map(r => <option key={r} value={r}>{t(`region_${r.toLowerCase().replace(' ', '_')}`)}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">{t('create_district')}</label>
                        <select 
                            value={formData.district}
                            onChange={e => handleChange('district', e.target.value)}
                            className="w-full p-2.5 rounded-xl border border-gray-200 text-sm bg-white font-bold outline-none"
                        >
                            {availableDistricts.map(d => <option key={d} value={d}>{HK_DISTRICTS_ZH[d]}</option>)}
                        </select>
                    </div>
                  </div>
                  <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">比賽場館 <span className="text-red-500">*</span></label>
                      <div className="relative">
                          <input 
                            list="tournament-venues"
                            type="text" 
                            placeholder="選擇或輸入場館"
                            className={`w-full p-3 rounded-xl border text-sm bg-white text-gray-800 font-bold outline-none ${errors.venue ? 'border-red-500' : 'border-gray-200'}`}
                            value={formData.venue}
                            onChange={e => handleChange('venue', e.target.value)}
                          />
                          <MapPin size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                      </div>
                      <datalist id="tournament-venues">
                          {availableVenues.map(v => <option key={v} value={v} />)}
                      </datalist>
                  </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">報名費 (HK$)</label>
                      <input 
                        type="number" 
                        placeholder="500" 
                        className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50 text-gray-800 font-black text-lg outline-none" 
                        value={formData.fee}
                        onChange={e => handleChange('fee', e.target.value)}
                      />
                  </div>
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">最大隊伍數</label>
                      <input 
                        type="number" 
                        placeholder="16" 
                        className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50 text-gray-800 font-black text-lg outline-none" 
                        value={formData.maxTeams}
                        onChange={e => handleChange('maxTeams', e.target.value)}
                      />
                  </div>
              </div>
          </div>

          <button 
            onClick={handleSubmit}
            className="w-full bg-secondary text-white font-black py-5 rounded-2xl hover:bg-gray-800 shadow-xl mt-8 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <Trophy size={20} />
            {t('create_tournament_btn')}
          </button>
        </div>
      </div>
    </div>
  );
};
