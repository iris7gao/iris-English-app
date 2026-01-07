
import React, { useState, useRef } from 'react';
import { gemini } from '../services/geminiService';

interface Props {
  targetLang: string;
}

const TVLearningView: React.FC<Props> = ({ targetLang }) => {
  const [show, setShow] = useState('');
  const [lesson, setLesson] = useState('');
  const [loading, setLoading] = useState(false);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const shows = ["广告狂人 (Mad Men)", "硅谷 (Silicon Valley)", "亿万 (Billions)", "金装律师 (Suits)"];

  const handleLearn = async (name: string) => {
    setLoading(true);
    setShow(name);
    setVideoPreview(null);
    try {
      // Fix: Added targetLang as the second argument
      const res = await gemini.getTVShowLesson(name, targetLang);
      setLesson(res || '');
    } catch (e) {
      alert("教案生成失败。");
    } finally {
      setLoading(false);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setShow("上传视频解析");
    setVideoPreview(URL.createObjectURL(file));
    
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];
        // Fix: Added targetLang as the second argument
        const res = await gemini.parseVideo(base64, targetLang);
        setLesson(res || '');
        setLoading(false);
      };
      reader.readAsDataURL(file);
    } catch (e) {
      alert("视频解析失败，请检查文件大小和格式。");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-bold text-budapest-darkPink serif">美剧学习</h2>
          <p className="text-slate-500 mt-2 font-medium italic">Learn from the classics or your own clips.</p>
        </div>
        <button 
          onClick={() => fileRef.current?.click()}
          className="px-6 py-3 bg-budapest-blue/20 text-budapest-darkBlue rounded-2xl font-bold border-2 border-budapest-blue/30 hover:bg-budapest-blue hover:text-white transition-all flex items-center gap-2"
        >
          <i className="fas fa-file-video"></i> 上传本地素材
        </button>
        <input type="file" ref={fileRef} onChange={handleVideoUpload} accept="video/mp4,video/x-m4v,video/*" className="hidden" />
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {shows.map(s => (
          <button 
            key={s} 
            onClick={() => handleLearn(s)}
            disabled={loading}
            className={`p-4 rounded-2xl border-2 transition-all font-bold serif text-sm ${show === s ? 'bg-budapest-darkPink text-white border-budapest-darkPink shadow-lg' : 'bg-white border-budapest-pink/30 text-budapest-darkPink hover:bg-budapest-pink/10'}`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[2rem] p-8 border-2 border-budapest-pink/30 shadow-xl min-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 gap-6">
            <div className="relative w-48 h-1 bg-slate-100 overflow-hidden rounded-full">
              <div className="absolute top-0 left-0 h-full bg-budapest-darkPink animate-[progress_2s_infinite]"></div>
            </div>
            <p className="text-budapest-darkPink font-bold italic animate-pulse">AI 礼宾部正在为您精剪教案...</p>
          </div>
        ) : lesson ? (
          <div className="animate-in slide-in-from-bottom-4 space-y-6">
            {videoPreview && (
              <div className="max-w-xl mx-auto rounded-3xl overflow-hidden border-4 border-budapest-pink/20 shadow-2xl">
                <video src={videoPreview} controls className="w-full" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-3 mb-6">
                 <div className="px-3 py-1 bg-budapest-blue text-white rounded-full text-xs font-bold uppercase">{show}</div>
                 <h3 className="text-2xl font-bold text-slate-800 serif">地道表达解析</h3>
              </div>
              <div className="prose prose-pink max-w-none text-slate-700 whitespace-pre-wrap leading-relaxed">
                {lesson}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-64 opacity-30">
            <i className="fas fa-clapperboard text-6xl text-budapest-pink mb-4"></i>
            <p className="font-bold serif">请选择经典剧集或上传视频开始学习</p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default TVLearningView;