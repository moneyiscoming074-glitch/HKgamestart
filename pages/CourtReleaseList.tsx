
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Bell, ChevronLeft, ChevronRight, MapPin, Clock, DollarSign, Info } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useLanguage } from '../contexts/LanguageContext';
import { getCourtReleases } from '../services/storage';
import { CourtRelease } from '../types';
import { HK_DISTRICTS_ZH, SPORT_ICONS } from '../constants';

export const CourtReleaseList: React.FC = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [releases, setReleases] = useState<CourtRelease[]>([]);
  const [viewDate, setViewDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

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

  const filteredReleases = releases.filter(r => r.date === selectedDate);

  return (
    <div className="pb-4 min-h-screen bg-gray-50 relative">
      {/* Header */}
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

      {/* Calendar */}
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
            <div className="text-center text-xs text-gray-400 mt-2">
                {selectedDate}
            </div>
        </div>
      </div>

      {/* List */}
      <div className="px-4 py-4 space-y-3">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
              Available Courts
              <span className="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{filteredReleases.length}</span>
          </h3>

          {filteredReleases.length > 0 ? (
              filteredReleases.map(release => (
                  <div key={release.id} onClick={() => navigate(`/court-release/${release.id}`)} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
                      <div className="flex justify-between items-start mb-3">
                          <div className="flex gap-3">
                              <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-2xl border border-blue-100 shrink-0">
                                  {SPORT_ICONS[release.sport || 'OTHER']}
                              </div>
                              <div>
                                  <div className="font-bold text-gray-800 text-base">{release.courtInfo}</div>
                                  <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                      <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600 font-medium whitespace-nowrap">
                                          {HK_DISTRICTS_ZH[release.district]}
                                      </span>
                                      <span>•</span>
                                      <span>{release.host.name}</span>
                                  </div>
                              </div>
                          </div>
                          <div className="text-right">
                              <div className="font-bold text-lg text-secondary">${release.price}</div>
                          </div>
                      </div>

                      <div className="space-y-2 text-sm text-gray-600 border-t border-gray-50 pt-3">
                          <div className="flex items-center gap-2">
                              <Clock size={16} className="text-gray-400" />
                              <span className="font-medium text-gray-800">{release.time}</span>
                          </div>
                          {release.remark && (
                              <div className="flex items-start gap-2">
                                  <Info size={16} className="text-gray-400 mt-0.5 shrink-0" />
                                  <span className="italic text-gray-500 text-xs line-clamp-2">{release.remark}</span>
                              </div>
                          )}
                      </div>
                      
                      <button className="w-full mt-3 py-2 bg-secondary text-white rounded-lg font-bold text-sm hover:bg-gray-800 transition-colors">
                          Details / Contact Host
                      </button>
                  </div>
              ))
          ) : (
              <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
                  <p className="text-gray-400 text-sm">No courts available for this date.</p>
                  <button 
                    onClick={() => navigate('/create-release')}
                    className="mt-4 text-secondary font-bold text-sm hover:underline"
                  >
                      {t('create_release_btn')}
                  </button>
              </div>
          )}
      </div>
    </div>
  );
};