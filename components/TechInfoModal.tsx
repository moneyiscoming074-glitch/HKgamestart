
import * as React from 'react';
import { useState } from 'react';
import { X, BookOpen, Rocket, Code } from 'lucide-react';
import { TECH_STACK_INFO_EN, TECH_STACK_INFO_ZH, LAUNCH_INFO_EN, LAUNCH_INFO_ZH } from '../constants';

interface TechInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Tab = 'stack' | 'launch';

export const TechInfoModal: React.FC<TechInfoModalProps> = ({ isOpen, onClose }) => {
  const [lang, setLang] = useState<'en' | 'zh'>('zh');
  const [activeTab, setActiveTab] = useState<Tab>('stack');

  if (!isOpen) return null;

  const getContent = () => {
    if (activeTab === 'stack') {
      return lang === 'zh' ? TECH_STACK_INFO_ZH : TECH_STACK_INFO_EN;
    }
    return lang === 'zh' ? LAUNCH_INFO_ZH : LAUNCH_INFO_EN;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="bg-primary p-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-2">
            <BookOpen size={20} />
            <h2 className="font-bold text-lg">Project Guide</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Topic Tabs */}
        <div className="flex p-2 gap-2 bg-gray-50 border-b">
          <button
            onClick={() => setActiveTab('stack')}
            className={`flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'stack' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            <Code size={16} />
            Stack & Setup
          </button>
          <button
            onClick={() => setActiveTab('launch')}
            className={`flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'launch' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            <Rocket size={16} />
            Launch & Roadmap
          </button>
        </div>

        {/* Language Tabs */}
        <div className="flex border-b bg-white">
          <button
            onClick={() => setLang('zh')}
            className={`flex-1 py-2 font-medium text-xs transition-colors ${lang === 'zh' ? 'text-primary border-b-2 border-primary' : 'text-gray-400'}`}
          >
            中文 (Traditional)
          </button>
          <button
            onClick={() => setLang('en')}
            className={`flex-1 py-2 font-medium text-xs transition-colors ${lang === 'en' ? 'text-primary border-b-2 border-primary' : 'text-gray-400'}`}
          >
            English
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="prose prose-sm prose-green">
             <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                {getContent()}
             </div>
             
             {activeTab === 'stack' && (
               <div className="mt-6 bg-gray-800 p-4 rounded-lg border border-gray-700">
                  <h3 className="font-bold text-gray-200 mb-2 text-xs uppercase tracking-wider">Quick Start</h3>
                  <code className="block text-green-400 text-xs font-mono">
                    npm install<br/>
                    npm run dev
                  </code>
               </div>
             )}
          </div>
        </div>
        
        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 flex justify-end">
          <button 
            onClick={onClose}
            className="bg-secondary hover:bg-gray-800 text-white px-6 py-2 rounded-full font-semibold transition-colors"
          >
            {lang === 'zh' ? '關閉' : 'Close Guide'}
          </button>
        </div>
      </div>
    </div>
  );
};
