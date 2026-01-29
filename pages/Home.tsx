
import * as React from 'react';
import { useState, useEffect, useMemo } from 'react';
import { Bell, MapPin, ChevronDown, Filter, ChevronLeft, ChevronRight, Info, Plus, Search, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { HK_DISTRICTS_ZH, SPORT_ICONS, BADMINTON_LEVELS, GENERAL_LEVELS, TENNIS_LEVELS, VOLLEYBALL_LEVELS, PICKLEBALL_LEVELS, SPORT_MODES } from '../constants';
import { GameCard } from '../components/GameCard';
import { useLanguage } from '../contexts/LanguageContext';
import { LocationFilterModal } from '../components/LocationFilterModal';
import { NotificationsModal } from '../components/NotificationsModal';
import { SportType, Game } from '../types';
import { Logo } from '../components/Logo';
import { getGames, getNotifications } from '../services/storage';
import { useAuth } from '../contexts/AuthContext';

const SPORT_LOGOS: Record<string, { icon: string, bgColor: string, textColor: string }> = {
  [SportType.BADMINTON]: { icon: '🏸', bgColor: 'bg-green-50', textColor: 'text-green-600' },
  [SportType.SOCCER]: { icon: '⚽', bgColor: 'bg-emerald-50', textColor: 'text-emerald-600' },
  [SportType.BASKETBALL]: { icon: '🏀', bgColor: 'bg-orange-50', textColor: 'text-orange-600' },
  [SportType.VOLLEYBALL]: { icon: '🏐', bgColor: 'bg-indigo-50', textColor: 'text-indigo-600' },
  [SportType.TABLE_TENNIS]: { icon: '🏓', bgColor: 'bg-red-50', textColor: 'text-red-600' },
  [SportType.TENNIS]: { icon: '🎾', bgColor: 'bg-lime-50', textColor: 'text-lime-600' },
  [SportType.PICKLEBALL]: { icon: '🎾', bgColor: 'bg-blue-50', textColor: 'text-blue-600' },
  [SportType.OTHER]: { icon: '🏅', bgColor: 'bg-gray-50', textColor: 'text-gray-600' }
};

const DISCOVERY_SPORTS = [
  { type: SportType.BADMINTON, label_zh: '羽毛球' },
  { type: SportType.SOCCER, label_zh: '足球' },
  { type: SportType.VOLLEYBALL, label_zh: '排球' },
  { type: SportType.BASKETBALL, label_zh: '籃球' },
  { type: SportType.TABLE_TENNIS, label_zh: '乒乓球' },
  { type: SportType.TENNIS, label_zh: '網球' },
  { type: SportType.PICKLEBALL, label_zh: '匹克球' },
  { type: SportType.OTHER, label_zh: '其他運動' }
];

const TIME_RANGES = [
  { id: 'all', label: '全部', range: [0, 24] },
  { id: 'morning', label: '早上 (06:01-12:00)', range: [6.01, 12] },
  { id: 'afternoon', label: '中午 (12:01-18:00)', range: [12.01, 18] },
  { id: 'evening', label: '晚上 (18:01-23:00)', range: [18.01, 23] },
  { id: 'midnight', label: '子夜場 (23:01-06:00)', range: [23.01, 6] },
];

export const Home: React.FC = () => {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  
  const [games, setGames] = useState<Game[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [selectedSportType, setSelectedSportType] = useState<SportType | null>(null);
  const [selectedTimeRangeId, setSelectedTimeRangeId] = useState<string>('all');

  useEffect(() => {
    const storedGames = getGames();
    setGames(storedGames);
  }, []);

  useEffect(() => {
    if (user) {
        const notifs = getNotifications(user.id);
        setUnreadCount(notifs.filter(n => !n.isRead).length);
        
        const interval = setInterval(() => {
            const current = getNotifications(user.id);
            setUnreadCount(current.filter(n => !n.isRead).length);
        }, 5000);
        return () => clearInterval(interval);
    } else {
        setUnreadCount(0);
    }
  }, [user]);

  const [viewDate, setViewDate] = useState(new Date());
  
  const [dateRange, setDateRange] = useState<{ start: string; end: string | null }>({
    start: new Date().toISOString().split('T')[0],
    end: null
  });
  
  const [showDateHint, setShowDateHint] = useState(false);

  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [selectedMode, setSelectedLevelMode] = useState<string>('All');
  
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [selectedDistricts, setSelectedDistricts] = useState<string[]>([]);

  const availableLevels = useMemo(() => {
    if (selectedSportType === SportType.BADMINTON) return BADMINTON_LEVELS;
    if (selectedSportType === SportType.TENNIS) return TENNIS_LEVELS;
    if (selectedSportType === SportType.VOLLEYBALL) return VOLLEYBALL_LEVELS;
    if (selectedSportType === SportType.PICKLEBALL) return PICKLEBALL_LEVELS;
    if (selectedSportType && selectedSportType !== SportType.OTHER) return GENERAL_LEVELS;
    return [];
  }, [selectedSportType]);

  const availableModes = useMemo(() => {
      if (selectedSportType && SPORT_MODES[selectedSportType]) return SPORT_MODES[selectedSportType];
      return [];
  }, [selectedSportType]);

  useEffect(() => {
    setSelectedLevel('All');
    setSelectedLevelMode('All');
  }, [selectedSportType]);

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

    if (dateRange.start && !dateRange.end) {
        if (clickedDateStr === dateRange.start) return;

        const start = new Date(dateRange.start);
        const current = new Date(clickedDateStr);

        if (current < start) {
            setDateRange({ start: clickedDateStr, end: null });
            setShowDateHint(true);
        } else {
            const diffTime = Math.abs(current.getTime() - start.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays <= 6) {
                setDateRange({ ...dateRange, end: clickedDateStr });
                setShowDateHint(false);
            } else {
                setDateRange({ start: clickedDateStr, end: null });
                setShowDateHint(true);
            }
        }
    } else {
        setDateRange({ start: clickedDateStr, end: null });
        setShowDateHint(true);
    }
  };

  const hasGamesOnDate = (day: number) => {
    const checkDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    const offset = checkDate.getTimezoneOffset();
    const localDateStr = new Date(checkDate.getTime() - (offset * 60 * 1000)).toISOString().split('T')[0];
    return games.some(g => g.date === localDateStr && (selectedSportType ? g.sport === selectedSportType : true));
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
      const hasEvent = hasGamesOnDate(d);
      const isSelectedStart = dateStr === dateRange.start;
      const isSelectedEnd = dateStr === dateRange.end;
      const isInRange = dateRange.start && dateRange.end && dateStr > dateRange.start && dateStr < dateRange.end;
      const isSelected = isSelectedStart || isSelectedEnd;

      let bgClass = 'text-gray-700 hover:bg-gray-100';
      if (isSelected) {
          bgClass = 'bg-primary text-white font-bold shadow-md shadow-green-200';
      } else if (isInRange) {
          bgClass = 'bg-green-100 text-primary font-bold';
      } else if (isToday) {
          bgClass = 'text-primary font-bold border border-primary/30';
      }

      days.push(
        <button
          key={d}
          onClick={() => handleDateClick(d)}
          className={`aspect-square flex flex-col items-center justify-center relative rounded-full text-sm transition-all ${bgClass}`}
        >
          <span>{d}</span>
          {hasEvent && !isSelected && !isInRange && (
            <span className="w-1 h-1 rounded-full mt-0.5 bg-accent"></span>
          )}
          {hasEvent && isSelected && (
            <span className="w-1 h-1 rounded-full mt-0.5 bg-white"></span>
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

  const filteredGames = games.filter(game => {
    let dateMatch = false;
    if (dateRange.start && dateRange.end) {
        dateMatch = game.date >= dateRange.start && game.date <= dateRange.end;
    } else if (dateRange.start) {
        dateMatch = game.date === dateRange.start;
    }
    const sportMatch = !selectedSportType || game.sport === selectedSportType;
    const districtMatch = selectedDistricts.length === 0 || selectedDistricts.includes(game.district);
    const levelMatch = selectedLevel === 'All' || game.level === selectedLevel;
    const modeMatch = selectedMode === 'All' || game.mode === selectedMode;
    
    // Time Filter logic
    let timeMatch = true;
    if (selectedTimeRangeId !== 'all') {
      const selectedRange = TIME_RANGES.find(r => r.id === selectedTimeRangeId);
      if (selectedRange) {
        const [startT] = game.time.split(' - ');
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

    return dateMatch && sportMatch && districtMatch && levelMatch && modeMatch && timeMatch;
  });

  return (
    <div className="pb-4 min-h-screen bg-gray-50 relative">
      <LocationFilterModal 
        isOpen={showLocationModal} 
        onClose={() => setShowLocationModal(false)} 
        selectedDistricts={selectedDistricts}
        onApply={setSelectedDistricts}
      />
      <NotificationsModal 
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />
      
      <header className="bg-white sticky top-0 z-40 px-4 py-3 shadow-sm flex justify-between items-center">
         <div className="flex items-center gap-3">
            <Logo className="w-12 h-12" />
            <h1 className="font-bold text-xl tracking-tight text-secondary">
                {t('home_title')}
            </h1>
         </div>
         <div className="flex gap-3 items-center">
            <button 
                onClick={() => navigate('/create')}
                className="bg-primary text-white p-1.5 rounded-full shadow-lg shadow-green-200 active:scale-90 transition-transform"
            >
                <Plus size={20} />
            </button>
            <button onClick={() => setShowNotifications(true)} className="relative p-1">
                <Bell size={24} className="text-gray-600" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[12px] h-[12px] bg-accent rounded-full border-2 border-white flex items-center justify-center">
                        <span className="text-[8px] text-white font-bold px-1">{unreadCount}</span>
                    </span>
                )}
            </button>
         </div>
      </header>

      {!selectedSportType ? (
        <div className="px-4 py-8 animate-in fade-in slide-in-from-bottom-5 duration-500">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-black text-gray-800 mb-2">你想打咩波？</h2>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {DISCOVERY_SPORTS.map((sport) => {
              const logo = SPORT_LOGOS[sport.type];
              return (
                <button
                  key={sport.type}
                  onClick={() => setSelectedSportType(sport.type)}
                  className={`relative aspect-square rounded-[2rem] overflow-hidden flex flex-col items-center justify-center gap-3 border border-gray-100 shadow-sm hover:shadow-md transition-all transform active:scale-95 ${logo.bgColor}`}
                >
                  <div className="text-5xl drop-shadow-sm">
                    {logo.icon}
                  </div>
                  <span className={`font-black text-lg ${logo.textColor}`}>
                    {language === 'zh' ? sport.label_zh : sport.type}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="animate-in fade-in duration-300">
          <div className="bg-white px-4 py-2 border-b flex items-center justify-between">
            <button 
              onClick={() => setSelectedSportType(null)}
              className="flex items-center gap-1 text-sm font-bold text-gray-500 hover:text-primary transition-colors"
            >
              <ChevronLeft size={20} />
              {t('back')}
            </button>
            <div className="flex items-center gap-2 bg-green-50 px-3 py-1 rounded-full border border-green-100">
               <span className="text-lg">{SPORT_ICONS[selectedSportType]}</span>
               <span className="text-xs font-bold text-primary">{selectedSportType}</span>
            </div>
            <div className="w-10" />
          </div>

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
                <div className="mt-4 flex flex-col items-center">
                  <div className="text-center text-[10px] font-bold text-gray-400 bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                      {dateRange.end 
                          ? `${dateRange.start} - ${dateRange.end}` 
                          : dateRange.start ? `Selected: ${dateRange.start}` : 'Select a date'}
                  </div>
                  
                  {showDateHint && !dateRange.end && (
                    <div className="mt-2 bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-1 border border-blue-100">
                      <Info size={14} className="shrink-0" />
                      {t('date_range_hint')}
                    </div>
                  )}
                </div>
            </div>
          </div>

          <div className="px-4 py-4 space-y-3">
             <div className="flex gap-2">
                 <div className="relative flex-1">
                     <button
                       onClick={() => setShowLocationModal(true)}
                       className={`w-full text-left bg-white border py-2.5 pl-3 pr-8 rounded-xl text-sm font-bold shadow-sm flex items-center overflow-hidden ${
                         selectedDistricts.length > 0 
                         ? 'border-primary text-primary ring-1 ring-primary/20' 
                         : 'border-gray-200 text-gray-700'
                       }`}
                     >
                       <span className="truncate">
                         {selectedDistricts.length === 0 
                           ? t('filter_location') + ': ' + t('filter_all')
                           : `${selectedDistricts.length} ${t('filter_location')}`}
                       </span>
                     </button>
                     <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                 </div>

                 <div className="relative flex-1">
                     <select 
                       value={selectedLevel}
                       onChange={(e) => setSelectedLevel(e.target.value)}
                       className={`w-full appearance-none border text-gray-700 py-2.5 pl-3 pr-8 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm bg-white border-gray-200`}
                     >
                         <option value="All">{t('filter_level')}: {t('filter_all')}</option>
                         {availableLevels.map(lvl => (
                           <option key={lvl} value={lvl}>{t(lvl)}</option>
                         ))}
                     </select>
                     <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                 </div>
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
                              ? 'bg-primary text-white' 
                              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                          }`}
                        >
                            {tr.label}
                        </button>
                    ))}
                </div>
             </div>

             {availableModes.length > 0 && (
                <div className="relative">
                  <select 
                    value={selectedMode}
                    onChange={(e) => setSelectedLevelMode(e.target.value)}
                    className={`w-full appearance-none border text-gray-700 py-2.5 pl-3 pr-8 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm bg-white border-gray-200`}
                  >
                      <option value="All">{t('filter_mode')}: {t('filter_all')}</option>
                      {availableModes.map(m => (
                        <option key={m} value={m}>{t(m)}</option>
                      ))}
                  </select>
                  <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
             )}
          </div>

          <div className="px-4 min-h-[300px]">
             <div className="flex justify-between items-end mb-3">
                <h3 className="font-bold text-lg text-gray-800">
                    {filteredGames.length} {t('home_nearby')}
                </h3>
                <span className="text-xs text-gray-500">
                    {dateRange.end ? 'Range Selected' : dateRange.start}
                </span>
             </div>
             
             {filteredGames.length > 0 ? (
                 filteredGames.map(game => (
                   <div key={game.id} onClick={() => navigate(`/game/${game.id}`)} className="cursor-pointer block">
                     <GameCard game={game} />
                   </div>
                 ))
             ) : (
                 <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300 shadow-sm">
                     <Search size={48} className="mx-auto text-gray-200 mb-4" />
                     <h3 className="text-gray-500 font-bold">No games found</h3>
                     <p className="text-gray-400 text-sm mt-1">Try changing dates or filters.</p>
                     <button 
                        onClick={() => {
                            setSelectedDistricts([]);
                            setSelectedLevel('All');
                            setSelectedLevelMode('All');
                            setSelectedTimeRangeId('all');
                            setDateRange({start: new Date().toISOString().split('T')[0], end: null});
                            setShowDateHint(false);
                        }}
                        className="mt-4 text-primary font-bold text-sm hover:underline"
                     >
                         Clear Filters
                     </button>
                 </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
};
