
import * as React from 'react';
import { useState } from 'react';
import { X, Check } from 'lucide-react';
import { Region, District } from '../types';
import { HK_REGIONS, HK_DISTRICTS_ZH } from '../constants';
import { useLanguage } from '../contexts/LanguageContext';

interface LocationFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDistricts: string[];
  onApply: (districts: string[]) => void;
}

export const LocationFilterModal: React.FC<LocationFilterModalProps> = ({ 
  isOpen, 
  onClose, 
  selectedDistricts, 
  onApply 
}) => {
  const { t } = useLanguage();
  const [tempSelected, setTempSelected] = useState<string[]>(selectedDistricts);
  const [activeRegion, setActiveRegion] = useState<Region>(Region.KOWLOON); // Default to Kowloon

  if (!isOpen) return null;

  const toggleDistrict = (district: string) => {
    if (tempSelected.includes(district)) {
      setTempSelected(tempSelected.filter(d => d !== district));
    } else {
      setTempSelected([...tempSelected, district]);
    }
  };

  const toggleRegionAll = (region: Region) => {
    const districtsInRegion = HK_REGIONS[region];
    const allSelected = districtsInRegion.every(d => tempSelected.includes(d));
    
    if (allSelected) {
      // Deselect all in this region
      setTempSelected(tempSelected.filter(d => !districtsInRegion.includes(d as District)));
    } else {
      // Select all in this region (add missing ones)
      const newSelected = [...tempSelected];
      districtsInRegion.forEach(d => {
        if (!newSelected.includes(d)) newSelected.push(d);
      });
      setTempSelected(newSelected);
    }
  };

  const handleApply = () => {
    onApply(tempSelected);
    onClose();
  };

  const regionLabels: Record<Region, string> = {
    [Region.HK_ISLAND]: t('region_hk'),
    [Region.KOWLOON]: t('region_kln'),
    [Region.NEW_TERRITORIES]: t('region_nt'),
    [Region.ISLANDS]: t('region_island')
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
      <div className="bg-white w-full max-w-lg h-[85vh] sm:h-auto sm:max-h-[90vh] sm:rounded-2xl rounded-t-3xl flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b">
          <h3 className="font-bold text-lg">{t('filter_location_select')}</h3>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200">
            <X size={20} />
          </button>
        </div>

        {/* Region Tabs */}
        <div className="flex overflow-x-auto border-b no-scrollbar">
          {Object.values(Region).map((region) => (
            <button
              key={region}
              onClick={() => setActiveRegion(region)}
              className={`flex-1 py-3 px-2 text-sm font-bold whitespace-nowrap transition-colors border-b-2 ${
                activeRegion === region 
                ? 'border-primary text-primary bg-green-50' 
                : 'border-transparent text-gray-500 hover:bg-gray-50'
              }`}
            >
              {regionLabels[region]}
            </button>
          ))}
        </div>

        {/* District Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="flex justify-between items-center mb-3">
              <span className="text-xs text-gray-500 font-bold uppercase">{regionLabels[activeRegion]}</span>
              <button 
                onClick={() => toggleRegionAll(activeRegion)}
                className="text-xs text-primary font-bold hover:underline"
              >
                Select All / None
              </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {HK_REGIONS[activeRegion].map((district) => {
              const isSelected = tempSelected.includes(district);
              return (
                <button
                  key={district}
                  onClick={() => toggleDistrict(district)}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                    isSelected 
                    ? 'border-primary bg-green-500 text-white shadow-lg shadow-green-200' 
                    : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="font-medium text-sm">{HK_DISTRICTS_ZH[district]}</span>
                  {isSelected && <Check size={16} />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 flex justify-between items-center">
          <div className="text-sm text-gray-500">
            <span className="font-bold text-gray-800">{tempSelected.length}</span> selected
          </div>
          <div className="flex gap-3">
             <button 
               onClick={() => setTempSelected([])}
               className="px-4 py-2 text-gray-500 font-bold text-sm hover:text-gray-800"
             >
               {t('reset')}
             </button>
             <button 
               onClick={handleApply}
               className="px-8 py-2 bg-primary text-white rounded-full font-bold shadow-lg hover:bg-green-600 transition-colors"
             >
               {t('confirm')}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};
