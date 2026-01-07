
import React from 'react';
import { Word } from '../types';

interface SettingsViewProps {
  words: Word[];
  onImport: (words: Word[]) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ words, onImport }) => {
  const exportData = () => {
    const dataStr = JSON.stringify(words, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `iris_budapest_backup_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json)) {
          onImport(json);
          alert('礼宾部已成功更新您的档案。');
        }
      } catch (err) {
        alert('文件格式错误，无法录入。');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-10 py-4">
      <header>
        <h2 className="text-4xl font-bold text-budapest-darkPink serif">管理与数据</h2>
        <div className="h-1 w-16 bg-budapest-blue mt-2 rounded-full"></div>
        <p className="text-slate-500 mt-4 font-medium italic">Hotel management for your memory.</p>
      </header>

      <section className="bg-white rounded-[2rem] p-8 shadow-xl border border-budapest-pink/30 space-y-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-2 h-full bg-budapest-darkPink"></div>
        
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-slate-800 text-lg serif">数据备份</h4>
            <p className="text-sm text-slate-400">将您的生词本打包为精致的 JSON 档案。</p>
          </div>
          <button 
            onClick={exportData}
            className="px-6 py-3 bg-budapest-blue/20 text-budapest-darkBlue rounded-xl font-bold hover:bg-budapest-blue hover:text-white transition-all border border-budapest-blue/30"
          >
            导出档案
          </button>
        </div>

        <div className="border-t border-budapest-pink/10 pt-8 flex items-center justify-between">
          <div>
            <h4 className="font-bold text-slate-800 text-lg serif">数据录入</h4>
            <p className="text-sm text-slate-400">从之前的旅程中恢复您的学习进度。</p>
          </div>
          <label className="cursor-pointer px-6 py-3 bg-budapest-pink text-white rounded-xl font-bold hover:bg-budapest-darkPink transition-all shadow-md shadow-budapest-pink/30">
            选择文件
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
        </div>
      </section>

      <section className="bg-budapest-darkPink rounded-[2rem] p-10 text-white shadow-2xl shadow-budapest-pink/40 relative group overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-2xl font-bold mb-4 serif italic">Iris's Secret Suite</h3>
          <p className="opacity-90 leading-relaxed text-lg serif italic">"Stay hungry, stay foolish. 在这栋粉色的建筑里，每天都在书写新的传奇。"</p>
          <div className="mt-8 flex items-center gap-4">
            <div className="w-10 h-0.5 bg-white/50"></div>
            <span className="text-xs font-black uppercase tracking-widest opacity-70 italic">— Concierge Iris</span>
          </div>
        </div>
        
        {/* Decorative elements */}
        <i className="fas fa-bell absolute -bottom-4 -right-4 text-9xl opacity-10 rotate-12 group-hover:rotate-0 transition-transform duration-700"></i>
      </section>
    </div>
  );
};

export default SettingsView;
