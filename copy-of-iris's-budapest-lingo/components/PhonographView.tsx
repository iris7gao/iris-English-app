
import React, { useState, useEffect } from 'react';
import { gemini } from '../services/geminiService';
import { Word } from '../types';

interface Props {
  words: Word[];
  targetLang: string;
}

const PhonographView: React.FC<Props> = ({ words, targetLang }) => {
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [story, setStory] = useState('');
  const [voice, setVoice] = useState('Kore');
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);

  const decodeBase64 = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;
    return buffer;
  };

  const playAudio = async (text: string) => {
    if (!text) return;
    if (isPlaying) return;
    setLoading(true);
    try {
      const base64Audio = await gemini.generateSpeech(text, voice);
      if (base64Audio) {
        const ctx = audioContext || new (window.AudioContext || (window as any).webkitAudioContext)();
        if (!audioContext) setAudioContext(ctx);
        
        const audioBytes = decodeBase64(base64Audio);
        const buffer = await decodeAudioData(audioBytes, ctx);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.onended = () => setIsPlaying(false);
        setIsPlaying(true);
        source.start();
      }
    } catch (e) {
      alert("播放失败");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStory = async () => {
    if (words.length < 3) {
      alert("生词本单词太少啦！");
      return;
    }
    setLoading(true);
    try {
      const recentWords = words.slice(0, 5).map(w => w.word);
      const generatedStory = await gemini.generateStory(recentWords, targetLang);
      setStory(generatedStory || '');
    } catch (e) {
      alert("故事创作失败");
    } finally {
      setLoading(false);
    }
  };

  // Highlighting logic
  const renderHighlightedStory = (text: string) => {
    if (!text) return null;
    const keywords = words.map(w => w.word);
    if (keywords.length === 0) return text;

    // Create a regex that matches any of the keywords (case insensitive)
    const regex = new RegExp(`(${keywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, i) => {
      const isKeyword = keywords.some(k => k.toLowerCase() === part.toLowerCase());
      if (isKeyword) {
        return (
          <span key={i} className="inline-block relative group/word">
            <span className="bg-budapest-gold/30 text-budapest-luxury font-black px-1.5 rounded-sm relative z-10 decoration-wavy underline decoration-budapest-gold/50 underline-offset-4">
              {part}
            </span>
            <div className="absolute inset-x-0 bottom-0 h-0.5 bg-budapest-luxury origin-left scale-x-0 group-hover/word:scale-x-100 transition-transform duration-300"></div>
          </span>
        );
      }
      return part;
    });
  };

  return (
    <div className="pb-20 space-y-12 animate-in fade-in duration-1000">
      <header className="flex flex-col items-center text-center">
        <h2 className="text-6xl font-black text-budapest-deepPink serif italic mb-4">AI 留声机</h2>
        <div className="w-24 h-1 bg-budapest-gold rounded-full mb-4"></div>
        <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-[10px]">{targetLang} Vocabulary Symphony</p>
      </header>

      <div className="grid lg:grid-cols-2 gap-12 items-center">
        {/* Luxury Phonograph UI */}
        <div className="relative group">
          <div className="absolute inset-0 bg-budapest-gold/10 blur-[100px] rounded-full group-hover:bg-budapest-gold/20 transition-all"></div>
          <div className="bg-white rounded-[4rem] p-16 shadow-2xl gold-border luxury-shadow relative z-10 flex flex-col items-center">
            <div className="relative mb-12">
              <div className={`absolute top-0 right-0 w-32 h-4 bg-budapest-gold rounded-full origin-left z-20 transition-transform duration-1000 ${isPlaying ? 'rotate-[25deg]' : 'rotate-0'}`} style={{ transform: isPlaying ? 'rotate(25deg)' : 'rotate(0deg)' }}>
                <div className="absolute right-0 w-4 h-12 bg-budapest-luxury rounded-b-lg"></div>
              </div>
              
              <div className={`w-80 h-80 bg-slate-950 rounded-full border-[16px] border-slate-900 shadow-[0_0_80px_rgba(0,0,0,0.5)] flex items-center justify-center relative ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }}>
                <div className="absolute inset-0 rounded-full border border-white/5"></div>
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="absolute border border-white/5 rounded-full" style={{ width: `${60 + i * 5}%`, height: `${60 + i * 5}%` }}></div>
                ))}
                <div className="w-24 h-24 bg-budapest-gold-gradient rounded-full border-8 border-white flex flex-col items-center justify-center shadow-inner">
                  <i className="fas fa-crown text-budapest-luxury text-xl"></i>
                  <span className="text-[6px] font-black uppercase tracking-widest text-budapest-luxury mt-1">Premium Audio</span>
                </div>
              </div>
            </div>
            
            <div className="w-full flex flex-col gap-6">
              <div className="flex gap-4">
                <select 
                  value={voice} 
                  onChange={(e) => setVoice(e.target.value)}
                  className="flex-1 px-6 py-4 rounded-full border-2 border-budapest-gold/20 bg-budapest-cream text-budapest-luxury font-black text-xs uppercase tracking-widest outline-none focus:border-budapest-gold transition-all"
                >
                  <option value="Kore">Madame Kore (Altos)</option>
                  <option value="Zephyr">Monsieur Zephyr (Baritone)</option>
                </select>
                <button 
                  onClick={() => playAudio(story)}
                  disabled={loading || !story}
                  className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all hover:scale-110 active:scale-95 gold-border ${story ? 'bg-budapest-luxury text-white' : 'bg-slate-100 text-slate-300'}`}
                >
                  <i className={`fas ${loading ? 'fa-spinner fa-spin' : isPlaying ? 'fa-pause' : 'fa-play-circle'} text-2xl`}></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Narrative Panel */}
        <div className="space-y-8 h-full flex flex-col">
          <div className="bg-white/60 backdrop-blur-md p-10 rounded-[3rem] border-2 border-budapest-gold/20 shadow-2xl luxury-shadow flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-3xl font-black text-budapest-luxury serif italic">剧本创作坊</h3>
              <div className="px-3 py-1 bg-budapest-gold text-white text-[8px] font-black uppercase tracking-widest rounded-full">Automated Scripting</div>
            </div>
            
            <div className="mb-8">
              <p className="text-slate-500 text-sm font-medium leading-loose">
                我们将为您生词本中的最新灵感：<br/>
                <span className="text-budapest-deepPink font-black serif italic text-lg">
                  {words.slice(0, 5).map(w => w.word).join(' · ')}
                </span><br/>
                编织成一段极具布达佩斯格调的{targetLang}营销短文。
              </p>
            </div>
            
            <div className="flex-1 bg-budapest-cream/40 rounded-[2rem] p-8 border border-budapest-gold/10 relative overflow-hidden group min-h-[250px]">
              <div className="absolute top-0 right-0 w-16 h-16 bg-budapest-gold/10 rounded-bl-full"></div>
              {story ? (
                <div className="animate-in fade-in slide-in-from-right-4 duration-700 h-full overflow-y-auto custom-scrollbar">
                  <p className="font-serif text-xl text-slate-700 leading-relaxed italic fancy-serif">
                    {renderHighlightedStory(story)}
                  </p>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-20 italic space-y-4">
                  <i className="fas fa-feather-pointed text-4xl"></i>
                  <p className="text-center font-bold">待命的剧本创作中心...</p>
                </div>
              )}
            </div>

            <button 
              onClick={handleCreateStory}
              disabled={loading}
              className="mt-8 w-full py-5 bg-budapest-luxury text-white rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs shadow-2xl hover:bg-budapest-deepPink hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-4 gold-border"
            >
              {loading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-wand-sparkles"></i>}
              {loading ? '正在研磨文字...' : `生成专属${targetLang}故事`}
            </button>
          </div>
        </div>
      </div>
      
      <style>{`
        .bg-budapest-gold-gradient { background: linear-gradient(135deg, #D4AF37 0%, #F1D382 50%, #D4AF37 100%); }
      `}</style>
    </div>
  );
};

export default PhonographView;
