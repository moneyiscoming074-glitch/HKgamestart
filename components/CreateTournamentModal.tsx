
import * as React from 'react';
import { useState, useMemo } from 'react';
import { X, Trophy, MapPin, Calendar, Users, DollarSign, ChevronDown, AlertCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { District, Region, SportType, Tournament } from '../types';
import { HK_REGIONS, HK_DISTRICTS_ZH, SPORT_ICONS, BADMINTON_LEVELS, TENNIS_LEVELS, GENERAL_LEVELS, LCSD_VENUES } from '../constants';
import { addTournament } from '../services/storage';

interface CreateTournamentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateTournamentModal: React.FC<CreateTournamentModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { t } = useLanguage();
  const today = new Date().toISOString().split('T')[0];
  
  const [formData, setFormData] = useState({
    title: '',
    sport: SportType.BADMINTON,
    region: Region.KOWLOON,
    district: '' as string, 
    venue: '',
    date: '',
    time: '',
    fee: '',
    maxTeams: '16',
    level: '',
    organizer: ''
  });

  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const availableDistricts = useMemo(() => HK_REGIONS[formData.region] || [], [formData.region]);
  
  // Set default district when region changes
  useMemo(() => {
     if (!availableDistricts.includes(formData.district as District) && availableDistricts.length > 0) {
         setFormData(prev => ({...prev, district: availableDistricts[0]}));
     }
  }, [formData.region, availableDistricts]);

  const availableVenues = useMemo(() => {
      return formData.district ? (LCSD_VENUES[formData.district] || []) : [];
  }, [formData.district]);

  const availableLevels = useMemo(() => {
    if (formData.sport === SportType.BADMINTON) return BADMINTON_LEVELS;
    if (formData.sport === SportType.TENNIS) return TENNIS_LEVELS;
    return GENERAL_LEVELS;
  }, [formData.sport]);

  // Set default level
  useMemo(() => {
     if (!formData.level && availableLevels.length > 0) {
         setFormData(prev => ({...prev, level: availableLevels[0]}));
     }
  }, [formData.sport, availableLevels]);

  if (!isOpen) return null;

  const handleChange = (field: string, value: any) => {
      setFormData(prev => ({ ...prev, [field]: value }));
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
          alert("Please fill in required fields.");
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
          fee: Number(formData.fee),
          maxTeams: Number(formData.maxTeams),
          currentTeams: 0,
          status: 'open',
          organizer: formData.organizer,
          imageUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ad0?w=500&q=80' // Placeholder
      };

      addTournament(newTournament);
      onSuccess();
      onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl w-full max-w-lg overflow-y-auto max-h-[90vh] shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 p-1 text-gray-400 hover:bg-gray-100 rounded-full z-10">
          <X size={20} />
        </button>

        <div className="p-6">
          <div className="flex items-center gap-2 mb-6">
             <div className="bg-yellow-100 p-2 rounded-full text-yellow-600">
                <Trophy size={24} />
             </div>
             <h3 className="text-xl font-bold text-gray-800">{t('create_tournament_title')}</h3>
          </div>

          <div className="space-y-4">
              <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Title <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    placeholder="e.g. Summer Cup 2024" 
                    className={`w-full p-3 rounded-xl border outline-none bg-gray-800 text-white placeholder-gray-500 ${errors.title ? 'border-red-500' : 'border-gray-700'}`}
                    value={formData.title}
                    onChange={e => handleChange('title', e.target.value)}
                  />
              </div>

              <div className="grid grid-cols-2 gap-3">
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Sport</label>
                      <div className="relative">
                        <select 
                            value={formData.sport} 
                            onChange={e => handleChange('sport', e.target.value)}
                            className="w-full p-3 rounded-xl border border-gray-200 bg-white appearance-none"
                        >
                            {Object.values(SportType).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      </div>
                  </div>
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Organizer <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        placeholder="Club Name"
                        className={`w-full p-3 rounded-xl border outline-none bg-gray-800 text-white placeholder-gray-500 ${errors.organizer ? 'border-red-500' : 'border-gray-700'}`}
                        value={formData.organizer}
                        onChange={e => handleChange('organizer', e.target.value)}
                      />
                  </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Date <span className="text-red-500">*</span></label>
                      <input 
                        type="date" 
                        min={today}
                        className={`w-full p-3 rounded-xl border outline-none focus:ring-2 bg-gray-800 text-white dark-date-picker placeholder-gray-500 ${errors.date ? 'border-red-500 ring-red-100' : 'border-gray-700 focus:ring-primary'}`}
                        value={formData.date}
                        onChange={e => handleChange('date', e.target.value)}
                        onClick={(e) => {
                          try {
                              (e.target as HTMLInputElement).showPicker();
                          } catch (error) {
                              // Ignore SecurityError in iframes
                          }
                        }}
                      />
                  </div>
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Time</label>
                      <input 
                        type="text" 
                        placeholder="09:00 - 18:00"
                        className="w-full p-3 rounded-xl border border-gray-700 bg-gray-800 text-white placeholder-gray-500" 
                        value={formData.time}
                        onChange={e => handleChange('time', e.target.value)}
                      />
                  </div>
              </div>

              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">{t('create_region')}</label>
                        <div className="relative">
                            <select 
                                value={formData.region}
                                onChange={e => handleChange('region', e.target.value)}
                                className="w-full p-2 rounded-lg border border-gray-200 text-sm bg-white"
                            >
                                {Object.values(Region).map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">{t('create_district')}</label>
                        <div className="relative">
                            <select 
                                value={formData.district}
                                onChange={e => handleChange('district', e.target.value)}
                                className="w-full p-2 rounded-lg border border-gray-200 text-sm bg-white"
                            >
                                {availableDistricts.map(d => <option key={d} value={d}>{HK_DISTRICTS_ZH[d]}</option>)}
                            </select>
                        </div>
                    </div>
                  </div>
                  <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Venue <span className="text-red-500">*</span></label>
                      <input 
                        list="tournament-venues"
                        type="text" 
                        placeholder="Select Venue"
                        className={`w-full p-2 rounded-lg border text-sm bg-gray-800 text-white placeholder-gray-500 ${errors.venue ? 'border-red-500' : 'border-gray-700'}`}
                        value={formData.venue}
                        onChange={e => handleChange('venue', e.target.value)}
                      />
                      <datalist id="tournament-venues">
                          {availableVenues.map(v => <option key={v} value={v} />)}
                      </datalist>
                      {errors.venue && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle size={10}/> Venue is required</p>}
                  </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Fee ($)</label>
                      <input 
                        type="number" 
                        placeholder="500" 
                        className="w-full p-3 rounded-xl border border-gray-700 bg-gray-800 text-white placeholder-gray-500" 
                        value={formData.fee}
                        onChange={e => handleChange('fee', e.target.value)}
                      />
                  </div>
                  <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Max Teams</label>
                      <input 
                        type="number" 
                        placeholder="16" 
                        className="w-full p-3 rounded-xl border border-gray-700 bg-gray-800 text-white placeholder-gray-500" 
                        value={formData.maxTeams}
                        onChange={e => handleChange('maxTeams', e.target.value)}
                      />
                  </div>
              </div>
              
              <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Level</label>
                  <div className="relative">
                    <select 
                        value={formData.level}
                        onChange={e => handleChange('level', e.target.value)}
                        className="w-full p-3 rounded-xl border border-gray-200 bg-white appearance-none"
                    >
                        {availableLevels.map(lvl => <option key={lvl} value={lvl}>{t(lvl)}</option>)}
                    </select>
                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
              </div>

          </div>

          <button 
            onClick={handleSubmit}
            className="w-full bg-secondary text-white font-bold py-3.5 rounded-xl hover:bg-gray-800 shadow-lg mt-6"
          >
            {t('create_tournament_btn')}
          </button>
        </div>
      </div>
    </div>
  );
};
