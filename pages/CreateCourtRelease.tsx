
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, CheckCircle, MapPin, Calendar, Clock, DollarSign, FileText, Check, AlertCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { HK_REGIONS, HK_DISTRICTS_ZH, LCSD_VENUES } from '../constants';
import { District, PaymentMethod, Region, CourtRelease } from '../types';
import { addCourtRelease } from '../services/storage';

export const CreateCourtRelease: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  
  const today = new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState({
      date: '',
      time: '',
      region: Region.KOWLOON,
      district: '',
      venue: '',
      courtDetail: '',
      price: '',
      paymentMethods: [PaymentMethod.PAYME, PaymentMethod.FPS] as PaymentMethod[],
      remark: ''
  });

  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Initialize district if empty
  const availableDistricts = useMemo(() => HK_REGIONS[formData.region] || [], [formData.region]);
  if (!formData.district && availableDistricts.length > 0) {
      setFormData(prev => ({...prev, district: availableDistricts[0]}));
  }

  const availableVenues = useMemo(() => {
      return formData.district ? (LCSD_VENUES[formData.district] || []) : [];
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
      // Clear error
      if (errors[field]) {
          setErrors(prev => ({ ...prev, [field]: false }));
      }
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
          alert("Please login first");
          return;
      }

      // Validation
      const newErrors: Record<string, boolean> = {};
      if (!formData.date) newErrors.date = true;
      if (!formData.time) newErrors.time = true;
      if (!formData.venue) newErrors.venue = true;
      if (!formData.price) newErrors.price = true;

      if (Object.keys(newErrors).length > 0) {
          setErrors(newErrors);
          // Scroll to top or alert
          alert(t('error_required'));
          return;
      }

      setIsSubmitting(true);

      const courtInfo = `${formData.venue} - ${formData.courtDetail || 'Court'}`;

      const newRelease: CourtRelease = {
          id: `cr_${Date.now()}`,
          hostId: user.id,
          host: user,
          date: formData.date,
          time: formData.time,
          district: formData.district as District,
          courtInfo: courtInfo,
          venue: formData.venue,
          courtDetail: formData.courtDetail,
          price: Number(formData.price),
          paymentMethods: formData.paymentMethods,
          remark: formData.remark,
          status: 'available',
          createdAt: new Date().toISOString()
      };

      addCourtRelease(newRelease);

      setTimeout(() => {
          setIsSubmitting(false);
          setShowSuccessModal(true);
          
          // Return to Court Release List page automatically AFTER 2 SECONDS
          setTimeout(() => {
              navigate('/court-release');
          }, 2000);
      }, 500);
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
            <h1 className="text-lg font-bold">{t('create_release_title')}</h1>
        </div>

        <div className="p-4 max-w-md mx-auto space-y-6">
            
            {/* 1. Date */}
            <section>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <Calendar size={16} className="text-secondary"/>
                    {t('create_date')} <span className="text-red-500">*</span>
                </label>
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
                  className={`w-full p-3 rounded-xl border outline-none focus:ring-2 bg-gray-800 text-white dark-date-picker placeholder-gray-500 ${errors.date ? 'border-red-500 ring-red-100' : 'border-gray-700 focus:ring-secondary'}`}
                />
            </section>

            {/* 2. Time */}
            <section>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <Clock size={16} className="text-secondary"/>
                    {t('create_time')}
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. 18:00 - 20:00"
                  value={formData.time}
                  onChange={(e) => handleChange('time', e.target.value)}
                  className={`w-full p-3 rounded-xl border outline-none focus:ring-2 bg-gray-800 text-white placeholder-gray-500 ${errors.time ? 'border-red-500 ring-red-100' : 'border-gray-700 focus:ring-secondary'}`}
                />
            </section>

            {/* 3. Location (Region -> District -> Venue) */}
            <section className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="text-gray-800 font-bold mb-3 flex items-center gap-2">
                    <MapPin className="text-secondary" size={18} />
                    {t('create_district')}
                </h3>
                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs text-gray-400 font-bold uppercase mb-1">{t('create_region')}</label>
                            <select 
                                value={formData.region}
                                onChange={(e) => handleChange('region', e.target.value)}
                                className="w-full p-2 rounded-lg border border-gray-200 bg-white text-sm"
                            >
                                {Object.values(Region).map(r => (
                                    <option key={r} value={r}>{r}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs text-gray-400 font-bold uppercase mb-1">{t('create_district')}</label>
                            <select 
                                value={formData.district}
                                onChange={(e) => handleChange('district', e.target.value)}
                                className="w-full p-2 rounded-lg border border-gray-200 bg-white text-sm"
                            >
                                {availableDistricts.map(d => (
                                    <option key={d} value={d}>{HK_DISTRICTS_ZH[d]}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs text-gray-400 font-bold uppercase mb-1">{t('create_venue')}</label>
                        <input 
                            list="venues-list"
                            type="text" 
                            placeholder="- Select Venue -"
                            value={formData.venue}
                            onChange={(e) => handleChange('venue', e.target.value)}
                            className={`w-full p-3 rounded-lg border outline-none transition-all bg-gray-800 text-white placeholder-gray-500 ${
                              errors.venue ? 'border-red-500 focus:ring-red-200' : 'border-gray-700 focus:ring-secondary'
                            }`}
                        />
                        <datalist id="venues-list">
                            {availableVenues.map(v => (
                                <option key={v} value={v} />
                            ))}
                        </datalist>
                        {errors.venue && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle size={10}/> Venue is required</p>}
                    </div>
                </div>
            </section>

            {/* 4. Court Information (Detail) */}
            <section>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <FileText size={16} className="text-secondary"/>
                    {t('create_court_info')}
                </label>
                <input 
                  type="text" 
                  placeholder={t('create_court_info_ph')}
                  value={formData.courtDetail}
                  onChange={(e) => handleChange('courtDetail', e.target.value)}
                  className="w-full p-3 rounded-xl border outline-none focus:ring-2 bg-gray-800 text-white placeholder-gray-500 border-gray-700 focus:ring-secondary"
                />
            </section>

            {/* 5. Price */}
            <section>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <DollarSign size={16} className="text-secondary"/>
                    {t('create_price')}
                </label>
                <input 
                    type="number" 
                    value={formData.price}
                    onChange={(e) => handleChange('price', e.target.value)}
                    placeholder="100" 
                    className={`w-full p-3 rounded-xl border outline-none focus:ring-2 text-lg font-bold bg-gray-800 text-white placeholder-gray-500 ${errors.price ? 'border-red-500 ring-red-100' : 'border-gray-700 focus:ring-secondary'}`}
                />
            </section>

            {/* 6. Payment Method */}
            <section>
                <label className="block text-sm font-bold text-gray-700 mb-2">{t('create_methods')}</label>
                <div className="flex gap-2 flex-wrap">
                    {[PaymentMethod.PAYME, PaymentMethod.FPS, PaymentMethod.CASH].map((method) => (
                         <label 
                           key={method}
                           className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition select-none ${
                               formData.paymentMethods.includes(method) 
                               ? 'bg-blue-50 border-secondary text-secondary' 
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
                                 formData.paymentMethods.includes(method) ? 'bg-secondary border-secondary' : 'border-gray-300 bg-white'
                             }`}>
                                 {formData.paymentMethods.includes(method) && <Check size={12} className="text-white" />}
                             </div>
                             <span className="text-sm font-medium">{method}</span>
                         </label>
                    ))}
                </div>
            </section>

            {/* 7. Remark */}
            <section>
                <label className="block text-sm font-bold text-gray-700 mb-2">{t('create_desc')}</label>
                <textarea
                    value={formData.remark}
                    onChange={(e) => handleChange('remark', e.target.value)}
                    placeholder="Remarks..."
                    className="w-full p-3 rounded-lg border outline-none min-h-[100px] resize-none bg-gray-800 text-white placeholder-gray-500 border-gray-700 focus:ring-2 focus:ring-secondary"
                />
            </section>

            <button 
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full py-4 bg-secondary text-white font-bold rounded-xl shadow-lg hover:bg-gray-800 transition-all transform active:scale-95 disabled:opacity-70"
            >
                {isSubmitting ? t('loading') : t('create_release_btn')}
            </button>
        </div>
    </div>
  );
};
