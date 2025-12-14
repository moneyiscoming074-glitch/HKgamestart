import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { HK_REGIONS, HK_DISTRICTS_ZH, SPORT_ICONS, LCSD_VENUES, BADMINTON_LEVELS, GENERAL_LEVELS, TENNIS_LEVELS, SPORT_MODES } from '../constants';
import { District, SportType, PaymentMethod, Region, Game } from '../types';
import { ChevronLeft, DollarSign, Check, Users, AlertCircle, MapPin, ChevronDown, BarChart, Grid, Calendar, Clock, CheckCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { addGame } from '../services/storage';

interface GameFormData {
  sport: SportType;
  customSport?: string;
  region: Region;
  district: string;
  venue: string;
  date: string;
  time: string;
  price: string;
  maxPlayers: string;
  level: string;
  mode: string;
  paymentMethods: PaymentMethod[];
  description: string;
}

export const CreateGame: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  
  // Get today's date for min attribute
  const today = new Date().toISOString().split('T')[0];
  
  const [formData, setFormData] = useState<GameFormData>({
    sport: SportType.BADMINTON,
    customSport: '',
    region: Region.KOWLOON, // Default region
    district: '', // To be filled based on region
    venue: '',
    date: '',
    time: '',
    price: '50',
    maxPlayers: '6',
    level: '',
    mode: '',
    paymentMethods: [PaymentMethod.PAYME, PaymentMethod.FPS],
    description: ''
  });

  // Determine available levels based on selected sport
  const availableLevels = useMemo(() => {
    if (formData.sport === SportType.BADMINTON) return BADMINTON_LEVELS;
    if (formData.sport === SportType.TENNIS) return TENNIS_LEVELS;
    return GENERAL_LEVELS;
  }, [formData.sport]);

  // Determine available modes based on selected sport
  const availableModes = useMemo(() => {
      return SPORT_MODES[formData.sport] || [];
  }, [formData.sport]);

  // Set default level/mode when sport changes
  useEffect(() => {
    if (!formData.level || !availableLevels.includes(formData.level)) {
      setFormData(prev => ({ ...prev, level: availableLevels[Math.floor(availableLevels.length / 2)] })); // Default to middle option
    }
    if (!formData.mode || !availableModes.includes(formData.mode)) {
      setFormData(prev => ({ ...prev, mode: availableModes.length > 0 ? availableModes[0] : '' })); 
    }
  }, [formData.sport, availableLevels, availableModes]);

  // Initialize district if empty
  useEffect(() => {
    if (!formData.district && HK_REGIONS[formData.region]?.length > 0) {
       setFormData(prev => ({...prev, district: HK_REGIONS[formData.region][0]}));
    }
  }, [formData.region]); // Only run when region changes or on mount

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const availableDistricts = useMemo(() => HK_REGIONS[formData.region] || [], [formData.region]);
  const availableVenues = useMemo(() => LCSD_VENUES[formData.district] || [], [formData.district]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (formData.sport === SportType.OTHER && !formData.customSport?.trim()) {
      newErrors.customSport = t('error_required');
    }

    if (!formData.venue.trim()) newErrors.venue = t('error_required');
    if (!formData.date) newErrors.date = t('error_required');
    if (!formData.time) newErrors.time = t('error_required');
    
    if (!formData.price) {
      newErrors.price = t('error_required');
    } else if (Number(formData.price) < 0) {
      newErrors.price = t('error_price_invalid');
    }

    if (!formData.maxPlayers) {
      newErrors.maxPlayers = t('error_required');
    } else if (Number(formData.maxPlayers) < 2) {
      newErrors.maxPlayers = t('error_players_invalid');
    }

    if (formData.paymentMethods.length === 0) {
      newErrors.paymentMethods = t('error_payment_required');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = () => {
    if (validate() && user) {
        setIsSubmitting(true);
        
        // Construct Game Object
        const newGame: Game = {
            id: `g_${Date.now()}`,
            hostId: user.id,
            host: user,
            title: formData.sport === SportType.OTHER && formData.customSport ? formData.customSport : `${formData.sport} @ ${formData.district}`,
            sport: formData.sport,
            date: formData.date,
            time: formData.time,
            district: formData.district as District,
            location: formData.venue,
            price: Number(formData.price),
            paymentMethods: formData.paymentMethods,
            maxPlayers: Number(formData.maxPlayers),
            currentPlayers: 0,
            level: formData.level,
            mode: formData.mode,
            description: formData.description,
            paymentDetails: {
                // Mock payment details for created game
                paymeCode: 'https://payme.hsbc/u/' + user.id,
                fpsId: '1234567'
            }
        };

        // Save to storage
        addGame(newGame);

        setTimeout(() => {
            setIsSubmitting(false);
            setShowSuccessModal(true); // SHOW POPUP
            
            // AUTOMATICALLY REDIRECT BACK TO HOME ('/') AFTER 2s
            setTimeout(() => {
               navigate('/');
            }, 2000);
        }, 500);
    } else {
      if (!user) alert("Please login first.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleChange = (field: keyof GameFormData, value: any) => {
    setFormData(prev => {
        const newData = { ...prev, [field]: value };
        
        // Cascading logic reset
        if (field === 'region') {
            const newDistricts = HK_REGIONS[value as Region];
            if (newDistricts.length > 0) {
                newData.district = newDistricts[0];
                newData.venue = ''; // Reset venue
            }
        } else if (field === 'district') {
            newData.venue = ''; // Reset venue
        }

        return newData;
    });

    if (errors[field]) {
      setErrors(prev => {
        const newErr = { ...prev };
        delete newErr[field];
        return newErr;
      });
    }
  };

  const togglePaymentMethod = (method: PaymentMethod) => {
    setFormData(prev => {
      const exists = prev.paymentMethods.includes(method);
      const newMethods = exists 
        ? prev.paymentMethods.filter(m => m !== method)
        : [...prev.paymentMethods, method];
      
      if (newMethods.length > 0 && errors.paymentMethods) {
        setErrors(prev => {
          const newErr = { ...prev };
          delete newErr.paymentMethods;
          return newErr;
        });
      }
      
      return { ...prev, paymentMethods: newMethods };
    });
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-24 relative">
      {/* 1. Success Modal Popup */}
      {showSuccessModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white p-8 rounded-2xl shadow-2xl flex flex-col items-center animate-in zoom-in-95 max-w-xs w-full">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4 text-green-600 border-4 border-green-50">
                      <CheckCircle size={36} strokeWidth={3} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 text-center">{t('publish_success')}</h3>
              </div>
          </div>
      )}

      {/* Header */}
      <div className="bg-white p-4 sticky top-0 z-10 shadow-sm flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-lg font-bold">{t('create_title')}</h1>
      </div>

      <div className="p-4 max-w-md mx-auto space-y-6">
        
        {/* Sport Selection */}
        <section>
          <label className="block text-sm font-bold text-gray-700 mb-2">{t('create_sport')}</label>
          <div className="grid grid-cols-4 gap-2">
            {Object.values(SportType).map((s) => (
              <button
                key={s}
                onClick={() => handleChange('sport', s)}
                className={`p-2 rounded-lg text-sm border flex flex-col items-center justify-center gap-1 transition-all h-20 ${
                  formData.sport === s 
                    ? 'border-primary bg-green-50 text-primary font-bold shadow-sm ring-1 ring-primary' 
                    : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                 <span className="text-2xl">{SPORT_ICONS[s]}</span>
                 <span className="text-[10px]">{s}</span>
              </button>
            ))}
          </div>
          
          {/* Custom Sport Input (Only if Other is selected) */}
          {formData.sport === SportType.OTHER && (
            <div className="mt-3">
               <input 
                  type="text" 
                  placeholder={t('create_sport_other_ph')}
                  value={formData.customSport}
                  onChange={(e) => handleChange('customSport', e.target.value)}
                  className={`w-full p-3 rounded-lg border outline-none focus:ring-2 bg-gray-800 text-white placeholder-gray-500 ${
                    errors.customSport ? 'border-red-500 focus:ring-red-200' : 'border-gray-700 focus:ring-primary'
                  }`}
               />
               {errors.customSport && <p className="text-red-500 text-xs mt-1">{errors.customSport}</p>}
            </div>
          )}
        </section>

        {/* Level & Mode Selection (2 Cols) */}
        <section className="grid grid-cols-2 gap-3">
            {/* Level */}
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <BarChart size={16} className="text-primary" />
                    {t('create_level')}
                </label>
                <div className="relative">
                    <select 
                      value={formData.level}
                      onChange={(e) => handleChange('level', e.target.value)}
                      className="w-full p-3 rounded-lg border border-gray-200 bg-white focus:ring-2 focus:ring-primary outline-none appearance-none font-medium"
                    >
                        {availableLevels.map(lvl => (
                            <option key={lvl} value={lvl}>{t(lvl)}</option>
                        ))}
                    </select>
                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
            </div>

            {/* Mode (Only if available) */}
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <Grid size={16} className="text-primary" />
                    {t('create_mode')}
                </label>
                <div className="relative">
                    <select 
                      value={formData.mode}
                      onChange={(e) => handleChange('mode', e.target.value)}
                      disabled={availableModes.length === 0}
                      className={`w-full p-3 rounded-lg border border-gray-200 outline-none appearance-none font-medium ${availableModes.length === 0 ? 'bg-gray-100 text-gray-400' : 'bg-white focus:ring-2 focus:ring-primary'}`}
                    >
                        {availableModes.length > 0 ? (
                            availableModes.map(m => (
                                <option key={m} value={m}>{t(m)}</option>
                            ))
                        ) : (
                            <option>N/A</option>
                        )}
                    </select>
                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
            </div>
        </section>

        {/* Cascading Location Selection */}
        <section className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-gray-800 font-bold mb-3 flex items-center gap-2">
                <MapPin className="text-primary" size={18} />
                {t('create_district')}
            </h3>
            
            {/* Region Select */}
            <div className="mb-3">
                <label className="block text-xs text-gray-400 font-bold uppercase mb-1">{t('create_region')}</label>
                <div className="relative">
                    <select 
                    value={formData.region}
                    onChange={(e) => handleChange('region', e.target.value)}
                    className="w-full p-3 rounded-lg border border-gray-200 bg-white focus:ring-2 focus:ring-primary outline-none appearance-none"
                    >
                        {Object.values(Region).map(r => (
                            <option key={r} value={r}>{r === Region.HK_ISLAND ? t('region_hk') : r === Region.KOWLOON ? t('region_kln') : r === Region.NEW_TERRITORIES ? t('region_nt') : t('region_island')}</option>
                        ))}
                    </select>
                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
            </div>

            {/* District Select */}
            <div className="mb-3">
                <label className="block text-xs text-gray-400 font-bold uppercase mb-1">{t('create_district')}</label>
                <div className="relative">
                    <select 
                    value={formData.district}
                    onChange={(e) => handleChange('district', e.target.value)}
                    className="w-full p-3 rounded-lg border border-gray-200 bg-white focus:ring-2 focus:ring-primary outline-none appearance-none"
                    >
                        {availableDistricts.map(d => (
                            <option key={d} value={d}>{HK_DISTRICTS_ZH[d]}</option>
                        ))}
                    </select>
                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
            </div>
            
            {/* Venue Select / Input */}
            <div>
                <label className="block text-xs text-gray-400 font-bold uppercase mb-1">{t('create_venue')}</label>
                <div className="relative">
                    <input 
                        list="venues-list"
                        type="text" 
                        placeholder={t('create_venue_ph')}
                        value={formData.venue}
                        onChange={(e) => handleChange('venue', e.target.value)}
                        className={`w-full p-3 rounded-lg border outline-none transition-all bg-gray-800 text-white placeholder-gray-500 ${
                          errors.venue ? 'border-red-500 focus:ring-red-200' : 'border-gray-700 focus:ring-primary'
                        }`}
                    />
                    <datalist id="venues-list">
                        {availableVenues.map(v => (
                            <option key={v} value={v} />
                        ))}
                    </datalist>
                </div>
                {errors.venue && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle size={10}/> {errors.venue}</p>}
            </div>
        </section>

        {/* Time */}
        <section className="grid grid-cols-2 gap-3">
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <Calendar size={16} className="text-primary"/>
                    {t('create_date')} <span className="text-red-500">*</span>
                </label>
                {/* 2. Date Input with Calendar Picker */}
                <input 
                  type="date" 
                  min={today}
                  value={formData.date}
                  onChange={(e) => handleChange('date', e.target.value)}
                  onClick={(e) => {
                    try {
                        (e.target as HTMLInputElement).showPicker();
                    } catch (error) {
                        // Ignore SecurityError in iframes
                    }
                  }}
                  className={`w-full p-3 rounded-xl border outline-none focus:ring-2 bg-gray-800 text-white dark-date-picker placeholder-gray-500 ${
                    errors.date ? 'border-red-500 focus:ring-red-200' : 'border-gray-700 focus:ring-primary'
                  }`} 
                />
                {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date}</p>}
            </div>
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <Clock size={16} className="text-primary"/>
                    {t('create_time')}
                </label>
                <input 
                  type="time" 
                  value={formData.time}
                  onChange={(e) => handleChange('time', e.target.value)}
                  className={`w-full p-3 rounded-lg border outline-none focus:ring-2 bg-gray-800 text-white dark-date-picker placeholder-gray-500 ${
                    errors.time ? 'border-red-500 focus:ring-red-200' : 'border-gray-700 focus:ring-primary'
                  }`} 
                />
                {errors.time && <p className="text-red-500 text-xs mt-1">{errors.time}</p>}
            </div>
        </section>

        {/* Price & Max Players */}
        <section className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                    <div className="flex items-center gap-2 mb-2 text-gray-800 font-bold text-sm">
                        <DollarSign className="text-green-600" size={16}/>
                        {t('create_price')}
                    </div>
                    <input 
                        type="number" 
                        value={formData.price}
                        onChange={(e) => handleChange('price', e.target.value)}
                        placeholder="50" 
                        className={`w-full p-2 border-b focus:ring-0 outline-none font-mono text-xl bg-gray-800 text-white placeholder-gray-500 rounded-lg ${
                           errors.price ? 'border-red-500' : 'border-gray-700 focus:border-primary'
                        }`} 
                    />
                    {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price}</p>}
                </div>
                <div>
                    <div className="flex items-center gap-2 mb-2 text-gray-800 font-bold text-sm">
                        <Users className="text-blue-600" size={16}/>
                        {t('create_max_players')}
                    </div>
                    <input 
                        type="number" 
                        value={formData.maxPlayers}
                        onChange={(e) => handleChange('maxPlayers', e.target.value)}
                        placeholder="6" 
                        className={`w-full p-2 border-b focus:ring-0 outline-none font-mono text-xl bg-gray-800 text-white placeholder-gray-500 rounded-lg ${
                           errors.maxPlayers ? 'border-red-500' : 'border-gray-700 focus:border-primary'
                        }`} 
                    />
                    {errors.maxPlayers && <p className="text-red-500 text-xs mt-1">{errors.maxPlayers}</p>}
                </div>
            </div>
            
            <div>
                <label className="text-xs text-gray-500 uppercase font-bold block mb-2">{t('create_methods')}</label>
                <div className="flex gap-2 flex-wrap">
                    {[PaymentMethod.PAYME, PaymentMethod.FPS, PaymentMethod.CASH].map((method) => (
                         <label 
                           key={method}
                           className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition select-none ${
                               formData.paymentMethods.includes(method) 
                               ? 'bg-green-50 border-primary text-primary' 
                               : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                           }`}
                         >
                             <input 
                               type="checkbox" 
                               className="hidden"
                               checked={formData.paymentMethods.includes(method)}
                               onChange={() => togglePaymentMethod(method)}
                             />
                             <div className={`w-4 h-4 rounded flex items-center justify-center border ${
                                 formData.paymentMethods.includes(method) ? 'bg-primary border-primary' : 'border-gray-300 bg-white'
                             }`}>
                                 {formData.paymentMethods.includes(method) && <Check size={12} className="text-white" />}
                             </div>
                             <span className="text-sm font-medium">{method}</span>
                         </label>
                    ))}
                </div>
                {errors.paymentMethods && <p className="text-red-500 text-xs mt-2 flex items-center gap-1"><AlertCircle size={10}/> {errors.paymentMethods}</p>}
            </div>
        </section>

        {/* Remarks / Description */}
        <section>
            <label className="block text-sm font-bold text-gray-700 mb-2">{t('create_desc')}</label>
            <textarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder={t('create_remarks_ph')}
                className="w-full p-3 rounded-lg border border-gray-700 bg-gray-800 text-white placeholder-gray-500 focus:ring-2 focus:ring-primary outline-none min-h-[100px] transition-all resize-none"
            />
        </section>

        <button 
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full py-4 bg-primary text-white font-bold rounded-xl shadow-lg shadow-green-200 hover:bg-green-600 transition-all transform active:scale-95 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
            {isSubmitting ? t('loading') : t('create_btn')}
        </button>

      </div>
    </div>
  );
};