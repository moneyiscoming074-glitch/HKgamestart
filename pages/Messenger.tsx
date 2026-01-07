
import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { getConversations, getMessages, sendMessage, markMessagesRead, getUserById } from '../services/storage';
import { ChatConversation, ChatMessage, User } from '../types';
import { Send, ChevronLeft, MessageCircle } from 'lucide-react';

export const Messenger: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mode: 'list' or 'chat'
  const [activeChatUserId, setActiveChatUserId] = useState<string | null>(null);
  
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  
  // Target User info for header
  const [activeChatUser, setActiveChatUser] = useState<User | undefined>(undefined);

  // Initialize from URL param (e.g. ?chatWith=userId)
  useEffect(() => {
    const chatWith = searchParams.get('chatWith');
    if (chatWith && user && chatWith !== user.id) {
        setActiveChatUserId(chatWith);
    }
  }, [searchParams, user]);

  // Load Conversations List
  useEffect(() => {
    if (user) {
        const loadConvos = () => {
            setConversations(getConversations(user.id));
        };
        loadConvos();
        const interval = setInterval(loadConvos, 3000); // Polling for new msgs
        return () => clearInterval(interval);
    }
  }, [user, messages]); // Refresh list when messages change

  // Load Active Chat
  useEffect(() => {
    if (user && activeChatUserId) {
        // Fetch target user info
        setActiveChatUser(getUserById(activeChatUserId));

        const loadMessages = () => {
            setMessages(getMessages(user.id, activeChatUserId));
            // Mark as read
            markMessagesRead(user.id, activeChatUserId);
        };
        loadMessages();
        
        const interval = setInterval(loadMessages, 2000);
        return () => clearInterval(interval);
    }
  }, [user, activeChatUserId]);

  // Scroll to bottom
  useEffect(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
      if (user && activeChatUserId && inputText.trim()) {
          sendMessage(user.id, activeChatUserId, inputText.trim());
          setInputText('');
          // Optimistic update
          setMessages(prev => [...prev, {
              id: 'temp',
              senderId: user.id,
              receiverId: activeChatUserId,
              content: inputText.trim(),
              timestamp: new Date().toISOString(),
              isRead: false
          }]);
      }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') handleSend();
  };

  if (!user) return <div className="p-8 text-center">Please login to view messages.</div>;

  // Render Active Chat View
  if (activeChatUserId) {
      return (
          <div className="flex flex-col h-screen bg-gray-50 pb-20">
              {/* Chat Header */}
              <div className="bg-white p-4 shadow-sm border-b border-gray-200 flex items-center gap-3 sticky top-0 z-10">
                  <button onClick={() => setActiveChatUserId(null)} className="p-2 hover:bg-gray-100 rounded-full">
                      <ChevronLeft size={24} />
                  </button>
                  <div className="flex items-center gap-2">
                      <img 
                        src={activeChatUser?.avatarUrl || 'https://via.placeholder.com/40'} 
                        className="w-10 h-10 rounded-full border border-gray-200"
                        alt=""
                      />
                      <span className="font-bold text-gray-800">{activeChatUser?.name || 'Unknown User'}</span>
                  </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.length === 0 && (
                      <div className="text-center text-gray-400 text-sm mt-10">
                          Start the conversation!
                      </div>
                  )}
                  {messages.map((msg, idx) => {
                      const isMe = msg.senderId === user.id;
                      return (
                          <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                              <div className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${
                                  isMe 
                                  ? 'bg-primary text-white rounded-br-none' 
                                  : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm'
                              }`}>
                                  {msg.content}
                              </div>
                          </div>
                      );
                  })}
                  <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-4 bg-white border-t border-gray-200">
                  <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder={t('messenger_placeholder')}
                        className="flex-1 p-3 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
                      />
                      <button 
                        onClick={handleSend}
                        disabled={!inputText.trim()}
                        className="bg-primary text-white p-3 rounded-full hover:bg-green-600 disabled:opacity-50 transition-colors"
                      >
                          <Send size={18} />
                      </button>
                  </div>
              </div>
          </div>
      );
  }

  // Render Conversation List View
  return (
    <div className="min-h-screen bg-white pb-20">
       <div className="p-4 border-b border-gray-100 sticky top-0 bg-white z-10">
           <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
               <MessageCircle className="text-primary" />
               {t('messenger_title')}
           </h1>
       </div>

       <div className="p-2">
           {conversations.length === 0 ? (
               <div className="text-center py-20 text-gray-400">
                   <MessageCircle size={48} className="mx-auto mb-4 opacity-20" />
                   <p>{t('messenger_no_convos')}</p>
               </div>
           ) : (
               <div className="space-y-1">
                   {conversations.map(conv => (
                       <button 
                         key={conv.otherUser.id}
                         onClick={() => setActiveChatUserId(conv.otherUser.id)}
                         className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl transition-colors text-left"
                       >
                           <div className="relative">
                               <img src={conv.otherUser.avatarUrl} className="w-12 h-12 rounded-full border border-gray-100" alt="" />
                               {conv.unreadCount > 0 && (
                                   <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                                       {conv.unreadCount}
                                   </span>
                               )}
                           </div>
                           <div className="flex-1 min-w-0">
                               <div className="flex justify-between items-baseline mb-1">
                                   <h3 className="font-bold text-gray-900 text-sm truncate">{conv.otherUser.name}</h3>
                                   <span className="text-[10px] text-gray-400">
                                       {new Date(conv.lastMessage.timestamp).toLocaleDateString()}
                                   </span>
                               </div>
                               <p className={`text-xs truncate ${conv.unreadCount > 0 ? 'font-bold text-gray-800' : 'text-gray-500'}`}>
                                   {conv.lastMessage.senderId === user.id && 'You: '}
                                   {conv.lastMessage.content}
                               </p>
                           </div>
                       </button>
                   ))}
               </div>
           )}
       </div>
    </div>
  );
};
