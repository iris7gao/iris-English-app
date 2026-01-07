
import React from 'react';
import { AppTab } from '../types';

interface SidebarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const items = [
    { id: AppTab.Dictionary, icon: 'fa-book-bookmark', label: '生词本' },
    { id: AppTab.ImmersionReader, icon: 'fa-book-open-reader', label: '沉浸阅读' },
    { id: AppTab.Phonograph, icon: 'fa-record-vinyl', label: 'AI 留声机' },
    { id: AppTab.AIConversation, icon: 'fa-comment-medical', label: 'AI 对话' },
    { id: AppTab.Review, icon: 'fa-brain-circuit', label: '智能复习' },
    { id: AppTab.DialogueTranslate, icon: 'fa-microphone-lines', label: '对话翻译' },
    { id: AppTab.TVLearning, icon: 'fa-film', label: '美剧学习' },
    { id: AppTab.PhotoTranslate, icon: 'fa-camera-retro', label: '拍照翻译' },
    { id: AppTab.Settings, icon: 'fa-sliders', label: '设置' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full md:relative md:w-72 bg-white/40 backdrop-blur-xl border-t md:border-t-0 md:border-r border-budapest-gold/20 z-50 overflow-y-auto">
      <div className="flex md:flex-col items-center justify-around md:justify-start h-full py-4 md:p-8 gap-3">
        <div className="hidden md:flex flex-col items-center gap-4 mb-12 w-full">
          <div className="relative group">
            <div className="absolute inset-0 bg-budapest-gold rounded-full blur-md opacity-20 group-hover:opacity-40 transition-opacity"></div>
            <div className="w-16 h-16 bg-budapest-darkPink rounded-full flex items-center justify-center text-white text-3xl shadow-2xl relative z-10 gold-border">
              <i className="fas fa-hotel"></i>
            </div>
          </div>
          <div className="text-center">
            <h1 className="font-black text-xl tracking-widest text-budapest-deepPink serif uppercase">Iris English</h1>
            <div className="text-[10px] text-budapest-gold font-bold tracking-[0.3em] uppercase mt-1">Grand Learning Hotel</div>
          </div>
          <div className="w-12 h-0.5 bg-budapest-gold/30 rounded-full"></div>
        </div>
        
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col md:flex-row items-center gap-1 md:gap-5 px-5 py-3.5 md:w-full rounded-2xl transition-all duration-500 relative group ${
              activeTab === item.id 
                ? 'text-white bg-budapest-luxury shadow-2xl scale-105' 
                : 'text-slate-500 hover:text-budapest-darkPink hover:bg-white/60'
            }`}
          >
            <i className={`fas ${item.icon} text-lg md:w-6 transition-transform group-hover:scale-110`}></i>
            <span className="text-[10px] md:text-sm font-bold tracking-wide uppercase">{item.label}</span>
            {activeTab === item.id && (
              <div className="absolute right-3 hidden md:block w-1.5 h-1.5 bg-budapest-gold rounded-full animate-pulse"></div>
            )}
          </button>
        ))}
        
        <div className="hidden md:block mt-auto pt-8">
          <p className="text-[10px] text-slate-400 font-bold tracking-tighter uppercase italic">Est. 2025 • Budapest Style</p>
        </div>
      </div>
    </nav>
  );
};

export default Sidebar;
