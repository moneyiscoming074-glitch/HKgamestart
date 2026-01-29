
import * as React from 'react';
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Bell, ChevronLeft, ChevronRight, MapPin, Clock, Filter, ChevronDown, Search } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useLanguage } from '../contexts/LanguageContext';
import { getCourtReleases } from '../services/storage';
import { CourtRelease, SportType } from '../types';
import { HK_DISTRICTS_ZH, SPORT_ICONS } from '../constants';
import { LocationFilterModal } from '../components/LocationFilterModal';

const TIME_RANGES = [
  { id: 'all', label: '全部', range: [0, 24] },
  { id: 'morning', label: '早上 (06:01-12:00)', range: [6.01, 12] },
  { id: 'afternoon', label: '中午 (12:01-18:00)', range: [12.01, 18] },
  { id: 'evening', label: '晚上 (18:01-23:00)', range: [18.01, 23] },
  { id: 'midnight', label: '子夜場 (23:01-06:00)', range: [23.01, 6] },
];

export const CourtReleaseList: React.FC = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [releases, setReleases] = useState<CourtRelease[]>([]);
  const [viewDate, setViewDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  
  const [selectedSport, setSelectedSport] = useState<string>('All');
  const [selectedDistricts, setSelectedDistricts] = useState<string[]>([]);
  const [selectedTimeRangeId, setSelectedTimeRangeId] = useState<string>('all');
  const [showLocationModal, setShowLocationModal] = useState(false);

  useEffect(() => {
    setReleases(getCourtReleases());
  }, []);

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const handleDateClick = (day: number) => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const clickedDateObj = new Date(year, month, day);
    const offset = clickedDateObj.getTimezoneOffset();
    const clickedDateStr = new Date(clickedDateObj.getTime() - (offset * 60 * 1000)).toISOString().split('T')[0];
    setSelectedDate(clickedDateStr);
  };

  const hasReleaseOnDate = (day: number) => {
    const checkDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    const offset = checkDate.getTimezoneOffset();
    const localDateStr = new Date(checkDate.getTime() - (offset * 60 * 1000)).toISOString().split('T')[0];
    return releases.some(r => r.date === localDateStr);
  };

  const renderCalendarGrid = () => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const daysCount = getDaysInMonth(year, month);
    const startDay = getFirstDayOfMonth(year, month);
    
    const grid = [];
    const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

    grid.push(
      <div key="header" className="grid grid-cols-7 mb-2">
        {weekDays.map(d => (
          <div key={d} className="text-center text-xs font-bold text-gray-400 py-1">
            {d}
          </div>
        ))}
      </div>
    );

    const days = [];
    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="aspect-square"></div>);
    }

    for (let d = 1; d <= daysCount; d++) {
      const currentLoopDate = new Date(year, month, d);
      const offset = currentLoopDate.getTimezoneOffset();
      const dateStr = new Date(currentLoopDate.getTime() - (offset * 60 * 1000)).toISOString().split('T')[0];
      const isToday = dateStr === new Date().toISOString().split('T')[0];
      const hasEvent = hasReleaseOnDate(d);
      const isSelected = dateStr === selectedDate;

      let bgClass = 'text-gray-700 hover:bg-gray-100';
      if (isSelected) {
          bgClass = 'bg-secondary text-white font-bold shadow-md shadow-blue-200';
      } else if (isToday) {
          bgClass = 'text-secondary font-bold border border-secondary/30';
      }

      days.push(
        <button
          key={d}
          onClick={() => handleDateClick(d)}
          className={`aspect-square flex flex-col items-center justify-center relative rounded-full text-sm transition-all ${bgClass}`}
        >
          <span>{d}</span>
          {hasEvent && !isSelected && (
            <span className="w-1 h-1 rounded-full mt-0.5 bg-accent"></span>
          )}
        </button>
      );
    }

    return (
      <>
        {grid}
        <div className="grid grid-cols-7 gap-1">
          {days}
        </div>
      </>
    );
  };

  const filteredReleases = releases.filter(r => {
      const dateMatch = r.date === selectedDate;
      const sportMatch = selectedSport === 'All' || r.sport === selectedSport;
      const districtMatch = selectedDistricts.length === 0 || selectedDistricts.includes(r.district);
      
      let timeMatch = true;
      if (selectedTimeRangeId !== 'all') {
        const selectedRange = TIME_RANGES.find(range => range.id === selectedTimeRangeId);
        if (selectedRange) {
          const [startT] = r.time.split(' - ');
          const [h, m] = startT.split(':').map(Number);
          const floatTime = h + (m / 60);
          const [min, max] = selectedRange.range;
          if (selectedTimeRangeId === 'midnight') {
             timeMatch = floatTime >= min || floatTime <= max;
          } else {
             timeMatch = floatTime >= min && floatTime <= max;
          }
        }
      }

      return dateMatch && sportMatch && districtMatch && timeMatch;
  });

  return (
    <div className="pb-4 min-h-screen bg-gray-50 relative">
      <LocationFilterModal 
          isOpen={showLocationModal} 
          onClose={() => setShowLocationModal(false)} 
          selectedDistricts={selectedDistricts}
          onApply={setSelectedDistricts}
      />

      <header className="bg-white sticky top-0 z-40 px-4 py-3 shadow-sm flex justify-between items-center">
         <div className="flex items-center gap-3">
            <Logo className="w-12 h-12" />
            <h1 className="font-bold text-xl tracking-tight text-secondary">
                {t('court_release_title')}
            </h1>
         </div>
         <div className="flex gap-3 items-center">
            <button 
                onClick={() => navigate('/create-release')}
                className="bg-secondary text-white p-1.5 rounded-full shadow-lg shadow-blue-200 active:scale-90 transition-transform"
            >
                <Plus size={20} />
            </button>
            <div className="relative">
                <Bell size={24} className="text-gray-600" />
            </div>
         </div>
      </header>

      <div className="bg-white pt-2 pb-4 border-b border-gray-100 sticky top-[60px] z-30 shadow-sm rounded-b-3xl">
        <div className="px-6 mb-4 flex justify-between items-center">
             <button onClick={handlePrevMonth} className="p-1 hover:bg-gray-100 rounded-full">
               <ChevronLeft size={20} className="text-gray-600" />
             </button>
             <h3 className="font-bold text-gray-800 text-lg">
               {viewDate.toLocaleDateString(language === 'zh' ? 'zh-HK' : 'en-US', { month: 'long', year: 'numeric' })}
             </h3>
             <button onClick={handleNextMonth} className="p-1 hover:bg-gray-100 rounded-full">
               <ChevronRight size={20} className="text-gray-600" />
             </button>
        </div>
        <div className="px-4">
            {renderCalendarGrid()}
        </div>
      </div>

      <div className="px-4 py-4 space-y-3">
          <div className="flex gap-2">
              <div className="relative flex-[1.5]">
                  <select 
                      value={selectedSport}
                      onChange={(e) => setSelectedSport(e.target.value)}
                      className="w-full appearance-none bg-white border border-gray-200 py-2.5 pl-4 pr-10 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-secondary/20 shadow-sm text-gray-700"
                  >
                      <option value="All">{t('filter_sport')}: {t('filter_all')}</option>
                      {Object.values(SportType).map(s => (
                          <option key={s} value={s}>{s} {SPORT_ICONS[s]}</option>
                      ))}
                  </select>
                  <ChevronDown size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>

              <button
                  onClick={() => setShowLocationModal(true)}
                  className={`flex-1 bg-white border py-2.5 px-4 rounded-2xl text-sm font-bold shadow-sm flex items-center justify-between transition-all ${
                      selectedDistricts.length > 0 
                      ? 'border-secondary text-secondary ring-1 ring-secondary/10' 
                      : 'border-gray-200 text-gray-700'
                  }`}
              >
                  <span className="truncate">
                      {selectedDistricts.length === 0 ? t('filter_location') : `${selectedDistricts.length}區`}
                  </span>
                  <MapPin size={16} className={selectedDistricts.length > 0 ? 'text-secondary' : 'text-gray-400'} />
              </button>
          </div>
          
          <div className="relative">
            <div className="flex items-center gap-2 bg-white border border-gray-200 py-2.5 px-3 rounded-xl shadow-sm overflow-x-auto no-scrollbar">
                <Clock size={16} className="text-gray-400 shrink-0" />
                {TIME_RANGES.map(tr => (
                    <button
                        key={tr.id}
                        onClick={() => setSelectedTimeRangeId(tr.id)}
                        className={`whitespace-nowrap px-3 py-1 rounded-full text-xs font-bold transition-all ${
                            selectedTimeRangeId === tr.id 
                            ? 'bg-secondary text-white' 
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}
                    >
                        {tr.label}
                    </button>
                ))}
            </div>
          </div>
      </div>

      <div className="px-4 py-2 space-y-3">
          <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-gray-800 flex items-center gap-2">
                  {t('court_release_title')}
              </h3>
              <span className="text-xs font-bold text-gray-400">{selectedDate}</span>
          </div>

          {filteredReleases.length > 0 ? (
              filteredReleases.map(release => (
                <div 
                    key={release.id} 
                    onClick={() => navigate(`/court-release/${release.id}`)} 
                    className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer flex gap-4 animate-in fade-in slide-in-from-bottom-2"
                >
                    <div className={`w-20 h-20 rounded-xl shrink-0 border border-gray-100 flex items-center justify-center text-4xl bg-gray-50`}>
                        {SPORT_ICONS[release.sport || SportType.OTHER]}
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="min-w-0">
                            <div className="flex justify-between items-start">
                                <h4 className="font-bold text-gray-800 text-sm truncate">{release.courtInfo}</h4>
                                <div className="font-black text-sm text-secondary ml-2 shrink-0">${release.price}</div>
                            </div>
                            <div className="flex items-center gap-1.5 mt-1">
                                <span className="bg-blue-50 text-secondary text-[10px] px-1.5 py-0.5 rounded font-bold uppercase">
                                    {HK_DISTRICTS_ZH[release.district]}
                                </span>
                                <span className="text-[10px] text-gray-400 truncate">{release.host.name}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-gray-600 mt-2">
                            <Clock size={14} className="text-gray-400" />
                            <span className="font-bold">{release.time}</span>
                        </div>
                    </div>
                </div>
              ))
          ) : (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
                  <Search size={48} className="mx-auto text-gray-100 mb-4" />
                  <p className="text-gray-400 text-sm font-bold">沒有符合條件的場地</p>
                  <button 
                    onClick={() => {
                        setSelectedSport('All');
                        setSelectedDistricts([]);
                        setSelectedTimeRangeId('all');
                    }}
                    className="mt-4 text-secondary font-bold text-sm hover:underline"
                  >
                      重置過濾條件
                  </button>
              </div>
          )}
      </div>
    </div>
  );
};
