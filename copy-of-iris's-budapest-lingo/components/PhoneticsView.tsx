
import React, { useState } from 'react';
import { gemini } from '../services/geminiService';

const PhoneticsView: React.FC = () => {
  const [wordInput, setWordInput] = useState('');
  const [guide, setGuide] = useState('');
  const [loading, setLoading] = useState(false);

  const vowels = ["i:", "ɪ", "e", "æ", "ɜ:", "ə", "ʌ", "u:", "ʊ", "ɔ:", "ɒ", "ɑ:"];
  const diphthongs = ["eɪ", "aɪ", "ɔɪ", "əʊ", "aʊ", "ɪə", "eə", "ʊə"];

  const handlePractice = async () => {
    if (!wordInput.trim()) return;
    setLoading(true);
    try {
      const res = await gemini.getPhoneticGuide(wordInput);
      setGuide(res || '');
    } catch (e) {
      alert("生成指南失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10 pb-20 animate-in fade-in">
      <header>
        <h2 className="text-4xl font-bold text-budapest-darkPink serif">音标工作坊</h2>
        <p className="text-slate-500 mt-2 font-medium italic">Master the melody of English.</p>
      </header>

      <section className="bg-white p-8 rounded-[2rem] shadow-xl border border-budapest-pink/20">
        <h3 className="text-xl font-bold text-slate-800 serif mb-6">48个国际音标 (IPA)</h3>
        <div className="space-y-6">
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-budapest-darkBlue mb-3">单元音 Vowels</h4>
            <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
              {vowels.map(v => (
                <div key={v} className="bg-budapest-blue/10 hover:bg-budapest-blue hover:text-white transition-all p-3 rounded-xl text-center font-mono font-bold text-budapest-darkBlue cursor-pointer">
                  {v}
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-budapest-darkPink mb-3">双元音 Diphthongs</h4>
            <div className="grid grid-cols-4 gap-2">
              {diphthongs.map(d => (
                <div key={d} className="bg-budapest-pink/10 hover:bg-budapest-pink hover:text-white transition-all p-3 rounded-xl text-center font-mono font-bold text-budapest-darkPink cursor-pointer">
                  {d}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white p-8 rounded-[2rem] shadow-xl border border-budapest-pink/20">
        <h3 className="text-xl font-bold text-slate-800 serif mb-4">发音练习室</h3>
        <div className="flex gap-4 mb-8">
          <input 
            type="text" 
            value={wordInput}
            onChange={(e) => setWordInput(e.target.value)}
            placeholder="输入单词进行音标拆解..."
            className="flex-1 px-5 py-4 rounded-2xl border-2 border-budapest-pink shadow-sm focus:outline-none focus:border-budapest-darkPink"
          />
          <button 
            onClick={handlePractice}
            disabled={loading || !wordInput}
            className="bg-budapest-darkPink text-white px-8 rounded-2xl font-bold shadow-lg disabled:opacity-50"
          >
            {loading ? <i className="fas fa-spinner fa-spin"></i> : '分析'}
          </button>
        </div>

        {guide && (
          <div className="p-8 bg-budapest-cream rounded-3xl border border-budapest-gold/30 animate-in slide-in-from-bottom-4">
             <div className="prose prose-pink max-w-none text-slate-700 whitespace-pre-wrap leading-relaxed italic font-serif">
              {guide}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default PhoneticsView;
