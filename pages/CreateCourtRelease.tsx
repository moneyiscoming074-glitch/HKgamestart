
import * as React from 'react';
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, CheckCircle, MapPin, Calendar, Clock, DollarSign, FileText, Check, AlertCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { HK_REGIONS, HK_DISTRICTS_ZH, LCSD_VENUES, SPORT_ICONS } from '../constants';
import { District, PaymentMethod, Region, CourtRelease, SportType } from '../types';
import { addCourtRelease } from '../services/storage';

export const CreateCourtRelease: React.FC = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  
  const today = new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState({
      sport: SportType.BADMINTON,
      customSport: '',
      date: '',
      time: '',
      region: Region.KOWLOON,
      district: District.YAU_TSIM_MONG,
      venue: '',
      courtDetail: '',
      price: '100',
      paymentMethods: [PaymentMethod.PAYME, PaymentMethod.FPS] as PaymentMethod[],
      remark: ''
  });

  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const availableDistricts = useMemo(() => HK_REGIONS[formData.region] || [], [formData.region]);
  
  const venuePresets = useMemo(() => {
    return LCSD_VENUES[formData.district as District] || [];
  }, [formData.district]);

  const handleChange = (field: string, value: any) => {
      setFormData(prev => {
          const newData = { ...prev, [field]: value };
          if (field === 'region') {
              const newDistricts = HK_REGIONS[value as Region];
              if (newDistricts.length > 0) {
                  newData.district = newDistricts[0];
                  newData.venue = '';
              }
          } else if (field === 'district') {
              newData.venue = '';
          }
          return newData;
      });
      if (errors[field]) setErrors(prev => ({ ...prev, [field]: false }));
  };

  const togglePaymentMethod = (method: PaymentMethod) => {
      setFormData(prev => {
          const exists = prev.paymentMethods.includes(method);
          const newMethods = exists 
            ? prev.paymentMethods.filter(m => m !== method)
            : [...prev.paymentMethods, method];
          return { ...prev, paymentMethods: newMethods };
      });
  };

  const handleSubmit = () => {
      if (!user) {
          alert(language === 'zh' ? "請先登入" : "Please login first");
          return;
      }
      const newErrors: Record<string, boolean> = {};
      if (!formData.date) newErrors.date = true;
      if (!formData.time) newErrors.time = true;
      if (!formData.venue.trim()) newErrors.venue = true;
      if (formData.price === '' || Number(formData.price) < 0) newErrors.price = true;
      if (formData.sport === SportType.OTHER && !formData.customSport?.trim()) newErrors.customSport = true;
      
      if (Object.keys(newErrors).length > 0) {
          setErrors(newErrors);
          return;
      }

      setIsSubmitting(true);
      const courtInfo = `${formData.venue} - ${formData.courtDetail || (language === 'zh' ? '場地' : 'Court')}`;
      const finalSportTitle = formData.sport === SportType.OTHER ? formData.customSport : formData.sport;
      
      const newRelease: CourtRelease = {
          id: `cr_${Date.now()}`,
          hostId: user.id,
          host: user,
          sport: formData.sport,
          date: formData.date,
          time: formData.time,
          district: formData.district as District,
          courtInfo: `${finalSportTitle}: ${courtInfo}`,
          venue: formData.venue,
          courtDetail: formData.courtDetail,
          price: Number(formData.price),
          paymentMethods: formData.paymentMethods,
          remark: formData.remark,
          status: 'available',
          createdAt: new Date().toISOString()
      };
      
      try {
          addCourtRelease(newRelease);
          
          setTimeout(() => {
              setIsSubmitting(false);
              setShowSuccessModal(true);
              // Redirect after showing the success modal for 1.5 seconds
              setTimeout(() => {
                  navigate('/court-release');
              }, 1500);
          }, 500);
      } catch (err) {
          console.error(err);
          setIsSubmitting(false);
          alert("Error publishing court release. Please try again.");
      }
  };

  const inputStyle = "w-full p-3 rounded-xl border border-gray-200 bg-white text-gray-800 placeholder-gray-500 outline-none focus:ring-2 focus:ring-primary/20 transition-all";
  const labelStyle = "block text-sm font-bold text-gray-700 mb-2 flex items-center gap-1";

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white shadow-2xl border-x border-gray-200 relative overflow-x-hidden">
        {showSuccessModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center animate-in zoom-in-95 max-w-xs w-full">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4 text-green-600 border-4 border-green-50">
                      <CheckCircle size={36} strokeWidth={3} />
                  </div>
                  <h3 className="text-xl font-black text-gray-800 text-center">
                    {language === 'zh' ? '發布成功' : 'Published Successfully'}
                  </h3>
              </div>
          </div>
        )}

        <div className="bg-white p-4 sticky top-0 z-10 shadow-sm flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full">
            <ChevronLeft size={24} />
            </button>
            <h1 className="text-lg font-bold">發布場地</h1>
        </div>

        <div className="p-4 space-y-6">
            <section>
              <label className={labelStyle}>選擇運動類別</label>
              <div className="grid grid-cols-4 gap-2">
                {Object.values(SportType).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleChange('sport', s)}
                    className={`p-2 rounded-xl text-[10px] border flex flex-col items-center justify-center gap-1 transition-all h-16 bg-white shadow-sm ${
                      formData.sport === s ? 'border-primary ring-2 ring-primary/20 text-primary font-black' : 'border-gray-100 text-gray-400'
                    }`}
                  >
                     <span className="text-xl">{SPORT_ICONS[s]}</span>
                     <span className="truncate w-full text-center">{s}</span>
                  </button>
                ))}
              </div>

              {formData.sport === SportType.OTHER && (
                  <div className="mt-3 animate-in fade-in slide-in-from-top-2">
                      <input 
                        type="text" 
                        placeholder={t('create_sport_other_ph')}
                        value={formData.customSport}
                        onChange={(e) => handleChange('customSport', e.target.value)}
                        className={`${inputStyle} ${errors.customSport ? 'border-red-500' : ''}`}
                      />
                  </div>
              )}
            </section>

            <div className="grid grid-cols-2 gap-4">
                <section>
                    <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                        <Calendar size={16} className="text-secondary"/> 日期
                    </label>
                    <input 
                      type="date" 
                      min={today} 
                      value={formData.date} 
                      onChange={(e) => handleChange('date', e.target.value)} 
                      className={`${inputStyle} cursor-pointer ${errors.date ? 'border-red-500' : ''}`} 
                    />
                </section>
                <section>
                    <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                        <Clock size={16} className="text-secondary"/> 時間
                    </label>
                    <input 
                      type="text" 
                      placeholder="例如：18:00 - 20:00" 
                      value={formData.time} 
                      onChange={(e) => handleChange('time', e.target.value)} 
                      className={`${inputStyle} ${errors.time ? 'border-red-500' : ''}`} 
                    />
                </section>
            </div>
            
            <section className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <h3 className="text-gray-800 font-bold mb-3 flex items-center gap-2"><MapPin className="text-secondary" size={18} /> 地區</h3>
                <div className="space-y-3">
                    <select value={formData.region} onChange={(e) => handleChange('region', e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg text-sm bg-white outline-none font-bold">
                        {Object.values(Region).map(r => <option key={r} value={r}>{t(`region_${r.toLowerCase().replace(' ', '_')}`)}</option>)}
                    </select>
                    <select value={formData.district} onChange={(e) => handleChange('district', e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg text-sm bg-white outline-none font-bold">
                        {availableDistricts.map(d => <option key={d} value={d}>{HK_DISTRICTS_ZH[d]}</option>)}
                    </select>
                    <input 
                      list="court-venue-presets"
                      type="text" 
                      placeholder="選擇或輸入場地名稱" 
                      value={formData.venue} 
                      onChange={(e) => handleChange('venue', e.target.value)} 
                      className={`${inputStyle} ${errors.venue ? 'border-red-500' : ''}`} 
                    />
                    <datalist id="court-venue-presets">
                      {venuePresets.map(v => <option key={v} value={v} />)}
                    </datalist>
                </div>
            </section>

            <section>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2"><FileText size={16} className="text-secondary"/> 場地細節</label>
                <input type="text" placeholder="例如：5號場, 近門口" value={formData.courtDetail} onChange={(e) => handleChange('courtDetail', e.target.value)} className={inputStyle} />
            </section>

            <section>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2"><DollarSign size={16} className="text-secondary"/> 轉讓費用 ($HKD)</label>
                <input 
                    type="number" 
                    value={formData.price} 
                    onChange={(e) => handleChange('price', e.target.value)} 
                    placeholder="100" 
                    className={`${inputStyle} font-bold text-lg ${errors.price ? 'border-red-500' : ''}`} 
                />
            </section>

            <section>
                <label className="block text-sm font-bold text-gray-700 mb-2">收款方式</label>
                <div className="flex gap-2 flex-wrap">
                    {[PaymentMethod.PAYME, PaymentMethod.FPS, PaymentMethod.CASH].map((method) => (
                         <label key={method} className={`flex-1 flex items-center justify-center gap-2 px-3 py-3 rounded-lg border cursor-pointer transition-all ${formData.paymentMethods.includes(method) ? 'bg-blue-50 border-secondary text-secondary' : 'bg-white border-gray-200 text-gray-400'}`}>
                             <input type="checkbox" className="hidden" checked={formData.paymentMethods.includes(method)} onChange={() => togglePaymentMethod(method)} />
                             <span className="text-sm font-bold">{method}</span>
                         </label>
                    ))}
                </div>
            </section>

            <section>
                <label className="block text-sm font-bold text-gray-700 mb-2">備註</label>
                <textarea value={formData.remark} onChange={(e) => handleChange('remark', e.target.value)} placeholder="如有特別要求請註明..." className={inputStyle + " min-h-[100px] resize-none mb-10"} />
            </section>

            <button type="button" onClick={(e) => { e.preventDefault(); handleSubmit(); }} disabled={isSubmitting} className="w-full py-4 bg-secondary text-white font-black rounded-2xl shadow-xl hover:bg-gray-800 active:scale-95 disabled:opacity-70 transition-all mb-10">
                {isSubmitting ? t('loading') : '發布場地'}
            </button>
        </div>
    </div>
  );
};
