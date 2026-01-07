
import React, { useState, useMemo, useRef } from 'react';
import { Word } from '../types';
import { gemini } from '../services/geminiService';

interface DictionaryViewProps {
  words: Word[];
  onAdd: (text: string) => void;
  onDelete: (id: string) => void;
  onUpdateTags: (id: string, tags: string[]) => void;
  onImport: (words: Word[]) => void;
  onGenerateMnemonic: (id: string) => void;
  isLoading: boolean;
}

const DictionaryView: React.FC<DictionaryViewProps> = ({ words, onAdd, onDelete, onUpdateTags, onImport, onGenerateMnemonic, isLoading }) => {
  const [input, setInput] = useState('');
  const [editingTagsId, setEditingTagsId] = useState<string | null>(null);
  const [newTagInput, setNewTagInput] = useState('');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const importFileRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onAdd(input.trim());
      setInput('');
    }
  };

  const handleSpeak = async (word: Word) => {
    if (playingId) return;
    setPlayingId(word.id);
    try {
      const base64Audio = await gemini.generateSpeech(word.word, 'Kore');
      if (base64Audio) {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const audioBytes = atob(base64Audio);
        const arrayBuffer = new ArrayBuffer(audioBytes.length);
        const view = new Uint8Array(arrayBuffer);
        for (let i = 0; i < audioBytes.length; i++) view[i] = audioBytes.charCodeAt(i);
        const dataInt16 = new Int16Array(arrayBuffer);
        const buffer = audioContext.createBuffer(1, dataInt16.length, 24000);
        const channelData = buffer.getChannelData(0);
        for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;
        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContext.destination);
        source.onended = () => setPlayingId(null);
        source.start();
      }
    } catch (e) {
      setPlayingId(null);
    }
  };

  return (
    <div className="pb-24">
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl font-bold text-budapest-darkPink serif">Iris 的生词本</h2>
          <div className="h-1 w-20 bg-budapest-blue mt-2 rounded-full"></div>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="mb-8 flex gap-3 sticky top-4 z-20">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="收录一个优雅的词汇..."
          className="flex-1 px-5 py-4 rounded-2xl border-2 border-budapest-pink shadow-sm bg-white/95 backdrop-blur font-medium"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="bg-budapest-darkPink text-white px-8 py-4 rounded-2xl hover:bg-budapest-darkPink/90 transition-all shadow-lg disabled:opacity-50"
        >
          {isLoading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-plus"></i>}
        </button>
      </form>

      <div className="grid gap-8">
        {words.map((word) => (
          <div key={word.id} className="bg-white rounded-[2.5rem] border border-budapest-pink/30 shadow-md hover:shadow-2xl transition-all duration-500 overflow-hidden gold-border flex flex-col md:flex-row">
            {/* Left Section: Info */}
            <div className="flex-1 p-8 space-y-6">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <h3 className="text-3xl font-black text-slate-800 serif tracking-tight">{word.word}</h3>
                  <button onClick={() => handleSpeak(word)} className="w-10 h-10 rounded-full bg-budapest-cream text-budapest-gold flex items-center justify-center hover:scale-110 active:scale-95 transition-all">
                    <i className={`fas ${playingId === word.id ? 'fa-volume-up' : 'fa-play'}`}></i>
                  </button>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => onGenerateMnemonic(word.id)} className="p-3 text-budapest-gold hover:bg-budapest-gold/10 rounded-xl" title="生成AI记忆图片">
                    <i className="fas fa-eye"></i>
                  </button>
                  <button onClick={() => onDelete(word.id)} className="text-budapest-pink hover:text-red-400 p-3">
                    <i className="fas fa-trash"></i>
                  </button>
                </div>
              </div>

              <p className="text-2xl text-budapest-deepPink font-black serif italic">"{word.trans}"</p>

              {/* Root Analysis Section */}
              {word.rootAnalysis && (
                <div className="bg-budapest-luxury/5 p-5 rounded-3xl border border-budapest-luxury/10 space-y-3">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-budapest-luxury/60">Etymology & Structure / 词根拆解</h4>
                  <div className="flex flex-wrap gap-2 items-center">
                    {word.rootAnalysis.prefix && (
                      <span className="px-3 py-1 bg-budapest-blue/20 text-budapest-darkBlue rounded-lg font-mono text-xs">
                        {word.rootAnalysis.prefix}- <span className="text-[10px] opacity-60">(Pre)</span>
                      </span>
                    )}
                    <span className="px-3 py-1 bg-budapest-gold/20 text-budapest-gold rounded-lg font-mono font-bold text-xs">
                      {word.rootAnalysis.root} <span className="text-[10px] opacity-60">(Root)</span>
                    </span>
                    {word.rootAnalysis.suffix && (
                      <span className="px-3 py-1 bg-budapest-pink/20 text-budapest-deepPink rounded-lg font-mono text-xs">
                        -{word.rootAnalysis.suffix} <span className="text-[10px] opacity-60">(Suf)</span>
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 font-medium italic">Meaning: {word.rootAnalysis.meaning}</p>
                </div>
              )}
            </div>

            {/* Right Section: AI Image */}
            <div className="w-full md:w-64 bg-budapest-cream flex flex-col items-center justify-center p-4 border-t md:border-t-0 md:border-l border-budapest-pink/20">
              {word.mnemonicImage ? (
                <div className="relative group/img animate-in zoom-in duration-500">
                  <div className="absolute inset-0 bg-budapest-gold/20 blur-xl opacity-0 group-hover/img:opacity-100 transition-opacity"></div>
                  <img 
                    src={`data:image/png;base64,${word.mnemonicImage}`} 
                    className="w-52 h-52 object-cover rounded-2xl shadow-2xl border-4 border-white transform -rotate-2 group-hover/img:rotate-0 transition-transform" 
                    alt="Mnemonic" 
                  />
                  <div className="mt-4 text-[9px] font-black text-center text-budapest-gold uppercase tracking-widest">Visual Anchor</div>
                </div>
              ) : (
                <div className="text-center space-y-4 opacity-40 grayscale group-hover:grayscale-0 transition-all">
                  <i className="fas fa-palette text-5xl text-budapest-gold"></i>
                  <p className="text-[9px] font-black uppercase tracking-widest">Visual Memory Placeholder</p>
                  <button 
                    onClick={() => onGenerateMnemonic(word.id)}
                    className="text-[10px] font-black uppercase tracking-widest px-4 py-2 bg-budapest-gold text-white rounded-full hover:bg-budapest-luxury transition-colors"
                  >
                    Generate Now
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DictionaryView;
