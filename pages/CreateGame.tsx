
import * as React from 'react';
import { useState, useMemo, useEffect } from 'react';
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
  
  const today = new Date().toISOString().split('T')[0];
  const [formData, setFormData] = useState<GameFormData>({
    sport: SportType.BADMINTON,
    customSport: '',
    region: Region.KOWLOON,
    district: '',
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

  const availableLevels = useMemo(() => {
    if (formData.sport === SportType.BADMINTON) return BADMINTON_LEVELS;
    if (formData.sport === SportType.TENNIS) return TENNIS_LEVELS;
    return GENERAL_LEVELS;
  }, [formData.sport]);

  const availableModes = useMemo(() => SPORT_MODES[formData.sport] || [], [formData.sport]);

  useEffect(() => {
    if (!formData.level || !availableLevels.includes(formData.level)) {
      setFormData(prev => ({ ...prev, level: availableLevels[Math.floor(availableLevels.length / 2)] }));
    }
    if (!formData.mode || !availableModes.includes(formData.mode)) {
      setFormData(prev => ({ ...prev, mode: availableModes.length > 0 ? availableModes[0] : '' })); 
    }
  }, [formData.sport, availableLevels, availableModes]);

  useEffect(() => {
    if (!formData.district && HK_REGIONS[formData.region]?.length > 0) {
       setFormData(prev => ({...prev, district: HK_REGIONS[formData.region][0]}));
    }
  }, [formData.region]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const availableDistricts = useMemo(() => HK_REGIONS[formData.region] || [], [formData.region]);
  const availableVenues = useMemo(() => LCSD_VENUES[formData.district] || [], [formData.district]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (formData.sport === SportType.OTHER && !formData.customSport?.trim()) newErrors.customSport = t('error_required');
    if (!formData.venue.trim()) newErrors.venue = t('error_required');
    if (!formData.date) newErrors.date = t('error_required');
    if (!formData.time) newErrors.time = t('error_required');
    if (!formData.price || Number(formData.price) < 0) newErrors.price = t('error_price_invalid');
    if (!formData.maxPlayers || Number(formData.maxPlayers) < 2) newErrors.maxPlayers = t('error_players_invalid');
    if (formData.paymentMethods.length === 0) newErrors.paymentMethods = t('error_payment_required');
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = () => {
    if (validate() && user) {
        setIsSubmitting(true);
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
            description: formData.description
        };
        addGame(newGame);
        setTimeout(() => {
            setIsSubmitting(false);
            setShowSuccessModal(true);
            setTimeout(() => {
               navigate('/');
            }, 3000);
        }, 500);
    } else {
      if (!user) alert("Please login first.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleChange = (field: keyof GameFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-24 relative">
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

      <div className="bg-white p-4 sticky top-0 z-10 shadow-sm flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-lg font-bold">{t('create_title')}</h1>
      </div>

      <div className="p-4 max-w-md mx-auto space-y-6">
        <section>
          <label className="block text-sm font-bold text-gray-700 mb-2">{t('create_sport')}</label>
          <div className="grid grid-cols-4 gap-2">
            {Object.values(SportType).map((s) => (
              <button
                key={s}
                onClick={() => handleChange('sport', s)}
                className={`p-2 rounded-lg text-sm border flex flex-col items-center justify-center gap-1 transition-all h-20 ${
                  formData.sport === s ? 'border-primary bg-green-50 text-primary font-bold ring-1 ring-primary' : 'border-gray-200 bg-white text-gray-600'
                }`}
              >
                 <span className="text-2xl">{SPORT_ICONS[s]}</span>
                 <span className="text-[10px]">{s}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-gray-800 font-bold mb-3 flex items-center gap-2"><MapPin className="text-primary" size={18} /> {t('create_district')}</h3>
            <div className="mb-3">
                <select value={formData.region} onChange={(e) => handleChange('region', e.target.value as Region)} className="w-full p-3 rounded-lg border border-gray-200 bg-white appearance-none">
                    {Object.values(Region).map(r => <option key={r} value={r}>{r}</option>)}
                </select>
            </div>
            <div className="mb-3">
                <select value={formData.district} onChange={(e) => handleChange('district', e.target.value)} className="w-full p-3 rounded-lg border border-gray-200 bg-white appearance-none">
                    {availableDistricts.map(d => <option key={d} value={d}>{HK_DISTRICTS_ZH[d]}</option>)}
                </select>
            </div>
            <input type="text" placeholder={t('create_venue_ph')} value={formData.venue} onChange={(e) => handleChange('venue', e.target.value)} className="w-full p-3 rounded-lg border border-gray-700 bg-gray-800 text-white" />
        </section>

        <section className="grid grid-cols-2 gap-3">
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">{t('create_date')}</label>
                <input type="date" min={today} value={formData.date} onChange={(e) => handleChange('date', e.target.value)} className="w-full p-3 rounded-xl border border-gray-700 bg-gray-800 text-white dark-date-picker" />
            </div>
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">{t('create_time')}</label>
                <input type="time" value={formData.time} onChange={(e) => handleChange('time', e.target.value)} className="w-full p-3 rounded-xl border border-gray-700 bg-gray-800 text-white" />
            </div>
        </section>

        <button onClick={handleSubmit} disabled={isSubmitting} className="w-full py-4 bg-primary text-white font-bold rounded-xl shadow-lg hover:bg-green-600 active:scale-95 disabled:opacity-70">
            {isSubmitting ? t('loading') : t('create_btn')}
        </button>
      </div>
    </div>
  );
};
