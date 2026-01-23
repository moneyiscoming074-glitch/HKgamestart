
import * as React from 'react';
import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { HK_REGIONS, HK_DISTRICTS_ZH, SPORT_ICONS, BADMINTON_LEVELS, GENERAL_LEVELS, TENNIS_LEVELS, VOLLEYBALL_LEVELS, PICKLEBALL_LEVELS, SPORT_MODES, LCSD_VENUES } from '../constants';
import { District, SportType, PaymentMethod, Region, Game, Participant } from '../types';
import { ChevronLeft, CheckCircle, BarChart2, Settings, MapPin, Calendar, Clock, DollarSign, Users, CheckSquare, Square, AlertCircle, ChevronDown } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { addGame, saveGameParticipants } from '../services/storage';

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
  const { user, isAuthenticated } = useAuth();
  const dateInputRef = useRef<HTMLInputElement>(null);
  
  const today = new Date().toISOString().split('T')[0];
  const [formData, setFormData] = useState<GameFormData>({
    sport: SportType.BADMINTON,
    customSport: '',
    region: Region.KOWLOON,
    district: District.YAU_TSIM_MONG,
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

  const [hostParticipates, setHostParticipates] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const availableLevels = useMemo(() => {
    if (formData.sport === SportType.BADMINTON) return BADMINTON_LEVELS;
    if (formData.sport === SportType.TENNIS) return TENNIS_LEVELS;
    if (formData.sport === SportType.VOLLEYBALL) return VOLLEYBALL_LEVELS;
    if (formData.sport === SportType.PICKLEBALL) return PICKLEBALL_LEVELS;
    return GENERAL_LEVELS;
  }, [formData.sport]);

  const availableModes = useMemo(() => SPORT_MODES[formData.sport] || [], [formData.sport]);
  const venuePresets = useMemo(() => {
    const d = formData.district as District;
    return LCSD_VENUES[d] || [];
  }, [formData.district]);
  const availableDistricts = useMemo(() => HK_REGIONS[formData.region] || [], [formData.region]);

  useEffect(() => {
    if (!formData.level || !availableLevels.includes(formData.level)) {
      setFormData(prev => ({ ...prev, level: availableLevels[0] }));
    }
    if (!formData.mode || !availableModes.includes(formData.mode)) {
      setFormData(prev => ({ ...prev, mode: availableModes.length > 0 ? availableModes[0] : '' })); 
    }
  }, [formData.sport, availableLevels, availableModes]);

  useEffect(() => {
    const districts = HK_REGIONS[formData.region];
    if (districts && districts.length > 0 && !districts.includes(formData.district as District)) {
       setFormData(prev => ({...prev, district: districts[0]}));
    }
  }, [formData.region]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.venue.trim()) newErrors.venue = t('error_required');
    if (!formData.date) newErrors.date = t('error_required');
    if (!formData.time) newErrors.time = t('error_required');
    if (formData.price === '' || Number(formData.price) < 0) newErrors.price = t('error_price_invalid');
    if (!formData.maxPlayers || Number(formData.maxPlayers) < 2) newErrors.maxPlayers = t('error_players_invalid');
    if (formData.paymentMethods.length === 0) newErrors.paymentMethods = t('error_payment_required');
    if (formData.sport === SportType.OTHER && !formData.customSport?.trim()) newErrors.customSport = t('error_required');
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = () => {
    if (!isAuthenticated || !user) {
      alert("請先登入才能發布活動");
      return;
    }

    if (validate()) {
        setIsSubmitting(true);
        const gameId = `g_${Date.now()}`;
        const newGame: Game = {
            id: gameId,
            hostId: user.id,
            host: user,
            title: formData.sport === SportType.OTHER && formData.customSport ? formData.customSport : `${formData.sport} @ ${HK_DISTRICTS_ZH[formData.district as District] || formData.district}`,
            sport: formData.sport,
            date: formData.date,
            time: formData.time,
            district: formData.district as District,
            location: formData.venue,
            price: Number(formData.price),
            paymentMethods: formData.paymentMethods,
            maxPlayers: Number(formData.maxPlayers),
            currentPlayers: hostParticipates ? 1 : 0,
            level: formData.level,
            mode: formData.mode,
            description: formData.description,
            participantIds: hostParticipates ? [user.id] : []
        };
        
        addGame(newGame);

        if (hostParticipates) {
            const hostParticipant: Participant = {
                id: `p_host_${Date.now()}`,
                gameId: gameId,
                userId: user.id,
                user: user,
                status: 'confirmed',
                paymentStatus: 'verified', 
                joinedAt: new Date().toISOString()
            };
            saveGameParticipants(gameId, [hostParticipant]);
        }

        setTimeout(() => {
            setIsSubmitting(false);
            setShowSuccessModal(true);
            setTimeout(() => {
               navigate('/');
            }, 2000);
        }, 300);
    } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleChange = (field: keyof GameFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
        setErrors(prev => {
            const newErrs = { ...prev };
            delete newErrs[field];
            return newErrs;
        });
    }
  };

  const togglePaymentMethod = (method: PaymentMethod) => {
    setFormData(prev => {
      const current = prev.paymentMethods;
      const updated = current.includes(method) 
        ? current.filter(m => m !== method) 
        : [...current, method];
      return { ...prev, paymentMethods: updated };
    });
  };

  const inputStyle = "w-full p-4 rounded-2xl border bg-white text-gray-800 placeholder-gray-400 outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm";
  const labelStyle = "block text-sm font-bold text-gray-700 mb-2 flex items-center gap-1";
  const errorTextStyle = "text-xs text-red-500 font-bold mt-1 flex items-center gap-1 animate-in fade-in slide-in-from-top-1";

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
    <div className="max-w-md mx-auto min-h-screen bg-white shadow-2xl border-x border-gray-200 relative overflow-x-hidden">
      {showSuccessModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center animate-in zoom-in-95 max-w-xs w-full">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4 text-green-600 border-4 border-green-50">
                      <CheckCircle size={36} strokeWidth={3} />
                  </div>
                  <h3 className="text-xl font-black text-gray-800 text-center">{t('publish_success')}</h3>
              </div>
          </div>
      )}

      <div className="bg-white p-4 sticky top-0 z-10 shadow-sm flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-lg font-black">{t('create_title')}</h1>
      </div>

      <div className="p-4 space-y-8">
        <section>
          <label className={labelStyle}>{t('create_sport')}</label>
          <div className="grid grid-cols-4 gap-3">
            {Object.values(SportType).map((s) => (
              <button
                key={s}
                onClick={() => handleChange('sport', s)}
                className={`p-2 rounded-2xl text-[10px] border flex flex-col items-center justify-center gap-1 transition-all h-20 bg-white shadow-sm ${
                  formData.sport === s ? 'border-primary ring-2 ring-primary/20 text-primary font-black scale-105 z-10' : 'border-gray-100 text-gray-400 grayscale hover:grayscale-0'
                }`}
              >
                 <span className="text-2xl">{SPORT_ICONS[s]}</span>
                 <span>{s}</span>
              </button>
            ))}
          </div>

          {formData.sport === SportType.OTHER && (
              <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                  <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Specify Sport</label>
                  <input 
                    type="text" 
                    placeholder={t('create_sport_other_ph')}
                    value={formData.customSport}
                    onChange={(e) => handleChange('customSport', e.target.value)}
                    className={`${inputStyle} ${errors.customSport ? 'border-red-500' : 'border-gray-100'}`}
                  />
                  {errors.customSport && <div className={errorTextStyle}><AlertCircle size={12}/> {errors.customSport}</div>}
              </div>
          )}
        </section>

        <div className="grid grid-cols-2 gap-4">
            <section>
                <label className={labelStyle}><BarChart2 size={16} className="text-primary"/> {t('create_level')}</label>
                <div className="relative">
                    <select value={formData.level} onChange={(e) => handleChange('level', e.target.value)} className="w-full p-4 rounded-2xl border border-gray-100 bg-white text-sm outline-none font-bold shadow-sm appearance-none">
                        {availableLevels.map(l => <option key={l} value={l}>{t(l)}</option>)}
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
            </section>
            <section>
                <label className={labelStyle}><Settings size={16} className="text-primary"/> {t('create_mode')}</label>
                <div className="relative">
                    <select value={formData.mode} onChange={(e) => handleChange('mode', e.target.value)} className="w-full p-4 rounded-2xl border border-gray-100 bg-white text-sm outline-none font-bold shadow-sm appearance-none">
                        {availableModes.map(m => <option key={m} value={m}>{t(m)}</option>)}
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
            </section>
        </div>

        <section className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-gray-800 font-black flex items-center gap-2 mb-2"><MapPin className="text-primary" size={20} /> 地區資訊</h3>
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <span className="text-[10px] text-gray-400 font-black uppercase mb-1 block">{t('create_region')}</span>
                        <select value={formData.region} onChange={(e) => handleChange('region', e.target.value as Region)} className="w-full p-2.5 rounded-xl border border-gray-50 bg-gray-50 text-xs font-bold outline-none">
                            {Object.values(Region).map(r => <option key={r} value={r}>{t(`region_${r.toLowerCase().replace(' ', '_')}`)}</option>)}
                        </select>
                    </div>
                    <div>
                        <span className="text-[10px] text-gray-400 font-black uppercase mb-1 block">{t('create_district')}</span>
                        <select value={formData.district} onChange={(e) => handleChange('district', e.target.value)} className="w-full p-2.5 rounded-xl border border-gray-50 bg-gray-50 text-xs font-bold outline-none">
                            {availableDistricts.map(d => <option key={d} value={d}>{HK_DISTRICTS_ZH[d]}</option>)}
                        </select>
                    </div>
                </div>
                <div>
                    <span className="text-[10px] text-gray-400 font-black uppercase mb-1 block">{t('create_venue')}</span>
                    <input 
                      list="venue-suggestions"
                      type="text" 
                      placeholder={t('create_venue_ph')} 
                      value={formData.venue} 
                      onChange={(e) => handleChange('venue', e.target.value)} 
                      className={`${inputStyle} ${errors.venue ? 'border-red-500' : 'border-gray-50 bg-gray-50'} !p-3 text-sm`} 
                    />
                    <datalist id="venue-suggestions">
                      {venuePresets.map(v => <option key={v} value={v} />)}
                    </datalist>
                    {errors.venue && <div className={errorTextStyle}><AlertCircle size={12}/> {errors.venue}</div>}
                </div>
            </div>
        </section>

        <div className="grid grid-cols-2 gap-4">
            <section>
                <label className={labelStyle}><Calendar size={16} className="text-primary"/> {t('create_date')}</label>
                <div className="date-input-wrapper" onClick={triggerDatePicker}>
                    <input 
                        ref={dateInputRef}
                        type="date" 
                        min={today} 
                        value={formData.date} 
                        onChange={(e) => handleChange('date', e.target.value)} 
                        className={`${inputStyle} ${errors.date ? 'border-red-500' : 'border-gray-100'} cursor-pointer !pr-10`} 
                    />
                </div>
                {errors.date && <div className={errorTextStyle}><AlertCircle size={12}/> {errors.date}</div>}
            </section>
            <section>
                <label className={labelStyle}><Clock size={16} className="text-primary"/> {t('create_time')}</label>
                <input 
                    type="text" 
                    placeholder="例如：19:00 - 21:00"
                    value={formData.time} 
                    onChange={(e) => handleChange('time', e.target.value)} 
                    className={`${inputStyle} ${errors.time ? 'border-red-500' : 'border-gray-100'}`} 
                />
                {errors.time && <div className={errorTextStyle}><AlertCircle size={12}/> {errors.time}</div>}
            </section>
        </div>

        <section className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className={labelStyle}><DollarSign size={16} className="text-primary"/> {t('create_price')}</label>
                    <input 
                        type="number" 
                        value={formData.price} 
                        onChange={(e) => handleChange('price', e.target.value)} 
                        className={`${inputStyle} font-black text-xl ${errors.price ? 'border-red-500' : 'border-gray-50 bg-gray-50'}`} 
                    />
                    {errors.price && <div className={errorTextStyle}><AlertCircle size={12}/> {errors.price}</div>}
                </div>
                <div>
                    <label className={labelStyle}><Users size={16} className="text-primary"/> {t('create_max_players')}</label>
                    <input 
                        type="number" 
                        value={formData.maxPlayers} 
                        onChange={(e) => handleChange('maxPlayers', e.target.value)} 
                        className={`${inputStyle} font-black text-xl ${errors.maxPlayers ? 'border-red-500' : 'border-gray-50 bg-gray-50'}`} 
                    />
                    {errors.maxPlayers && <div className={errorTextStyle}><AlertCircle size={12}/> {errors.maxPlayers}</div>}
                </div>
            </div>

            <div className="mt-6 pt-5 border-t border-gray-50">
                <button 
                  onClick={() => setHostParticipates(!hostParticipates)}
                  className={`flex items-center gap-4 w-full p-3 rounded-2xl transition-all ${hostParticipates ? 'bg-green-50' : 'bg-transparent'}`}
                >
                    <div className={`p-1 rounded-lg transition-all ${hostParticipates ? 'bg-primary text-white shadow-md shadow-green-200' : 'bg-gray-100 text-gray-300'}`}>
                        {hostParticipates ? <CheckSquare size={22} /> : <Square size={22} />}
                    </div>
                    <div className="text-left flex-1">
                        <span className={`text-sm font-black block ${hostParticipates ? 'text-gray-900' : 'text-gray-400'}`}>
                            {t('create_host_joins')}
                        </span>
                        {hostParticipates && (
                             <span className="text-[10px] text-primary font-black uppercase tracking-wider flex items-center gap-1">
                                <CheckCircle size={10} /> 自動佔位 1 / {formData.maxPlayers}
                             </span>
                        )}
                    </div>
                </button>
            </div>

            <div className="mt-6 border-t border-gray-50 pt-5">
                <label className="block text-[10px] font-black text-gray-400 uppercase mb-3 px-1">{t('create_methods')}</label>
                <div className="flex gap-2">
                    {[PaymentMethod.PAYME, PaymentMethod.FPS, PaymentMethod.CASH].map(pm => (
                        <button
                            key={pm}
                            onClick={() => togglePaymentMethod(pm)}
                            className={`flex-1 py-3 px-1 rounded-2xl border text-[10px] font-black flex items-center justify-center gap-2 transition-all ${
                                formData.paymentMethods.includes(pm) ? 'border-primary bg-primary/5 text-primary shadow-sm' : 'border-gray-100 text-gray-300 bg-white'
                            }`}
                        >
                            {pm}
                        </button>
                    ))}
                </div>
                {errors.paymentMethods && <div className={errorTextStyle}><AlertCircle size={12}/> {errors.paymentMethods}</div>}
            </div>
        </section>

        <section>
            <label className={labelStyle}>{t('create_desc')}</label>
            <textarea 
                value={formData.description} 
                onChange={(e) => handleChange('description', e.target.value)} 
                placeholder={t('create_remarks_ph')}
                className={`${inputStyle} min-h-[120px] resize-none text-sm border-gray-100 shadow-sm leading-relaxed`}
            />
        </section>

        <button 
            onClick={handleSubmit} 
            disabled={isSubmitting} 
            className={`w-full py-5 bg-primary text-white font-black text-xl rounded-2xl shadow-xl shadow-green-100 active:scale-[0.97] transition-all flex items-center justify-center gap-3 mb-10 ${isSubmitting ? 'opacity-70' : 'hover:bg-green-600'}`}
        >
            {isSubmitting ? <span className="animate-pulse">{t('loading')}</span> : t('create_btn')}
        </button>
      </div>
    </div>
  );
};
