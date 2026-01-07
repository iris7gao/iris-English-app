
import React, { useState, useRef } from 'react';
import { gemini } from '../services/geminiService';

interface Props {
  mode: 'photo' | 'doc';
  targetLang: string;
}

const TranslationViews: React.FC<Props> = ({ mode, targetLang }) => {
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    if (mode === 'photo') {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];
        setPreview(reader.result as string);
        // Fix: Added targetLang as the second argument
        const res = await gemini.translateImage(base64, targetLang);
        setResult(res || '');
        setLoading(false);
      };
      reader.readAsDataURL(file);
    } else {
      const text = await file.text();
      // Fix: Added targetLang as the second argument
      const res = await gemini.translateDocument(text, targetLang);
      setResult(res || '');
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h2 className="text-4xl font-bold text-budapest-darkPink serif">{mode === 'photo' ? '拍照翻译' : '文档翻译'}</h2>
        <p className="text-slate-500 mt-2 font-medium italic">Elegance in conversion.</p>
      </header>

      <div className="bg-white rounded-[2rem] p-8 border-2 border-budapest-pink/30 shadow-xl space-y-6">
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="border-4 border-dashed border-budapest-pink/20 rounded-2xl p-12 text-center cursor-pointer hover:bg-budapest-pink/5 transition-all group"
        >
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept={mode === 'photo' ? 'image/*' : '.txt,.md'} className="hidden" />
          <i className={`fas ${mode === 'photo' ? 'fa-camera' : 'fa-file-upload'} text-5xl text-budapest-pink group-hover:scale-110 transition-transform mb-4`}></i>
          <p className="text-budapest-darkPink font-bold serif">点击上传{mode === 'photo' ? '照片' : '文档'}</p>
          <p className="text-slate-400 text-xs mt-2 uppercase tracking-widest">Supports JPEG, PNG, TXT, MD</p>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-10 gap-3 text-budapest-darkPink font-bold">
            <i className="fas fa-spinner fa-spin text-2xl"></i> AI 正在努力解析...
          </div>
        )}

        {preview && mode === 'photo' && (
          <div className="rounded-xl overflow-hidden border-2 border-budapest-pink/20 max-w-xs mx-auto">
            <img src={preview} alt="Preview" className="w-full h-auto" />
          </div>
        )}

        {result && (
          <div className="p-6 bg-budapest-blue/10 rounded-2xl border border-budapest-blue/30 animate-in slide-in-from-bottom-4">
            <h4 className="text-budapest-darkBlue font-bold serif mb-4 flex items-center gap-2">
              <i className="fas fa-language"></i> 翻译结果
            </h4>
            <div className="text-slate-700 leading-relaxed whitespace-pre-wrap">{result}</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TranslationViews;