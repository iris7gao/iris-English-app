
import React, { useState, useRef } from 'react';
import { gemini } from '../services/geminiService';

interface Props {
  onAddWord: (word: string) => void;
  targetLang: string;
}

const ImmersionReader: React.FC<Props> = ({ onAddWord, targetLang }) => {
  const [content, setContent] = useState<string>('');
  const [bilingual, setBilingual] = useState<string>('');
  const [showBilingual, setShowBilingual] = useState(false);
  const [loading, setLoading] = useState(false);
  const [blueWords, setBlueWords] = useState<Set<string>>(new Set());
  const fileRef = useRef<HTMLInputElement>(null);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      if (file.type === 'text/plain' || file.name.endsWith('.md')) {
        const text = await file.text();
        setContent(text);
      } else {
        // Handle PDF, Images, etc using AI parsing
        const base64 = await fileToBase64(file);
        // Fix: Added targetLang as the third argument
        const parsedText = await gemini.parseDocument(base64, file.type, targetLang);
        setContent(parsedText || '');
      }
      setBilingual('');
      setShowBilingual(false);
    } catch (err) {
      alert("文件解析失败，请确保格式正确（PDF, Image, Text, Docx）。");
    } finally {
      setLoading(false);
    }
  };

  const generateBilingual = async () => {
    if (!content) return;
    setLoading(true);
    try {
      // Fix: Added targetLang as the second argument
      const res = await gemini.getBilingualContent(content, targetLang);
      setBilingual(res || '');
      setShowBilingual(true);
    } catch (e) {
      alert("翻译失败");
    } finally {
      setLoading(false);
    }
  };

  const handleWordClick = (word: string) => {
    const cleanWord = word.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "").trim();
    if (!cleanWord) return;
    
    setBlueWords(prev => {
      const next = new Set(prev);
      if (next.has(cleanWord)) {
        next.delete(cleanWord);
      } else {
        next.add(cleanWord);
        onAddWord(cleanWord);
      }
      return next;
    });
  };

  const renderText = (text: string) => {
    return text.split(/\s+/).map((word, i) => {
      const clean = word.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "").trim();
      const isBlue = blueWords.has(clean);
      return (
        <span 
          key={i} 
          onClick={() => handleWordClick(clean)}
          className={`cursor-pointer px-0.5 rounded transition-colors ${isBlue ? 'bg-budapest-blue text-white shadow-sm' : 'hover:bg-budapest-pink/30'}`}
        >
          {word}{' '}
        </span>
      );
    });
  };

  return (
    <div className="pb-20 space-y-8 animate-in fade-in">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-4xl font-bold text-budapest-darkPink serif">沉浸式阅读</h2>
          <p className="text-slate-500 mt-2 font-medium italic">Supports PDF, Word, Images & Text.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => fileRef.current?.click()}
            disabled={loading}
            className="px-4 py-2 bg-budapest-blue/20 text-budapest-darkBlue rounded-xl font-bold text-sm border border-budapest-blue/30 hover:bg-budapest-blue hover:text-white transition-all shadow-sm flex items-center gap-2"
          >
            <i className={`fas ${loading ? 'fa-spinner fa-spin' : 'fa-upload'}`}></i>
            {loading ? '解析中...' : '上传任何文件'}
          </button>
          <input type="file" ref={fileRef} onChange={handleUpload} className="hidden" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.txt,.md" />
          
          {content && !loading && (
            <button 
              onClick={generateBilingual}
              disabled={loading}
              className="px-4 py-2 bg-budapest-darkPink text-white rounded-xl font-bold text-sm shadow-md hover:bg-budapest-darkPink/90 flex items-center gap-2"
            >
              <i className="fas fa-language"></i> 中英对照
            </button>
          )}
        </div>
      </header>

      {loading ? (
        <div className="bg-white/50 border-4 border-dashed border-budapest-pink/30 rounded-[3rem] py-32 text-center flex flex-col items-center">
          <div className="relative">
            <i className="fas fa-file-invoice text-6xl text-budapest-pink mb-6 opacity-50"></i>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-budapest-blue/40 to-transparent h-full w-full animate-[scan_2s_infinite]"></div>
          </div>
          <p className="text-budapest-darkPink font-bold serif text-xl animate-pulse">AI 礼宾部正在解析您的文档...</p>
          <p className="text-slate-400 text-sm mt-2">正在提取文本并优化排版</p>
        </div>
      ) : content ? (
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-budapest-pink/20 min-h-[600px] font-serif leading-loose text-lg text-slate-700 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-3 h-full bg-budapest-pink/10"></div>
            <h4 className="text-xs uppercase tracking-widest font-black text-budapest-darkPink mb-6 opacity-50 flex items-center gap-2">
              <i className="fas fa-feather"></i> 精准提取原文 (点击单词标记)
            </h4>
            <div className="relative z-10">{renderText(content)}</div>
          </div>
          
          <div className="bg-budapest-cream p-8 rounded-[2rem] shadow-xl border border-budapest-pink/10 min-h-[600px] font-sans leading-relaxed text-slate-600">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-xs uppercase tracking-widest font-black text-budapest-darkBlue opacity-50 flex items-center gap-2">
                <i className="fas fa-sparkles"></i> AI 智能对照
              </h4>
              {bilingual && (
                <button 
                  onClick={() => setShowBilingual(!showBilingual)}
                  className="px-3 py-1 bg-white rounded-full border border-budapest-blue text-[10px] font-bold text-budapest-darkBlue hover:bg-budapest-blue hover:text-white transition-all shadow-sm"
                >
                  {showBilingual ? '隐藏解析' : '显示解析'}
                </button>
              )}
            </div>
            {showBilingual ? (
              <div className="whitespace-pre-wrap animate-in fade-in slide-in-from-right-2">{bilingual}</div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full opacity-20 italic space-y-4">
                <i className="fas fa-microchip text-5xl"></i>
                <p className="text-center px-10">点击上方按钮，由 AI 将复杂文档转化为地道的中英对照学习材料</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div 
          onClick={() => fileRef.current?.click()}
          className="bg-white/50 border-4 border-dashed border-budapest-pink/30 rounded-[3rem] py-32 text-center flex flex-col items-center cursor-pointer hover:bg-budapest-pink/10 transition-all group"
        >
          <i className="fas fa-file-pdf text-6xl text-budapest-pink mb-6 group-hover:scale-110 transition-transform"></i>
          <p className="text-budapest-darkPink font-bold serif text-xl">点击或拖拽上传文档</p>
          <p className="text-slate-400 text-sm mt-4 uppercase tracking-widest px-8 max-w-md">支持 PDF 报告、Word 教案、营销海报截图、TXT、Markdown 等全格式解析</p>
        </div>
      )}

      <style>{`
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
      `}</style>
    </div>
  );
};

export default ImmersionReader;