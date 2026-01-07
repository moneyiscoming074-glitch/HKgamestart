
import * as React from 'react';
import { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { Complaint } from '../types';
import { addComplaint } from '../services/storage';

interface ComplaintModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameId: string;
  reporterId: string;
}

export const ComplaintModal: React.FC<ComplaintModalProps> = ({ isOpen, onClose, gameId, reporterId }) => {
  const { t } = useLanguage();
  const [reason, setReason] = useState('host_noshow');
  const [evidence, setEvidence] = useState('');
  
  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!evidence.trim()) {
        alert(t('error_required'));
        return;
    }

    const complaint: Complaint = {
        id: `c_${Date.now()}`,
        gameId,
        reporterId,
        reason,
        evidence,
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    
    addComplaint(complaint);
    alert(t('complaint_success'));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 p-1 text-gray-400 hover:bg-gray-100 rounded-full">
          <X size={20} />
        </button>

        <div className="p-6">
          <div className="flex items-center gap-2 mb-4 text-red-500">
             <AlertTriangle size={24} />
             <h3 className="text-xl font-bold">{t('complaint_title')}</h3>
          </div>
          
          <div className="mb-4">
              <label className="block text-sm font-bold text-gray-700 mb-2">{t('complaint_reason')}</label>
              <select 
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-red-500/50"
              >
                  <option value="host_noshow">{t('complaint_reason_noshow')}</option>
                  <option value="venue_error">{t('complaint_reason_venue')}</option>
                  <option value="other">{t('complaint_reason_other')}</option>
              </select>
          </div>

          <div className="mb-6">
              <label className="block text-sm font-bold text-gray-700 mb-2">{t('complaint_evidence')}</label>
              <textarea 
                value={evidence}
                onChange={e => setEvidence(e.target.value)}
                placeholder={t('complaint_evidence_ph')}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/50"
                rows={5}
              />
          </div>

          <button 
            onClick={handleSubmit}
            className="w-full bg-red-500 text-white font-bold py-3 rounded-xl hover:bg-red-600 shadow-lg shadow-red-100"
          >
            {t('complaint_submit')}
          </button>
        </div>
      </div>
    </div>
  );
};
