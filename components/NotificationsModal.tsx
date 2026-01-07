
import * as React from 'react';
import { useEffect, useState } from 'react';
import { X, Bell, Check, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { Notification } from '../types';
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../services/storage';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (isOpen && user) {
        setNotifications(getNotifications(user.id));
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleMarkAllRead = () => {
      if (user) {
          markAllNotificationsRead(user.id);
          setNotifications(prev => prev.map(n => ({...n, isRead: true})));
      }
  };

  const handleNotificationClick = (n: Notification) => {
      markNotificationRead(n.id);
      if (n.relatedId) {
          onClose();
          navigate(`/game/${n.relatedId}`);
      } else {
          setNotifications(prev => prev.map(x => x.id === n.id ? {...x, isRead: true} : x));
      }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-start sm:justify-end sm:p-4 bg-black/20 backdrop-blur-sm sm:backdrop-blur-none">
      <div className="bg-white w-full sm:w-80 h-[80vh] sm:h-auto sm:max-h-[600px] sm:rounded-2xl rounded-t-3xl shadow-2xl flex flex-col sm:mt-16 sm:mr-4 animate-in slide-in-from-bottom-10 sm:slide-in-from-right-10">
        <div className="p-4 border-b flex justify-between items-center bg-gray-50 rounded-t-3xl sm:rounded-t-2xl">
            <div className="flex items-center gap-2 font-bold text-gray-800">
                <Bell size={20} className="text-primary" />
                {t('notif_title')}
            </div>
            <div className="flex gap-2">
                <button 
                  onClick={handleMarkAllRead}
                  className="text-xs text-primary font-bold hover:underline"
                >
                    {t('notif_mark_all')}
                </button>
                <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded-full">
                    <X size={20} />
                </button>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
            {notifications.length === 0 ? (
                <div className="text-center py-10 text-gray-400 text-sm">
                    {t('notif_empty')}
                </div>
            ) : (
                <div className="space-y-2">
                    {notifications.map(n => (
                        <div 
                          key={n.id} 
                          onClick={() => handleNotificationClick(n)}
                          className={`p-3 rounded-xl border cursor-pointer transition-colors relative ${
                              n.isRead ? 'bg-white border-gray-100' : 'bg-green-50 border-green-200'
                          }`}
                        >
                            {!n.isRead && <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full"></span>}
                            <h4 className={`text-sm font-bold mb-1 ${n.isRead ? 'text-gray-700' : 'text-gray-900'}`}>{n.title}</h4>
                            <p className="text-xs text-gray-500 line-clamp-2">{n.message}</p>
                            <div className="mt-2 text-[10px] text-gray-400 flex justify-between items-center">
                                <span>{new Date(n.createdAt).toLocaleDateString()}</span>
                                {n.relatedId && <ArrowRight size={12} />}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
